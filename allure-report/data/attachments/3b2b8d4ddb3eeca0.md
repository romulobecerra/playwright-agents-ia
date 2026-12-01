# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\customerServiceAccess.spec.ts >> cashier access, sign-out, and protected dashboard @master @sanity @regression @web
- Location: tests\web\customerServiceAccess.spec.ts:28:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

Expected: ArrayContaining ["Aplicar deposito", "Aplicar retiro", "Pagar servicio", "Transferir"]
Received: ["Actualizar datos", "Cambiar PIN", "Credenciales Basica", "API keys", "Ocultar seccion", "Base URL", "Guardar", "Cerrar sesion", "Idioma", "Vista cajero", …]
```

# Test source

```ts
  1   | /**
  2   |  * Test Case: Independent role access and protected sign-out
  3   |  *
  4   |  * Tags: @master @sanity @regression @web
  5   |  *
  6   |  * Steps:
  7   |  * 1) Sign in as each configured role and inspect its available functions
  8   |  * 2) Sign out and verify protected dashboard access is denied
  9   |  * 3) Confirm read-only inspection made no data changes
  10  |  */
  11  | 
  12  | import { test, expect } from '../../fixtures/pageFixtures';
  13  | import { Helper } from '../../utils/helper';
  14  | 
  15  | const roles = ['customer-service', 'client', 'cashier', 'admin'] as const;
  16  | type Role = (typeof roles)[number];
  17  | const expectedRoleLabels: Partial<Record<Role, string>> = {
  18  |   client: 'customer',
  19  |   cashier: 'cashier',
  20  |   admin: 'admin',
  21  | };
  22  | 
  23  | const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
  24  | 
  25  | test.use({ screenshot: 'off', video: 'off', trace: 'off' });
  26  | 
  27  | for (const role of roles) {
  28  |   test(`${role} access, sign-out, and protected dashboard @master @sanity @regression @web`, async ({
  29  |     page,
  30  |     loginPage,
  31  |     dashboardPage,
  32  |     autoAcceptDialogs,
  33  |   }) => {
  34  |     const loginUrl = page.url();
  35  |     const dashboardUrl = new URL('/angelfire/dashboard.html', loginUrl).toString();
  36  |     const observedMutationMethods: string[] = [];
  37  |     const { accountNumber, pin } = Helper.getLoginDetails(role);
  38  | 
  39  |     await test.step('1) Sign in and verify the displayed identity and role', async () => {
  40  |       if (role === 'admin') {
  41  |         await loginPage.loginAsAdmin(accountNumber, pin);
  42  |       } else {
  43  |         await loginPage.login(accountNumber, pin);
  44  |       }
  45  | 
  46  |       await expect(page).toHaveURL(/\/angelfire\/dashboard\.html$/);
  47  |       expect(await dashboardPage.isDashboardVisible()).toBe(true);
  48  |       const expectedRole = expectedRoleLabels[role];
  49  |       if (expectedRole) {
  50  |         expect(await dashboardPage.isRoleVisible(expectedRole)).toBe(true);
  51  |       } else {
  52  |         expect(await dashboardPage.hasRecognizedRoleLabel()).toBe(true);
  53  |       }
  54  |     });
  55  | 
  56  |     const visibleFeatures = await dashboardPage.getVisibleFeatureLabels();
  57  |     const displayedRole = await dashboardPage.getRoleLabel();
  58  |     const contactsSectionVisible = await dashboardPage.isContactsSectionVisible();
  59  |     const observeMutation = (request: { method(): string }): void => {
  60  |       const method = request.method().toUpperCase();
  61  |       if (mutatingMethods.has(method)) {
  62  |         observedMutationMethods.push(method);
  63  |       }
  64  |     };
  65  |     page.on('request', observeMutation);
  66  | 
  67  |     await test.step('2) Verify role-specific functions without submitting forms', async () => {
  68  |       expect(visibleFeatures.length).toBeGreaterThan(0);
  69  | 
  70  |       if (role === 'client') {
  71  |         expect(await dashboardPage.isClientViewVisible()).toBe(true);
  72  |         expect(await dashboardPage.isAdminViewVisible()).toBe(false);
  73  |         expect(await dashboardPage.isCashierViewVisible()).toBe(false);
  74  |         expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(false);
  75  |         expect(contactsSectionVisible).toBe(false);
  76  |         expect(await dashboardPage.areClientSummaryAreasVisible()).toBe(true);
  77  |         expect(await dashboardPage.getClientTablePageSizeOptions('installments'))
  78  |           .toEqual(['10', '20', '50']);
  79  |         expect(await dashboardPage.getClientTablePageSizeOptions('transactions'))
  80  |           .toEqual(['10', '20', '50']);
  81  |       } else if (role === 'cashier') {
  82  |         expect(await dashboardPage.isClientViewVisible()).toBe(false);
  83  |         await dashboardPage.openCashierView();
  84  |         const cashierVisibleFeatures = await dashboardPage.getVisibleFeatureLabels();
> 85  |         expect(cashierVisibleFeatures).toEqual(expect.arrayContaining([
      |                                        ^ Error: expect(received).toEqual(expected) // deep equality
  86  |           'Aplicar deposito',
  87  |           'Aplicar retiro',
  88  |           'Pagar servicio',
  89  |           'Transferir',
  90  |         ]));
  91  |         expect(cashierVisibleFeatures).not.toContain('Crear usuario (admin)');
  92  |         expect(cashierVisibleFeatures).not.toContain('Originar prestamo (admin)');
  93  |       } else if (role === 'customer-service') {
  94  |         expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(true);
  95  |         expect(await dashboardPage.isClientViewVisible()).toBe(false);
  96  |         expect(await dashboardPage.isAdminViewVisible()).toBe(false);
  97  |         expect(await dashboardPage.isCashierViewVisible()).toBe(false);
  98  |         expect(await dashboardPage.isCustomerServiceSearchVisible()).toBe(true);
  99  |       } else {
  100 |         expect(await dashboardPage.isAdminViewVisible()).toBe(true);
  101 |         expect(await dashboardPage.isClientViewVisible()).toBe(false);
  102 |         expect(await dashboardPage.isCashierViewVisible()).toBe(false);
  103 |         expect(await dashboardPage.isCustomerServiceViewVisible()).toBe(false);
  104 |         expect(visibleFeatures).toEqual(expect.arrayContaining([
  105 |           'Crear usuario (admin)',
  106 |           'Originar prestamo (admin)',
  107 |           'Operar cuenta de usuario',
  108 |           'Eliminar usuario',
  109 |         ]));
  110 |       }
  111 |     });
  112 | 
  113 |     await dashboardPage.openClientView();
  114 |     if (role === 'client') {
  115 |       expect(await dashboardPage.hasVisibleIdentity(accountNumber)).toBe(true);
  116 |     }
  117 | 
  118 |     await test.step('3) Record available controls without exposing account data', async () => {
  119 |       await test.info().attach('role-access.json', {
  120 |         body: JSON.stringify({
  121 |           displayedRole,
  122 |           visibleFeatures,
  123 |           contactsSectionVisible,
  124 |         }, null, 2),
  125 |         contentType: 'application/json',
  126 |       });
  127 |     });
  128 | 
  129 |     await test.step('4) Sign out and verify direct dashboard access is protected', async () => {
  130 |       page.off('request', observeMutation);
  131 |       const stopDialogHandling = await autoAcceptDialogs();
  132 |       try {
  133 |         await dashboardPage.logout();
  134 |       } finally {
  135 |         await stopDialogHandling();
  136 |       }
  137 | 
  138 |       await expect(page).toHaveURL(/\/angelfire\/(?:login\.html)?(?:\?.*)?$/);
  139 |       await page.goto(dashboardUrl);
  140 |       await expect(page).toHaveURL(url => (
  141 |         url.pathname === '/angelfire/' || url.pathname === '/angelfire/login.html'
  142 |       ));
  143 |       expect(await dashboardPage.isDashboardVisible()).toBe(false);
  144 |     });
  145 | 
  146 |     await test.step('5) Verify read-only inspection triggered no mutations', async () => {
  147 |       expect(observedMutationMethods).toEqual([]);
  148 |     });
  149 | 
  150 |     console.log(`✅ Verified ${role} access and protected sign-out without data changes.`);
  151 |   });
  152 | }
  153 | 
```