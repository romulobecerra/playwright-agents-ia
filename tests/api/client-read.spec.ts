import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import {
  authorizationHeaders,
  isJsonRecord,
  loginAs,
} from '../../utils/apiAuth';
import { Helper } from '../../utils/helper';
import { loadEnvironment } from '../../utils/loadEnvironment';

loadEnvironment();

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('Client Read API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  console.log(BASE_URL);

  test('GET - Client account, balance, summary, transactions and loans @isolated @sanity', async ({
    request,
  }) => {
    const session = await loginAs(request, 'client', BASE_URL);
    const headers = authorizationHeaders(session.token);

    const accountsResponse = await request.get(`${BASE_URL}${Routes.GET_ACCOUNTS}`, { headers });
    expect(accountsResponse.status()).toBe(200);
    const accounts: unknown = await accountsResponse.json();
    expect(Array.isArray(accounts)).toBe(true);
    expect((accounts as unknown[]).some((item) => {
      return typeof item === 'object'
        && item !== null
        && 'id' in item
        && String(item.id) === String(session.accountId);
    })).toBe(true);

    const accountRoute = Helper.replaceRouteParams(Routes.GET_ACCOUNT, { id: session.accountId });
    const accountResponse = await request.get(`${BASE_URL}${accountRoute}`, { headers });
    expect(accountResponse.status()).toBe(200);
    const accountBody: unknown = await accountResponse.json();
    expect(isJsonRecord(accountBody)
      && String(accountBody.id) === String(session.accountId)
      && typeof accountBody.balance === 'string').toBe(true);

    const balanceRoute = Helper.replaceRouteParams(Routes.GET_BALANCE, { id: session.accountId });
    const balanceResponse = await request.get(`${BASE_URL}${balanceRoute}`, { headers });
    expect(balanceResponse.status()).toBe(200);
    const balanceBody: unknown = await balanceResponse.json();
    expect(isJsonRecord(balanceBody)
      && String(balanceBody.account_id) === String(session.accountId)
      && typeof balanceBody.balance === 'number').toBe(true);

    const summaryRoute = Helper.replaceRouteParams(Routes.GET_SUMMARY, { id: session.accountId });
    const summaryResponse = await request.get(`${BASE_URL}${summaryRoute}`, { headers });
    expect(summaryResponse.status()).toBe(200);
    const summaryBody: unknown = await summaryResponse.json();
    expect(isJsonRecord(summaryBody)
      && String(summaryBody.account_id) === String(session.accountId)
      && typeof summaryBody.income === 'number'
      && typeof summaryBody.expense === 'number'
      && typeof summaryBody.month === 'string').toBe(true);

    const transactionsRoute = Helper.replaceRouteParams(Routes.GET_TRANSACTION, {
      account_id: session.accountId,
    });
    const transactionsResponse = await request.get(`${BASE_URL}${transactionsRoute}`, { headers });
    expect(transactionsResponse.status()).toBe(200);
    const transactionsBody: unknown = await transactionsResponse.json();
    expect(isJsonRecord(transactionsBody) && Array.isArray(transactionsBody.transactions)).toBe(true);

    const loansRoute = Helper.replaceRouteParams(Routes.GET_LOANS, {
      account_id: session.accountId,
    });
    const loansResponse = await request.get(`${BASE_URL}${loansRoute}`, { headers });
    expect(loansResponse.status()).toBe(200);
    const loansBody: unknown = await loansResponse.json();
    expect(isJsonRecord(loansBody) && Array.isArray(loansBody.loans)).toBe(true);
  });

  test('GET - Practice parameters, profile, files, recipients and service detail @master @main @regression @api', async ({
    request,
  }) => {
    const session = await loginAs(request, 'client', BASE_URL);
    const headers = authorizationHeaders(session.token);

    const paramsResponse = await request.get(`${BASE_URL}${Routes.GET_PRACTICE_PARAMS}`, { headers });
    expect(paramsResponse.status()).toBe(200);
    const paramsBody: unknown = await paramsResponse.json();
    expect(isJsonRecord(paramsBody)
      && isJsonRecord(paramsBody.params)).toBe(true);

    const profileRoute = Helper.replaceRouteParams(Routes.GET_PROFILE, { id: session.userId });
    const profileResponse = await request.get(`${BASE_URL}${profileRoute}`, { headers });
    expect(profileResponse.status()).toBe(200);
    const profileBody: unknown = await profileResponse.json();
    expect(isJsonRecord(profileBody)
      && isJsonRecord(profileBody.user)
      && String(profileBody.user.id) === String(session.userId)
      && profileBody.user.role === session.role).toBe(true);

    const filesRoute = Helper.replaceRouteParams(Routes.GET_FILE, { id: session.userId });
    const filesResponse = await request.get(`${BASE_URL}${filesRoute}`, { headers });
    expect(filesResponse.status()).toBe(200);
    const filesBody: unknown = await filesResponse.json();
    expect(isJsonRecord(filesBody)
      && String(filesBody.user_id) === String(session.userId)
      && Array.isArray(filesBody.files)).toBe(true);

    const recipientsResponse = await request.get(`${BASE_URL}${Routes.GET_RECIPIENTS}`, { headers });
    expect(recipientsResponse.status()).toBe(200);
    expect(Array.isArray(await recipientsResponse.json())).toBe(true);

    const servicesResponse = await request.get(`${BASE_URL}${Routes.GET_SERVICES}`);
    expect(servicesResponse.status()).toBe(200);
    const services: unknown = await servicesResponse.json();
    expect(Array.isArray(services)).toBe(true);
    const service = (services as Array<{ id: number }>)[0];
    expect(service).toBeDefined();

    const serviceRoute = Helper.replaceRouteParams(Routes.GET_SERVICE, { id: service.id });
    const serviceResponse = await request.get(`${BASE_URL}${serviceRoute}`, { headers });
    expect(serviceResponse.status()).toBe(200);
    expect(await serviceResponse.json()).toEqual(expect.objectContaining({
      id: service.id,
      name: expect.any(String),
      description: expect.any(String),
    }));
  });
});
