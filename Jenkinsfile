// Jenkinsfile.windows
// Declarative Jenkins pipeline for Windows build agents


/*
Pipeline Stages:
1. Checkout: Checks out the selected branch.
2. Dependencies: Installs project dependencies using npm ci.
3. Playwright Setup: Installs the browser and loads .env.qa from Jenkins Credentials.
4. Tests: Runs the selected suite, browser, and mode.
5. Post Actions: Archives test reports, publishes JUnit and Allure reports, removes .env.qa after each build, and cleans allure-results on success.
6. Email Notification: Sends an email notification with the build status and links to the reports.
7. Parameters: Allows users to select the test suite, browser, and mode for the test execution.

*/

pipeline {
  agent any
  tools {
    git 'Default' 
  }
  options {
    timestamps()
    skipDefaultCheckout()
  }
  parameters {
    string(
      name: 'BRANCH',
      defaultValue: 'main',
      description: 'Branch to test. Change this value to run another branch.'
    )
    choice(
      name: 'TEST_SUITE',
      choices: ['test:api', 'test:master', 'test:sanity', 'test:regression', 'test:e2e', 'test:web', 'test:datadriven'],
      description: 'Select the test suite to run'
    )
    choice(
      name: 'BROWSER',
      choices: ['chromium', 'firefox', 'webkit'],
      description: 'Select the browser for tests'
    )
    choice(
      name: 'MODE',
      choices: ['headless', 'headed'],
      description: 'Run tests in headless or headed mode'
    )
    string(
      name: 'EMAIL',
      defaultValue: '',
      description: 'Recipient address(es) for build results; separate multiple addresses with commas.'
    )
  }
  environment {
    NODE_ENV = 'test'
    CI = '1'
  }
  stages {
    stage('🔄 Checkout: selected branch') {
      steps {
        script {
          def branch = params.BRANCH.trim()
          if (!branch) {
            error('BRANCH is required. Enter the branch to test.')
          }
          echo "Checking out branch '${branch}'."
          checkout([
            $class: 'GitSCM',
            branches: [[name: "*/${branch}"]],
            userRemoteConfigs: scm.userRemoteConfigs
          ])
        }
      }
    }
    stage('📦 Dependencies: npm ci') {
      steps {
        echo 'Install project dependencies.'
        powershell 'npm ci'
      }
    }
    stage('🤖 Playwright setup: browser and QA credentials') {
      steps {
        echo 'Install the Playwright browser and load QA credentials.'
        powershell 'npx playwright install --with-deps'
        withCredentials([file(credentialsId: 'qa-env-file', variable: 'QA_ENV_FILE')]) {
          powershell 'Copy-Item "$env:QA_ENV_FILE" ".env.qa" -Force'
        }
      }
    }
    
    stage('▶️ Tests: selected suite and browser') {
      steps {
        script {
          def suite = params.TEST_SUITE
          def browserFlag = "--project=${params.BROWSER}"
          def modeFlag = params.MODE == 'headed' ? '--headed' : ''
          echo "Run ${suite} on ${params.BROWSER} in ${params.MODE} mode."
          powershell "npm run ${suite} -- ${browserFlag} ${modeFlag}"
        }
      }
    }
  }
  post {
    always {
      script {
        stage('📊 Generate Reports') {
          catchError(buildResult: 'FAILURE', message: 'Report generation failed; inspect the report steps.') {
            echo 'Archive test output and publish JUnit, Allure, and HTML reports.'
            powershell 'if (Test-Path .env.qa) { Remove-Item .env.qa -Force }'
            archiveArtifacts artifacts: 'reports/**,custom-report/**,allure-results/**', allowEmptyArchive: true
            junit testResults: 'reports/results.xml', allowEmptyResults: true
            allure includeProperties: false, results: [[path: 'allure-results']]
            publishHTML([
              allowMissing: true,
              alwaysLinkToLastBuild: true,
              keepAll: true,
              reportDir: 'reports',
              reportFiles: 'index.html',
              reportName: 'Playwright HTML Report'
            ])
            publishHTML([
              allowMissing: true,
              alwaysLinkToLastBuild: true,
              keepAll: true,
              reportDir: 'custom-report',
              reportFiles: '*.html',
              reportName: 'Custom Test Report'
            ])
          }
        }

        stage('📧 Send Results Email') {
          script {
            def emailValue = params.EMAIL?.trim()
            def recipients = emailValue
              ? emailValue.split(/[;,]/).collect { it.trim() }.findAll { it }
              : []
            def invalidRecipients = recipients.findAll {
              !(it ==~ /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
            }

            if (!recipients || invalidRecipients) {
              currentBuild.result = 'UNSTABLE'
              echo 'Email notification skipped: EMAIL is empty or contains an invalid address.'
            } else {
              def recipientList = recipients.join(',')
              echo "Sending email notification to ${recipientList}."
              catchError(buildResult: 'UNSTABLE', message: 'Email notification failed; check Jenkins SMTP configuration.') {
                emailext(
                  subject: "Jenkins Build: ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult}",
                  body: """
Playwright test results

Job: ${env.JOB_NAME}
Build: #${env.BUILD_NUMBER}
Status: ${currentBuild.currentResult}
Branch: ${params.BRANCH}
Test suite: ${params.TEST_SUITE}
Browser: ${params.BROWSER}
Mode: ${params.MODE}

Build and reports: ${env.BUILD_URL}
Playwright HTML Report: ${env.BUILD_URL}Playwright_20HTML_20Report/
Custom Test Report: ${env.BUILD_URL}Custom_20Test_20Report/
""",
                  to: recipientList,
                  mimeType: 'text/plain'
                )
                echo 'Email notification step completed; confirm final delivery with the SMTP provider.'
              }
            }
          }
        }
      }
    }
    success {
      script {
        powershell 'Remove-Item -Recurse -Force allure-results'
      }
    }
  }
}
