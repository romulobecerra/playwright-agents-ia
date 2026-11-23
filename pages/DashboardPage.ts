import { Locator, Page } from '@playwright/test';

export type DashboardTable = 'installments' | 'transactions';

export class DashboardPage {
  private readonly page: Page;

  // Locators
  private readonly visibleFeatures: Locator;
  private readonly logoutButton: Locator;
  private readonly roleLabel: Locator;
  private readonly headerUserName: Locator;
  private readonly headerAccountNumber: Locator;
  private readonly clientView: Locator;
  private readonly adminView: Locator;
  private readonly cashierView: Locator;
  private readonly customerServiceView: Locator;
  private readonly contactsSection: Locator;
  private readonly customerServiceSearchForm: Locator;
  private readonly pendingPageSize: Locator;
  private readonly transactionPageSize: Locator;
  private readonly cashierForms: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.visibleFeatures = page.locator(
      'a:visible, button:visible, [role="tab"]:visible, input:visible, select:visible, textarea:visible',
    );
    this.logoutButton = page.getByRole('button', { name: 'Cerrar sesion', exact: true });
    this.roleLabel = page.locator('#statusRole');
    this.headerUserName = page.locator('#headerUserName');
    this.headerAccountNumber = page.locator('#headerAccountNumber');
    this.clientView = page.locator('#clientView');
    this.adminView = page.locator('#adminView');
    this.cashierView = page.locator('#cashierView');
    this.customerServiceView = page.locator('#customerServiceView');
    this.contactsSection = page.locator('.contacts-panel');
    this.customerServiceSearchForm = page.locator('#customerServiceSearchForm');
    this.pendingPageSize = page.locator('#pendingInstallmentsPerPage');
    this.transactionPageSize = page.locator('#txPerPage');
    this.cashierForms = page.locator(
      '#cashOpenForm, #cashReconciliationForm, #cashCloseForm',
    );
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
   * Returns the role label shown by the dashboard.
   * @returns Promise<string> - displayed role label
   */
  async getRoleLabel(): Promise<string> {
    return this.roleLabel.innerText();
  }

  /**
   * Checks that both session identity fields contain visible values.
   * @returns Promise<boolean> - true if user and account identities are present
   */
  async hasVisibleIdentity(): Promise<boolean> {
    return Promise.all([
      this.headerUserName.innerText(),
      this.headerAccountNumber.innerText(),
    ]).then(([userName, accountNumber]) => (
      Boolean(userName.trim() && userName.trim() !== '-'
        && accountNumber.trim() && accountNumber.trim() !== '-')
    ));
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
   * Returns native validity for the three Cashier forms without submitting them.
   * @returns Promise<boolean[]> - validity state for each Cashier form
   */
  async getCashierFormsValidity(): Promise<boolean[]> {
    return this.cashierForms.evaluateAll(forms => (
      forms.map(form => (form as HTMLFormElement).checkValidity())
    ));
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
