# AngelFire API Test Prompts

**System:** AngelFire, a digital banking demo<br>
**Base URL:** `http://localhost:3001`<br>
**Route source:** `api/endpoints/routes.ts`<br>
**Suggested test location:** `tests/api/`

Use this document to generate API tests with Playwright and TypeScript that focus on AngelFire behavior. Do not invent routes. The `Routes` list is the source of truth for paths; confirm request/response contracts with the service, UI, or real environment responses.

## Authentication context

Test credentials for the local instance are read from `.env`:

| Role | Account variable | PIN variable |
|---|---|---|
| Admin | `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` | `ANGELFIRE_ADMIN_PIN` |
| Cashier | `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` | `ANGELFIRE_CASHIER_PIN` |
| Customer service | `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` | `ANGELFIRE_CUSTOMER_SERVICE_PIN` |
| Client | `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` | `ANGELFIRE_CLIENT_PIN` |

- AngelFire sign-in uses an account number and PIN.
- Read credentials from environment variables; never copy their values into prompts, tests, titles, logs, or reports.
- `.env` is local and must remain Git-ignored.
- Do not assume the listed role names match the response text exactly; verify the observed role.
- `POST_LOGIN` (`/api/v1/login`) returned HTTP `200` when signing in through the UI. The observed response contains `message`, `token`, `user`, and `account`; the user includes `role` and the account includes `account_number`. Validate these fields without printing or attaching the token or PIN to logs, errors, traces, or reports.
- `routes.ts` documents paths, but does not define payloads, authentication, permissions, status codes, or complete schemas. Do not treat examples in this document or existing schemas as guaranteed contracts without verification.
- Route identifiers `:id`, `:account_id`, `:loan_id`, `:user_id`, and `:file_id` are path parameters; resolve them using API data. Do not assume `account_number` is an internal account ID.
- Use the authentication mechanism accepted by each endpoint (for example, a Bearer token or session cookie) and obtain it during the test. Do not share authentication state between tests unless intentional.

## Common rules

- Implement tests with `@playwright/test` and `request`/`APIRequestContext` under `tests/api/`.
- Reuse `Routes` constants from `api/endpoints/routes.ts`. Substitute route parameters safely and clearly.
- Use `Routes.BASE_URL` (`http://localhost:3001`) instead of repeating hosts.
- Assert status, content type, response shape, and relevant fields according to the verified contract. Do not assert unconfirmed status codes, field names, messages, or response arrays.
- For errors, verify that the request fails as specified by the actual contract; do not assume `401`, `403`, `404`, or a specific message without evidence.
- Keep tests independent; flows that reuse IDs or tokens must obtain them within the test or through an explicit fixture.
- Use `testdata/angelfire_logindata.csv`, `testdata/angelfire_logindata.json`, or `testdata/angelfire_logindata.xlsx` for data-driven sign-in when requested. Verify that every row marked `success` uses a genuinely valid account.
- Do not print sensitive data. In particular, never include PINs, tokens, `Authorization` headers, or complete authentication responses in titles, assertion messages, or reports.
- POST, PUT, PATCH, and DELETE requests can persist changes. Do not run them against shared accounts or records on the shared instance unless they are authorized, non-destructive setup/cleanup operations.
- Test financial operations and mutating administrative actions only in a disposable/restorable environment, using test-created data and safe cleanup. Do not deposit, withdraw, transfer, pay, block, deactivate, or delete shared data.
- Authorization for API mutations is independent of `ANGELFIRE_TEST_USER_CLEANUP_AUTHORIZED`. Require `ANGELFIRE_TEST_ENV_ISOLATED=true` and `ANGELFIRE_API_MUTATIONS_AUTHORIZED=true`; do not set the latter in `.env` without explicit authorization. Do not enable or run mutating tests during a read-only validation.
- Do not make mutation cases executable until their payloads are confirmed and endpoint-specific disposable test resources are available; never use shared Client, Cashier, or Admin accounts as mutation targets.
- JSON schemas under `api/schemas/` are auxiliary and may contain inferred fields or status codes. Use `routes.ts` for paths and confirm runtime contracts before making exact assertions. There is currently no `cashier_api_schema.json`.

---

# Endpoint catalog

Use only these `Routes` names and paths. `PATH_PROFILE` is labeled as PATCH, but the constant does not specify the HTTP verb: confirm which verb the handler supports before writing the test.

## Public APIs

| Constant | Method | Path |
|---|---|---|
| `POST_REGISTER` | POST | `/api/v1/register` |
| `POST_LOGIN` | POST | `/api/v1/login` |
| `GET_CURRENCY_RATES` | GET | `/api/v1/currency_rates` |
| `GET_SERVICES` | GET | `/api/v1/services` |

## Client APIs

| Constant | Method | Path |
|---|---|---|
| `POST_LOGOUT` | POST | `/api/v1/logout` |
| `GET_PRACTICE_PARAMS` | GET | `/api/v1/practice/params` |
| `GET_ACCOUNTS` | GET | `/api/v1/accounts` |
| `POST_ACCOUNT` | POST | `/api/v1/accounts` |
| `GET_ACCOUNT` | GET | `/api/v1/accounts/:id` |
| `GET_BALANCE` | GET | `/api/v1/accounts/:id/balance` |
| `GET_SUMMARY` | GET | `/api/v1/accounts/:id/summary` |
| `POST_DEPOSIT` | POST | `/api/v1/accounts/:id/deposit` |
| `POST_WITHDRAW` | POST | `/api/v1/accounts/:id/withdraw` |
| `POST_TRANSFER` | POST | `/api/v1/accounts/:id/transfer` |
| `POST_PAY_SERVICE` | POST | `/api/v1/accounts/:id/pay_service` |
| `GET_TRANSACTION` | GET | `/api/v1/accounts/:account_id/transactions` |
| `POST_TRANSACTION` | POST | `/api/v1/accounts/:account_id/transactions` |
| `GET_LOANS` | GET | `/api/v1/accounts/:account_id/loans` |
| `POST_LOAN` | POST | `/api/v1/accounts/:account_id/loans` |
| `GET_LOAN` | GET | `/api/v1/accounts/:account_id/loans/:id` |
| `POST_PAY_LOAN` | POST | `/api/v1/accounts/:account_id/loans/:id/pay` |
| `GET_INSTALLMENTS` | GET | `/api/v1/accounts/:account_id/loans/:id/installments` |
| `GET_RECIPIENTS` | GET | `/api/v1/recipients` |
| `POST_RECIPIENT` | POST | `/api/v1/recipients` |
| `DELETE_RECIPIENT` | DELETE | `/api/v1/recipients/:id` |
| `GET_RECIPIENTS_SEARCH` | GET | `/api/v1/recipients/search` |
| `GET_SERVICE` | GET | `/api/v1/services/:id` |
| `POST_ATM_DEPOSIT` | POST | `/api/v1/atm/accounts/:id/deposit` |
| `POST_ATM_WITHDRAW` | POST | `/api/v1/atm/accounts/:id/withdraw` |
| `GET_ATM_BALANCE` | GET | `/api/v1/atm/accounts/:id/balance` |
| `GET_ATM_STATEMENT` | GET | `/api/v1/atm/accounts/:id/statement` |
| `PUT_PROFILE` | PUT | `/api/v1/users/:id` |
| `PATH_PROFILE` | PATCH* | `/api/v1/users/:id` |
| `PUT_BASIC_AUTH_PASSWORD` | PUT | `/api/v1/users/:id/basic_auth_password` |
| `GET_PROFILE` | GET | `/api/v1/users/:id/profile` |
| `GET_ADDRESS` | GET | `/api/v1/users/:id/address` |
| `PUT_ADDRESS` | PUT | `/api/v1/users/:id/address` |
| `GET_API_KEYS` | GET | `/api/v1/users/:user_id/api_keys` |
| `POST_API_KEY` | POST | `/api/v1/users/:user_id/api_keys` |
| `DELETE_API_KEY` | DELETE | `/api/v1/users/:user_id/api_keys/:id` |
| `GET_FILE` | GET | `/api/v1/users/:id/files` |
| `POST_FILE` | POST | `/api/v1/users/:id/files` |
| `DELETE_FILE` | DELETE | `/api/v1/users/:id/files/:file_id` |

## Cashier APIs

| Constant | Method | Path |
|---|---|---|
| `POST_CASHIER_DEPOSIT` | POST | `/api/v1/manager/accounts/:account_id/deposit` |
| `POST_CASHIER_WITHDRAW` | POST | `/api/v1/manager/accounts/:account_id/withdraw` |

## Manager APIs

| Constant | Method | Path |
|---|---|---|
| `GET_CONTACTS` | GET | `/api/v1/contacts` |
| `POST_CONTACT` | POST | `/api/v1/contacts` |
| `GET_CONTACT` | GET | `/api/v1/contacts/:id` |
| `GET_MANAGER_REPORTS_OVERVIEW` | GET | `/api/v1/manager/reports/overview` |
| `GET_MANAGER_REPORTS_LOANS` | GET | `/api/v1/manager/reports/loans` |
| `GET_MANAGER_REPORTS_ACCOUNTS_ACTIVITY` | GET | `/api/v1/manager/reports/accounts_activity` |
| `GET_LOGINS` | GET | `/api/v1/manager/logins` |
| `GET_LOGIN_DOWNLOAD` | GET | `/api/v1/manager/logins/download` |
| `GET_USERS` | GET | `/api/v1/manager/users` |
| `GET_USER` | GET | `/api/v1/manager/users/:id` |
| `POST_CANCEL_LOAN` | POST | `/api/v1/manager/loans/:id/cancel` |
| `POST_LOAN_PREVIEW` | POST | `/api/v1/manager/accounts/:account_id/loans/preview` |
| `POST_LOANS` | POST | `/api/v1/manager/accounts/:account_id/loans` |
| `GET_ACCOUNT_SUMMARY` | GET | `/api/v1/manager/accounts/:account_id/summary` |
| `GET_INSTALLMENTS_` | GET | `/api/v1/manager/accounts/:account_id/loans/:loan_id/installments` |
| `GET_INSTALLMENTS_SUMMARY` | GET | `/api/v1/manager/accounts/:account_id/loans/:loan_id/installments/summary` |
| `GET_INSTALLMENTS_DOWNLOAD` | GET | `/api/v1/manager/accounts/:account_id/loans/:loan_id/installments/download` |
| `GET_OPERATIONS` | GET | `/api/v1/manager/operations` |
| `GET_DOWNLOAD_OPERATIONS` | GET | `/api/v1/manager/operations/download` |
| `POST_PAY_LOAN_GESTION` | POST | `/api/v1/manager/accounts/:account_id/loans/:loan_id/pay` |

## Admin APIs

| Constant | Method | Path |
|---|---|---|
| `POST_ADMIN_USER` | POST | `/api/v1/manager/users` |
| `GET_ADMIN_USER` | GET | `/api/v1/manager/users/:id` |
| `PATCH_ADMIN_USER` | PATCH | `/api/v1/manager/users/:id` |
| `PATCH_ADMIN_USER_BLOCK` | PATCH | `/api/v1/manager/users/:id/block` |
| `PATCH_ADMIN_USER_UNBLOCK` | PATCH | `/api/v1/manager/users/:id/unblock` |
| `PATCH_ADMIN_USER_DELETE` | PATCH | `/api/v1/manager/users/:id/deactivate` |
| `DELETE_ADMIN_USER` | DELETE | `/api/v1/manager/users/:id` |

---

# Suggested test scenarios

## 1. Successful sign-in by role

Create independent tests for the customer and Admin accounts:

1. Send `POST_LOGIN` with the test credentials for the corresponding role and the request format accepted by the service.
2. Verify the observed successful status (HTTP `200` on the local instance).
3. Validate `message`, `token`, `user`, and `account` against the verified response; verify the expected role and account number.
4. Keep the token in memory for tests that need authentication; do not write it to logs or artifacts.

## 2. Invalid sign-in and logout

- Test invalid credentials, an unknown account, an empty PIN, and empty fields.
- Assert rejection and lack of authentication according to the actual contract; do not assert an unverified message or status code.
- With a valid sign-in, call `POST_LOGOUT` if applicable to the session mechanism and verify that the session/token no longer permits protected operations according to the implemented behavior.

## 3. Public read APIs

- `GET_CURRENCY_RATES`: test the default query and parameters only if the handler supports them; validate the observed response shape and types.
- `GET_SERVICES`: verify the structure of the service list used by the UI.
- For `POST_REGISTER`, test validation and account creation only in an isolated environment with unique email/data. Capture the ID and delete the user only if a safe, approved cleanup strategy exists.

## 4. Client queries

Using Client sign-in and real authentication:

- Query `GET_ACCOUNTS`, `GET_ACCOUNT`, `GET_BALANCE`, and `GET_SUMMARY`.
- Query transactions (`GET_TRANSACTION`), loans (`GET_LOANS`, `GET_LOAN`), and installments (`GET_INSTALLMENTS`).
- Query recipients (`GET_RECIPIENTS`, `GET_RECIPIENTS_SEARCH`), services (`GET_SERVICE`), ATM status (`GET_ATM_BALANCE`, `GET_ATM_STATEMENT`), profile/address (`GET_PROFILE`, `GET_ADDRESS`), API keys (`GET_API_KEYS`), and files (`GET_FILE`).
- Use IDs returned by the API or prepared data; do not assume fixed IDs, balances, amounts, result counts, or static content.
- Test nonexistent IDs and access to other users' resources only if the environment and policy allow it; validate the response according to the observed contract.

## 5. Client operations (disposable data only)

In an isolated, restorable environment, cover:

- `POST_ACCOUNT`, `POST_DEPOSIT`, `POST_WITHDRAW`, `POST_TRANSFER`, and `POST_PAY_SERVICE`.
- `POST_TRANSACTION`, `POST_LOAN`, and `POST_PAY_LOAN`.
- `POST_RECIPIENT` and its cleanup with `DELETE_RECIPIENT`.
- ATM operations `POST_ATM_DEPOSIT` and `POST_ATM_WITHDRAW`.
- Profile, basic PIN/password, and address updates (`PUT_PROFILE`, `PATH_PROFILE`, `PUT_BASIC_AUTH_PASSWORD`, `PUT_ADDRESS`).
- API key management (`POST_API_KEY`, `DELETE_API_KEY`) and files (`POST_FILE`, `DELETE_FILE`).

For each operation, verify input validation, authorization, result, and effects in subsequent queries when the system allows it. Do not use shared accounts to test operations that change balances, loans, identity, or files.

## 6. Cashier

- Test `POST_CASHIER_DEPOSIT` and `POST_CASHIER_WITHDRAW` only with an account/role prepared for the test environment.
- Do not assume the test Customer or Admin accounts are Cashier accounts.
- Verify role authorization and financial effects only with isolated data.

## 7. Manager

- Queries: contacts (`GET_CONTACTS`, `GET_CONTACT`), reports (`GET_MANAGER_REPORTS_OVERVIEW`, `GET_MANAGER_REPORTS_LOANS`, `GET_MANAGER_REPORTS_ACCOUNTS_ACTIVITY`), logins (`GET_LOGINS`, `GET_LOGIN_DOWNLOAD`), users (`GET_USERS`, `GET_USER`), account summary, installments, and downloads (`GET_ACCOUNT_SUMMARY`, `GET_INSTALLMENTS_`, `GET_INSTALLMENTS_SUMMARY`, `GET_INSTALLMENTS_DOWNLOAD`), and operations (`GET_OPERATIONS`, `GET_DOWNLOAD_OPERATIONS`).
- Writes: `POST_CONTACT`, `POST_LOAN_PREVIEW`, `POST_LOANS`, `POST_CANCEL_LOAN`, and `POST_PAY_LOAN_GESTION`.
- For downloads, validate status, headers, and content against the actual format; do not assume CSV/PDF/binary in advance.
- Run writes only in an isolated environment. Do not cancel or pay loans using shared data.

## 8. Admin

- Verify user endpoints: create (`POST_ADMIN_USER`), read (`GET_ADMIN_USER`), edit (`PATCH_ADMIN_USER`), block/unblock, deactivate, and delete.
- Use only a test user created for the run. Never block, deactivate, or delete the provided accounts or pre-existing data.
- Verify that Customer does not gain administrative privileges and that Admin can access only the functions allowed by the actual policy.
- Clean up only records created by the test; do not delete data unless the resource identity is confirmed.

## 9. Data-driven sign-in tests

Read cases from one of these files:

- `testdata/angelfire_logindata.csv`
- `testdata/angelfire_logindata.json`
- `testdata/angelfire_logindata.xlsx`

Fields: `testName`, `accountNumber`, `pin`, `expected` (`success` or `failure`); `role` may be added to verify authorization. Create an independent case per row, preserve empty/whitespace values as provided, and never include the PIN in test names or output. For `success`, use only accounts confirmed in this document. Do not accept other rows marked `success` without first verifying their credentials in the environment.

## Expected result

Tests represent the AngelFire endpoints defined in `routes.ts`, validate real responses without imposing invented contracts, and do not alter shared accounts or data.
