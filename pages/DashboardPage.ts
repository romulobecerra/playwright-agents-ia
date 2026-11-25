import { Locator, Page } from '@playwright/test';

export type DashboardTable = 'installments' | 'transactions';

export class DashboardPage {
  private readonly page: Page;

  // Locators
  private readonly visibleFeatures: Locator;
  private readonly logoutButton: Locator;
  private readonly roleLabel: Locator;
  private readonly accountNumberValue: Locator;
  private readonly userNameValue: Locator;
  private readonly clientView: Locator;
  private readonly adminView: Locator;
  private readonly cashierView: Locator;
  private readonly customerServiceView: Locator;
  private readonly contactsSection: Locator;
  private readonly customerServiceSearchForm: Locator;
  private readonly pendingPageSize: Locator;
  private readonly transactionPageSize: Locator;
  private readonly clientViewButton: Locator;
  private readonly cashierViewButton: Locator;
  private readonly adminViewButton: Locator;
  private readonly cashierOperationsButton: Locator;
  private readonly cashierOperationsForm: Locator;
  private readonly cashierAccountNumberInput: Locator;
  private readonly cashierFindAccountButton: Locator;
  private readonly cashierOperationAmount: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.visibleFeatures = page.locator(
      'a:visible, button:visible, [role="tab"]:visible, input:visible, select:visible, textarea:visible',
    );
    this.logoutButton = page.getByRole('button', { name: 'Cerrar sesion', exact: true });
    this.roleLabel = page.locator('#statusRole');
    this.accountNumberValue = page.locator('#accountNumberValue');
    this.userNameValue = page.locator('#userNameValue');
    this.clientView = page.locator('#clientView');
    this.adminView = page.locator('#adminView');
    this.cashierView = page.locator('#cashierView');
    this.customerServiceView = page.locator('#customerServiceView');
    this.contactsSection = page.locator('.contacts-panel');
    this.customerServiceSearchForm = page.locator('#customerServiceSearchForm');
    this.pendingPageSize = page.locator('#pendingInstallmentsPerPage');
    this.transactionPageSize = page.locator('#txPerPage');
    this.clientViewButton = page.getByRole('button', { name: 'Vista cliente', exact: true });
    this.cashierViewButton = page.getByRole('button', { name: 'Vista cajero', exact: true });
    this.adminViewButton = page.getByRole('button', { name: 'Vista admin', exact: true });
    this.cashierOperationsButton = page.getByRole('button', {
      name: 'Operar cuenta de usuario',
      exact: true,
    });
    this.cashierOperationsForm = page.locator('#adminAccountOpsForm');
    this.cashierAccountNumberInput = page.locator('#adminTargetAccountId');
    this.cashierFindAccountButton = page.getByRole('button', {
      name: 'Buscar cuenta',
      exact: true,
    });
    this.cashierOperationAmount = page.locator('#adminTargetAmount');
  }

  /**
   * Checks whether an authenticated dashboard role label is visible.
   * @returns Promise<boolean> - true if the dashboard is visible
   */
  async isDashboardVisible(): Promise<boolean> {
    return this.roleLabel.isVisible();
  }

  /**
   * Returns visible interface labels without reading field values or customer data.
   * @returns Promise<string[]> - visible control labels
   */
  async getVisibleFeatureLabels(): Promise<string[]> {
    return this.visibleFeatures.evaluateAll(elements => {
      const labels = elements.map(element => {
        const accessibleName = element.getAttribute('aria-label')?.trim();
        if (accessibleName) {
          return accessibleName;
        }

        if (
          element instanceof HTMLInputElement
          || element instanceof HTMLSelectElement
          || element instanceof HTMLTextAreaElement
        ) {
          const label = Array.from(element.labels ?? [])
            .map(item => item.textContent?.trim() ?? '')
            .filter(Boolean)
            .join(' ');

          return label || element.getAttribute('placeholder')?.trim() || element.title.trim();
        }

        return element.textContent?.trim() || element.getAttribute('title')?.trim() || '';
      });

      return [...new Set(labels.filter(Boolean))];
    });
  }

  /**
   * Checks whether the session displays the supplied role.
   * @param role - Role label shown by the application
   * @returns Promise<boolean> - true if the role is displayed
   */
  async isRoleVisible(role: string): Promise<boolean> {
    return this.page.getByText(`Rol: ${role}`, { exact: true }).isVisible();
  }

  /**
   * Checks that the dashboard displays a role value instead of a missing-value marker.
   * @returns Promise<boolean> - true if a role value is displayed
   */
  async hasRecognizedRoleLabel(): Promise<boolean> {
    const label = await this.roleLabel.innerText();
    const value = label.replace(/^[^:]*:\s*/, '').trim().toLowerCase();
    return Boolean(value && !['null', 'undefined', '-'].includes(value));
  }

  /**
   * Returns the role label shown by the dashboard.
   * @returns Promise<string> - displayed role label
   */
  async getRoleLabel(): Promise<string> {
    return this.roleLabel.innerText();
  }

  /**
   * Checks that the authenticated account number and user name are visible.
   * @param expectedAccountNumber - Account number read from the configured test account
   * @returns Promise<boolean> - true if both identity fields match the session
   */
  async hasVisibleIdentity(expectedAccountNumber: string): Promise<boolean> {
    const [accountNumberVisible, userNameVisible] = await Promise.all([
      this.accountNumberValue.isVisible(),
      this.userNameValue.isVisible(),
    ]);
    if (!accountNumberVisible || !userNameVisible) {
      return false;
    }

    const [accountNumber, userName] = await Promise.all([
      this.accountNumberValue.innerText(),
      this.userNameValue.innerText(),
    ]);
    return accountNumber.trim() === expectedAccountNumber.trim()
      && Boolean(userName.trim() && userName.trim() !== '-');
  }

  /**
   * Checks whether the Client view is visible.
   * @returns Promise<boolean> - true if Client content is visible
   */
  async isClientViewVisible(): Promise<boolean> {
    return this.clientView.isVisible();
  }

  /**
   * Checks whether the Admin view is visible.
   * @returns Promise<boolean> - true if Admin content is visible
   */
  async isAdminViewVisible(): Promise<boolean> {
    return this.adminView.isVisible();
  }

  /**
   * Checks whether the authenticated session exposes the Admin view control.
   */
  async isAdminViewAvailable(): Promise<boolean> {
    return this.adminViewButton.isVisible();
  }

  /**
   * Checks whether the Cashier view is visible.
   * @returns Promise<boolean> - true if Cashier content is visible
   */
  async isCashierViewVisible(): Promise<boolean> {
    return this.cashierView.isVisible();
  }

  /**
   * Checks whether the Customer-service view is visible.
   * @returns Promise<boolean> - true if Customer-service content is visible
   */
  async isCustomerServiceViewVisible(): Promise<boolean> {
    return this.customerServiceView.isVisible();
  }

  /**
   * Checks whether client summary and account tables are visible.
   * @returns Promise<boolean> - true if each dashboard area is visible
   */
  async areClientSummaryAreasVisible(): Promise<boolean> {
    const areas = [
      this.page.locator('#balanceValue'),
      this.page.locator('#loanStateValue'),
      this.page.locator('#pendingInstallmentsRows'),
      this.page.locator('#txRows'),
    ];
    const visibility = await Promise.all(areas.map(area => area.isVisible()));
    return visibility.every(Boolean);
  }

  /**
   * Returns available rows-per-page options for a Client table.
   * @param table - Client table whose pagination options should be read
   * @returns Promise<string[]> - option values
   */
  async getClientTablePageSizeOptions(table: DashboardTable): Promise<string[]> {
    const selector = table === 'installments'
      ? this.pendingPageSize
      : this.transactionPageSize;
    return selector.locator('option').evaluateAll(options => (
      options.map(option => (option as HTMLOptionElement).value)
    ));
  }

  /**
   * Checks whether the role can see the contacts section.
   * @returns Promise<boolean> - true if the contacts section is visible
   */
  async isContactsSectionVisible(): Promise<boolean> {
    return this.contactsSection.isVisible();
  }

  /**
   * Checks whether Customer-service lookup is available.
   * @returns Promise<boolean> - true if the lookup form is visible
   */
  async isCustomerServiceSearchVisible(): Promise<boolean> {
    return this.customerServiceSearchForm.isVisible();
  }

  /**
   * Checks native validity for the Cashier account-operation form without submitting it.
   * @returns Promise<boolean> - true if every required form field is valid
   */
  async isCashierAccountOperationFormValid(): Promise<boolean> {
    return this.cashierOperationsForm.evaluate(
      form => (form as HTMLFormElement).checkValidity(),
    );
  }

  /**
   * Opens the Cashier's account-operation form without submitting an operation.
   */
  async openCashierAccountOperations(): Promise<void> {
    if (!(await this.cashierOperationsForm.isVisible())) {
      await this.cashierOperationsButton.click();
    }

    await this.cashierOperationsForm.waitFor({ state: 'visible' });
  }

  /**
   * Looks up an authorized test account so the amount field can be validated.
   * @param accountNumber - Account number from the configured Client test account
   */
  async searchCashierTargetAccount(accountNumber: string): Promise<void> {
    await this.cashierAccountNumberInput.fill(accountNumber);
    const responsePromise = this.page.waitForResponse(response => {
      const path = new URL(response.url()).pathname;
      return response.request().method() === 'GET'
        && path.startsWith('/api/v1/manager/accounts/')
        && path.endsWith('/summary');
    }, { timeout: 15_000 });

    await this.cashierFindAccountButton.click();

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Cashier account lookup failed with HTTP ${response.status()}.`);
    }
  }

  /**
   * Checks whether the Cashier operation amount field is enabled for validation.
   * @returns Promise<boolean> - true if a target account has been selected
   */
  async isCashierOperationAmountEnabled(): Promise<boolean> {
    return this.cashierOperationAmount.isEnabled();
  }

  /**
   * Checks whether a Cashier operation amount passes the form's native constraints.
   * @param amount - Amount to validate without submitting the form
   * @returns Promise<boolean> - true if the amount is valid
   */
  async isCashierOperationAmountValid(amount: string): Promise<boolean> {
    await this.cashierOperationAmount.fill(amount);
    return this.cashierOperationAmount.evaluate(
      input => (input as HTMLInputElement).checkValidity(),
    );
  }

  /**
   * Switches to the Client view to verify the authenticated account identity.
   */
  async openClientView(): Promise<void> {
    if (!(await this.clientView.isVisible())) {
      if (await this.clientViewButton.isVisible()) {
        await this.clientViewButton.click();
      }
    }
    if (await this.clientViewButton.isVisible()) {
      await this.clientView.waitFor({ state: 'visible' });
    }
  }

  /**
   * Switches to the Cashier view and waits for its controls.
   */
  async openCashierView(): Promise<void> {
    if (!(await this.cashierView.isVisible())) {
      await this.cashierViewButton.click();
    }
    await this.cashierView.waitFor({ state: 'visible' });
  }

  /**
   * Switches to the Admin view and waits for its controls.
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

  /**
   * Ends the current session using the dashboard control.
   */
  async logout(): Promise<void> {
    await Promise.all([
      this.page.waitForURL(
        url => url.pathname === '/angelfire/' || url.pathname === '/angelfire/login.html',
        { waitUntil: 'domcontentloaded' },
      ),
      this.logoutButton.click(),
    ]);
  }
}
