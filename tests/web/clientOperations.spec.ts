/**
 * Test Case: Client operation forms and non-mutating validation
 *
 * Tags: @master @main @e2e @sanity @smoke @regression @web
 *
 * Steps:
 * 1) Sign in as Client
 * 2) Verify operation forms and controls
 * 3) Check empty and below-minimum values without submitting
 */

import { test, expect } from '../../fixtures/pageFixtures';
import type { ClientOperation } from '../../pages/ClientOperationsPage';
import { Helper } from '../../utils/helper';

const operations: { type: ClientOperation; buttonName: string }[] = [
  { type: 'withdrawal', buttonName: 'Aplicar retiro' },
  { type: 'servicePayment', buttonName: 'Pagar servicio' },
  { type: 'transfer', buttonName: 'Transferir' },
  { type: 'loanPayment', buttonName: 'Pagar cuotas' },
];

const BELOW_MINIMUM_AMOUNT = '0';

test.use({ screenshot: 'off', video: 'off', trace: 'off' });

test('Client operation forms and non-mutating validation @master @main @e2e @sanity @smoke @regression @web', async ({
  loginPage,
  clientOperationsPage,
}) => {
  test.setTimeout(60_000);

  await test.step('1) Sign in as Client', async () => {
    const { accountNumber, pin } = Helper.getLoginDetails('client');
    await loginPage.login(accountNumber, pin);
  });

  await test.step('2) Verify operation forms and controls', async () => {
    for (const operation of operations) {
      await expect(clientOperationsPage.getForm(operation.type)).toBeVisible();
      await expect(clientOperationsPage.getSubmitButton(operation.type))
        .toHaveText(operation.buttonName);
    }

    await expect(clientOperationsPage.getServiceSelector()).toBeVisible();
  });

  await test.step('3) Verify empty forms fail native validation', async () => {
    for (const operation of operations) {
      expect(await clientOperationsPage.isFormValid(operation.type)).toBe(false);
    }
  });

  await test.step('4) Verify amounts below the minimum fail native validation', async () => {
    for (const operation of operations) {
      expect(
        await clientOperationsPage.isAmountValid(operation.type, BELOW_MINIMUM_AMOUNT),
      ).toBe(false);
    }

    expect(await clientOperationsPage.isTransferRecipientValid()).toBe(false);
  });

  console.log('✅ Client operations are visible; invalid inputs are rejected without submission.');
});
