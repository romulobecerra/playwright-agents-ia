# AngelFire Web Test Prompts

**Aplicación:** AngelFire, demo de banca digital  
**URL de inicio de sesión:** `http://localhost:3001/angelfire/login.html`  
**URL pública:** `http://localhost:3001/angelfire/`  
**Panel autenticado:** `http://localhost:3001/angelfire/dashboard.html`

Usa estos escenarios como catálogo para crear pruebas web con Playwright y TypeScript. Implementa únicamente los escenarios solicitados, siguiendo la estructura del proyecto y reutilizando sus utilidades existentes. Los selectores accesibles y el comportamiento real de la aplicación tienen prioridad sobre nombres o mensajes supuestos.

Implementa estos escenarios siguiendo convenciones del framework definidos en playwright-mcp-context.md

## Contexto de acceso para pruebas locales

Estas cuentas fueron proporcionadas y comprobadas en la instancia local:

| Rol | Número de cuenta | PIN |
|---|---|---|
| customer | `5660550485` | `1234` |
| admin | `9000000001` | `1234` |

- Inicia sesión con **número de cuenta y PIN**, no con correo y contraseña.
- La cuenta de customer debe mostrar `Rol: customer`; la cuenta admin, `Rol: admin`.
- Usa customer para escenarios de cliente y admin solamente para escenarios administrativos.
- Son credenciales de prueba de la instancia local. No las presentes como credenciales de producción.
- No escribas el PIN en logs, mensajes de aserción, reportes ni capturas. No verifiques ni imprimas el token de autenticación.
- Para un inicio de sesión exitoso, valida que la aplicación llegue al panel y muestre el rol y número de cuenta correspondientes. No fijes datos variables como saldos, nombres ni movimientos.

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

## 1. Inicio de sesión válido como customer

1. Abrir `http://localhost:3001/angelfire/login.html`.
2. Completar **Numero de cuenta** con `5660550485` y **PIN** con `1234`.
3. Pulsar **Ingresar**.
4. Verificar que se abre el panel (`/angelfire/dashboard.html`).
5. Verificar que la sesión está autenticada y muestra `Rol: customer`.
6. Verificar que el panel muestra la cuenta `5660550485`.
7. Verificar que están disponibles las secciones de cliente; no validar un saldo fijo.

**Resultado esperado:** se autentica la cuenta customer y se presenta su panel.

## 2. Inicio de sesión válido como admin

1. Abrir la página de login.
2. Completar **Numero de cuenta** con `9000000001` y **PIN** con `1234`.
3. selecciona Acceso para adminstradores y Pulsar **Ingresar admin**.
4. Verificar que se abre el panel con `Rol: admin`.
5. Verificar que las secciones administrativas están habilitadas para este rol.

**Resultado esperado:** se autentica el admin y se habilitan sus secciones administrativas.

## 3. Inicio de sesión inválido

1. Abrir la página de login.
2. Usar un PIN incorrecto para una cuenta conocida o un número de cuenta no válido.
3. Pulsar **Ingresar**.
4. Verificar que no se abre el panel autenticado.
5. Verificar que la UI indica el fallo de autenticación, usando el mensaje real mostrado por la aplicación.

**Resultado esperado:** se rechazan las credenciales y la sesión no queda autenticada.

## 4. Validación de campos vacíos

1. Abrir la página de login y dejar vacíos el número de cuenta y el PIN.
2. Pulsar **Ingresar**.
3. Verificar el comportamiento real de validación del navegador o de la aplicación.
4. Verificar que no se autentica al usuario.

Repetir con solo el número de cuenta vacío y con solo el PIN vacío, si la aplicación permite enviar cada caso.

**Resultado esperado:** los datos incompletos no permiten iniciar sesión; no sustituir campos vacíos por valores de relleno.

## 5. Mostrar y ocultar el PIN

1. Abrir la página de login y escribir un PIN de prueba.
2. Pulsar **Ver PIN**.
3. Verificar que el campo deja de ocultar el valor.
4. Volver a pulsar el control.
5. Verificar que el PIN vuelve a ocultarse y que el valor del campo no cambió.

**Resultado esperado:** el control alterna la visibilidad sin alterar el PIN.

## 6. Asistente de registro

1. Abrir la página de login y pulsar **No tengo cuenta, registrarme**.
2. Verificar que aparece el asistente de registro con los pasos **Datos personales**, **Domicilio** y **Confirmacion**.
3. Verificar los campos visibles del paso actual; en datos personales se incluyen nombre, apellido, correo, teléfono, fecha de nacimiento y PIN de 4 dígitos.
4. Verificar que el PIN puede mostrarse u ocultarse.
5. Avanzar entre pasos con datos válidos y comprobar la navegación y validación observadas.
6. Para probar el registro completo, generar datos únicos y confirmar la operación solo en un entorno de prueba aislado. Verificar la confirmación y el `account_number` que la aplicación entregue; no asumir que el número generado es fijo.

**Resultado esperado:** el asistente presenta sus tres pasos y valida cada etapa; el alta completa se prueba únicamente cuando es seguro crear datos persistentes.

## 7. Cierre de sesión y acceso protegido

1. Iniciar sesión con una de las cuentas válidas.
2. Pulsar **Cerrar sesion** desde el panel.
3. Verificar la navegación de salida que realiza la aplicación.
4. Volver a abrir `/angelfire/dashboard.html` sin autenticación.
5. Verificar que el usuario no puede continuar en el panel y que la aplicación lo dirige a la pantalla de acceso o presenta el control de acceso correspondiente.

**Resultado esperado:** la sesión se cierra y el panel requiere autenticación.

## 8. Consulta del panel customer

1. Iniciar sesión como customer usando `5660550485 / 1234`.
2. Verificar que se identifica la cuenta y el usuario de la sesión.
3. Verificar que se muestran las áreas disponibles en el panel, como saldo actual, estado/plan de pagos del préstamo y movimientos de cuenta, cuando los datos estén presentes.
4. Verificar la tabla de cuotas y su paginación (opciones de 10, 20 y 50 filas), si la tabla contiene registros.
5. No validar cantidades o filas fijas: pueden cambiar entre ejecuciones.

**Resultado esperado:** el panel muestra información del customer y las tablas/controles disponibles sin errores.

## 9. Formularios de operaciones del customer (solo entorno aislado)

El panel customer incluye formularios para retiro, pago de servicios, transferencia y pago de cuotas del préstamo.

En un entorno desechable/restaurable:

1. Verificar que los formularios y controles disponibles se muestran al customer.
2. Comprobar validaciones con datos vacíos, inválidos o importes fuera de los límites que la UI indique.
3. Si se prueba una operación exitosa, usar datos preparados para la prueba y verificar el resultado mostrado y el cambio esperado en el panel o los movimientos.

En un entorno compartido, no enviar ni confirmar retiros, pagos, transferencias ni pagos de préstamos. Limitarse a verificar la UI y sus validaciones no mutantes.

**Resultado esperado:** cada operación valida la entrada y, solo en entorno aislado, refleja correctamente el resultado de la operación.

## 10. Acceso y controles administrativos

1. Iniciar sesión como admin usando `9000000001 / 1234`.
2. Verificar que las secciones admin/manager correspondientes están habilitadas.
3. Verificar que el panel presenta las vistas y controles administrativos disponibles, como usuarios, reportes, operaciones y gestión de préstamos.
4. Iniciar sesión como customer y verificar que `Admin Dashboard` y `Manager Users` aparecen bloqueados o no están disponibles.
5. No crear, bloquear, desbloquear, desactivar ni eliminar usuarios; tampoco originar o cancelar préstamos, salvo en una instancia aislada y con datos restaurables.

**Resultado esperado:** la disponibilidad de funciones corresponde al rol; las acciones administrativas no se ejecutan en datos compartidos.

## 11. Inicio de sesión basado en datos externos

Leer los casos de login desde uno de estos archivos existentes:

- `testdata/angelfire_logindata.csv`
- `testdata/angelfire_logindata.json`
- `testdata/angelfire_logindata.xlsx`

Cada fila debe tener:

- `testName` (opcional en CSV si se usa como título)
- `accountNumber`
- `pin`
- `expected` (`success` o `failure`)

1. Crear una prueba independiente por fila.
2. Para casos exitosos, utilizar una de las cuentas válidas confirmadas en este prompt, con su rol esperado.
3. Para casos inválidos, verificar que no se autentica y que la UI informa el fallo real.
4. Si `accountNumber` o `pin` está vacío o contiene solo espacios, conservarlo así y validar el comportamiento real; no insertar datos de relleno.
5. No considerar válidos otros números presentes en los archivos solo porque estén etiquetados como `success`: el resultado debe basarse en las credenciales confirmadas o en el estado controlado del entorno.
6. No incluir el PIN en nombres de pruebas, logs o reportes.

**Resultado esperado:** cada fila produce un caso independiente cuyo resultado concuerda con la aplicación y el valor `expected`.

## 12. Contenido público y tablas web

1. Abrir la página de login.
2. Verificar la tabla estática de tipos de cuenta y sus columnas: tipo, mantenimiento, transferencias y atención.
3. Verificar que aparecen los tipos Básica, Digital y Premium.
4. Verificar que el selector de idioma ofrece Español, English y Português.
5. Verificar solo el cambio de idioma que realmente implemente la UI; no asumir traducciones o persistencia no comprobadas.

**Resultado esperado:** el contenido público y las opciones de idioma se presentan correctamente.

## 13. Verificar que el manager o admin pueda agregar contactos

1. Iniciar sesión como customer usando `5660550485 / 1234`.
2. Verificar que se identifica la cuenta y el usuario de la sesión.
3. Verificar que la seccion mis contactos es visible.
4. Ingresar Nombre del contacto y numero de telefono .
5. Pulsar boton Agregar contacto
6. Validar que nuevo contacto es adicionado (nombre y numero de contacto) .
7. Seleccionar Eliminar y validar nuevo contacto ya no es visible.

**Resultado esperado:** Un nuevo contacto el adicionado, y posterior a su validacion es eliminado

## 14. Bloquear / Desbloquear Usuarios

1. Iniciar sesión como customer usando `9000000001 / 1234`.
2. Verificar que el usuario 'ID : 190' este con estado activo.
3. Caso este con destado bloqueado desbloquear pulsando boton desbloquear.
4. Ingresar Nombre del contacto y numero de telefono .
5. Pulsar boton Agregar contacto
6. Validar que nuevo contacto es adicionado (nombre y numero de contacto) .
7. Seleccionar Eliminar y validar nuevo contacto ya no es visible.

**Resultado esperado:** Un nuevo contacto el adicionado, y posterior a su validacion es eliminado
