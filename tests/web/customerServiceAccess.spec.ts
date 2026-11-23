/**
 * Test Case: Customer-service views and role access comparison
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Sign in as Customer-service and inspect visible functions
 * 2) Compare visible functions for Client, Cashier, and Admin
 * 3) Verify observation triggers no data-changing requests
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

const roles = ['customer-service', 'client', 'cashier', 'admin'] as const;
type Role = (typeof roles)[number];
const expectedRoleLabels: Record<Role, string> = {
  'customer-service': 'customer_service',
  client: 'customer',
  cashier: 'cashier',
  admin: 'admin',
};

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

test.use({ screenshot: 'off', video: 'off', trace: 'off' });

test('Customer-service views and role access comparison @master @sanity @regression @web', async ({
  page,
  loginPage,
  dashboardPage,
  autoAcceptDialogs,
}) => {
  test.setTimeout(120_000);

  const loginUrl = page.url();
  const dashboardUrl = new URL('/angelfire/dashboard.html', loginUrl).toString();
  const roleAccess: Partial<Record<Role, {
    displayedRole: string;
    visibleFeatures: string[];
    contactsSectionVisible: boolean;
  }>> = {};
  const observedMutationMethods: string[] = [];

  for (const [index, role] of roles.entries()) {
    await test.step(`${index + 1}) Inspect ${role} access`, async () => {
      if (index > 0) {
        await page.context().clearCookies();
        await page.evaluate(() => {
          localStorage.clear();
          sessionStorage.clear();
        });
        await page.goto(loginUrl);
      }

      const { accountNumber, pin } = Helper.getLoginDetails(role);
      const observeMutation = (request: { method(): string }): void => {
        if (!new URL(page.url()).pathname.endsWith('/dashboard.html')) {
          return;
        }

        const method = request.method().toUpperCase();
        if (mutatingMethods.has(method)) {
          observedMutationMethods.push(method);
        }
      };

      page.on('request', observeMutation);
      try {
        await loginPage.login(accountNumber, pin);
        expect(await dashboardPage.isDashboardVisible()).toBe(true);
        expect(await dashboardPage.hasVisibleIdentity()).toBe(true);
        expect(await dashboardPage.isRoleVisible(expectedRoleLabels[role])).toBe(true);

        const visibleFeatures = await dashboardPage.getVisibleFeatureLabels();
        expect(visibleFeatures.length).toBeGreaterThan(0);
        const displayedRole = await dashboardPage.getRoleLabel();
        const contactsSectionVisible = await dashboardPage.isContactsSectionVisible();
        roleAccess[role] = {
          displayedRole,
          visibleFeatures,
          contactsSectionVisible,
        };

        if (role === 'client') {
          expect(await dashboardPage.isClientViewVisible()).toBe(true);
          expect(await dashboardPage.isAdminViewVisible()).toBe(false);
          expect(await dashboardPage.isCashierViewVisible()).toBe(false);
          expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(false);
          expect(await dashboardPage.areClientSummaryAreasVisible()).toBe(true);
          expect(await dashboardPage.getClientTablePageSizeOptions('installments'))
            .toEqual(['10', '20', '50']);
          expect(await dashboardPage.getClientTablePageSizeOptions('transactions'))
            .toEqual(['10', '20', '50']);
        } else if (role === 'cashier') {
          expect(await dashboardPage.isCashierViewVisible()).toBe(true);
          expect(await dashboardPage.isClientViewVisible()).toBe(false);
          expect(await dashboardPage.isAdminViewVisible()).toBe(false);
          expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(false);
          const cashierFormsValidity = await dashboardPage.getCashierFormsValidity();
          expect(cashierFormsValidity.length).toBeGreaterThan(0);
          expect(cashierFormsValidity.every(isValid => !isValid)).toBe(true);
        } else if (role === 'customer-service') {
          expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(true);
          expect(await dashboardPage.isClientViewVisible()).toBe(false);
          expect(await dashboardPage.isAdminViewVisible()).toBe(false);
          expect(await dashboardPage.isCashierViewVisible()).toBe(false);
          expect(await dashboardPage.isCustomerServiceSearchVisible()).toBe(true);
        } else {
          expect(await dashboardPage.isAdminViewVisible()).toBe(true);
          expect(await dashboardPage.isClientViewVisible()).toBe(false);
          expect(await dashboardPage.isCashierViewVisible()).toBe(false);
          expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(false);
        }
      } finally {
        page.off('request', observeMutation);
      }

      const stopDialogHandling = await autoAcceptDialogs();
      try {
        await dashboardPage.logout();
      } finally {
        await stopDialogHandling();
      }

      await expect(page).toHaveURL(/\/angelfire\/(?:login\.html)?(?:\?.*)?$/);
      await page.goto(dashboardUrl);
      await expect(page).toHaveURL(/\/angelfire\/(?:login\.html)?(?:\?.*)?$/);
      expect(await dashboardPage.isDashboardVisible()).toBe(false);
    });
  }

  await test.step('5) Verify access observations did not trigger mutations', async () => {
    expect(observedMutationMethods).toEqual([]);
    expect(Object.keys(roleAccess).sort()).toEqual([...roles].sort());

    await test.info().attach('role-access-comparison.json', {
      body: JSON.stringify(roleAccess, null, 2),
      contentType: 'application/json',
    });
  });

  console.log('✅ Compared visible controls for all roles without submitting queries or transactions.');
});
