/**
 * Test Case: Independent role access and protected sign-out
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Sign in as each configured role and inspect its available functions
 * 2) Sign out and verify protected dashboard access is denied
 * 3) Confirm read-only inspection made no data changes
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

const roles = ['customer-service', 'client', 'cashier', 'admin'] as const;
type Role = (typeof roles)[number];
const expectedRoleLabels: Partial<Record<Role, string>> = {
  client: 'customer',
  cashier: 'cashier',
  admin: 'admin',
};

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

test.use({ screenshot: 'off', video: 'off', trace: 'off' });

for (const role of roles) {
  test(`${role} access, sign-out, and protected dashboard @master @sanity @regression @web`, async ({
    page,
    loginPage,
    dashboardPage,
    autoAcceptDialogs,
  }) => {
    const loginUrl = page.url();
    const dashboardUrl = new URL('/angelfire/dashboard.html', loginUrl).toString();
    const observedMutationMethods: string[] = [];
    const { accountNumber, pin } = Helper.getLoginDetails(role);

    await test.step('1) Sign in and verify the displayed identity and role', async () => {
      if (role === 'admin') {
        await loginPage.loginAsAdmin(accountNumber, pin);
      } else {
        await loginPage.login(accountNumber, pin);
      }

      await expect(page).toHaveURL(/\/angelfire\/dashboard\.html$/);
      expect(await dashboardPage.isDashboardVisible()).toBe(true);
      const expectedRole = expectedRoleLabels[role];
      if (expectedRole) {
        expect(await dashboardPage.isRoleVisible(expectedRole)).toBe(true);
      } else {
        expect(await dashboardPage.hasRecognizedRoleLabel()).toBe(true);
      }
    });

    const visibleFeatures = await dashboardPage.getVisibleFeatureLabels();
    const displayedRole = await dashboardPage.getRoleLabel();
    const contactsSectionVisible = await dashboardPage.isContactsSectionVisible();
    const observeMutation = (request: { method(): string }): void => {
      const method = request.method().toUpperCase();
      if (mutatingMethods.has(method)) {
        observedMutationMethods.push(method);
      }
    };
    page.on('request', observeMutation);

    await test.step('2) Verify role-specific functions without submitting forms', async () => {
      expect(visibleFeatures.length).toBeGreaterThan(0);

      if (role === 'client') {
        expect(await dashboardPage.isClientViewVisible()).toBe(true);
        expect(await dashboardPage.isAdminViewVisible()).toBe(false);
        expect(await dashboardPage.isCashierViewVisible()).toBe(false);
        expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(false);
        expect(contactsSectionVisible).toBe(false);
        expect(await dashboardPage.areClientSummaryAreasVisible()).toBe(true);
        expect(await dashboardPage.getClientTablePageSizeOptions('installments'))
          .toEqual(['10', '20', '50']);
        expect(await dashboardPage.getClientTablePageSizeOptions('transactions'))
          .toEqual(['10', '20', '50']);
      } else if (role === 'cashier') {
        expect(await dashboardPage.isClientViewVisible()).toBe(false);
        expect(visibleFeatures).toContain('Operar cuenta de usuario');
        expect(visibleFeatures).not.toContain('Crear usuario (admin)');
        expect(visibleFeatures).not.toContain('Originar prestamo (admin)');

        await dashboardPage.openCashierAccountOperations();
        expect(await dashboardPage.isCashierAccountOperationFormValid()).toBe(false);
        const { accountNumber: clientAccountNumber } = Helper.getLoginDetails('client');
        await dashboardPage.searchCashierTargetAccount(clientAccountNumber);
        expect(await dashboardPage.isCashierOperationAmountEnabled()).toBe(true);
        expect(await dashboardPage.isCashierOperationAmountValid('0')).toBe(false);

        const cashierOperationFeatures = await dashboardPage.getVisibleFeatureLabels();
        expect(cashierOperationFeatures).toEqual(expect.arrayContaining([
          'Depositar',
          'Retirar',
          'Pagar prestamo',
          'Pagar servicio',
          'Cancelar operacion',
        ]));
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
        expect(visibleFeatures).toEqual(expect.arrayContaining([
          'Crear usuario (admin)',
          'Originar prestamo (admin)',
          'Operar cuenta de usuario',
          'Eliminar usuario',
        ]));
      }
    });

    await dashboardPage.openClientView();
    expect(await dashboardPage.hasVisibleIdentity(accountNumber)).toBe(true);

    await test.step('3) Record available controls without exposing account data', async () => {
      await test.info().attach('role-access.json', {
        body: JSON.stringify({
          displayedRole,
          visibleFeatures,
          contactsSectionVisible,
        }, null, 2),
        contentType: 'application/json',
      });
    });

    await test.step('4) Sign out and verify direct dashboard access is protected', async () => {
      page.off('request', observeMutation);
      const stopDialogHandling = await autoAcceptDialogs();
      try {
        await dashboardPage.logout();
      } finally {
        await stopDialogHandling();
      }

      await expect(page).toHaveURL(/\/angelfire\/(?:login\.html)?(?:\?.*)?$/);
      await page.goto(dashboardUrl);
      await expect(page).toHaveURL(url => (
        url.pathname === '/angelfire/' || url.pathname === '/angelfire/login.html'
      ));
      expect(await dashboardPage.isDashboardVisible()).toBe(false);
    });

    await test.step('5) Verify read-only inspection triggered no mutations', async () => {
      expect(observedMutationMethods).toEqual([]);
    });

    console.log(`✅ Verified ${role} access and protected sign-out without data changes.`);
  });
}
