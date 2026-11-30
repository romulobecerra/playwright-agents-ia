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

test.describe('Manager Read API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  console.log(BASE_URL);

  test('GET - User list and user detail @master @main @sanity @smoke @api', async ({ request }) => {
    const session = await loginAs(request, 'admin', BASE_URL);
    const headers = authorizationHeaders(session.token);
    const usersResponse = await request.get(`${BASE_URL}${Routes.GET_USERS}`, { headers });

    expect(usersResponse.status()).toBe(200);
    expect(usersResponse.headers()['content-type']).toContain('application/json');
    const usersBody: unknown = await usersResponse.json();
    expect(isJsonRecord(usersBody) && Array.isArray(usersBody.users)).toBe(true);

    if (!isJsonRecord(usersBody) || !Array.isArray(usersBody.users)) {
      throw new Error('Manager users response did not contain a user list.');
    }

    const users = usersBody.users;
    expect(users.length).toBeGreaterThan(0);

    const firstUser = users[0];
    if (!isJsonRecord(firstUser)
      || (typeof firstUser.id !== 'string' && typeof firstUser.id !== 'number')) {
      throw new Error('Manager users response did not contain a user identifier.');
    }

    const userRoute = Helper.replaceRouteParams(Routes.GET_USER, { id: firstUser.id });
    const userResponse = await request.get(`${BASE_URL}${userRoute}`, { headers });
    expect(userResponse.status()).toBe(200);
    const userBody: unknown = await userResponse.json();
    expect(isJsonRecord(userBody)
      && isJsonRecord(userBody.user)
      && String(userBody.user.id) === String(firstUser.id)).toBe(true);
  });

  test('GET - Manager reports @master @main @regression @api', async ({ request }) => {
    const session = await loginAs(request, 'admin', BASE_URL);
    const headers = authorizationHeaders(session.token);
    const reportRoutes = [
      Routes.GET_MANAGER_REPORTS_OVERVIEW,
      Routes.GET_MANAGER_REPORTS_LOANS,
      Routes.GET_MANAGER_REPORTS_ACCOUNTS_ACTIVITY,
    ];

    for (const route of reportRoutes) {
      const response = await request.get(`${BASE_URL}${route}`, { headers });
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(isJsonRecord(await response.json())).toBe(true);
    }
  });

  test('GET - Login records and download @master @main @regression @api', async ({ request }) => {
    const session = await loginAs(request, 'admin', BASE_URL);
    const headers = authorizationHeaders(session.token);
    const loginsResponse = await request.get(`${BASE_URL}${Routes.GET_LOGINS}`, { headers });

    expect(loginsResponse.status()).toBe(200);
    const loginsBody: unknown = await loginsResponse.json();
    expect(isJsonRecord(loginsBody)
      && Array.isArray(loginsBody.logins)
      && typeof loginsBody.total === 'number').toBe(true);

    const downloadResponse = await request.get(`${BASE_URL}${Routes.GET_LOGIN_DOWNLOAD}`, { headers });
    expect(downloadResponse.status()).toBe(200);
    expect(downloadResponse.headers()['content-type']).toContain('text/csv');
    expect(downloadResponse.headers()['content-disposition']).toContain('attachment');
  });

  test('GET - Operations and download @master @main @regression @api', async ({ request }) => {
    const session = await loginAs(request, 'admin', BASE_URL);
    const headers = authorizationHeaders(session.token);
    const operationsResponse = await request.get(`${BASE_URL}${Routes.GET_OPERATIONS}`, { headers });

    expect(operationsResponse.status()).toBe(200);
    const operationsBody: unknown = await operationsResponse.json();
    expect(isJsonRecord(operationsBody)
      && Array.isArray(operationsBody.operations)
      && typeof operationsBody.total === 'number').toBe(true);

    const downloadResponse = await request.get(`${BASE_URL}${Routes.GET_DOWNLOAD_OPERATIONS}`, { headers });
    expect(downloadResponse.status()).toBe(200);
    expect(downloadResponse.headers()['content-type']).toContain('text/csv');
    expect(downloadResponse.headers()['content-disposition']).toContain('attachment');
  });

  test('GET - Contacts list @master @main @regression @api', async ({ request }) => {
    const session = await loginAs(request, 'admin', BASE_URL);
    const response = await request.get(`${BASE_URL}${Routes.GET_CONTACTS}`, {
      headers: authorizationHeaders(session.token),
    });

    expect(response.status()).toBe(200);
    const body: unknown = await response.json();
    expect(isJsonRecord(body) && Array.isArray(body.contacts)).toBe(true);
  });

  test('GET - Account management summary @master @main @regression @api', async ({ request }) => {
    const clientSession = await loginAs(request, 'client', BASE_URL);
    const adminSession = await loginAs(request, 'admin', BASE_URL);
    const summaryRoute = Helper.replaceRouteParams(Routes.GET_ACCOUNT_SUMMARY, {
      account_id: clientSession.accountId,
    });
    const response = await request.get(`${BASE_URL}${summaryRoute}`, {
      headers: authorizationHeaders(adminSession.token),
    });

    expect(response.status()).toBe(200);
    const body: unknown = await response.json();
    expect(isJsonRecord(body)
      && String(body.account_id) === String(clientSession.accountId)
      && typeof body.balance === 'number'
      && Array.isArray(body.loans)).toBe(true);
  });
});
