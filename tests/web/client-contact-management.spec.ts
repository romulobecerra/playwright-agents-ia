import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

test.use({ screenshot: 'off', video: 'off', trace: 'off' });

test('Client contact management availability @master @main @e2e @sanity @smoke @regression @web', async ({
  page,
  loginPage,
  dashboardPage,
}) => {
  const { accountNumber, pin } = Helper.getLoginDetails('client');
  await loginPage.login(accountNumber, pin);

  const observedMutationMethods: string[] = [];
  const observeMutation = (request: { method(): string }): void => {
    const method = request.method().toUpperCase();
    if (mutatingMethods.has(method)) {
      observedMutationMethods.push(method);
    }
  };
  page.on('request', observeMutation);

  await test.step('1) Inspect Client contact-management availability', async () => {
    await dashboardPage.openClientView();
    expect(await dashboardPage.isContactsSectionVisible()).toBe(false);
  });

  page.off('request', observeMutation);
  expect(observedMutationMethods).toEqual([]);
  console.log('✅ Verified Client contact availability without modifying data.');
});
