# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\clientOperations.spec.ts >> Client operation forms and non-mutating validation @master @sanity @regression @web
- Location: tests\web\clientOperations.spec.ts:27:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForURL: Target page, context or browser has been closed
=========================== logs ===========================
waiting for navigation to "**/dashboard.html" until "domcontentloaded"
============================================================
```

# Test source

```ts
  1   | import { Locator, Page } from '@playwright/test';
  2   | 
  3   | export type RegistrationPersonalData = {
  4   |   firstName: string;
  5   |   lastName: string;
  6   |   email: string;
  7   |   phone: string;
  8   |   dateOfBirth: string;
  9   |   pin: string;
  10  | };
  11  | 
  12  | export type RegistrationAddressData = {
  13  |   country: string;
  14  |   city: string;
  15  |   province: string;
  16  |   street: string;
  17  | };
  18  | 
  19  | export class LoginPage {
  20  |   private readonly page: Page;
  21  | 
  22  |   // Locators
  23  |   private readonly accountNumberInput: Locator;
  24  |   private readonly pinInput: Locator;
  25  |   private readonly submitButton: Locator;
  26  |   private readonly adminAccessToggle: Locator;
  27  |   private readonly adminSubmitButton: Locator;
  28  |   private readonly loginForm: Locator;
  29  |   private readonly responseStatus: Locator;
  30  |   private readonly responseBox: Locator;
  31  |   private readonly registerButton: Locator;
  32  |   private readonly registerForm: Locator;
  33  |   private readonly registerPinInput: Locator;
  34  |   private readonly toggleRegisterPinButton: Locator;
  35  |   private readonly accountTypesTable: Locator;
  36  |   private readonly languageSelector: Locator;
  37  | 
  38  |   constructor(page: Page) {
  39  |     this.page = page;
  40  | 
  41  |     // Initialize locators with CSS selectors
  42  |     this.accountNumberInput = page.getByRole('textbox', { name: 'Numero de cuenta' });
  43  |     this.pinInput = page.getByRole('textbox', { name: 'PIN' });
  44  |     this.submitButton = page.getByRole('button', { name: 'Ingresar' });
  45  |     this.adminAccessToggle = page.getByText('Acceso para administradores', { exact: true });
  46  |     this.adminSubmitButton = page.getByRole('button', { name: 'Ingresar admin', exact: true });
  47  |     this.loginForm = page.locator('#loginForm');
  48  |     this.responseStatus = page.locator('#responseStatus');
  49  |     this.responseBox = page.locator('#responseBox');
  50  |     this.registerButton = page.getByRole('button', {
  51  |       name: 'No tengo cuenta, registrarme',
  52  |       exact: true,
  53  |     });
  54  |     this.registerForm = page.locator('#registerForm');
  55  |     this.registerPinInput = page.locator('#regPin');
  56  |     this.toggleRegisterPinButton = page.getByRole('button', {
  57  |       name: /^(Ver PIN|Ocultar PIN|Show PIN|Hide PIN)$/,
  58  |     });
  59  |     this.accountTypesTable = page.getByRole('table', { name: 'Static web table' });
  60  |     this.languageSelector = page.locator('nav select');
  61  |   }
  62  | 
  63  |   /**
  64  |    * Signs in with the supplied account number and PIN.
  65  |    * @param accountNumber - Client account number
  66  |    * @param pin - Client PIN
  67  |    */
  68  |   async login(accountNumber: string, pin: string): Promise<void> {
  69  |     await this.accountNumberInput.fill(accountNumber);
  70  |     await this.pinInput.fill(pin);
  71  |     await Promise.all([
> 72  |       this.page.waitForURL('**/dashboard.html', { waitUntil: 'domcontentloaded' }),
      |                 ^ Error: page.waitForURL: Target page, context or browser has been closed
  73  |       this.submitButton.click(),
  74  |     ]);
  75  |   }
  76  | 
  77  |   /**
  78  |    * Signs in through the administrative access control.
  79  |    * @param accountNumber - Admin account number
  80  |    * @param pin - Admin PIN
  81  |    */
  82  |   async loginAsAdmin(accountNumber: string, pin: string): Promise<void> {
  83  |     await this.accountNumberInput.fill(accountNumber);
  84  |     await this.pinInput.fill(pin);
  85  |     await this.adminAccessToggle.click();
  86  |     await Promise.all([
  87  |       this.page.waitForURL('**/dashboard.html', { waitUntil: 'domcontentloaded' }),
  88  |       this.adminSubmitButton.click(),
  89  |     ]);
  90  |   }
  91  | 
  92  |   /**
  93  |    * Fills the login fields without submitting them.
  94  |    * @param accountNumber - Account number to enter
  95  |    * @param pin - PIN to enter
  96  |    */
  97  |   async fillCredentials(accountNumber: string, pin: string): Promise<void> {
  98  |     await this.accountNumberInput.fill(accountNumber);
  99  |     await this.pinInput.fill(pin);
  100 |   }
  101 | 
  102 |   /**
  103 |    * Submits the currently entered login fields.
  104 |    */
  105 |   async submitLogin(): Promise<void> {
  106 |     await this.submitButton.click();
  107 |   }
  108 | 
  109 |   /**
  110 |    * Submits credentials without expecting successful navigation.
  111 |    * @param accountNumber - Account number to submit
  112 |    * @param pin - PIN to submit
  113 |    */
  114 |   async submitCredentials(accountNumber: string, pin: string): Promise<void> {
  115 |     await this.fillCredentials(accountNumber, pin);
  116 |     await this.submitLogin();
  117 |   }
  118 | 
  119 |   /**
  120 |    * Checks the browser's native validity state for the login form.
  121 |    * @returns Promise<boolean> - true if all required fields are valid
  122 |    */
  123 |   async isLoginFormValid(): Promise<boolean> {
  124 |     return this.loginForm.evaluate(form => (form as HTMLFormElement).checkValidity());
  125 |   }
  126 | 
  127 |   /**
  128 |    * Returns whether the login PIN is visible.
  129 |    * @returns Promise<boolean> - true if the PIN input uses text type
  130 |    */
  131 |   async isLoginPinVisible(): Promise<boolean> {
  132 |     return this.pinInput.evaluate(input => (input as HTMLInputElement).type === 'text');
  133 |   }
  134 | 
  135 |   /**
  136 |    * Checks whether the login PIN input still contains the supplied value.
  137 |    * @param value - Expected PIN kept only in the test process
  138 |    * @returns Promise<boolean> - true if the input value matches
  139 |    */
  140 |   async loginPinHasValue(value: string): Promise<boolean> {
  141 |     return this.pinInput.evaluate(
  142 |       (input, expected) => (input as HTMLInputElement).value === expected,
  143 |       value,
  144 |     );
  145 |   }
  146 | 
  147 |   /**
  148 |    * Toggles login PIN visibility.
  149 |    */
  150 |   async toggleLoginPin(): Promise<void> {
  151 |     await this.page.getByRole('button', { name: /^(Ver PIN|Ocultar PIN|Show PIN|Hide PIN)$/ }).click();
  152 |   }
  153 | 
  154 |   /**
  155 |    * Returns the login response status shown by the page.
  156 |    * @returns Promise<string> - displayed response status
  157 |    */
  158 |   async getResponseStatus(): Promise<string> {
  159 |     return this.responseStatus.innerText();
  160 |   }
  161 | 
  162 |   /**
  163 |    * Returns the response text shown by the page.
  164 |    * @returns Promise<string> - displayed response body
  165 |    */
  166 |   async getResponseText(): Promise<string> {
  167 |     return this.responseBox.innerText();
  168 |   }
  169 | 
  170 |   /**
  171 |    * Opens the registration wizard.
  172 |    */
```