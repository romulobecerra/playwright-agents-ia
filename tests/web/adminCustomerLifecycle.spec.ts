/**
 * Test Case: Admin creates, verifies, and deletes a customer user
 *
 * Tags: @master @main @e2e @isolated @admin @web
 *
 * Steps:
 * 1) Sign in as Admin and verify customer creation is available
 * 2) Create a synthetic customer and capture its account number in memory
 * 3) Sign in as the customer, then log out
 * 4) Sign in as Admin and delete the exact test user
 */

import { test, expect } from '../../fixtures/pageFixtures';
import type { AdminUserFormData } from '../../pages/AdminUsersPage';
import { Helper } from '../../utils/helper';
import { RandomDataUtil } from '../../utils/dataGenerator';

test.use({
  screenshot: 'off',
  video: 'off',
  trace: 'off',
});
test.describe.configure({ mode: 'serial' });

const userMutationAuthorized = (
  process.env.ANGELFIRE_TEST_ENV_ISOLATED === 'true'
  && process.env.ANGELFIRE_TEST_USER_CLEANUP_AUTHORIZED === 'true'
);

test('Admin customer user lifecycle @master @main @e2e @isolated @admin @web', async ({
  page,
  autoAcceptDialogs,
  adminUsersPage,
  dashboardPage,
  loginPage,
}) => {
  test.skip(
    !userMutationAuthorized,
    'Requires an isolated test environment and explicit user-cleanup authorization.',
  );
  test.setTimeout(180_000);
  const stopAcceptingDialogs = await autoAcceptDialogs();

  const loginUrl = page.url();
  const adminCredentials = Helper.getLoginDetails('admin');
  let adminSignedIn = false;
  let customerEmail: string | undefined;
  let customerPin: string | undefined;
  let customerAccountNumber: string | undefined;
  let customerDeleted = false;

  const signInAsAdmin = async (): Promise<void> => {
    await page.goto(loginUrl);
    await loginPage.loginAsAdmin(adminCredentials.accountNumber, adminCredentials.pin);
    await dashboardPage.openAdminView();
    adminSignedIn = true;
  };

  const deleteTestUserIfPresent = async (): Promise<void> => {
    if (!customerEmail) {
      return;
    }
    if (!adminSignedIn) {
      await signInAsAdmin();
    }

    await adminUsersPage.setUsersPerPage(50);
    await adminUsersPage.refreshUserList();
    const matchingUsers = await adminUsersPage.countUsersByEmail(customerEmail);
    if (matchingUsers === 0) {
      customerDeleted = true;
      return;
    }
    if (matchingUsers !== 1) {
      throw new Error('Cleanup refused because the synthetic test user is not uniquely identified.');
    }

    await adminUsersPage.deleteUserByEmail(customerEmail);
    await adminUsersPage.refreshUserList();
    if (await adminUsersPage.countUsersByEmail(customerEmail) !== 0) {
      throw new Error('The synthetic test user remains in the admin user list after deletion.');
    }
    customerDeleted = true;
  };

  try {
    await test.step('1) Sign in as Admin and verify customer creation', async () => {
      await signInAsAdmin();
      await adminUsersPage.setUsersPerPage(50);
      await adminUsersPage.openCreateUserForm();
      expect(await adminUsersPage.hasRoleOption('customer')).toBe(true);
    });

    await test.step('2) Create and verify a synthetic customer', async () => {
      const generatedUser = RandomDataUtil.generateRegistrationFormData();
      const user: AdminUserFormData = {
        firstName: generatedUser.first_name,
        lastName: generatedUser.last_name,
        email: generatedUser.email,
        phone: generatedUser.phone,
        pin: generatedUser.pin,
      };
      customerEmail = user.email;
      customerPin = user.pin;

      await adminUsersPage.createCustomerUser(user);
      await adminUsersPage.refreshUserList();

      await expect.poll(
        () => adminUsersPage.countUsersByEmail(user.email),
        { timeout: 15_000 },
      ).toBe(1);

      const createdUser = await adminUsersPage.findUserByEmail(user.email);
      expect(createdUser?.role.toLowerCase()).toBe('customer');
      if (!createdUser?.accountNumber) {
        throw new Error('The created customer account number is missing from the admin user list.');
      }
      customerAccountNumber = createdUser.accountNumber;
    });

    await test.step('3) Sign in as the new customer and log out', async () => {
      if (!customerAccountNumber || !customerPin) {
        throw new Error('Customer login details were not captured in memory.');
      }

      adminSignedIn = false;
      await dashboardPage.logout();
      await page.goto(loginUrl);
      await loginPage.login(customerAccountNumber, customerPin);
      expect(await dashboardPage.isDashboardVisible()).toBe(true);
      expect(await dashboardPage.isRoleVisible('customer')).toBe(true);

      await dashboardPage.logout();
      await page.goto(new URL('/angelfire/dashboard.html', loginUrl).toString());
      await expect(page).toHaveURL(url => url.pathname === '/angelfire/');
    });

    await test.step('4) Sign in as Admin and delete the test customer', async () => {
      await signInAsAdmin();
      await adminUsersPage.setUsersPerPage(50);
      await adminUsersPage.refreshUserList();
      if (!customerAccountNumber) {
        throw new Error('Customer account number was not captured in memory.');
      }

      const matchingUsers = await adminUsersPage.countUsersByAccountNumber(
        customerAccountNumber,
      );
      expect(matchingUsers).toBe(1);

      const user = await adminUsersPage.findUserByAccountNumber(customerAccountNumber);
      expect(user?.role.toLowerCase()).toBe('customer');

      await adminUsersPage.deleteUserByAccountNumber(customerAccountNumber);
      await adminUsersPage.refreshUserList();
      expect(
        await adminUsersPage.countUsersByAccountNumber(customerAccountNumber),
      ).toBe(0);
      customerDeleted = true;
    });
  } finally {
    try {
      if (customerEmail && !customerDeleted) {
        await test.step('Cleanup: delete only the synthetic test customer', async () => {
          await deleteTestUserIfPresent();
        });
      }
    } finally {
      await stopAcceptingDialogs();
    }
  }

  console.log('✅ Created, authenticated, logged out, and deleted the isolated customer test user.');
});
