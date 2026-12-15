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

    catchError(
        buildResult: 'FAILURE',
        message: 'Report generation failed; inspect the report steps.'
         ) {

        echo 'Archive test output and publish JUnit, Allure, and HTML reports.'

        powershell 'if (Test-Path .env.qa) { Remove-Item .env.qa -Force }'

        // ===== DEBUG REPORT FOLDERS =====
        powershell '''
        Write-Host ""
        Write-Host "===== REPORT FOLDERS ====="

        if(Test-Path "playwright-report"){
            Write-Host "playwright-report FOUND"
            Get-ChildItem playwright-report
        }
        else{
            Write-Host "playwright-report NOT FOUND"
        }

        if(Test-Path "custom-report"){
            Write-Host "custom-report FOUND"
            Get-ChildItem custom-report
        }
        else{
            Write-Host "custom-report NOT FOUND"
        }

        if(Test-Path "allure-results"){
            Write-Host "allure-results FOUND"
            Get-ChildItem allure-results | Select-Object -First 5
        }
        else{
            Write-Host "allure-results NOT FOUND"
        }

        if(Test-Path "test-results"){
            Write-Host "test-results FOUND"
            Get-ChildItem test-results
        }
        else{
            Write-Host "test-results NOT FOUND"
        }
        '''
        // ===== END DEBUG =====

        archiveArtifacts(
            artifacts: '''
                playwright-report/**,
                custom-report/**,
                allure-results/**,
                test-results/**
            '''.trim(),
            allowEmptyArchive: true
        )

        junit(
            testResults: 'test-results/results.xml',
            allowEmptyResults: true
        )

        allure(
            includeProperties: false,
            results: [[path: 'allure-results']]
        )

        publishHTML([
            allowMissing: false,
            alwaysLinkToLastBuild: true,
            keepAll: true,
            reportDir: 'playwright-report',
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
        }

        stage('📧 Send Results Email') {
          script {
           echo '========== EMAIL DEBUG =========='
        echo "EMAIL parameter: '${params.EMAIL}'"
        echo "Build Result: '${currentBuild.currentResult}'"
        echo "Build URL: '${env.BUILD_URL}'"

        def defaultRecipient = 'romulo.becerra.m@gmail.com'

        def emailValue = params.EMAIL?.trim()

        def recipients = emailValue
            ? emailValue.split(/[;,]/)
                .collect { it.trim() }
                .findAll { it }
            : []

        def invalidRecipients = recipients.findAll {
            !(it ==~ /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
        }

        if (invalidRecipients) {
            echo "Invalid email addresses detected: ${invalidRecipients}"
        }

        def recipientList = recipients && !invalidRecipients
            ? recipients.join(',')
            : defaultRecipient

        echo "Final recipient list: ${recipientList}"

        def buildStatus = currentBuild.currentResult ?: 'UNKNOWN'

        def htmlBody = """
        <html>
        <body style="font-family: Arial, Helvetica, sans-serif;">
            <h2>Playwright Test Execution</h2>

            <table border="1" cellpadding="6" cellspacing="0">
                <tr>
                    <td><b>Job</b></td>
                    <td>${env.JOB_NAME}</td>
                </tr>
                <tr>
                    <td><b>Build</b></td>
                    <td>#${env.BUILD_NUMBER}</td>
                </tr>
                <tr>
                    <td><b>Status</b></td>
                    <td>${buildStatus}</td>
                </tr>
                <tr>
                    <td><b>Branch</b></td>
                    <td>${params.BRANCH}</td>
                </tr>
                <tr>
                    <td><b>Suite</b></td>
                    <td>${params.TEST_SUITE}</td>
                </tr>
                <tr>
                    <td><b>Browser</b></td>
                    <td>${params.BROWSER}</td>
                </tr>
                <tr>
                    <td><b>Mode</b></td>
                    <td>${params.MODE}</td>
                </tr>
            </table>

            <br>

            <p>
                <a href="${env.BUILD_URL}">
                    Open Jenkins Build
                </a>
            </p>

            <p>
                <a href="${env.BUILD_URL}Playwright_20HTML_20Report/">
                    Playwright HTML Report
                </a>
            </p>

            <p>
                <a href="${env.BUILD_URL}Custom_20Test_20Report/">
                    Custom Test Report
                </a>
            </p>

            <hr>

            <small>
                Generated automatically by Jenkins.
            </small>
        </body>
        </html>
        """

        catchError(
            buildResult: 'UNSTABLE',
            message: 'Email notification failed'
        ) {

            emailext(
                to: recipientList,
                mimeType: 'text/html',
                attachLog: true,
                compressLog: true,
                subject: "[${buildStatus}] ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                body: htmlBody
            )

            echo 'Email notification command executed.'
        }

        echo '========== EMAIL DEBUG END =========='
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
