# AngelFire Web Test Prompts

**Aplicación:** AngelFire, demo de banca digital  
**URL de inicio de sesión:** `http://localhost:3001/angelfire/login.html`  
**URL pública:** `http://localhost:3001/angelfire/`  
**Panel autenticado:** `http://localhost:3001/angelfire/dashboard.html`


Usa estos escenarios como catálogo para crear pruebas web con Playwright y TypeScript. Implementa únicamente los escenarios solicitados, siguiendo la estructura del proyecto y reutilizando sus utilidades existentes. Los selectores accesibles y el comportamiento real de la aplicación tienen prioridad sobre nombres o mensajes supuestos.

Implementa estos escenarios siguiendo convenciones del framework definidos en playwright-mcp-context.md

## Contexto de acceso para pruebas locales

Estas cuentas de prueba fueron proporcionadas para la instancia local:

| Rol | Variable de cuenta | Variable de PIN |
|---|---|---|
| Admin | `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` | `ANGELFIRE_ADMIN_PIN` |
| Cashier | `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` | `ANGELFIRE_CASHIER_PIN` |
| Customer-service | `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` | `ANGELFIRE_CUSTOMER_SERVICE_PIN` |
| Client | `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` | `ANGELFIRE_CLIENT_PIN` |

- Inicia sesión con **número de cuenta y PIN**, no con correo y contraseña.
- Lee tanto números de cuenta como PIN desde las variables indicadas; no incluyas sus valores en prompts ni código.
- Configura las variables en `.env` local, que debe permanecer ignorado por Git.
- No leas credenciales desde otros archivos ni las imprimas en títulos, logs, aserciones, capturas o reportes.
- Estas son cuentas de prueba locales; no las presentes como credenciales de producción.
- No asumas que los nombres de rol indicados coinciden exactamente con el texto de la interfaz. Inspecciona la aplicación y valida el rol mostrado y las opciones disponibles.
- No verifiques ni imprimas tokens de autenticación.
- Para un inicio de sesión exitoso, valida el panel, la identidad visible y las opciones que correspondan al rol. No fijes datos variables como saldos, nombres ni movimientos.

## Convenciones de implementación

- Crea las pruebas web en `tests/web/` usando `@playwright/test`.
- Usa la URL completa de inicio de sesión indicada arriba o configura una `baseURL` reutilizable; no inventes una URL alternativa.
- Usa locators accesibles de Playwright (`getByRole`, `getByLabel`, etc.) según los nombres reales de la interfaz en español.
- Mantén cada prueba independiente: inicia o cierra sesión dentro de la propia prueba y no dependas del orden de ejecución.
- Si una prueba utiliza datos compartidos, no la ejecutes en paralelo cuando pueda afectar a otra.
- Usa las utilidades existentes si aplican. No des por hecho que hay un Page Object, fixture o `DataReader` disponible; créalo solo si aporta reutilización a los escenarios solicitados.
- Para datos de prueba, aprovecha Faker o las dependencias de lectura de archivos instaladas. No hardcodees datos efímeros dentro de los tests.
- No asumas mensajes de error, códigos, etiquetas, campos, estados ni resultados que no estén descritos aquí o comprobados en la aplicación. Verifica el resultado que la UI realmente presenta.
- Las operaciones financieras y administrativas modifican datos. No las confirmes en una instancia compartida: ejecútalas solo en un entorno desechable/restaurable y con datos controlados. En caso contrario, limita la prueba a la visualización, validación o previsualización.

---

# Escenarios

## 1. Inicio de sesión válido como client

1. Abrir `http://localhost:3001/angelfire/login.html`.
2. Leer `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` y `ANGELFIRE_CLIENT_PIN` desde el entorno y completar los campos.
3. Pulsar **Ingresar**.
4. Verificar que se abre el panel (`/angelfire/dashboard.html`).
5. Verificar la identidad y el rol que muestra realmente la aplicación.
6. Verificar que están disponibles las funciones de cliente que la UI presenta.
7. No validar saldos, movimientos ni datos variables fijos.

**Resultado esperado:** se autentica la cuenta Client y se presenta su panel.

## 2. Inicio de sesión válido como admin

1. Abrir la página de login.
2. Leer `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` y `ANGELFIRE_ADMIN_PIN` desde el entorno y completar los campos.
3. Si la UI ofrece un acceso administrativo separado, seleccionarlo según el control real.
4. Verificar que la autenticación termina en el panel y muestra la identidad y el rol observados.
5. Verificar qué secciones administrativas están habilitadas, sin asumir nombres no comprobados.

**Resultado esperado:** se autentica el admin y se habilitan sus secciones administrativas.

## 3. Inicio de sesión válido como cashier

1. Abrir la página de login.
2. Leer `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` y `ANGELFIRE_CASHIER_PIN` desde el entorno y completar los campos.
3. Iniciar sesión usando los controles reales de la UI.
4. Verificar panel, identidad y rol observados.
5. Identificar las funciones de caja que la UI habilita.
6. Verificar que no se presentan como disponibles funciones de cliente o administración que el rol no tenga.

**Resultado esperado:** se autentica Cashier y la UI refleja los permisos observados para ese rol.

## 4. Inicio de sesión válido como customer-service

1. Abrir la página de login.
2. Leer `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` y `ANGELFIRE_CUSTOMER_SERVICE_PIN` desde el entorno y completar los campos.
3. Iniciar sesión usando los controles reales de la UI.
4. Verificar panel, identidad y rol observados.
5. Identificar las funciones de atención al cliente que la UI habilita; no asumir que puede operar cuentas o transacciones.
6. Verificar que no se presentan como disponibles funciones de administración o caja que el rol no tenga.

**Resultado esperado:** se autentica Customer-service y la UI refleja los permisos observados para ese rol.

## 5. Inicio de sesión inválido

1. Abrir la página de login.
2. Usar un PIN incorrecto para una cuenta conocida o un número de cuenta no válido.
3. Pulsar **Ingresar**.
4. Verificar que no se abre el panel autenticado.
5. Verificar que la UI indica el fallo de autenticación, usando el mensaje real mostrado por la aplicación.

**Resultado esperado:** se rechazan las credenciales y la sesión no queda autenticada.

## 6. Validación de campos vacíos

1. Abrir la página de login y dejar vacíos el número de cuenta y el PIN.
2. Pulsar **Ingresar**.
3. Verificar el comportamiento real de validación del navegador o de la aplicación.
4. Verificar que no se autentica al usuario.

Repetir con solo el número de cuenta vacío y con solo el PIN vacío, si la aplicación permite enviar cada caso.

**Resultado esperado:** los datos incompletos no permiten iniciar sesión; no sustituir campos vacíos por valores de relleno.

## 7. Mostrar y ocultar el PIN

1. Abrir la página de login y escribir un PIN de prueba.
2. Pulsar **Ver PIN**.
3. Verificar que el campo deja de ocultar el valor.
4. Volver a pulsar el control.
5. Verificar que el PIN vuelve a ocultarse y que el valor del campo no cambió.

**Resultado esperado:** el control alterna la visibilidad sin alterar el PIN.

## 8. Asistente de registro

1. Abrir la página de login y pulsar **No tengo cuenta, registrarme**.
2. Verificar que aparece el asistente de registro con los pasos **Datos personales**, **Domicilio** y **Confirmacion**.
3. Verificar los campos visibles del paso actual; en datos personales se incluyen nombre, apellido, correo, teléfono, fecha de nacimiento y PIN de 4 dígitos.
4. Verificar que el PIN puede mostrarse u ocultarse.
5. Avanzar entre pasos con datos válidos y comprobar la navegación y validación observadas.
6. Para probar el registro completo, generar datos únicos y confirmar la operación solo en un entorno de prueba aislado. Verificar la confirmación y el `account_number` que la aplicación entregue; no asumir que el número generado es fijo.

**Resultado esperado:** el asistente presenta sus tres pasos y valida cada etapa; el alta completa se prueba únicamente cuando es seguro crear datos persistentes.

## 9. Cierre de sesión y acceso protegido

1. Ejecutar el escenario para cada rol con credenciales configuradas externamente.
2. Pulsar **Cerrar sesion** desde el panel.
3. Verificar la navegación de salida que realiza la aplicación.
4. Volver a abrir `/angelfire/dashboard.html` sin autenticación.
5. Verificar que el usuario no puede continuar en el panel y que la aplicación lo dirige a la pantalla de acceso o presenta el control de acceso correspondiente.

**Resultado esperado:** la sesión se cierra y el panel requiere autenticación.

## 10. Consulta del panel Client

1. Iniciar sesión como Client usando `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` y `ANGELFIRE_CLIENT_PIN`.
2. Verificar que se identifica la cuenta y el usuario de la sesión.
3. Verificar que se muestran las áreas disponibles en el panel, como saldo actual, estado/plan de pagos del préstamo y movimientos de cuenta, cuando los datos estén presentes.
4. Verificar la tabla de cuotas y su paginación (opciones de 10, 20 y 50 filas), si la tabla contiene registros.
5. No validar cantidades o filas fijas: pueden cambiar entre ejecuciones.

**Resultado esperado:** el panel muestra información del Client y las tablas/controles disponibles sin errores.

## 11. Formularios de operaciones del Client (solo entorno aislado)

El panel Client puede incluir formularios para retiros, pagos de servicios, transferencias y pagos de préstamos. Confirma los controles disponibles en la UI.

En un entorno desechable/restaurable:

1. Verificar que los formularios y controles disponibles se muestran al Client.
2. Comprobar validaciones con datos vacíos, inválidos o importes fuera de los límites que la UI indique.
3. Si se prueba una operación exitosa, usar datos preparados para la prueba y verificar el resultado mostrado y el cambio esperado en el panel o los movimientos.

En un entorno compartido, no enviar ni confirmar retiros, pagos, transferencias ni pagos de préstamos. Limitarse a verificar la UI y sus validaciones no mutantes.

**Resultado esperado:** cada operación valida la entrada y, solo en entorno aislado, refleja correctamente el resultado de la operación.

## 12. Matriz de acceso por rol

Ejecutar pruebas independientes para Admin, Cashier, Customer-service y Client, cada una con su cuenta y PIN configurado fuera del repositorio.

1. Tras cada login, registrar el rol, secciones y acciones visibles en la UI.
2. Comparar permisos observados entre roles; no asumir que nombres de páginas o controles existen.
3. Cuando la aplicación permita navegar directamente a una sección restringida, comprobar el control de acceso sin ejecutar acciones mutantes.
4. Verificar que un rol no autorizado no puede abrir la sección ni completar una acción, según la respuesta real de la UI.
5. No crear, bloquear, desbloquear, desactivar ni eliminar usuarios; tampoco originar, cancelar ni pagar préstamos en una instancia compartida.

**Resultado esperado:** la disponibilidad de funciones corresponde al rol; las acciones administrativas no se ejecutan en datos compartidos.

## 13. Funciones de caja (solo entorno aislado)

1. Iniciar sesión como Cashier usando `ANGELFIRE_CASHIER_ACCOUNT_NUMBER` y `ANGELFIRE_CASHIER_PIN`.
2. Verificar los formularios o vistas de caja que existan en la UI.
3. Probar validación de campos vacíos e importes inválidos sin confirmar operaciones.
4. Probar depósitos o retiros solo en un entorno desechable/restaurable, con datos preparados y limpieza autorizada.
5. Verificar el resultado visible y los cambios asociados, sin exponer datos sensibles.

En un entorno compartido, no confirmar depósitos ni retiros.

**Resultado esperado:** la UI aplica validaciones y permisos observados; las operaciones mutantes solo corren en entorno aislado.

## 14. Funciones de atención al cliente

1. Iniciar sesión como Customer-service usando `ANGELFIRE_CUSTOMER_SERVICE_ACCOUNT_NUMBER` y `ANGELFIRE_CUSTOMER_SERVICE_PIN`.
2. Verificar las vistas y funciones de atención que realmente aparecen.
3. Si la UI ofrece búsqueda o consulta de clientes, probar solo consultas de lectura con datos autorizados.
4. Verificar que no se modifican datos ni se ejecutan transacciones.
5. Comparar acceso con Client, Cashier y Admin, sin inferir permisos por el nombre del rol.

**Resultado esperado:** las funciones observadas para atención al cliente se muestran y respetan el acceso real del rol.

## 15. Inicio de sesión basado en datos externos

Leer los casos de login desde uno de estos archivos existentes:

- `testdata/angelfire_logindata.csv`
- `testdata/angelfire_logindata.json`
- `testdata/angelfire_logindata.xlsx`

Cada fila debe tener:

- `testName` (opcional en CSV si se usa como título)
- `accountNumber`
- `pin` obtenido desde variables de entorno para cuentas válidas
- `expected` (`success` o `failure`)

1. Crear una prueba independiente por fila.
2. Para casos exitosos, usar solo las cuentas de prueba indicadas en este prompt y validar el rol observado.
3. Para casos inválidos, verificar que no se autentica y que la UI informa el fallo real.
4. Si `accountNumber` o `pin` está vacío o contiene solo espacios, conservarlo así y validar el comportamiento real; no insertar datos de relleno.
5. No considerar válidos otros números presentes en los archivos solo porque estén etiquetados como `success`.
6. No incluir el PIN en nombres de pruebas, logs o reportes.

**Resultado esperado:** cada fila produce un caso independiente cuyo resultado concuerda con la aplicación y el valor `expected`.

## 16. Contenido público y tablas web

1. Abrir la página de login.
2. Verificar la tabla estática de tipos de cuenta y sus columnas: tipo, mantenimiento, transferencias y atención.
3. Verificar que aparecen los tipos Básica, Digital y Premium.
4. Verificar que el selector de idioma ofrece Español, English y Português.
5. Verificar solo el cambio de idioma que realmente implemente la UI; no asumir traducciones o persistencia no comprobadas.

**Resultado esperado:** el contenido público y las opciones de idioma se presentan correctamente.

## 17. Gestión de contactos de Client (solo entorno aislado)

1. Iniciar sesión como Client usando `ANGELFIRE_CLIENT_ACCOUNT_NUMBER` y `ANGELFIRE_CLIENT_PIN`.
2. Verificar si la sección de contactos está disponible para este rol.
3. En entorno aislado, agregar un contacto de prueba con datos sintéticos.
4. Verificar que aparece en la lista y eliminar solo ese contacto de prueba.
5. Confirmar que desaparece tras eliminarlo.
6. En entorno compartido, limitarse a lectura y validación de controles; no agregar ni eliminar contactos.

**Resultado esperado:** la gestión disponible respeta el rol; los cambios se limitan a datos descartables.

## 18. Ciclo de vida de usuario Customer (solo entorno aislado)

Ejecutar este escenario únicamente en un entorno desechable/restaurable con autorización para crear y eliminar usuarios. En un entorno compartido, omitirlo sin realizar cambios.

Antes de ejecutar la prueba, configurar `ANGELFIRE_TEST_ENV_ISOLATED=true` y `ANGELFIRE_TEST_USER_CLEANUP_AUTHORIZED=true` únicamente para el entorno aislado autorizado. Sin ambas variables, la prueba debe omitirse.

1. Iniciar sesión como Admin usando `ANGELFIRE_ADMIN_ACCOUNT_NUMBER` y `ANGELFIRE_ADMIN_PIN`.
2. Inspeccionar la UI y confirmar que ofrece la creación de usuarios y un rol de cliente (`Customer` o el equivalente que la UI realmente presente). No asumir nombres de controles ni permisos.
3. Si la UI no permite crear ese tipo de usuario, detener el escenario sin intentar otra vía.
4. Generar datos sintéticos únicos y un PIN de prueba. Crear un único usuario y conservar su número de cuenta y PIN solo en memoria para esta ejecución.
5. Verificar en la UI que el usuario creado aparece con el rol de cliente observado.
6. Cerrar la sesión Admin mediante el control real de la UI y verificar que la sesión terminó.
7. Iniciar sesión con el número de cuenta y PIN recién creados. Verificar que abre el panel y muestra el rol de cliente observado.
8. Cerrar la sesión del usuario mediante el control real de la UI y verificar que ya no puede acceder al panel autenticado.
9. Iniciar sesión nuevamente como Admin. Buscar el usuario por el número de cuenta generado y verificar que es el registro creado por este caso.
10. Eliminar únicamente ese usuario con la función real de la UI y verificar que la aplicación confirma la eliminación o que el registro ya no aparece.
11. Si falla cualquier paso después de crear el usuario, intentar eliminar en la limpieza final únicamente ese mismo registro. No eliminar usuarios si su identidad no coincide exactamente.
12. No incluir nombres, números de cuenta ni PIN en logs, títulos, capturas ni reportes.

**Resultado esperado:** el usuario Customer de prueba puede iniciar y cerrar sesión; Admin elimina el mismo usuario al final, incluso durante la limpieza tras un fallo, sin alterar otros registros.
