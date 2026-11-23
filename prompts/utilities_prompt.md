# AngelFire Utilities — Prompts

**Destination folder:** `utils/`<br>
**System:** AngelFire, a digital banking demo<br>
**Base URL:** `http://localhost:3001`<br>
**API routes:** `api/endpoints/routes.ts`

Use these prompts to generate or update small utilities for the Playwright + TypeScript framework. Utilities must correspond to AngelFire's actual workflows.

## Common rules

- Create each requested TypeScript file under `utils/`.
- Reuse dependencies already present in `package.json`; do not install new packages.
- Keep the methods and structures specified for the requested file. Do not add unrelated functionality.
- Do not store PINs, tokens, passwords, or other secrets in source code, prompts, test titles, or logs.
- Read test credentials from environment variables; do not assume a randomly generated account number exists or is valid.
- Use local test accounts configured in `.env`; do not write literal account numbers or PINs in prompts, source code, titles, logs, or reports.
- Local roles: `admin`, `cashier`, `customer-service`, and `client`.
- Do not assume accounts exist in another environment or print their values.
- Do not invent payloads, fields, HTTP methods, statuses, or permissions that have not been confirmed in the application or API.
- Do not create files other than those requested. If a file is requested, return its complete source code.

---

# 1. Create `helper.ts`

## Prompt

Create or update `utils/helper.ts`. Export a `Helper` class with exactly these static methods:

### 1.1 `getLoginDetails(role: 'admin' | 'cashier' | 'customer-service' | 'client')`

- Load environment variables using the existing `dotenv` dependency.
- For `admin`, read:
  - `ANGELFIRE_ADMIN_ACCOUNT_NUMBER`
  - `ANGELFIRE_ADMIN_PIN`
- For `cashier`, read:
  - `ANGELFIRE_CASHIER_ACCOUNT_NUMBER`
  - `ANGELFIRE_CASHIER_PIN`
- For `customer-service`, read:
  - `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER`
  - `ANGELFIRE_CUSTOMER_SERVICE_PIN`
- For `client`, read:
  - `ANGELFIRE_CLIENT_ACCOUNT_NUMBER`
  - `ANGELFIRE_CLIENT_PIN`
- Return `{ accountNumber, pin }` with the values read.
- If a required variable is missing, throw an error identifying the missing variable's name, but never its value.
- Do not hardcode credentials or display them in logs.
- Read values from `.env`; do not hardcode them in source code or prompts.

### 1.2 `replaceRouteParams(route: string, params?: Record<string, string | number>): string`

- Replace named parameters in a `Routes` path, such as `:account_id`, with the corresponding value from `params`.
- Encode each value with `encodeURIComponent`.
- Leave routes without parameters unchanged.
- If a required route parameter is missing, throw a clear error that names the parameter.
- Do not add the host; the function returns only the path, for example `/api/v1/accounts/95`.
- Do not import or duplicate the `Routes` object; the caller provides the route constant.

## Expected result

`utils/helper.ts` exports `Helper` with a safe role-based credential reader and a route-parameter replacer for paths defined in `api/endpoints/routes.ts`. It must not include commerce functions, product prices, or fixed credentials.

---

# 2. Create `dataGenerator.ts`

## Prompt

Create or update `utils/dataGenerator.ts` using the installed `@faker-js/faker` dependency, imported from `@faker-js/faker`. Export a `RandomDataUtil` class.

Implement exactly these static methods to generate non-sensitive test data:

### Personal registration data

- `getFirstName(): string`
- `getLastName(): string`
- `getFullName(): string`
- `getEmail(): string` — generate a unique address to avoid collisions between records.
- `getPhoneNumber(): string` — generate test data compatible with the phone format shown in AngelFire, without claiming the number belongs to a real person.
- `getDateOfBirth(): string` — return `YYYY-MM-DD` for an adult.

### Amount and PIN data for test forms

- `getAmount(min?: number, max?: number): number` — a positive value in the requested range, with two decimal places.
- `getPin(): string` — a random four-digit PIN for a test registration.
- `getIncorrectPin(validPin: string): string` — a four-digit PIN different from `validPin` for a negative scenario.

### Registration form data

- `generateRegistrationFormData()` must return test values for the fields observed in the registration personal-details step: `first_name`, `last_name`, `email`, `phone`, `date_of_birth`, and `pin`.
- The email must be unique.
- The registration PIN must contain four digits. Generating it does not mean the account already exists or can sign in.
- Do not invent address fields or API payload properties that have not been confirmed in the registration form/handler.

Use `RandomDataUtil`'s internal methods to avoid duplicating logic. `getIncorrectPin()` must return a value different from the supplied PIN. Do not generate valid account numbers, tokens, real passwords, balances, or card data. For successful sign-in, use only externally configured test accounts.

## Expected result

`utils/dataGenerator.ts` generates AngelFire-specific person and form data without payloads from other domains or fixed secrets.

---

# 3. Create `dbClient.ts`

## Prompt

Create `utils/dbClient.ts` using `mysql2` and `dotenv`, which are already present in the project.

Export one asynchronous function:

`executeQuery(sql: string, params?: unknown[])`

The function must:

1. Load environment configuration with `dotenv`.
2. Read `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
3. Convert `DB_PORT` to a number if it is defined.
4. Create a MySQL connection with `mysql2/promise`.
5. Execute parameterized SQL with `connection.execute(sql, params)`.
6. Close the connection before the call completes, even if the query fails.
7. Return the query result.

Use one connection per call. Do not create pools, transactions, retries, business queries, migrations, or default credentials. Do not log SQL with sensitive parameters or catch errors to hide them.

## Expected result

`utils/dbClient.ts` exports `executeQuery()` for parameterized queries against the externally configured database.

---

# 4. Create `DataReader.ts`

## Prompt

Create `utils/DataReader.ts` using `fs`, `csv-parse/sync`, and `xlsx`, which are available in the project. Export a `DataProvider` class with exactly three static methods:

### 4.1 `readJson(filePath: string)`

- Read the file as UTF-8.
- Parse it with `JSON.parse()` and return the result.

### 4.2 `readCsv(filePath: string)`

- Read the CSV file.
- Parse it with `parse()` from `csv-parse/sync`, using `columns: true` and `skip_empty_lines: true`.
- Return rows as objects. For data-driven sign-in, preserve the column names `testName`, `accountNumber`, `pin`, and `expected`, as well as empty values as they appear in the file.

### 4.3 `readExcel(filePath: string)`

- Open the workbook with `XLSX.readFile(filePath)` and use the first worksheet.
- Read rows with `XLSX.utils.sheet_to_json(worksheet, { header: 1 })`.
- Use the first row as headers and return the remaining rows as objects with those column names, so the data format matches JSON/CSV.
- Do not convert an empty PIN to `0`, `null`, or a placeholder value.

Do not add other file formats, worksheet options, logging, or transformations that change test data.

## Expected result

`utils/DataReader.ts` exports `DataProvider` for reading JSON, CSV, and Excel while preserving AngelFire sign-in data fields.

---

## Final criteria

- Keep exactly the requested file, class, function, and method names.
- Do not include valid credentials or secrets directly in generated files.
- Use `Routes` as the source of paths; `Helper.replaceRouteParams()` only fills placeholders and does not invent endpoints.
- Do not generate or run real financial operations in utilities.
- Required configuration errors must be explicit and must not reveal secrets.
- Keep the TypeScript strict and readable for the automation team.
