import { Locator, Page } from '@playwright/test';

export type RegistrationPersonalData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  pin: string;
};

export type RegistrationAddressData = {
  country: string;
  city: string;
  province: string;
  street: string;
};

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly accountNumberInput: Locator;
  private readonly pinInput: Locator;
  private readonly submitButton: Locator;
  private readonly adminAccessToggle: Locator;
  private readonly adminSubmitButton: Locator;
  private readonly loginForm: Locator;
  private readonly responseStatus: Locator;
  private readonly responseBox: Locator;
  private readonly registerButton: Locator;
  private readonly registerForm: Locator;
  private readonly registerPinInput: Locator;
  private readonly toggleRegisterPinButton: Locator;
  private readonly accountTypesTable: Locator;
  private readonly languageSelector: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.accountNumberInput = page.getByRole('textbox', { name: 'Numero de cuenta' });
    this.pinInput = page.getByRole('textbox', { name: 'PIN' });
    this.submitButton = page.getByRole('button', { name: 'Ingresar' });
    this.adminAccessToggle = page.getByText('Acceso para administradores', { exact: true });
    this.adminSubmitButton = page.getByRole('button', { name: 'Ingresar admin', exact: true });
    this.loginForm = page.locator('#loginForm');
    this.responseStatus = page.locator('#responseStatus');
    this.responseBox = page.locator('#responseBox');
    this.registerButton = page.getByRole('button', {
      name: 'No tengo cuenta, registrarme',
      exact: true,
    });
    this.registerForm = page.locator('#registerForm');
    this.registerPinInput = page.locator('#regPin');
    this.toggleRegisterPinButton = page.getByRole('button', {
      name: /^(Ver PIN|Ocultar PIN|Show PIN|Hide PIN)$/,
    });
    this.accountTypesTable = page.getByRole('table', { name: 'Static web table' });
    this.languageSelector = page.locator('nav select');
  }

  /**
   * Signs in with the supplied account number and PIN.
   * @param accountNumber - Client account number
   * @param pin - Client PIN
   */
  async login(accountNumber: string, pin: string): Promise<void> {
    await this.accountNumberInput.fill(accountNumber);
    await this.pinInput.fill(pin);
    await Promise.all([
      this.page.waitForURL('**/dashboard.html', { waitUntil: 'domcontentloaded' }),
      this.submitButton.click(),
    ]);
  }

  /**
   * Signs in through the administrative access control.
   * @param accountNumber - Admin account number
   * @param pin - Admin PIN
   */
  async loginAsAdmin(accountNumber: string, pin: string): Promise<void> {
    await this.accountNumberInput.fill(accountNumber);
    await this.pinInput.fill(pin);
    await this.adminAccessToggle.click();
    await Promise.all([
      this.page.waitForURL('**/dashboard.html', { waitUntil: 'domcontentloaded' }),
      this.adminSubmitButton.click(),
    ]);
  }

  /**
   * Fills the login fields without submitting them.
   * @param accountNumber - Account number to enter
   * @param pin - PIN to enter
   */
  async fillCredentials(accountNumber: string, pin: string): Promise<void> {
    await this.accountNumberInput.fill(accountNumber);
    await this.pinInput.fill(pin);
  }

  /**
   * Submits the currently entered login fields.
   */
  async submitLogin(): Promise<void> {
    await this.submitButton.click();
  }

  /**
   * Submits credentials without expecting successful navigation.
   * @param accountNumber - Account number to submit
   * @param pin - PIN to submit
   */
  async submitCredentials(accountNumber: string, pin: string): Promise<void> {
    await this.fillCredentials(accountNumber, pin);
    await this.submitLogin();
  }

  /**
   * Checks the browser's native validity state for the login form.
   * @returns Promise<boolean> - true if all required fields are valid
   */
  async isLoginFormValid(): Promise<boolean> {
    return this.loginForm.evaluate(form => (form as HTMLFormElement).checkValidity());
  }

  /**
   * Returns whether the login PIN is visible.
   * @returns Promise<boolean> - true if the PIN input uses text type
   */
  async isLoginPinVisible(): Promise<boolean> {
    return this.pinInput.evaluate(input => (input as HTMLInputElement).type === 'text');
  }

  /**
   * Checks whether the login PIN input still contains the supplied value.
   * @param value - Expected PIN kept only in the test process
   * @returns Promise<boolean> - true if the input value matches
   */
  async loginPinHasValue(value: string): Promise<boolean> {
    return this.pinInput.evaluate(
      (input, expected) => (input as HTMLInputElement).value === expected,
      value,
    );
  }

  /**
   * Toggles login PIN visibility.
   */
  async toggleLoginPin(): Promise<void> {
    await this.page.getByRole('button', { name: /^(Ver PIN|Ocultar PIN|Show PIN|Hide PIN)$/ }).click();
  }

  /**
   * Returns the login response status shown by the page.
   * @returns Promise<string> - displayed response status
   */
  async getResponseStatus(): Promise<string> {
    return this.responseStatus.innerText();
  }

  /**
   * Returns the response text shown by the page.
   * @returns Promise<string> - displayed response body
   */
  async getResponseText(): Promise<string> {
    return this.responseBox.innerText();
  }

  /**
   * Opens the registration wizard.
   */
  async openRegistration(): Promise<void> {
    await this.registerButton.click();
  }

  /**
   * Checks whether the registration wizard is displayed.
   * @returns Promise<boolean> - true if the form is visible
   */
  async isRegistrationVisible(): Promise<boolean> {
    return this.registerForm.isVisible();
  }

  /**
   * Returns registration step labels.
   * @returns Promise<string[]> - visible wizard step names
   */
  async getRegistrationSteps(): Promise<string[]> {
    return this.registerForm.getByRole('tab').allInnerTexts();
  }

  /**
   * Returns the selected registration step label.
   * @returns Promise<string> - selected step name
   */
  async getSelectedRegistrationStep(): Promise<string> {
    return this.registerForm.locator('[role="tab"][aria-selected="true"]').innerText();
  }

  /**
   * Checks the current registration step's native validity.
   * @returns Promise<boolean> - true if the active step is valid
   */
  async isCurrentRegistrationStepValid(): Promise<boolean> {
    return this.registerForm
      .locator('[data-registration-step-panel]:visible')
      .evaluate(panel => {
        const fields = Array.from(
          panel.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
            'input, textarea, select',
          ),
        );
        return fields.every(field => field.checkValidity());
      });
  }

  /**
   * Checks that all personal-detail fields in the current registration step are visible.
   * @returns Promise<boolean> - true if every requested field is visible
   */
  async areRegistrationPersonalFieldsVisible(): Promise<boolean> {
    const fields = [
      this.registerForm.getByRole('textbox', { name: 'Primer nombre' }),
      this.registerForm.getByRole('textbox', { name: 'Apellido' }),
      this.registerForm.getByRole('textbox', { name: 'Correo electronico' }),
      this.registerForm.getByRole('textbox', { name: 'Telefono' }),
      this.registerForm.getByRole('textbox', { name: 'Fecha de nacimiento' }),
      this.registerForm.getByRole('textbox', { name: 'PIN (4 digitos)' }),
    ];

    const visibility = await Promise.all(fields.map(field => field.isVisible()));
    return visibility.every(Boolean);
  }

  /**
   * Fills personal details without submitting the registration form.
   * @param details - Synthetic personal details
   */
  async fillRegistrationPersonalDetails(details: RegistrationPersonalData): Promise<void> {
    await this.registerForm.locator('#regFirstName').fill(details.firstName);
    await this.registerForm.locator('#regLastName').fill(details.lastName);
    await this.registerForm.locator('#regEmail').fill(details.email);
    await this.registerForm.locator('#regPhone').fill(details.phone);
    await this.registerForm.locator('#regDateOfBirth').fill(details.dateOfBirth);
    await this.registerPinInput.fill(details.pin);
  }

  /**
   * Toggles registration PIN visibility.
   */
  async toggleRegistrationPin(): Promise<void> {
    await this.toggleRegisterPinButton.click();
  }

  /**
   * Returns whether the registration PIN is visible.
   * @returns Promise<boolean> - true if the PIN input uses text type
   */
  async isRegistrationPinVisible(): Promise<boolean> {
    return this.registerPinInput.evaluate(input => (input as HTMLInputElement).type === 'text');
  }

  /**
   * Checks whether the registration PIN input still contains the supplied value.
   * @param value - Expected PIN kept only in the test process
   * @returns Promise<boolean> - true if the input value matches
   */
  async registrationPinHasValue(value: string): Promise<boolean> {
    return this.registerPinInput.evaluate(
      (input, expected) => (input as HTMLInputElement).value === expected,
      value,
    );
  }

  /**
   * Advances the active registration step.
   */
  async advanceRegistrationStep(): Promise<void> {
    await this.registerForm
      .locator('[data-registration-step-panel]:visible')
      .getByRole('button', { name: 'Siguiente', exact: true })
      .click();
  }

  /**
   * Fills required address details without submitting the registration form.
   * @param address - Synthetic address details
   */
  async fillRegistrationAddress(address: RegistrationAddressData): Promise<void> {
    await this.registerForm.locator('#regCountry').fill(address.country);
    await this.registerForm.locator('#regCity').fill(address.city);
    await this.registerForm.locator('#regProvince').fill(address.province);
    await this.registerForm.locator('#regStreet').fill(address.street);
  }

  /**
   * Returns the static account table's column headings.
   * @returns Promise<string[]> - visible table headings
   */
  async getAccountTableHeaders(): Promise<string[]> {
    return this.accountTypesTable.getByRole('columnheader').allInnerTexts();
  }

  /**
   * Returns the account types shown in the static table.
   * @returns Promise<string[]> - account type names
   */
  async getAccountTypes(): Promise<string[]> {
    const rows = await this.accountTypesTable.getByRole('row').all();
    const types: string[] = [];
    for (const row of rows.slice(1)) {
      const cells = await row.getByRole('cell').allInnerTexts();
      if (cells[0]) {
        types.push(cells[0].trim());
      }
    }
    return types;
  }

  /**
   * Returns available language labels.
   * @returns Promise<string[]> - language option names
   */
  async getLanguageOptions(): Promise<string[]> {
    return this.languageSelector.locator('option').allInnerTexts();
  }

  /**
   * Selects a language option.
   * @param language - Language option value
   */
  async selectLanguage(language: 'es' | 'en' | 'pt'): Promise<void> {
    await this.languageSelector.selectOption(language);
  }
}
