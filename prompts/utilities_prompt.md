# AngelFire Utilities — Prompts

**Carpeta destino:** `utils/`  
**Sistema:** AngelFire, demo de banca digital  
**Base URL:** `http://localhost:3001`  
**Rutas API:** `api/endpoints/routes.ts`

Usa estos prompts para generar o actualizar utilidades pequeñas del framework Playwright + TypeScript. Las utilidades deben corresponder al flujo real de AngelFire.

## Reglas comunes #

- Crear cada archivo solicitado dentro de `utils/` con TypeScript.
- Reutilizar dependencias ya presentes en `package.json`; no instalar paquetes nuevos.
- Mantener los métodos y estructuras indicados para el archivo solicitado. No agregar funcionalidades ajenas.
- No guardar PINs, tokens, contraseñas ni otros secretos en el código fuente, prompts, títulos de tests o logs.
- Leer las credenciales de prueba desde variables de entorno; no asumir que un número de cuenta generado aleatoriamente existe o es válido.
- Usa las cuentas de prueba locales configuradas en `.env`; no escribas números de cuenta ni PINs literales en prompts, código, títulos, logs o reportes.
- Roles locales: `admin`, `cashier`, `customer-service` y `client`.
- No asumas que las cuentas existen en otro entorno ni imprimas sus valores.
- Los payloads, campos, métodos HTTP, status y permisos que no estén confirmados en la aplicación o API no deben inventarse.
- No crear archivos distintos a los solicitados. Si se solicita un archivo, devolver su código completo.

---

# 1. Crear `helper.ts`

## Prompt

Crear o actualizar `utils/helper.ts`. Exportar una clase `Helper` con exactamente estos métodos estáticos:

### 1.1 `getLoginDetails(role: 'admin' | 'cashier' | 'customer-service' | 'client')`

- Cargar las variables de entorno con la dependencia existente `dotenv`.
- Para `admin`, leer:
  - `ANGELFIRE_ADMIN_ACCOUNT_NUMBER`
  - `ANGELFIRE_ADMIN_PIN`
- Para `cashier`, leer:
  - `ANGELFIRE_CASHIER_ACCOUNT_NUMBER`
  - `ANGELFIRE_CASHIER_PIN`
- Para `customer-service`, leer:
  - `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER`
  - `ANGELFIRE_CUSTOMER_SERVICE_PIN`
- Para `client`, leer:
  - `ANGELFIRE_CLIENT_ACCOUNT_NUMBER`
  - `ANGELFIRE_CLIENT_PIN`
- Devolver `{ accountNumber, pin }` con los valores leídos.
- Si falta una variable requerida, lanzar un error que identifique el nombre de la variable ausente, pero nunca su valor.
- No usar credenciales hardcodeadas ni mostrar credenciales en logs.
- Lee los valores de `.env`; no los fijes en el código ni en los prompts.

### 1.2 `replaceRouteParams(route: string, params?: Record<string, string | number>): string`

- Sustituir en una ruta de `Routes` los parámetros con nombre, por ejemplo `:account_id`, por el valor correspondiente de `params`.
- Codificar cada valor con `encodeURIComponent`.
- Mantener intactas las rutas que no tienen parámetros.
- Si falta un parámetro de ruta requerido, lanzar un error claro que mencione el nombre del parámetro.
- No agregar el host; la función devuelve solo el path, por ejemplo `/api/v1/accounts/95`.
- No importar ni duplicar el objeto `Routes`; el llamador proporciona la constante de ruta.

## Resultado esperado

`utils/helper.ts` exporta `Helper` con un lector seguro de credenciales por rol y un reemplazador de parámetros para los paths definidos en `api/endpoints/routes.ts`. No debe incluir funciones de comercio, precios de productos ni credenciales fijas.

---

# 2. Crear `dataGenerator.ts`

## Prompt

Crear o actualizar `utils/dataGenerator.ts` usando la dependencia instalada `@faker-js/faker`, importada desde `@faker-js/faker`. Exportar una clase `RandomDataUtil`.

Implementar exactamente estos métodos estáticos para generar datos de prueba no sensibles:

### Datos personales para registro

- `getFirstName(): string`
- `getLastName(): string`
- `getFullName(): string`
- `getEmail(): string` — debe generar una dirección única para evitar colisiones entre registros.
- `getPhoneNumber(): string` — generar un teléfono de prueba compatible con el formato telefónico mostrado en AngelFire, sin afirmar que el número pertenece a una persona real.
- `getDateOfBirth(): string` — devolver `YYYY-MM-DD` para un adulto.

### Datos de importe y PIN para formularios de prueba

- `getAmount(min?: number, max?: number): number` — valor positivo en el rango solicitado, con dos decimales.
- `getPin(): string` — PIN aleatorio de cuatro dígitos para un registro de prueba.
- `getIncorrectPin(validPin: string): string` — PIN de cuatro dígitos distinto de `validPin` para un escenario negativo.

### Datos de formulario de registro

- `generateRegistrationFormData()` debe devolver valores de prueba para los campos observados en el paso de datos personales del registro: `first_name`, `last_name`, `email`, `phone`, `date_of_birth` y `pin`.
- El email debe ser único.
- El PIN de registro debe tener cuatro dígitos. Generarlo no implica que la cuenta ya exista ni que pueda iniciar sesión.
- No inventar campos de dirección ni propiedades de payload de API que no se hayan confirmado en el formulario/handler de registro.

Usar los métodos internos de `RandomDataUtil` para evitar duplicar lógica. `getIncorrectPin()` debe devolver un valor distinto del PIN recibido. No generar números de cuenta válidos, tokens, contraseñas reales, saldos ni datos de tarjetas. Para un login exitoso, usar únicamente las cuentas de prueba configuradas externamente.

## Resultado esperado

`utils/dataGenerator.ts` genera datos de persona y formulario propios de AngelFire, sin payloads de otros dominios ni secretos fijos.

---

# 3. Crear `dbClient.ts`

## Prompt

Crear `utils/dbClient.ts` usando `mysql2` y `dotenv`, ya presentes en el proyecto.

Exportar una única función asíncrona:

`executeQuery(sql: string, params?: unknown[])`

La función debe:

1. Cargar la configuración de entorno con `dotenv`.
2. Leer `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`.
3. Convertir `DB_PORT` a número si está definido.
4. Crear una conexión MySQL con `mysql2/promise`.
5. Ejecutar SQL parametrizado con `connection.execute(sql, params)`.
6. Cerrar la conexión antes de finalizar la llamada, incluso si la consulta falla.
7. Devolver el resultado de la consulta.

Usar una conexión por llamada. No crear pools, transacciones, reintentos, consultas de negocio, migraciones ni credenciales por defecto. No registrar SQL con parámetros sensibles ni capturar errores para ocultarlos.

## Resultado esperado

`utils/dbClient.ts` exporta `executeQuery()` para consultas parametrizadas contra la base de datos configurada externamente.

---

# 4. Crear `DataReader.ts`

## Prompt

Crear `utils/DataReader.ts` usando `fs`, `csv-parse/sync` y `xlsx`, disponibles en el proyecto. Exportar una clase `DataProvider` con exactamente tres métodos estáticos:

### 4.1 `readJson(filePath: string)`

- Leer el archivo en UTF-8.
- Parsearlo con `JSON.parse()` y devolver el resultado.

### 4.2 `readCsv(filePath: string)`

- Leer el archivo CSV.
- Parsearlo con `parse()` de `csv-parse/sync`, usando `columns: true` y `skip_empty_lines: true`.
- Devolver filas como objetos. Para login data-driven, conservar los nombres `testName`, `accountNumber`, `pin`, `expected` y los valores vacíos tal como estén en el archivo.

### 4.3 `readExcel(filePath: string)`

- Abrir el libro con `XLSX.readFile(filePath)` y usar la primera hoja.
- Leer las filas con `XLSX.utils.sheet_to_json(worksheet, { header: 1 })`.
- Usar la primera fila como encabezados y devolver las siguientes filas como objetos con esos nombres de columna, de modo que el formato de datos coincida con JSON/CSV.
- No convertir un PIN vacío en `0`, `null` ni un valor ficticio.

No añadir otros formatos de archivo, opciones de hoja, logging ni transformaciones que alteren los datos de prueba.

## Resultado esperado

`utils/DataReader.ts` exporta `DataProvider` para leer JSON, CSV y Excel, conservando el esquema de datos de login de AngelFire.

---

## Criterios finales

- Mantener exactamente los nombres de archivos, clases, funciones y métodos solicitados.
- No incluir credenciales válidas o secretos directamente en los archivos generados.
- Usar `Routes` como fuente de paths; `Helper.replaceRouteParams()` solo completa placeholders y no inventa endpoints.
- No generar ni ejecutar operaciones financieras reales en utilidades.
- Los errores de configuración requeridos deben ser explícitos y no revelar secretos.
- Mantener TypeScript estricto y legible para el equipo de automatización.
