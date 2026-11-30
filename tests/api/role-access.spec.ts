import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import {
  authorizationHeaders,
  isJsonRecord,
  loginAs,
  type ApiRole,
} from '../../utils/apiAuth';
import { loadEnvironment } from '../../utils/loadEnvironment';

loadEnvironment();

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
console.log(BASE_URL);

const roleCases: Array<{
  role: ApiRole;
  expectedRole: string;
  expectedUsersStatus: number;
}> = [
  { role: 'admin', expectedRole: 'super_admin', expectedUsersStatus: 200 },
  { role: 'client', expectedRole: 'customer', expectedUsersStatus: 403 },
  { role: 'cashier', expectedRole: 'cashier', expectedUsersStatus: 403 },
  { role: 'customer-service', expectedRole: 'customer_service', expectedUsersStatus: 403 },
];

test.describe('Role access API Tests', () => {
  for (const roleCase of roleCases) {
    test(`POST_LOGIN and GET_USERS - ${roleCase.role} access @master @main @regression @api`, async ({
      request,
    }) => {
      const session = await loginAs(request, roleCase.role, BASE_URL);
      expect(session.role).toBe(roleCase.expectedRole);

      const usersRoute = Routes.GET_USERS;
      const response = await request.get(`${BASE_URL}${usersRoute}`, {
        headers: authorizationHeaders(session.token),
      });

      expect(response.status()).toBe(roleCase.expectedUsersStatus);
      if (roleCase.expectedUsersStatus === 200) {
        expect(response.headers()['content-type']).toContain('application/json');
        const body: unknown = await response.json();
        expect(isJsonRecord(body) && Array.isArray(body.users)).toBe(true);
      }
    });
  }
});
