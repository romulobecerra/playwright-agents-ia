# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\adminCustomerLifecycle.spec.ts >> Admin customer user lifecycle @master @isolated @admin @web
- Location: tests\web\adminCustomerLifecycle.spec.ts:29:1

# Error details

```
Error: Admin user creation failed with HTTP 422.
```

# Test source

```ts
  2   | import { Routes } from '../api/endpoints/routes';
  3   | 
  4   | export type AdminUserFormData = {
  5   |   firstName: string;
  6   |   lastName: string;
  7   |   email: string;
  8   |   phone: string;
  9   |   dateOfBirth: string;
  10  |   pin: string;
  11  | };
  12  | 
  13  | export type AdminUserSummary = {
  14  |   accountNumber: string;
  15  |   role: string;
  16  | };
  17  | 
  18  | export class AdminUsersPage {
  19  |   private readonly page: Page;
  20  | 
  21  |   // Locators
  22  |   private readonly createUserButton: Locator;
  23  |   private readonly createUserForm: Locator;
  24  |   private readonly userRoleSelector: Locator;
  25  |   private readonly usersTable: Locator;
  26  |   private readonly refreshUsersButton: Locator;
  27  |   private readonly nextUsersPageButton: Locator;
  28  |   private readonly previousUsersPageButton: Locator;
  29  | 
  30  |   constructor(page: Page) {
  31  |     this.page = page;
  32  | 
  33  |     // Initialize locators with CSS selectors
  34  |     this.createUserButton = page.getByRole('button', {
  35  |       name: 'Crear usuario (admin)',
  36  |       exact: true,
  37  |     });
  38  |     this.createUserForm = page.locator('#adminCreateUserForm');
  39  |     this.userRoleSelector = page.locator('#adminRole');
  40  |     this.usersTable = page
  41  |       .locator('section.panel.table-panel')
  42  |       .filter({ has: page.getByRole('heading', { name: 'Usuarios del sistema', exact: true }) })
  43  |       .getByRole('table');
  44  |     this.refreshUsersButton = page.getByRole('button', {
  45  |       name: 'Actualizar panel admin',
  46  |       exact: true,
  47  |     });
  48  |     this.nextUsersPageButton = page.locator('#adminUsersNextPageBtn');
  49  |     this.previousUsersPageButton = page.locator('#adminUsersPrevPageBtn');
  50  |   }
  51  | 
  52  |   /**
  53  |    * Opens the admin user creation form.
  54  |    */
  55  |   async openCreateUserForm(): Promise<void> {
  56  |     if (!(await this.createUserForm.isVisible())) {
  57  |       await this.createUserButton.click();
  58  |     }
  59  | 
  60  |     await this.createUserForm.waitFor({ state: 'visible' });
  61  |   }
  62  | 
  63  |   /**
  64  |    * Checks whether the form offers the requested user role.
  65  |    * @param role - Role value shown in the selector
  66  |    * @returns Promise<boolean> - true if the role option exists
  67  |    */
  68  |   async hasRoleOption(role: string): Promise<boolean> {
  69  |     return this.userRoleSelector.locator('option').evaluateAll(
  70  |       (options, expectedRole) => options.some(
  71  |         option => option instanceof HTMLOptionElement && option.value === expectedRole,
  72  |       ),
  73  |       role,
  74  |     );
  75  |   }
  76  | 
  77  |   /**
  78  |    * Creates a customer through the visible admin form.
  79  |    * @param user - Synthetic user data for this test
  80  |    */
  81  |   async createCustomerUser(user: AdminUserFormData): Promise<void> {
  82  |     await this.createUserForm.locator('#adminFirstName').fill(user.firstName);
  83  |     await this.createUserForm.locator('#adminLastName').fill(user.lastName);
  84  |     await this.createUserForm.locator('#adminEmail').fill(user.email);
  85  |     await this.createUserForm.locator('#adminPhone').fill(user.phone);
  86  |     await this.createUserForm.locator('#adminDateOfBirth').fill(user.dateOfBirth);
  87  |     await this.createUserForm.locator('#adminPin').fill(user.pin);
  88  |     await this.userRoleSelector.selectOption('customer');
  89  | 
  90  |     const responsePromise = this.page.waitForResponse(response => (
  91  |       response.request().method() === 'POST'
  92  |       && new URL(response.url()).pathname === Routes.POST_ADMIN_USER
  93  |     ));
  94  | 
  95  |     await this.createUserForm.getByRole('button', {
  96  |       name: 'Crear usuario',
  97  |       exact: true,
  98  |     }).click();
  99  | 
  100 |     const response = await responsePromise;
  101 |     if (!response.ok()) {
> 102 |       throw new Error(`Admin user creation failed with HTTP ${response.status()}.`);
      |             ^ Error: Admin user creation failed with HTTP 422.
  103 |     }
  104 |   }
  105 | 
  106 |   /**
  107 |    * Refreshes the admin user list.
  108 |    */
  109 |   async refreshUserList(): Promise<void> {
  110 |     await this.refreshUsersButton.click();
  111 |   }
  112 | 
  113 |   /**
  114 |    * Finds a user by the unique email generated for this test.
  115 |    * @param email - Synthetic test-user email
  116 |    * @returns Promise<AdminUserSummary | undefined> - account number and role, if found uniquely
  117 |    */
  118 |   async findUserByEmail(email: string): Promise<AdminUserSummary | undefined> {
  119 |     const row = await this.findUserRowByCellValue(2, email);
  120 |     if (!row) {
  121 |       return undefined;
  122 |     }
  123 | 
  124 |     return this.getUserSummary(row);
  125 |   }
  126 | 
  127 |   /**
  128 |    * Finds a user by the account number shown in the admin table.
  129 |    * @param accountNumber - Account number captured from the created user
  130 |    * @returns Promise<AdminUserSummary | undefined> - account number and role, if found uniquely
  131 |    */
  132 |   async findUserByAccountNumber(
  133 |     accountNumber: string,
  134 |   ): Promise<AdminUserSummary | undefined> {
  135 |     const row = await this.findUserRowByCellValue(3, accountNumber);
  136 |     if (!row) {
  137 |       return undefined;
  138 |     }
  139 | 
  140 |     return this.getUserSummary(row);
  141 |   }
  142 | 
  143 |   private async getUserSummary(row: Locator): Promise<AdminUserSummary> {
  144 |     const cells = await row.getByRole('cell').allInnerTexts();
  145 |     if (cells.length < 5) {
  146 |       throw new Error('Admin user row does not contain the expected account and role columns.');
  147 |     }
  148 | 
  149 |     return {
  150 |       accountNumber: cells[3].trim(),
  151 |       role: cells[4].trim(),
  152 |     };
  153 |   }
  154 | 
  155 |   /**
  156 |    * Deletes the uniquely identified test user through the admin table.
  157 |    * @param email - Synthetic test-user email
  158 |    */
  159 |   async deleteUserByEmail(email: string): Promise<void> {
  160 |     await this.deleteUserByCellValue(2, email);
  161 |   }
  162 | 
  163 |   /**
  164 |    * Deletes a user identified by the account number shown in the admin table.
  165 |    * @param accountNumber - Account number captured from the created user
  166 |    */
  167 |   async deleteUserByAccountNumber(accountNumber: string): Promise<void> {
  168 |     await this.deleteUserByCellValue(3, accountNumber);
  169 |   }
  170 | 
  171 |   private async deleteUserByCellValue(
  172 |     columnIndex: number,
  173 |     value: string,
  174 |   ): Promise<void> {
  175 |     const row = await this.findUserRowByCellValue(columnIndex, value);
  176 |     if (!row) {
  177 |       throw new Error('The uniquely identified test user was not found for deletion.');
  178 |     }
  179 | 
  180 |     const rows = await this.getCurrentPageUserRowsByCellValue(columnIndex, value);
  181 |     if (rows.length !== 1) {
  182 |       throw new Error('Refusing to delete because the test-user identity is not unique.');
  183 |     }
  184 | 
  185 |     const handleDialog = async (dialog: Dialog): Promise<void> => {
  186 |       await dialog.accept();
  187 |     };
  188 |     this.page.on('dialog', handleDialog);
  189 |     try {
  190 |       await rows[0].getByRole('button', { name: 'Eliminar', exact: true }).click();
  191 |     } finally {
  192 |       this.page.off('dialog', handleDialog);
  193 |     }
  194 |   }
  195 | 
  196 |   /**
  197 |    * Counts exact test-user rows across the admin table pages.
  198 |    * @param email - Synthetic test-user email
  199 |    * @returns Promise<number> - number of matching user rows
  200 |    */
  201 |   async countUsersByEmail(email: string): Promise<number> {
  202 |     return this.countUsersByCellValue(2, email);
```