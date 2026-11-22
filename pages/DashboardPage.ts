import { Locator, Page } from '@playwright/test';

export class DashboardPage {
  private readonly page: Page;

  // Locators
  private readonly mainContent: Locator;
  private readonly visibleFeatures: Locator;
  private readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.mainContent = page.getByRole('main');
    this.visibleFeatures = page.locator(
      'a:visible, button:visible, [role="tab"]:visible, input:visible, select:visible, textarea:visible',
    );
    this.logoutButton = page.getByRole('button', { name: 'Cerrar sesion', exact: true });
  }

  /**
   * Checks whether the dashboard main content is visible.
   * @returns Promise<boolean> - true if the dashboard main content is visible
   */
  async isDashboardVisible(): Promise<boolean> {
    return this.mainContent.isVisible();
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
