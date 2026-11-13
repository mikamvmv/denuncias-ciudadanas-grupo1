# IMPORTANTE — versión corregida según los cambios del Grupo 1

- Pantalla pública: SOLO registro de denuncia (anónima o identificada, con confirmación y código); SIN consultar estado [función retirada de la interfaz pública].
- Dashboard: exclusivamente por LOGIN administrativo (`/personal/login`) y se redirige a `/personal/dashboard`; protegido por Spring Security.
- Base de datos: basada en `Base de datos(1).sql` del grupo, convertida de SQL Server a MariaDB para XAMPP: `ciudadano`, `categoria`, `subcategoria`, `vehiculo`, `ubicacion`, `denuncia`, `evidencia`. Incluye columnas extra para el formulario y los gráficos. El código se guarda en `denuncia.codigo_seguimiento`.
- Semilla: 10 denuncias FICTICIAS solo si la tabla `denuncia` está vacía; datos reales no se usan.
- Puerto 8083 para evitar el conflicto anterior con 8082.

## Iniciar en Spring Tools / XAMPP

1. En XAMPP, activar MySQL.
2. En phpMyAdmin, ejecutar `database/01_crear_base.sql` (crea `RegistroDenunciasCiudadanas`).
3. IMPORTANTE: si ya ejecutaste la versión anterior, esta versión utiliza UNA BASE NUEVA con nombre distinto. No borres otras bases.
4. Importar esta carpeta en STS: **File > Import > Maven > Existing Maven Projects**, seleccionar la carpeta que contiene `pom.xml`.
5. Ejecutar `DenunciasApplication.java` como **Spring Boot App**.
6. La primera ejecución creará las tablas de tu SQL y los 10 ejemplos; revisar en phpMyAdmin.
7. Página ciudadana: `http://localhost:8083/`.
8. Login administrador: `http://localhost:8083/personal/login` — `admin` / `CONFIGURAR_CLAVE_ADMIN_EN_RAILWAY` (solo demostración local). El dashboard no es público.

## Nota académica

ID Perú está SIMULADO; no se integra con RENIEC real. Los datos de ejemplo son ficticios y el sistema no presenta denuncias a la PNP. No utilizar información personal real. El proyecto se ha adaptado para demostrar las pantallas, las restricciones por rol y los KPI exigidos en PC12; no se ha validado en un servidor MySQL real en este entorno.

---

# Denuncias Ciudadanas – Grupo 1 (PC12)

Proyecto académico ejecutable con **Spring Tools / Spring Boot 3.5.7 + Thymeleaf + Java 17+ + MariaDB de XAMPP**. Tiene las páginas del flujo ciudadano (registro únicamente), herramientas de accesibilidad y un dashboard accesible solo al administrador. Se conserva el estilo inspirado en las interfaces del informe.

## 1. Cómo ejecutarlo desde Spring Tools (STS)

1. Descomprima este ZIP en una carpeta de Windows, por ejemplo `C:\Proyectos\Denuncias-Ciudadanas`. NO es necesario colocarlo en `htdocs`.
2. Abra XAMPP, encienda **MySQL**. Apache es opcional y sirve para entrar a phpMyAdmin.
3. Abra `http://localhost/phpmyadmin`, pestaña **SQL**; pegue y ejecute `database/01_crear_base.sql`. También puede crear manualmente una base llamada `denuncias_ciudadanas`.
4. Inicie Spring Tools. Elija **File > Import > Maven > Existing Maven Projects** y seleccione la carpeta **Denuncias-Ciudadanas**, que contiene `pom.xml`.
5. Use JDK 17 o superior. La primera importación Maven necesita acceso a internet para descargar dependencias. Si hiciera falta, clic derecho > **Maven > Update Project**.
6. Revise `src/main/resources/application.properties`: usa **localhost:3306**, usuario `root` y contraseña vacía, la configuración habitual de XAMPP. Si su instalación es distinta, modifique `DB_URL`, `DB_USER` o `DB_PASSWORD` en la configuración de ejecución.
7. Abra `src/main/java/com/upn/denuncias/DenunciasApplication.java` > **Run As > Spring Boot App**.
8. Entre a **http://localhost:8082/** desde Chrome o Edge. **No abra directamente archivos HTML**, pues necesitan Thymeleaf y Spring.

La aplicación usa `spring.jpa.hibernate.ddl-auto=update`: Spring crea/actualiza automáticamente las tablas `denuncia`, `evidencia` e `historial_estado` conservando los datos existentes. La clase `DatosDemo.java` inserta **10 denuncias ficticias** solo cuando la tabla `denuncia` esté vacía; no duplica datos al reiniciar. Los registros de prueba se pueden ver en el panel del administrador.

## 2. Registro de denuncias (ciudadano)

**Inicio > Registrar denuncia > Elegir modalidad > Formulario > Revisar y confirmar > Código de registro**.

- **Anónima:** no solicita nombre ni documento de la persona denunciante.
- **Identificada:** simulación de ID Perú; para probarla use solo el **DNI ficticio `80000001`**. No existe consulta real a RENIEC.
- **Formulario:** tipo de hecho, fecha/hora no futura, lugar, descripción, campos opcionales y hasta 8 evidencias JPG/PNG/PDF/MP3/WAV/MP4, máximo 25 MB por archivo.
- **Confirmación:** al guardar se genera un código único y se muestra la constancia del último registro realizado en la sesión. No existe una sección ciudadana de **Consulta de estado [retirada de la interfaz pública]**, según la indicación más reciente del equipo.
- **Accesibilidad:** ampliar texto, modo contraste, narrador del navegador, teclado virtual, atajos y dictado sujeto a compatibilidad.

## 3. Dashboard del administrador

El dashboard está **separado del inicio ciudadano**. Abra **http://localhost:8083/personal/login** y use las credenciales **SOLO DE DEMOSTRACIÓN LOCAL**:

- **Usuario:** `admin`
- **Contraseña:** `CONFIGURAR_CLAVE_ADMIN_EN_RAILWAY`

Las credenciales pueden modificarse con las variables de entorno `APP_ADMIN_USER` y `APP_ADMIN_PASSWORD`. No reutilice estas credenciales ni publique la aplicación en internet sin configurar una autenticación adecuada.

Incluye los 4 KPI que pide el docente (**total**, **atendidas**, **pendientes**, **tiempo promedio de atención en horas**), 3 gráficos (**tipo**, **estado** y **evolución mensual**), filtros de **periodo** y **tipo**. Los números salen de la base MariaDB mediante `/api/dashboard`, no están fijos en el HTML. También tiene un listado para **cambiar el estado** a Pendiente, En revisión o Atendida y conservar el historial. Solo el administrador tiene acceso a estas rutas; dispone de **Cerrar sesión**. Se incluyen versiones de los datos de los gráficos en tablas accesibles.

**10 ejemplos con base nueva:** total 10; atendidas 4; pendientes o en revisión 6; promedio de atención 17,0 horas. El periodo inicial del dashboard va de mayo a noviembre de 2026 y contiene los 10 casos. Estos valores cambiarán al crear registros o cambiar su estado.

## 4. Base de datos

El `.sql` original enviado con el informe está escrito para SQL Server (`IDENTITY`, `NVARCHAR(MAX)`, `GETDATE` y claves externas definidas en columnas). Por eso este proyecto usa modelos JPA compatibles con MariaDB y un script para **crear la base**; Spring genera las tablas con sus llaves. El diseño se simplificó para el alcance de la práctica, manteniendo denuncia, evidencias, datos de identidad simulados, ubicación y un historial de estados. En `database/02_comprobar_indicadores.sql` hay consultas de solo lectura para cotejar los resultados en phpMyAdmin.

Si tiene una base `denuncias_ciudadanas` usada anteriormente, los 10 ejemplos NO se recargan ni borran registros. Para una demostración con 10 ejemplos exactos, use una base nueva y vacía (realice copia de seguridad antes de reemplazar bases existentes).

## 5. Limitaciones honestas de esta versión

- Es **prototipo académico**, no servicio oficial de MININTER/PNP; **no** recibe denuncias oficiales. Solo introducir datos ficticios.
- ID Perú/RENIEC es simulado, no hay autentificación real de ciudadanos ni integración con Firebase (que el docente recomienda, pero no exige para el proyecto STS + XAMPP).
- Los videos de interpretación en Lengua de Señas Peruana quedan pendientes porque no fueron proporcionados. No se certifica cumplimiento WCAG 2.1 AA completo.
- Las teselas del mapa de OpenStreetMap requieren conexión a Internet, aunque se permite ingresar dirección manual.
- **El documento PC12 originalmente solicita consulta demostrativa del estado para Grupo 1.** Por la solicitud más reciente del equipo se retiró esa funcionalidad de la interfaz y API públicas; el registro y dashboard administrativo se conservan.
- Los respaldos de XAMPP, HTTPS y despliegue seguro no están configurados: usar solo en equipo local de práctica.

## 6. Pruebas y problemas comunes

Ejecute `mvnw.cmd test` desde una terminal con conexión a internet, o ejecute los JUnit desde STS. El proyecto contiene pruebas de persistencia, validación, indicadores y estado administrativo. **Estas pruebas no pudieron ejecutarse en el entorno de preparación por falta de descarga de Maven**, por lo que se debe validar la ejecución en su equipo antes de la exposición.

- `Connection refused`: inicie **MySQL** en XAMPP; compruebe puerto 3306.
- `Unknown database`: ejecute `database/01_crear_base.sql`.
- `Access denied for user root`: revise contraseña en `application.properties`.
- `Port 8082 already in use`: cierre otra ejecución de Spring, o cambie `server.port`.
- Gráficos vacíos: compruebe filtros y que los 10 registros estén en MariaDB.
- HTTP 403 al registrar: recargue la página si expiró la sesión.
- Error al importar Maven: actualice el proyecto y asegure conexión a internet.

El directorio `docs/capturas` conserva **capturas ilustrativas de una versión anterior**: pueden contener elementos de consulta que YA NO existen en la aplicación; actualice capturas de evidencia ejecutando el proyecto antes de entregar la práctica. `docs/ALCANCE_GRUPO1.md` explica la diferencia con la PC12.
