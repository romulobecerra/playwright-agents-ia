# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\loginAndRegistration.spec.ts >> Valid admin login @master @regression @datadriven @web
- Location: tests\web\loginAndRegistration.spec.ts:38:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('button', { name: 'Vista cliente', exact: true })

```

# Test source

```ts
  195 |     return visibility.every(Boolean);
  196 |   }
  197 | 
  198 |   /**
  199 |    * Returns available rows-per-page options for a Client table.
  200 |    * @param table - Client table whose pagination options should be read
  201 |    * @returns Promise<string[]> - option values
  202 |    */
  203 |   async getClientTablePageSizeOptions(table: DashboardTable): Promise<string[]> {
  204 |     const selector = table === 'installments'
  205 |       ? this.pendingPageSize
  206 |       : this.transactionPageSize;
  207 |     return selector.locator('option').evaluateAll(options => (
  208 |       options.map(option => (option as HTMLOptionElement).value)
  209 |     ));
  210 |   }
  211 | 
  212 |   /**
  213 |    * Checks whether the role can see the contacts section.
  214 |    * @returns Promise<boolean> - true if the contacts section is visible
  215 |    */
  216 |   async isContactsSectionVisible(): Promise<boolean> {
  217 |     return this.contactsSection.isVisible();
  218 |   }
  219 | 
  220 |   /**
  221 |    * Checks whether Customer-service lookup is available.
  222 |    * @returns Promise<boolean> - true if the lookup form is visible
  223 |    */
  224 |   async isCustomerServiceSearchVisible(): Promise<boolean> {
  225 |     return this.customerServiceSearchForm.isVisible();
  226 |   }
  227 | 
  228 |   /**
  229 |    * Checks native validity for the Cashier account-operation form without submitting it.
  230 |    * @returns Promise<boolean> - true if every required form field is valid
  231 |    */
  232 |   async isCashierAccountOperationFormValid(): Promise<boolean> {
  233 |     return this.cashierOperationsForm.evaluate(
  234 |       form => (form as HTMLFormElement).checkValidity(),
  235 |     );
  236 |   }
  237 | 
  238 |   /**
  239 |    * Opens the Cashier's account-operation form without submitting an operation.
  240 |    */
  241 |   async openCashierAccountOperations(): Promise<void> {
  242 |     if (!(await this.cashierOperationsForm.isVisible())) {
  243 |       await this.cashierOperationsButton.click();
  244 |     }
  245 | 
  246 |     await this.cashierOperationsForm.waitFor({ state: 'visible' });
  247 |   }
  248 | 
  249 |   /**
  250 |    * Looks up an authorized test account so the amount field can be validated.
  251 |    * @param accountNumber - Account number from the configured Client test account
  252 |    */
  253 |   async searchCashierTargetAccount(accountNumber: string): Promise<void> {
  254 |     await this.cashierAccountNumberInput.fill(accountNumber);
  255 |     const responsePromise = this.page.waitForResponse(response => {
  256 |       const path = new URL(response.url()).pathname;
  257 |       return response.request().method() === 'GET'
  258 |         && path.startsWith('/api/v1/manager/accounts/')
  259 |         && path.endsWith('/summary');
  260 |     }, { timeout: 15_000 });
  261 | 
  262 |     await this.cashierFindAccountButton.click();
  263 | 
  264 |     const response = await responsePromise;
  265 |     if (!response.ok()) {
  266 |       throw new Error(`Cashier account lookup failed with HTTP ${response.status()}.`);
  267 |     }
  268 |   }
  269 | 
  270 |   /**
  271 |    * Checks whether the Cashier operation amount field is enabled for validation.
  272 |    * @returns Promise<boolean> - true if a target account has been selected
  273 |    */
  274 |   async isCashierOperationAmountEnabled(): Promise<boolean> {
  275 |     return this.cashierOperationAmount.isEnabled();
  276 |   }
  277 | 
  278 |   /**
  279 |    * Checks whether a Cashier operation amount passes the form's native constraints.
  280 |    * @param amount - Amount to validate without submitting the form
  281 |    * @returns Promise<boolean> - true if the amount is valid
  282 |    */
  283 |   async isCashierOperationAmountValid(amount: string): Promise<boolean> {
  284 |     await this.cashierOperationAmount.fill(amount);
  285 |     return this.cashierOperationAmount.evaluate(
  286 |       input => (input as HTMLInputElement).checkValidity(),
  287 |     );
  288 |   }
  289 | 
  290 |   /**
  291 |    * Switches to the Client view to verify the authenticated account identity.
  292 |    */
  293 |   async openClientView(): Promise<void> {
  294 |     if (!(await this.clientView.isVisible())) {
> 295 |       await this.clientViewButton.click();
      |                                   ^ Error: locator.click: Target page, context or browser has been closed
  296 |     }
  297 |     await this.clientView.waitFor({ state: 'visible' });
  298 |   }
  299 | 
  300 |   /**
  301 |    * Ends the current session using the dashboard control.
  302 |    */
  303 |   async logout(): Promise<void> {
  304 |     await Promise.all([
  305 |       this.page.waitForURL(
  306 |         url => url.pathname === '/angelfire/' || url.pathname === '/angelfire/login.html',
  307 |         { waitUntil: 'domcontentloaded' },
  308 |       ),
  309 |       this.logoutButton.click(),
  310 |     ]);
  311 |   }
  312 | }
  313 | 
```