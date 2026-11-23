# AngelFire API Test Prompts

**Sistema:** AngelFire, demo de banca digital  
**Base URL:** `http://localhost:3001`  
**Fuente de rutas y métodos:** `api/endpoints/routes.ts`  
**Ubicación sugerida de pruebas:** `tests/api/`

Usa este documento para generar pruebas de API con Playwright y TypeScript enfocadas en el comportamiento de AngelFire. No inventes rutas. La lista `Routes` es la fuente de verdad para los paths; los contratos de request/response deben confirmarse con el servicio, la UI o respuestas reales del entorno.

## Contexto de autenticación

Las credenciales de prueba de la instancia local se leen desde `.env`:

| Rol | Variable de cuenta | Variable de PIN |
|---|---|---|
| Admin | `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` | `ANGELFIRE_ADMIN_PIN` |
| Cashier | `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` | `ANGELFIRE_CASHIER_PIN` |
| Customer-service | `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` | `ANGELFIRE_CUSTOMER_SERVICE_PIN` |
| Client | `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` | `ANGELFIRE_CLIENT_PIN` |

- El login de AngelFire usa número de cuenta y PIN.
- Lee las credenciales de variables de entorno; nunca copies sus valores a los prompts, pruebas, títulos, logs ni reportes.
- `.env` es local y debe permanecer ignorado por Git.
- No asumas que los nombres de rol indicados coinciden exactamente con el texto de la respuesta; valida el rol observado.
- `POST_LOGIN` (`/api/v1/login`) devolvió HTTP `200` al iniciar sesión desde la UI. La respuesta observada contiene `message`, `token`, `user` y `account`; el usuario incluye `role` y la cuenta `account_number`. Valida esos campos sin imprimir ni adjuntar el token ni el PIN a logs, errores, traces o reportes.
- `routes.ts` documenta paths, pero no define payloads, autenticación, permisos, códigos de estado ni esquemas completos. No conviertas los ejemplos de este documento ni los schemas existentes en contratos garantizados si no se verifican.
- Los identificadores de ruta `:id`, `:account_id`, `:loan_id`, `:user_id` y `:file_id` son parámetros de ruta; resuélvelos con datos del API. No asumas que `account_number` es el ID interno de la cuenta.
- Usa el mecanismo de autenticación que acepte cada endpoint (por ejemplo, token Bearer o cookie de sesión) y obtenlo durante la prueba. No compartas estado de autenticación entre pruebas salvo que sea intencional.

## Reglas comunes

- Implementa pruebas con `@playwright/test` y `request`/`APIRequestContext` en `tests/api/`.
- Reutiliza las constantes de `Routes` desde `api/endpoints/routes.ts`. Sustituye sus parámetros de ruta de forma segura y clara.
- Usa `Routes.BASE_URL` (`http://localhost:3001`) en vez de repetir hosts.
- Aserta status, content type, forma y campos relevantes según el contrato comprobado. No afirmes códigos, nombres de campos, mensajes o arreglos de respuesta que no estén confirmados.
- Para errores, verifica que la solicitud falle de la forma prevista por el contrato real; no asumas `401`, `403`, `404` o un texto concreto sin evidencia.
- Mantén independientes las pruebas; los flujos que reutilizan IDs o tokens deben obtenerlos dentro de la propia prueba o de un fixture explícito.
- Usa `testdata/angelfire_logindata.csv`, `testdata/angelfire_logindata.json` o `testdata/angelfire_logindata.xlsx` para login data-driven cuando se solicite. Comprueba que cada fila marcada como `success` use una cuenta realmente válida.
- No imprimas datos sensibles. En especial, nunca incluyas PIN, token, cabeceras `Authorization` ni respuestas de autenticación completas en títulos, mensajes de assertion o reportes.
- Los POST, PUT, PATCH y DELETE pueden persistir cambios. No los ejecutes en la instancia compartida con cuentas o registros reales salvo que sean operaciones de setup/cleanup autorizadas y no destructivas.
- Prueba operaciones financieras y acciones administrativas mutantes solo en un entorno desechable/restaurable, con datos creados para la prueba y limpieza segura. No deposites, retires, transfieras, pagues, bloquees, desactives ni elimines datos compartidos.
- La autorización para mutaciones API es independiente de `ANGELFIRE_TEST_USER_CLEANUP_AUTHORIZED`. Requiere `ANGELFIRE_TEST_ENV_ISOLATED=true` y `ANGELFIRE_API_MUTATIONS_AUTHORIZED=true`; no configures esta última en `.env` sin autorización explícita. No habilites ni ejecutes pruebas mutantes durante una validación de solo lectura.
- No hagas ejecutables los casos mutantes hasta confirmar sus payloads y disponer de recursos de prueba desechables específicos del endpoint; nunca uses las cuentas compartidas de Client, Cashier o Admin como cuentas de mutación.
- Los schemas JSON de `api/schemas/` son auxiliares y pueden contener campos/códigos inferidos; usa `routes.ts` para paths y confirma el contrato de ejecución antes de hacer aserciones exactas. No existe actualmente `cashier_api_schema.json`.

---

# Catálogo de endpoints

Usa exclusivamente estos nombres de `Routes` y paths. `PATH_PROFILE` está nombrado como PATCH, pero la constante no especifica el verbo HTTP: confirmar el verbo soportado por el handler antes de escribir la prueba.

## Public APIs

| Constante | Método | Path |
|---|---|---|
| `POST_REGISTER` | POST | `/api/v1/register` |
| `POST_LOGIN` | POST | `/api/v1/login` |
| `GET_CURRENCY_RATES` | GET | `/api/v1/currency_rates` |
| `GET_SERVICES` | GET | `/api/v1/services` |

## Client APIs

| Constante | Método | Path |
|---|---|---|
| `POST_LOGOUT` | POST | `/api/v1/logout` |
| `GET_PRACTICE_PARAMS` | GET | `/api/v1/practice/params` |
| `GET_ACCOUNTS` | GET | `/api/v1/accounts` |
| `POST_ACCOUNT` | POST | `/api/v1/accounts` |
| `GET_ACCOUNT` | GET | `/api/v1/accounts/:id` |
| `GET_BALANCE` | GET | `/api/v1/accounts/:id/balance` |
| `GET_SUMMARY` | GET | `/api/v1/accounts/:id/summary` |
| `POST_DEPOSIT` | POST | `/api/v1/accounts/:id/deposit` |
| `POST_WITHDRAW` | POST | `/api/v1/accounts/:id/withdraw` |
| `POST_TRANSFER` | POST | `/api/v1/accounts/:id/transfer` |
| `POST_PAY_SERVICE` | POST | `/api/v1/accounts/:id/pay_service` |
| `GET_TRANSACTION` | GET | `/api/v1/accounts/:account_id/transactions` |
| `POST_TRANSACTION` | POST | `/api/v1/accounts/:account_id/transactions` |
| `GET_LOANS` | GET | `/api/v1/accounts/:account_id/loans` |
| `POST_LOAN` | POST | `/api/v1/accounts/:account_id/loans` |
| `GET_LOAN` | GET | `/api/v1/accounts/:account_id/loans/:id` |
| `POST_PAY_LOAN` | POST | `/api/v1/accounts/:account_id/loans/:id/pay` |
| `GET_INSTALLMENTS` | GET | `/api/v1/accounts/:account_id/loans/:id/installments` |
| `GET_RECIPIENTS` | GET | `/api/v1/recipients` |
| `POST_RECIPIENT` | POST | `/api/v1/recipients` |
| `DELETE_RECIPIENT` | DELETE | `/api/v1/recipients/:id` |
| `GET_RECIPIENTS_SEARCH` | GET | `/api/v1/recipients/search` |
| `GET_SERVICE` | GET | `/api/v1/services/:id` |
| `POST_ATM_DEPOSIT` | POST | `/api/v1/atm/accounts/:id/deposit` |
| `POST_ATM_WITHDRAW` | POST | `/api/v1/atm/accounts/:id/withdraw` |
| `GET_ATM_BALANCE` | GET | `/api/v1/atm/accounts/:id/balance` |
| `GET_ATM_STATEMENT` | GET | `/api/v1/atm/accounts/:id/statement` |
| `PUT_PROFILE` | PUT | `/api/v1/users/:id` |
| `PATH_PROFILE` | PATCH* | `/api/v1/users/:id` |
| `PUT_BASIC_AUTH_PASSWORD` | PUT | `/api/v1/users/:id/basic_auth_password` |
| `GET_PROFILE` | GET | `/api/v1/users/:id/profile` |
| `GET_ADDRESS` | GET | `/api/v1/users/:id/address` |
| `PUT_ADDRESS` | PUT | `/api/v1/users/:id/address` |
| `GET_API_KEYS` | GET | `/api/v1/users/:user_id/api_keys` |
| `POST_API_KEY` | POST | `/api/v1/users/:user_id/api_keys` |
| `DELETE_API_KEY` | DELETE | `/api/v1/users/:user_id/api_keys/:id` |
| `GET_FILE` | GET | `/api/v1/users/:id/files` |
| `POST_FILE` | POST | `/api/v1/users/:id/files` |
| `DELETE_FILE` | DELETE | `/api/v1/users/:id/files/:file_id` |

## Cashier APIs

| Constante | Método | Path |
|---|---|---|
| `POST_CASHIER_DEPOSIT` | POST | `/api/v1/manager/accounts/:account_id/deposit` |
| `POST_CASHIER_WITHDRAW` | POST | `/api/v1/manager/accounts/:account_id/withdraw` |

## Manager APIs

| Constante | Método | Path |
|---|---|---|
| `GET_CONTACTS` | GET | `/api/v1/contacts` |
| `POST_CONTACT` | POST | `/api/v1/contacts` |
| `GET_CONTACT` | GET | `/api/v1/contacts/:id` |
| `GET_MANAGER_REPORTS_OVERVIEW` | GET | `/api/v1/manager/reports/overview` |
| `GET_MANAGER_REPORTS_LOANS` | GET | `/api/v1/manager/reports/loans` |
| `GET_MANAGER_REPORTS_ACCOUNTS_ACTIVITY` | GET | `/api/v1/manager/reports/accounts_activity` |
| `GET_LOGINS` | GET | `/api/v1/manager/logins` |
| `GET_LOGIN_DOWNLOAD` | GET | `/api/v1/manager/logins/download` |
| `GET_USERS` | GET | `/api/v1/manager/users` |
| `GET_USER` | GET | `/api/v1/manager/users/:id` |
| `POST_CANCEL_LOAN` | POST | `/api/v1/manager/loans/:id/cancel` |
| `POST_LOAN_PREVIEW` | POST | `/api/v1/manager/accounts/:account_id/loans/preview` |
| `POST_LOANS` | POST | `/api/v1/manager/accounts/:account_id/loans` |
| `GET_ACCOUNT_SUMMARY` | GET | `/api/v1/manager/accounts/:account_id/summary` |
| `GET_INSTALLMENTS_` | GET | `/api/v1/manager/accounts/:account_id/loans/:loan_id/installments` |
| `GET_INSTALLMENTS_SUMMARY` | GET | `/api/v1/manager/accounts/:account_id/loans/:loan_id/installments/summary` |
| `GET_INSTALLMENTS_DOWNLOAD` | GET | `/api/v1/manager/accounts/:account_id/loans/:loan_id/installments/download` |
| `GET_OPERATIONS` | GET | `/api/v1/manager/operations` |
| `GET_DOWNLOAD_OPERATIONS` | GET | `/api/v1/manager/operations/download` |
| `POST_PAY_LOAN_GESTION` | POST | `/api/v1/manager/accounts/:account_id/loans/:loan_id/pay` |

## Admin APIs

| Constante | Método | Path |
|---|---|---|
| `POST_ADMIN_USER` | POST | `/api/v1/manager/users` |
| `GET_ADMIN_USER` | GET | `/api/v1/manager/users/:id` |
| `PATCH_ADMIN_USER` | PATCH | `/api/v1/manager/users/:id` |
| `PATCH_ADMIN_USER_BLOCK` | PATCH | `/api/v1/manager/users/:id/block` |
| `PATCH_ADMIN_USER_UNBLOCK` | PATCH | `/api/v1/manager/users/:id/unblock` |
| `PATCH_ADMIN_USER_DELETE` | PATCH | `/api/v1/manager/users/:id/deactivate` |
| `DELETE_ADMIN_USER` | DELETE | `/api/v1/manager/users/:id` |

---

# Escenarios de prueba sugeridos

## 1. Login válido por rol

Crear pruebas independientes para las cuentas customer y admin:

1. Enviar `POST_LOGIN` con las credenciales de prueba del rol correspondiente y el formato de request que acepta el servicio.
2. Verificar el status exitoso observado (HTTP `200` en la instancia local).
3. Validar `message`, `token`, `user` y `account` según el response comprobado; validar rol y número de cuenta esperados.
4. Mantener el token en memoria para las pruebas que necesiten autenticación; no escribirlo a logs o artefactos.

## 2. Login inválido y logout

- Probar credenciales inválidas, cuenta desconocida, PIN vacío y campos vacíos.
- Afirmar rechazo y ausencia de autenticación según el contrato real; no fijar mensaje/código sin comprobarlo.
- Con un login válido, invocar `POST_LOGOUT` si aplica al mecanismo de sesión y verificar que la sesión/token deja de permitir las operaciones protegidas según el comportamiento implementado.

## 3. APIs públicas de lectura

- `GET_CURRENCY_RATES`: probar consulta por defecto y parámetros solo si el handler los soporta; validar forma y tipos de la respuesta observada.
- `GET_SERVICES`: verificar estructura de la lista de servicios que utiliza la UI.
- Para `POST_REGISTER`, probar validación y alta solo en entorno aislado con email/datos únicos. Capturar el ID y limpiar el usuario únicamente si existe una estrategia segura y aprobada.

## 4. Consultas del cliente

Con login customer y autenticación real:

- Consultar `GET_ACCOUNTS`, `GET_ACCOUNT`, `GET_BALANCE`, `GET_SUMMARY`.
- Consultar transacciones (`GET_TRANSACTION`), préstamos (`GET_LOANS`, `GET_LOAN`) e installments (`GET_INSTALLMENTS`).
- Consultar destinatarios (`GET_RECIPIENTS`, `GET_RECIPIENTS_SEARCH`), servicios (`GET_SERVICE`), estado ATM (`GET_ATM_BALANCE`, `GET_ATM_STATEMENT`), perfil/domicilio (`GET_PROFILE`, `GET_ADDRESS`), API keys (`GET_API_KEYS`) y archivos (`GET_FILE`).
- Usar IDs devueltos por el API o datos preparados; no asumir IDs fijos, saldos, montos, número de resultados ni contenido estático.
- Probar IDs inexistentes y acceso a recursos ajenos solo si el entorno y la política permiten hacerlo, y validar la respuesta conforme al contrato observado.

## 5. Operaciones del cliente (solo datos desechables)

En un entorno aislado y restaurable, cubrir:

- `POST_ACCOUNT`, `POST_DEPOSIT`, `POST_WITHDRAW`, `POST_TRANSFER`, `POST_PAY_SERVICE`.
- `POST_TRANSACTION`, `POST_LOAN`, `POST_PAY_LOAN`.
- `POST_RECIPIENT` y su limpieza con `DELETE_RECIPIENT`.
- Operaciones ATM `POST_ATM_DEPOSIT` y `POST_ATM_WITHDRAW`.
- Actualizaciones de perfil, PIN/password básico y domicilio (`PUT_PROFILE`, `PATH_PROFILE`, `PUT_BASIC_AUTH_PASSWORD`, `PUT_ADDRESS`).
- Gestión de API keys (`POST_API_KEY`, `DELETE_API_KEY`) y archivos (`POST_FILE`, `DELETE_FILE`).

Para cada operación, comprobar validación de entrada, autorización, resultado y efectos en consultas posteriores cuando el sistema lo permita. No utilizar cuentas compartidas para probar operaciones que alteren saldo, préstamos, identidad o archivos.

## 6. Cashier

- Probar `POST_CASHIER_DEPOSIT` y `POST_CASHIER_WITHDRAW` solo con una cuenta/rol cashier preparada en el entorno de pruebas.
- No asumir que las cuentas de prueba customer o admin son cashier.
- Verificar autorización del rol y efectos financieros únicamente con datos aislados.

## 7. Manager

- Consultas: contactos (`GET_CONTACTS`, `GET_CONTACT`), reportes (`GET_MANAGER_REPORTS_OVERVIEW`, `GET_MANAGER_REPORTS_LOANS`, `GET_MANAGER_REPORTS_ACCOUNTS_ACTIVITY`), logins (`GET_LOGINS`, `GET_LOGIN_DOWNLOAD`), usuarios (`GET_USERS`, `GET_USER`), resumen de cuenta, cuotas y descargas (`GET_ACCOUNT_SUMMARY`, `GET_INSTALLMENTS_`, `GET_INSTALLMENTS_SUMMARY`, `GET_INSTALLMENTS_DOWNLOAD`) y operaciones (`GET_OPERATIONS`, `GET_DOWNLOAD_OPERATIONS`).
- Escrituras: `POST_CONTACT`, `POST_LOAN_PREVIEW`, `POST_LOANS`, `POST_CANCEL_LOAN`, `POST_PAY_LOAN_GESTION`.
- Para descargas, validar status, headers y contenido según el formato real (sin asumir CSV/PDF/binary de antemano).
- Ejecutar escrituras únicamente en entorno aislado. No cancelar ni pagar préstamos en datos compartidos.

## 8. Admin

- Verificar endpoints de usuarios: crear (`POST_ADMIN_USER`), leer (`GET_ADMIN_USER`), editar (`PATCH_ADMIN_USER`), bloquear/desbloquear, desactivar y eliminar.
- Usar solo un usuario de prueba creado para la ejecución. Nunca bloquear, desactivar o eliminar las cuentas proporcionadas ni datos preexistentes.
- Comprobar que customer no obtiene privilegios administrativos y que admin solo accede a las funciones permitidas por la política real.
- Limpiar únicamente los registros creados por la prueba, sin borrar datos si la identidad del recurso no está confirmada.

## 9. Pruebas data-driven de login

Leer los casos desde uno de estos archivos:

- `testdata/angelfire_logindata.csv`
- `testdata/angelfire_logindata.json`
- `testdata/angelfire_logindata.xlsx`

Campos: `testName`, `accountNumber`, `pin`, `expected` (`success` o `failure`); `role` puede añadirse para verificar autorización. Crear un caso independiente por fila, mantener vacíos/espacios tal como se proporcionan y nunca incluir el PIN en el nombre del test o salida. Para `success`, utilizar las cuentas confirmadas en este documento. No aceptar otras filas marcadas `success` sin verificar previamente que sus credenciales sean válidas en el entorno.

## Resultado esperado

Las pruebas representan los endpoints de AngelFire definidos en `routes.ts`, validan respuestas reales sin imponer contratos inventados y no alteran cuentas ni datos compartidos.
