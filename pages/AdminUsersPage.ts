import { Locator, Page } from '@playwright/test';
import { Routes } from '../api/endpoints/routes';
import { Helper } from '../utils/helper';

export type AdminUserFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pin: string;
};

export type AdminUserSummary = {
  accountNumber: string;
  role: string;
};

export class AdminUsersPage {
  private readonly page: Page;

  // Locators
  private readonly createUserButton: Locator;
  private readonly createUserForm: Locator;
  private readonly userRoleSelector: Locator;
  private readonly usersTable: Locator;
  private readonly usersPerPageSelector: Locator;
  private readonly refreshUsersButton: Locator;
  private readonly usersPageInfo: Locator;
  private readonly nextUsersPageButton: Locator;
  private readonly previousUsersPageButton: Locator;
  private readonly adminViewButton: Locator;
  private readonly adminView: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.createUserButton = page.getByRole('button', {
      name: 'Crear usuario',
      exact: true,
    });
    this.createUserForm = page.locator('#adminCreateUserForm');
    this.userRoleSelector = page.locator('#adminRole');
    this.usersTable = page
      .locator('section.panel.table-panel')
      .filter({ has: page.getByRole('heading', { name: 'Usuarios del sistema', exact: true }) })
      .getByRole('table');
    this.usersPerPageSelector = page.locator('#adminUsersPerPage');
    this.refreshUsersButton = page.getByRole('button', {
      name: 'Actualizar panel admin',
      exact: true,
    });
    this.usersPageInfo = page.locator('#adminUsersPageInfo');
    this.nextUsersPageButton = page.locator('#adminUsersNextPageBtn');
    this.previousUsersPageButton = page.locator('#adminUsersPrevPageBtn');
    this.adminViewButton = page.getByRole('button', { name: 'Vista admin', exact: true });
    this.adminView = page.locator('#adminView');
  }

  /**
   * Opens the admin user creation form.
   */
  async openAdminView(): Promise<void> {
    if (await this.adminViewButton.isVisible()) {
      await this.adminViewButton.click();
    }
    await this.adminView.waitFor({ state: 'visible' });
    await this.page.waitForFunction(() => {
      const adminView = document.querySelector('#adminView');
      const clientView = document.querySelector('#clientView');
      return Boolean(adminView?.getBoundingClientRect().height)
        && clientView?.getBoundingClientRect().height === 0;
    });
  }

  async openCreateUserForm(): Promise<void> {
    await this.openAdminView();
    if (!(await this.createUserForm.isVisible())) {
      await this.createUserButton.click();
    }

    await this.createUserForm.waitFor({ state: 'visible' });
  }

  /**
   * Checks whether the form offers the requested user role.
   * @param role - Role value shown in the selector
   * @returns Promise<boolean> - true if the role option exists
   */
  async hasRoleOption(role: string): Promise<boolean> {
    return this.userRoleSelector.locator('option').evaluateAll(
      (options, expectedRole) => options.some(
        option => option instanceof HTMLOptionElement && option.value === expectedRole,
      ),
      role,
    );
  }

  /**
   * Creates a customer through the visible admin form.
   * @param user - Synthetic user data for this test
   */
  async createCustomerUser(user: AdminUserFormData): Promise<void> {
    await this.createUserForm.locator('#adminFirstName').fill(user.firstName);
    await this.createUserForm.locator('#adminLastName').fill(user.lastName);
    await this.createUserForm.locator('#adminEmail').fill(user.email);
    await this.createUserForm.locator('#adminPhone').fill(user.phone);
    await this.createUserForm.locator('#adminPin').fill(user.pin);
    await this.userRoleSelector.selectOption('customer');

    const responsePromise = this.page.waitForResponse(response => (
      response.request().method() === 'POST'
      && new URL(response.url()).pathname === Routes.POST_ADMIN_USER
    ), { timeout: 15_000 });

    await this.createUserForm.getByRole('button', {
      name: 'Crear usuario',
      exact: true,
    }).click();

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Admin user creation failed with HTTP ${response.status()}.`);
    }
  }

  /**
   * Refreshes the admin user list.
   */
  async refreshUserList(): Promise<void> {
    const responsePromise = this.page.waitForResponse(response => (
      response.request().method() === 'GET'
      && new URL(response.url()).pathname === Routes.GET_USERS
    ));

    await this.refreshUsersButton.click();

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Admin user refresh failed with HTTP ${response.status()}.`);
    }
    await this.waitForAdminTableSettled();
  }

  /**
   * Sets the user-list page size and waits for the UI refresh.
   * @param pageSize - Number of users shown per page
   */
  async setUsersPerPage(pageSize: 10 | 20 | 50): Promise<void> {
    if (await this.usersPerPageSelector.inputValue() === String(pageSize)) {
      return;
    }

    const responsePromise = this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET'
        && url.pathname === Routes.GET_USERS
        && url.searchParams.get('page') === '1'
        && url.searchParams.get('per_page') === String(pageSize);
    });

    await this.usersPerPageSelector.selectOption(String(pageSize));

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Admin user page-size update failed with HTTP ${response.status()}.`);
    }

    await this.page.waitForFunction(() => (
      document.getElementById('adminUsersPageInfo')?.textContent?.split('/')[0]?.trim() === '1'
    ));
    await this.waitForAdminTableSettled();
  }

  /**
   * Finds a user by the unique email generated for this test.
   * @param email - Synthetic test-user email
   * @returns Promise<AdminUserSummary | undefined> - account number and role, if found uniquely
   */
  async findUserByEmail(email: string): Promise<AdminUserSummary | undefined> {
    const row = await this.findUserRowByCellValue(2, email);
    if (!row) {
      return undefined;
    }

    return this.getUserSummary(row);
  }

  /**
   * Finds a user by the account number shown in the admin table.
   * @param accountNumber - Account number captured from the created user
   * @returns Promise<AdminUserSummary | undefined> - account number and role, if found uniquely
   */
  async findUserByAccountNumber(
    accountNumber: string,
  ): Promise<AdminUserSummary | undefined> {
    const row = await this.findUserRowByCellValue(3, accountNumber);
    if (!row) {
      return undefined;
    }

    return this.getUserSummary(row);
  }

  private async getUserSummary(row: Locator): Promise<AdminUserSummary> {
    const cells = await row.getByRole('cell').allInnerTexts();
    if (cells.length < 5) {
      throw new Error('Admin user row does not contain the expected account and role columns.');
    }

    return {
      accountNumber: cells[3].trim(),
      role: cells[4].trim(),
    };
  }

  /**
   * Deletes the uniquely identified test user through the admin table.
   * @param email - Synthetic test-user email
   */
  async deleteUserByEmail(email: string): Promise<void> {
    await this.deleteUserByCellValue(2, email);
  }

  /**
   * Deletes a user identified by the account number shown in the admin table.
   * @param accountNumber - Account number captured from the created user
   */
  async deleteUserByAccountNumber(accountNumber: string): Promise<void> {
    await this.deleteUserByCellValue(3, accountNumber);
  }

  private async deleteUserByCellValue(
    columnIndex: number,
    value: string,
  ): Promise<void> {
    const row = await this.findUserRowByCellValue(columnIndex, value);
    if (!row) {
      throw new Error('The uniquely identified test user was not found for deletion.');
    }

    const rows = await this.getCurrentPageUserRowsByCellValue(columnIndex, value);
    if (rows.length !== 1) {
      throw new Error('Refusing to delete because the test-user identity is not unique.');
    }

    const userId = (await rows[0].getByRole('cell').first().innerText()).trim();
    const deleteRoute = Helper.replaceRouteParams(Routes.DELETE_ADMIN_USER, { id: userId });
    const responsePromise = this.page.waitForResponse(response => (
      response.request().method() === 'DELETE'
      && new URL(response.url()).pathname === deleteRoute
    ));

    await rows[0].getByRole('button', { name: 'Eliminar', exact: true }).click();

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Admin user deletion failed with HTTP ${response.status()}.`);
    }
  }

  /**
   * Counts exact test-user rows across the admin table pages.
   * @param email - Synthetic test-user email
   * @returns Promise<number> - number of matching user rows
   */
  async countUsersByEmail(email: string): Promise<number> {
    return this.countUsersByCellValue(2, email);
  }

  /**
   * Counts exact account-number rows across the admin table pages.
   * @param accountNumber - Account number captured from the created user
   * @returns Promise<number> - number of matching user rows
   */
  async countUsersByAccountNumber(accountNumber: string): Promise<number> {
    return this.countUsersByCellValue(3, accountNumber);
  }

  private async countUsersByCellValue(
    columnIndex: number,
    value: string,
  ): Promise<number> {
    let count = 0;
    await this.goToFirstUsersPage();
    while (true) {
      const currentPageCount = (
        await this.getCurrentPageUserRowsByCellValue(columnIndex, value)
      ).length;
      count += currentPageCount;
      const { currentPage, totalPages } = await this.getUsersPageInfo();
      if (count > 1 || currentPage >= totalPages) {
        return count;
      }

      await this.goToUsersPage(currentPage + 1, this.nextUsersPageButton);
    }
  }

  private async getCurrentPageUserRowsByCellValue(
    columnIndex: number,
    value: string,
  ): Promise<Locator[]> {
    const rows = await this.usersTable.locator('tbody tr').all();
    const matchingRows: Locator[] = [];

    for (const row of rows) {
      const cells = await row.getByRole('cell').all();
      if (
        cells.length > columnIndex
        && (await cells[columnIndex].innerText()).trim().toLowerCase() === value.trim().toLowerCase()
      ) {
        matchingRows.push(row);
      }
    }

    return matchingRows;
  }

  private async findUserRowByCellValue(
    columnIndex: number,
    value: string,
  ): Promise<Locator | undefined> {
    await this.goToFirstUsersPage();

    while (true) {
      const rows = await this.getCurrentPageUserRowsByCellValue(columnIndex, value);
      if (rows.length > 1) {
        throw new Error('The test-user identity matches multiple admin records.');
      }
      if (rows.length === 1) {
        return rows[0];
      }
      const { currentPage, totalPages } = await this.getUsersPageInfo();
      if (currentPage >= totalPages) {
        return undefined;
      }

      await this.goToUsersPage(currentPage + 1, this.nextUsersPageButton);
    }
  }

  private async goToFirstUsersPage(): Promise<void> {
    while (!(await this.previousUsersPageButton.isDisabled())) {
      const { currentPage } = await this.getUsersPageInfo();
      await this.goToUsersPage(currentPage - 1, this.previousUsersPageButton);
    }
  }

  private async goToUsersPage(pageNumber: number, button: Locator): Promise<void> {
    const responsePromise = this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET'
        && url.pathname === Routes.GET_USERS
        && url.searchParams.get('page') === String(pageNumber);
    });

    await button.click();

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Admin user pagination failed with HTTP ${response.status()}.`);
    }

    await this.page.waitForFunction(expectedPage => {
      const currentPage = document
        .getElementById('adminUsersPageInfo')
        ?.textContent
        ?.split('/')[0]
        ?.trim();
      return currentPage === String(expectedPage);
    }, pageNumber);
    await this.waitForAdminTableSettled();
  }

  private async waitForAdminTableSettled(): Promise<void> {
    await this.usersTable.waitFor({ state: 'visible' });
    await this.usersPageInfo.waitFor({ state: 'visible' });
    await this.page.waitForFunction(() => {
      const pageInfo = document.getElementById('adminUsersPageInfo')?.textContent;
      const table = document.querySelector('section.panel.table-panel table');
      return Boolean(pageInfo?.includes('/')) && Boolean(table?.querySelector('tbody'));
    });
  }

  private async getUsersPageInfo(): Promise<{ currentPage: number; totalPages: number }> {
    const pageInfo = (await this.usersPageInfo.innerText()).split('/');
    const currentPage = Number(pageInfo[0]?.trim());
    const totalPages = Number(pageInfo[1]?.trim());
    if (!Number.isInteger(currentPage) || !Number.isInteger(totalPages)) {
      throw new Error('Admin user pagination state is invalid.');
    }

    return { currentPage, totalPages };
  }
}
