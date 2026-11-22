import { Locator, Page } from '@playwright/test';

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly accountNumberInput: Locator;
  private readonly pinInput: Locator;
  private readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.accountNumberInput = page.getByRole('textbox', { name: 'Numero de cuenta' });
    this.pinInput = page.getByRole('textbox', { name: 'PIN' });
    this.submitButton = page.getByRole('button', { name: 'Ingresar' });
  }

  /**
   * Signs in with the supplied account number and PIN.
   * @param accountNumber - Client account number
   * @param pin - Client PIN
   */
  async login(accountNumber: string, pin: string): Promise<void> {
    try {
      await this.accountNumberInput.fill(accountNumber);
      await this.pinInput.fill(pin);
      await Promise.all([
        this.page.waitForURL('**/dashboard.html', { waitUntil: 'domcontentloaded' }),
        this.submitButton.click(),
      ]);
    } catch (error) {
      console.log(`Error signing in: ${error}`);
      throw error;
    }
  }
}
