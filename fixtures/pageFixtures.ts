import { test as base, expect } from '@playwright/test';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { ClientOperationsPage } from '../pages/ClientOperationsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { autoAcceptDialogs as registerDialogHandler } from '../utils/dialogHandler';
import { loadEnvironment } from '../utils/loadEnvironment';

loadEnvironment();

const configuredAppUrl = process.env.WEB_APP_URL?.trim();
const APP_URL = configuredAppUrl
  ? new URL('/angelfire/login.html', configuredAppUrl).toString()
  : 'http://localhost:3001/angelfire/login.html';

type PageFixtures = {
  adminUsersPage: AdminUsersPage;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  clientOperationsPage: ClientOperationsPage;
  autoAcceptDialogs: () => Promise<() => Promise<void>>;
};

export const test = base.extend<PageFixtures>({
  adminUsersPage: async ({ page }, use) => {
    await use(new AdminUsersPage(page));
  },
  loginPage: async ({ page }, use) => {
    await page.goto(APP_URL);
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  clientOperationsPage: async ({ page }, use) => {
    await use(new ClientOperationsPage(page));
  },
  autoAcceptDialogs: async ({ page }, use) => {
    await use(() => registerDialogHandler(page));
  },
});

test.afterEach(async ({ page, context }) => {
  if (!page.isClosed()) {
    await page.close();
  }
  await context.close();
});

export { expect };
