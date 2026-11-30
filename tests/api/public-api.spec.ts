import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { loadEnvironment } from '../../utils/loadEnvironment';

loadEnvironment();

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('Public API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  console.log(BASE_URL);

  test('GET - Currency rates @master @main @sanity @smoke @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_CURRENCY_RATES}`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body: unknown = await response.json();
    expect(body).toEqual(expect.objectContaining({
      status: expect.any(String),
      title: expect.any(String),
      official_rate: expect.any(Object),
      currencies: expect.any(Object),
      ufv: expect.any(Object),
      updated_at: expect.any(String),
    }));
  });

  test('GET - Services @master @main @sanity @smoke @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_SERVICES}`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const services: unknown = await response.json();
    expect(Array.isArray(services)).toBe(true);
    expect((services as unknown[]).length).toBeGreaterThan(0);

    const firstService: unknown = (services as unknown[])[0];
    expect(typeof firstService === 'object'
      && firstService !== null
      && 'id' in firstService
      && typeof firstService.id === 'number'
      && 'name' in firstService
      && typeof firstService.name === 'string'
      && 'description' in firstService
      && typeof firstService.description === 'string').toBe(true);
  });
});
