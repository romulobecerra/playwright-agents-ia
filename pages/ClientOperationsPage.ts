import { Locator, Page } from '@playwright/test';

export type ClientOperation = 'withdrawal' | 'servicePayment' | 'transfer' | 'loanPayment';

export class ClientOperationsPage {
  // Locators
  private readonly forms: Record<ClientOperation, Locator>;
  private readonly amountInputs: Record<ClientOperation, Locator>;
  private readonly submitButtons: Record<ClientOperation, Locator>;
  private readonly serviceSelector: Locator;
  private readonly transferRecipientInput: Locator;

  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.forms = {
      withdrawal: page.locator('#withdrawForm'),
      servicePayment: page.locator('#payServiceForm'),
      transfer: page.locator('#transferForm'),
      loanPayment: page.locator('#payLoanForm'),
    };
    this.amountInputs = {
      withdrawal: page.locator('#withdrawAmount'),
      servicePayment: page.locator('#serviceAmount'),
      transfer: page.locator('#transferAmount'),
      loanPayment: page.locator('#payLoanAmount'),
    };
    this.submitButtons = {
      withdrawal: this.forms.withdrawal.getByRole('button', { name: 'Aplicar retiro' }),
      servicePayment: this.forms.servicePayment.getByRole('button', { name: 'Pagar servicio' }),
      transfer: this.forms.transfer.getByRole('button', { name: 'Transferir' }),
      loanPayment: this.forms.loanPayment.getByRole('button', { name: 'Pagar cuotas' }),
    };
    this.serviceSelector = page.locator('#serviceId');
    this.transferRecipientInput = page.locator('#transferRecipient');
  }

  /**
   * Returns an operation form for visibility assertions.
   * @param operation - Operation form to inspect
   */
  getForm(operation: ClientOperation): Locator {
    return this.forms[operation];
  }

  /**
   * Returns an operation button for visibility and label assertions.
   * @param operation - Operation button to inspect
   */
  getSubmitButton(operation: ClientOperation): Locator {
    return this.submitButtons[operation];
  }

  /**
   * Returns the service selector for visibility assertions.
   */
  getServiceSelector(): Locator {
    return this.serviceSelector;
  }

  /**
   * Clears required fields and returns an operation form's native validity.
   * @param operation - Operation form to validate
   */
  async isFormValid(operation: ClientOperation): Promise<boolean> {
    const requiredInputs = this.forms[operation].locator('input[required], textarea[required]');
    for (const input of await requiredInputs.all()) {
      await input.fill('');
    }

    return this.forms[operation].evaluate(form => (form as HTMLFormElement).checkValidity());
  }

  /**
   * Fills an amount and returns its native validity.
   * @param operation - Operation amount to validate
   * @param amount - Amount to enter
   */
  async isAmountValid(operation: ClientOperation, amount: string): Promise<boolean> {
    const input = this.amountInputs[operation];
    await input.fill(amount);
    return input.evaluate(element => (element as HTMLInputElement).checkValidity());
  }

  /**
   * Returns transfer-recipient input validity.
   */
  async isTransferRecipientValid(): Promise<boolean> {
    return this.transferRecipientInput.evaluate(input => (input as HTMLInputElement).checkValidity());
  }
}
