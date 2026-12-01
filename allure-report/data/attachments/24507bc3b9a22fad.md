# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\role-access.spec.ts >> Role access API Tests >> POST_LOGIN and GET_USERS - cashier access @master @main @regression @api
- Location: tests\api\role-access.spec.ts:31:5

# Error details

```
Error: API login for cashier returned HTTP 401.
```

# Test source

```ts
  1  | import type { APIRequestContext } from '@playwright/test';
  2  | import { Routes } from '../api/endpoints/routes';
  3  | import { Helper } from './helper';
  4  | 
  5  | export type ApiRole = 'admin' | 'cashier' | 'customer-service' | 'client';
  6  | 
  7  | export interface ApiSession {
  8  |   token: string;
  9  |   userId: string | number;
  10 |   accountId: string | number;
  11 |   role: string;
  12 | }
  13 | 
  14 | export type JsonRecord = Record<string, unknown>;
  15 | 
  16 | export function isJsonRecord(value: unknown): value is JsonRecord {
  17 |   return typeof value === 'object' && value !== null && !Array.isArray(value);
  18 | }
  19 | 
  20 | function getIdentifier(value: unknown): string | number | undefined {
  21 |   return typeof value === 'string' || typeof value === 'number' ? value : undefined;
  22 | }
  23 | 
  24 | export async function loginAs(
  25 |   request: APIRequestContext,
  26 |   role: ApiRole,
  27 |   baseUrl: string,
  28 | ): Promise<ApiSession> {
  29 |   const { accountNumber, pin } = Helper.getLoginDetails(role);
  30 |   const response = await request.post(`${baseUrl}${Routes.POST_LOGIN}`, {
  31 |     data: {
  32 |       account_number: accountNumber,
  33 |       pin,
  34 |     },
  35 |   });
  36 | 
  37 |   if (response.status() !== 200) {
> 38 |     throw new Error(`API login for ${role} returned HTTP ${response.status()}.`);
     |           ^ Error: API login for cashier returned HTTP 401.
  39 |   }
  40 | 
  41 |   const body: unknown = await response.json();
  42 |   if (!isJsonRecord(body) || typeof body.token !== 'string') {
  43 |     throw new Error(`API login for ${role} did not return an authentication token.`);
  44 |   }
  45 | 
  46 |   const user = body.user;
  47 |   const account = body.account;
  48 |   if (!isJsonRecord(user) || !isJsonRecord(account) || typeof user.role !== 'string') {
  49 |     throw new Error(`API login for ${role} did not return user and account details.`);
  50 |   }
  51 | 
  52 |   const userId = getIdentifier(user.id);
  53 |   const accountId = getIdentifier(account.id);
  54 |   if (userId === undefined || accountId === undefined) {
  55 |     throw new Error(`API login for ${role} did not return resource identifiers.`);
  56 |   }
  57 | 
  58 |   return {
  59 |     token: body.token,
  60 |     userId,
  61 |     accountId,
  62 |     role: user.role,
  63 |   };
  64 | }
  65 | 
  66 | export function authorizationHeaders(token: string): { Authorization: string } {
  67 |   return { Authorization: `Bearer ${token}` };
  68 | }
  69 | 
```