# AngelFire Web Test Prompts

**Application:** AngelFire, a digital banking demo<br>
**Login URL:** `http://localhost:3001/angelfire/login.html`<br>
**Public URL:** `http://localhost:3001/angelfire/`<br>
**Authenticated dashboard:** `http://localhost:3001/angelfire/dashboard.html`

Use these scenarios as a catalog for creating web tests with Playwright and TypeScript. Implement only the requested scenarios, follow the project structure, and reuse its existing utilities. Accessible selectors and the application's actual behavior take priority over assumed names or messages.

Implement these scenarios according to the framework conventions in `playwright-mcp-context.md`.

## Local test access context

These test accounts were provided for the local instance:

| Role | Account variable | PIN variable |
|---|---|---|
| Admin | `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` | `ANGELFIRE_ADMIN_PIN` |
| Cashier | `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` | `ANGELFIRE_CASHIER_PIN` |
| Customer service | `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` | `ANGELFIRE_CUSTOMER_SERVICE_PIN` |
| Client | `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` | `ANGELFIRE_CLIENT_PIN` |

- Sign in with an **account number and PIN**, not an email address and password.
- Read account numbers and PINs from the listed environment variables; never include their values in prompts or source code.
- Configure the variables in the local `.env` file, which must remain Git-ignored.
- Do not read credentials from other files or print them in test titles, logs, assertions, screenshots, or reports.
- These are local test accounts; do not present them as production credentials.
- Do not assume the listed role names match the UI text exactly. Inspect the application and verify the displayed role and available options.
- Do not inspect or print authentication tokens.
- For a successful sign-in, verify the dashboard, visible identity, and role-appropriate options. Do not hardcode variable data such as balances, names, or transactions.

## Implementation conventions

- Create web tests under `tests/web/` using `@playwright/test`.
- Use the full login URL above or configure a reusable `baseURL`; do not invent an alternative URL.
- Use accessible Playwright locators (`getByRole`, `getByLabel`, etc.) with the UI's actual Spanish names.
- Keep each test independent: sign in or out within the test and do not rely on execution order.
- If a test uses shared data, do not run it in parallel when that could affect another test.
- Reuse existing utilities where appropriate. Do not assume a Page Object, fixture, or `DataReader` exists; create one only when it provides reuse for the requested scenarios.
- Use Faker or installed file-reading dependencies for test data. Do not hardcode transient data in tests.
- Do not assume error messages, status codes, labels, fields, states, or results that are not stated here or verified in the application. Check the result the UI actually presents.
- Financial and administrative operations modify data. Do not confirm them on a shared instance: run them only in a disposable/restorable environment with controlled data. Otherwise, limit tests to viewing, validation, or previewing.

---

# Scenarios

## 1. Successful Client sign-in

1. Open `http://localhost:3001/angelfire/login.html`.
2. Read `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` and `ANGELFIRE_CLIENT_PIN` from the environment and fill in the fields.
3. Click **Ingresar**.
4. Verify that the dashboard opens (`/angelfire/dashboard.html`).
5. Verify the identity and role actually displayed by the application.
6. Verify that the Client functions presented by the UI are available.
7. Do not assert fixed balances, transactions, or other variable data.

**Expected result:** The Client account is authenticated and its dashboard is displayed.

## 2. Successful Admin sign-in

1. Open the login page.
2. Read `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` and `ANGELFIRE_ADMIN_PIN` from the environment and fill in the fields.
3. If the UI offers a separate administrative access option, select it using the actual control.
4. Verify that authentication ends on the dashboard and displays the observed identity and role.
5. Verify which administrative sections are enabled without assuming unobserved names.

**Expected result:** The Admin is authenticated and the applicable administrative sections are enabled.

## 3. Successful Cashier sign-in

1. Open the login page.
2. Read `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` and `ANGELFIRE_CASHIER_PIN` from the environment and fill in the fields.
3. Sign in using the UI's actual controls.
4. Verify the dashboard, identity, and observed role.
5. Identify the cashier functions enabled by the UI.
6. Verify that Client or administrative functions unavailable to this role are not presented as available.

**Expected result:** The Cashier is authenticated and the UI reflects the observed permissions for that role.

## 4. Successful Customer-service sign-in

1. Open the login page.
2. Read `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` and `ANGELFIRE_CUSTOMER_SERVICE_PIN` from the environment and fill in the fields.
3. Sign in using the UI's actual controls.
4. Verify the dashboard, identity, and observed role.
5. Identify the customer-service functions enabled by the UI; do not assume this role can operate accounts or transactions.
6. Verify that administrative or cashier functions unavailable to this role are not presented as available.

**Expected result:** Customer service is authenticated and the UI reflects the observed permissions for that role.

## 5. Invalid sign-in

1. Open the login page.
2. Use an incorrect PIN for a known account or an invalid account number.
3. Click **Ingresar**.
4. Verify that the authenticated dashboard does not open.
5. Verify that the UI indicates an authentication failure using the actual message displayed by the application.

**Expected result:** The credentials are rejected and the session is not authenticated.

## 6. Empty-field validation

1. Open the login page and leave both the account number and PIN empty.
2. Click **Ingresar**.
3. Verify the actual browser or application validation behavior.
4. Verify that the user is not authenticated.

Repeat with only the account number empty and only the PIN empty, if the application allows each case to be submitted.

**Expected result:** Incomplete input does not allow sign-in; do not replace empty fields with filler values.

## 7. Show and hide the PIN

1. Open the login page and enter a test PIN.
2. Click **Ver PIN**.
3. Verify that the field no longer masks the value.
4. Click the control again.
5. Verify that the PIN is masked again and its value has not changed.

**Expected result:** The control toggles visibility without changing the PIN.

## 8. Registration wizard

1. Open the login page and click **No tengo cuenta, registrarme**.
2. Verify that the registration wizard shows the steps **Datos personales**, **Domicilio**, and **Confirmacion**.
3. Verify the visible fields in the current step; personal details include first name, last name, email, phone, date of birth, and a four-digit PIN.
4. Verify that the PIN can be shown and hidden.
5. Advance through the steps with valid data and verify the observed navigation and validation.
6. To test full registration, generate unique data and confirm the operation only in an isolated test environment. Verify the confirmation and the `account_number` returned by the application; do not assume the generated number is fixed.

**Expected result:** The wizard presents all three steps and validates each one; full account creation is tested only when creating persistent data is safe.

## 9. Sign-out and protected access

1. Run the scenario for each role with credentials configured externally.
2. Click **Cerrar sesion** from the dashboard.
3. Verify the sign-out navigation performed by the application.
4. Reopen `/angelfire/dashboard.html` without authentication.
5. Verify that the user cannot continue in the dashboard and that the application redirects to the access screen or presents the corresponding access control.

**Expected result:** The session ends and the dashboard requires authentication.

## 10. Client dashboard

1. Sign in as Client using `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` and `ANGELFIRE_CLIENT_PIN`.
2. Verify that the account and session user are identified.
3. Verify that the available dashboard areas are displayed, such as current balance, loan/payment-plan status, and account transactions when data is present.
4. If the installment table contains records, verify its pagination options (10, 20, and 50 rows).
5. Do not assert fixed amounts or row counts; they may change between runs.

**Expected result:** The dashboard displays Client information and available tables/controls without errors.

## 11. Client operation forms (isolated environment only)

The Client dashboard may include forms for withdrawals, service payments, transfers, and loan payments. Confirm which controls are available in the UI.

In a disposable/restorable environment:

1. Verify that the available forms and controls are shown to the Client.
2. Check validation with empty or invalid data, or amounts outside the limits indicated by the UI.
3. If testing a successful operation, use data prepared for the test and verify the displayed result and the expected change in the dashboard or transactions.

On a shared environment, do not submit or confirm withdrawals, payments, transfers, or loan payments. Limit the test to viewing the UI and non-mutating validation.

**Expected result:** Each operation validates its input and, only in an isolated environment, reflects the operation correctly.

## 12. Role access matrix

Run independent tests for Admin, Cashier, Customer service, and Client, each using its account and PIN configured outside the repository.

1. After each sign-in, record the role, sections, and actions visible in the UI.
2. Compare the observed permissions across roles; do not assume page or control names exist.
3. When the application allows direct navigation to a restricted section, verify access control without performing mutating actions.
4. Verify that an unauthorized role cannot open the section or complete an action, according to the actual UI response.
5. Do not create, block, unblock, deactivate, or delete users; do not originate, cancel, or pay loans on a shared instance.

**Expected result:** Available functions match the observed role; administrative actions are not performed on shared data.

## 13. Cashier functions (isolated environment only)

1. Sign in as Cashier using `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` and `ANGELFIRE_CASHIER_PIN`.
2. Verify the cashier forms or views that exist in the UI.
3. Test empty-field and invalid-amount validation without confirming operations.
4. Test deposits or withdrawals only in a disposable/restorable environment, using prepared data and authorized cleanup.
5. Verify the visible result and related changes without exposing sensitive data.

On a shared environment, do not confirm deposits or withdrawals.

**Expected result:** The UI applies the observed validations and permissions; mutating operations run only in an isolated environment.

## 14. Customer-service functions

1. Sign in as Customer service using `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` and `ANGELFIRE_CUSTOMER_SERVICE_PIN`.
2. Verify the views and service functions that actually appear.
3. If the UI offers customer search or lookup, perform only read-only queries using authorized data.
4. Verify that no data is modified and no transactions are executed.
5. Compare access with Client, Cashier, and Admin; do not infer permissions from the role name.

**Expected result:** The observed customer-service functions are displayed and respect actual role-based access.

## 15. Data-driven sign-in

Read sign-in cases from one of these existing files:

- `testdata/angelfire_logindata.csv`
- `testdata/angelfire_logindata.json`
- `testdata/angelfire_logindata.xlsx`

Each row must contain:

- `testName` (optional in CSV if it is used as the test title)
- `accountNumber`
- `pin`, sourced from environment variables for valid accounts
- `expected` (`success` or `failure`)

1. Create an independent test for each row.
2. For successful cases, use only the test accounts listed in this prompt and verify the observed role.
3. For invalid cases, verify that authentication does not occur and the UI reports the actual failure.
4. If `accountNumber` or `pin` is empty or contains only whitespace, preserve it and verify the actual behavior; do not insert filler data.
5. Do not treat other account numbers in the files as valid just because they are labeled `success`.
6. Do not include PINs in test names, logs, or reports.

**Expected result:** Each row produces an independent case whose result matches the application and the `expected` value.

## 16. Public content and web tables

1. Open the login page.
2. Verify the static account-type table and its columns: type, maintenance, transfers, and support.
3. Verify that the account types Básica, Digital, and Premium appear.
4. Verify that the language selector offers Español, English, and Português.
5. Verify only language changes actually implemented by the UI; do not assume translations or persistence that have not been checked.

**Expected result:** Public content and language options are displayed correctly.

## 17. Client contact management (isolated environment only)

1. Sign in as Client using `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` and `ANGELFIRE_CLIENT_PIN`.
2. Verify whether the contacts section is available to this role.
3. In an isolated environment, add a synthetic test contact.
4. Verify that it appears in the list and delete only that test contact.
5. Confirm that it disappears after deletion.
6. On a shared environment, limit testing to reading and validating controls; do not add or delete contacts.

**Expected result:** Available contact management respects the role; changes are limited to disposable data.

## 18. Customer user lifecycle (isolated environment only)

Run this scenario only in a disposable/restorable environment with authorization to create and delete users. On a shared environment, skip it without making changes.

Before running the test, set `ANGELFIRE_TEST_ENV_ISOLATED=true` and `ANGELFIRE_TEST_USER_CLEANUP_AUTHORIZED=true` only for the authorized isolated environment. The test must be skipped unless both variables are set.

1. Sign in as Admin using `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` and `ANGELFIRE_ADMIN_PIN`.
2. Inspect the UI and confirm that it offers user creation and a customer role (`Customer` or the equivalent actually shown by the UI). Do not assume control names or permissions.
3. If the UI does not allow this type of user to be created, stop the scenario without trying another approach.
4. Generate unique synthetic data and a test PIN. Create exactly one user and keep its account number and PIN in memory only for this run.
5. Verify in the UI that the created user appears with the observed customer role.
6. Sign out the Admin using the actual UI control and verify that the session ended.
7. Sign in with the newly created account number and PIN. Verify that the dashboard opens and displays the observed customer role.
8. Sign out the user using the actual UI control and verify that the authenticated dashboard is no longer accessible.
9. Sign in as Admin again. Search for the user by its generated account number and verify that this is the record created by this test.
10. Delete only that user with the actual UI function and verify that the application confirms deletion or that the record no longer appears.
11. If any step fails after user creation, attempt to delete only that same record in final cleanup. Do not delete a user unless its identity matches exactly.
12. Do not include names, account numbers, or PINs in logs, titles, screenshots, or reports.

**Expected result:** The test Customer can sign in and out; Admin deletes the same user at the end, including during failure cleanup, without altering other records.
