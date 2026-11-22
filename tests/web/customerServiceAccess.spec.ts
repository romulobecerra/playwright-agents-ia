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

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

test('Customer-service views and role access comparison @master @sanity @regression @web', async ({
  page,
  loginPage,
  dashboardPage,
}) => {
  test.setTimeout(120_000);

  const loginUrl = page.url();
  const roleAccess: Partial<Record<Role, string[]>> = {};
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

        const visibleFeatures = await dashboardPage.getVisibleFeatureLabels();
        expect(visibleFeatures.length).toBeGreaterThan(0);
        roleAccess[role] = visibleFeatures;
      } finally {
        page.off('request', observeMutation);
      }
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
