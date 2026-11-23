import type { APIRequestContext } from '@playwright/test';
import { Routes } from '../api/endpoints/routes';
import { Helper } from './helper';

export type ApiRole = 'admin' | 'cashier' | 'customer-service' | 'client';

export interface ApiSession {
  token: string;
  userId: string | number;
  accountId: string | number;
  role: string;
}

export type JsonRecord = Record<string, unknown>;

export function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getIdentifier(value: unknown): string | number | undefined {
  return typeof value === 'string' || typeof value === 'number' ? value : undefined;
}

export async function loginAs(
  request: APIRequestContext,
  role: ApiRole,
  baseUrl: string,
): Promise<ApiSession> {
  const { accountNumber, pin } = Helper.getLoginDetails(role);
  const response = await request.post(`${baseUrl}${Routes.POST_LOGIN}`, {
    data: {
      account_number: accountNumber,
      pin,
    },
  });

  if (response.status() !== 200) {
    throw new Error(`API login for ${role} returned HTTP ${response.status()}.`);
  }

  const body: unknown = await response.json();
  if (!isJsonRecord(body) || typeof body.token !== 'string') {
    throw new Error(`API login for ${role} did not return an authentication token.`);
  }

  const user = body.user;
  const account = body.account;
  if (!isJsonRecord(user) || !isJsonRecord(account) || typeof user.role !== 'string') {
    throw new Error(`API login for ${role} did not return user and account details.`);
  }

  const userId = getIdentifier(user.id);
  const accountId = getIdentifier(account.id);
  if (userId === undefined || accountId === undefined) {
    throw new Error(`API login for ${role} did not return resource identifiers.`);
  }

  return {
    token: body.token,
    userId,
    accountId,
    role: user.role,
  };
}

export function authorizationHeaders(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
