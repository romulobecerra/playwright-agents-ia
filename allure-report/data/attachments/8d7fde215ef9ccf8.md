# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\adminCustomerLifecycle.spec.ts >> Admin customer user lifecycle @master @isolated @admin @web
- Location: tests\web\adminCustomerLifecycle.spec.ts:29:1

# Error details

```
Test timeout of 30000ms exceeded while setting up "loginPage".
```

```
Error: page.goto: Target page, context or browser has been closed
Call log:
  - navigating to "http://localhost:3001/angelfire/login.html", waiting until "load"

```

# Test source

```ts
  1  | import dotenv from 'dotenv';
  2  | import { test as base, expect } from '@playwright/test';
  3  | import { AdminUsersPage } from '../pages/AdminUsersPage';
  4  | import { ClientOperationsPage } from '../pages/ClientOperationsPage';
  5  | import { DashboardPage } from '../pages/DashboardPage';
  6  | import { LoginPage } from '../pages/LoginPage';
  7  | import { autoAcceptDialogs as registerDialogHandler } from '../utils/dialogHandler';
  8  | 
  9  | dotenv.config();
  10 | 
  11 | const APP_URL = process.env.WEB_APP_URL?.trim()
  12 |   || 'http://localhost:3001/angelfire/login.html';
  13 | 
  14 | type PageFixtures = {
  15 |   adminUsersPage: AdminUsersPage;
  16 |   loginPage: LoginPage;
  17 |   dashboardPage: DashboardPage;
  18 |   clientOperationsPage: ClientOperationsPage;
  19 |   autoAcceptDialogs: () => Promise<() => Promise<void>>;
  20 | };
  21 | 
  22 | export const test = base.extend<PageFixtures>({
  23 |   adminUsersPage: async ({ page }, use) => {
  24 |     await use(new AdminUsersPage(page));
  25 |   },
  26 |   loginPage: async ({ page }, use) => {
> 27 |     await page.goto(APP_URL);
     |                ^ Error: page.goto: Target page, context or browser has been closed
  28 |     await use(new LoginPage(page));
  29 |   },
  30 |   dashboardPage: async ({ page }, use) => {
  31 |     await use(new DashboardPage(page));
  32 |   },
  33 |   clientOperationsPage: async ({ page }, use) => {
  34 |     await use(new ClientOperationsPage(page));
  35 |   },
  36 |   autoAcceptDialogs: async ({ page }, use) => {
  37 |     await use(() => registerDialogHandler(page));
  38 |   },
  39 | });
  40 | 
  41 | test.afterEach(async ({ page, context }) => {
  42 |   if (!page.isClosed()) {
  43 |     await page.close();
  44 |   }
  45 |   await context.close();
  46 | });
  47 | 
  48 | export { expect };
  49 | 
```