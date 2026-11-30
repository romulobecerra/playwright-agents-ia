import { resolve } from 'node:path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

type LoginRole = 'admin' | 'cashier' | 'customer-service' | 'client';
type LoginDataRow = Record<string, string>;

const loginDataRows = DataProvider.readCsv(
  resolve(__dirname, '../../testdata/angelfire_logindata.csv'),
) as LoginDataRow[];

const normalize = (value: string): string => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .trim()
  .toLowerCase();

test.use({ screenshot: 'off', video: 'off', trace: 'off' });

test('Rejects an empty login form @master @main @e2e @regression @web', async ({
  page,
  loginPage,
}) => {
  await loginPage.submitCredentials('', '');

  expect(await loginPage.isLoginFormValid()).toBe(false);
  await expect(page).toHaveURL(/\/angelfire\/login\.html$/);
});

for (const row of loginDataRows) {
  const testName = row.testName?.trim();
  if (!testName) {
    throw new Error('Every login-data row must have a non-empty testName.');
  }

  test(`${testName} @master @main @e2e @regression @datadriven @web`, async ({
    page,
    loginPage,
    dashboardPage,
  }) => {
    const roleValue = row.role?.trim();
    const role = roleValue as LoginRole | undefined;
    if (roleValue && !['admin', 'cashier', 'customer-service', 'client'].includes(roleValue)) {
      throw new Error(`Unsupported login role alias in data row: ${roleValue}`);
    }

    const credentials = role ? Helper.getLoginDetails(role) : undefined;
    const accountNumber = row.accountNumber === role
      ? credentials?.accountNumber ?? ''
      : row.accountNumber ?? '';
    const pin = row.pin === 'env'
      ? credentials?.pin ?? ''
      : row.pin === 'wrong' && credentials
        ? RandomDataUtil.getIncorrectPin(credentials.pin)
        : row.pin ?? '';

    if (row.expected === 'success') {
      if (!role || row.accountNumber !== role || row.pin !== 'env') {
        throw new Error('Successful login-data rows must resolve credentials from a configured role.');
      }

      if (role === 'admin') {
        await loginPage.loginAsAdmin(accountNumber, pin);
      } else {
        await loginPage.login(accountNumber, pin);
      }
      await expect(page).toHaveURL(/\/angelfire\/dashboard\.html$/);
      expect(await dashboardPage.isDashboardVisible()).toBe(true);
      await dashboardPage.openClientView();
      if (role === 'client') {
        expect(await dashboardPage.hasVisibleIdentity(accountNumber)).toBe(true);
      }

      const expectedRole = role === 'client' ? 'customer' : role === 'customer-service'
        ? undefined
        : role;
      if (expectedRole) {
        expect(await dashboardPage.isRoleVisible(expectedRole)).toBe(true);
      } else {
        expect(await dashboardPage.hasRecognizedRoleLabel()).toBe(true);
        expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(true);
      }
      return;
    }

    if (row.expected !== 'failure') {
      throw new Error(`Unsupported expected result in login-data row: ${row.expected}`);
    }

    if (row.pin === '' && accountNumber && credentials) {
      await loginPage.fillCredentials(accountNumber, pin);
      const formIsValid = await loginPage.isLoginFormValid();
      await loginPage.submitLogin();
      await expect(page).toHaveURL(/\/angelfire\/login\.html$/);
      if (formIsValid) {
        await expect.poll(async () => (await loginPage.getResponseStatus()).trim())
          .not.toBe('Status: -');
        expect((await loginPage.getResponseText()).trim()).not.toBe('');
      } else {
        expect(await loginPage.isLoginFormValid()).toBe(false);
      }
      return;
    }

    await loginPage.submitCredentials(accountNumber, pin);
    await expect(page).toHaveURL(/\/angelfire\/login\.html$/);

    if (!(await loginPage.isLoginFormValid())) {
      return;
    }

    await expect.poll(async () => (await loginPage.getResponseStatus()).trim())
      .not.toBe('Status: -');
    expect((await loginPage.getResponseText()).trim()).not.toBe('');
  });
}

test('Shows and hides the login PIN without changing it @master @main @e2e @regression @web', async ({
  loginPage,
}) => {
  const pin = RandomDataUtil.getPin();
  await loginPage.submitCredentials('', pin);

  expect(await loginPage.isLoginPinVisible()).toBe(false);
  await loginPage.toggleLoginPin();
  expect(await loginPage.isLoginPinVisible()).toBe(true);
  const visibleValueMatches = await loginPage.loginPinHasValue(pin);

  await loginPage.toggleLoginPin();
  expect(await loginPage.isLoginPinVisible()).toBe(false);
  const hiddenValueMatches = await loginPage.loginPinHasValue(pin);
  expect([visibleValueMatches, hiddenValueMatches]).toEqual([true, true]);
});

test('Validates the registration wizard without creating an account @master @main @e2e @regression @web', async ({
  loginPage,
}) => {
  await loginPage.openRegistration();
  expect(await loginPage.isRegistrationVisible()).toBe(true);

  const steps = (await loginPage.getRegistrationSteps()).map(normalize);
  expect(steps).toEqual(expect.arrayContaining([
    '1. datos personales',
    '2. domicilio',
    '3. confirmacion',
  ]));
  expect(normalize(await loginPage.getSelectedRegistrationStep()))
    .toContain('datos personales');
  expect(await loginPage.areRegistrationPersonalFieldsVisible()).toBe(true);
  expect(await loginPage.isCurrentRegistrationStepValid()).toBe(false);

  const personalData = RandomDataUtil.generateRegistrationFormData();
  await loginPage.fillRegistrationPersonalDetails({
    firstName: personalData.first_name,
    lastName: personalData.last_name,
    email: personalData.email,
    phone: personalData.phone,
    dateOfBirth: personalData.date_of_birth,
    pin: personalData.pin,
  });
  expect(await loginPage.isCurrentRegistrationStepValid()).toBe(true);
  expect(await loginPage.isRegistrationPinVisible()).toBe(false);

  await loginPage.toggleRegistrationPin();
  expect(await loginPage.isRegistrationPinVisible()).toBe(true);
  const visibleValueMatches = await loginPage.registrationPinHasValue(personalData.pin);
  await loginPage.toggleRegistrationPin();
  expect(await loginPage.isRegistrationPinVisible()).toBe(false);
  expect(await loginPage.registrationPinHasValue(personalData.pin)).toBe(true);
  expect(visibleValueMatches).toBe(true);

  await loginPage.advanceRegistrationStep();
  expect(normalize(await loginPage.getSelectedRegistrationStep())).toContain('domicilio');
  expect(await loginPage.isCurrentRegistrationStepValid()).toBe(false);

  await loginPage.fillRegistrationAddress(RandomDataUtil.generateRegistrationAddressData());
  expect(await loginPage.isCurrentRegistrationStepValid()).toBe(true);
  await loginPage.advanceRegistrationStep();
  expect(normalize(await loginPage.getSelectedRegistrationStep())).toContain('confirmacion');
});

test('Displays public account information and working language choices @master @main @e2e @regression @web', async ({
  page,
  loginPage,
}) => {
  expect((await loginPage.getAccountTableHeaders()).map(normalize)).toEqual([
    'tipo de cuenta',
    'mantenimiento (bs)',
    'transferencias',
    'atencion',
  ]);
  expect((await loginPage.getAccountTypes()).map(normalize)).toEqual([
    'basica',
    'digital',
    'premium',
  ]);
  expect((await loginPage.getLanguageOptions()).map(normalize)).toEqual([
    'espanol',
    'english',
    'portugues',
  ]);

  await loginPage.selectLanguage('en');
  expect(await page.title()).toBe('AngelFire | Sign in');
  await loginPage.selectLanguage('pt');
  expect(await page.title()).toBe('AngelFire | Entrar');
  await loginPage.selectLanguage('es');
  expect(await page.title()).toBe('AngelFire | Login');
});
