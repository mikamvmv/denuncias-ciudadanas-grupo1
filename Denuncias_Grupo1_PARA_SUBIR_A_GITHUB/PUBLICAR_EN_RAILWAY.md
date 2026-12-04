# Publicar en Railway - Grupo 1

## 1. GitHub
Crea un repositorio privado y sube **el contenido de esta carpeta** (donde están `pom.xml` y `Dockerfile`), NO una carpeta adicional ni el ZIP. Nunca subas secretos, `.env` o denuncias reales.

## 2. Railway
Crea un proyecto nuevo con Deploy from GitHub Repo, conecta el repositorio. Agrega un servicio MySQL con + New > Database > MySQL. La plantilla de Railway se llama normalmente `MySQL`; si le das otro nombre, cambia las referencias `${{MySQL...}}`.

## 3. Variables del servicio Spring (pestaña Variables)
Crea estas variables una por una, usando **Add Reference** / sintaxis de referencias al MySQL del mismo proyecto:

DB_URL = jdbc:mariadb://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}
DB_USER = ${{MySQL.MYSQLUSER}}
DB_PASSWORD = ${{MySQL.MYSQLPASSWORD}}
APP_ADMIN_USER = admin
APP_ADMIN_PASSWORD = [elige una contraseña nueva, larga y exclusiva; no la subas a GitHub]

**No uses** `localhost` en Railway para la base. No abras MySQL públicamente. El puerto de Spring se asigna mediante `PORT` y ya está configurado.

## 4. Publicar
Haz Deploy/Redeploy en el servicio Spring. Cuando esté ACTIVE, abre Settings > Networking > Generate Domain. Copia el enlace HTTPS para el docente.

## 5. Verificaciones
Visita `/` (portal ciudadano), `/inicio` (sitio ciudadano) y `/personal/login` (personal administrativo). Registra solo datos ficticios; comprueba las 10 denuncias DEMO en dashboard. Las tablas y los datos DEMO se inicializan automáticamente en la base vacía mediante `schema.sql` y `DatosDemo.java`. No es necesario importar el .sql de XAMPP.

## Logs y observabilidad
Los logs de acceso y errores de Spring Boot se envían a la salida estándar del contenedor; consulta Deployments > Logs del servicio web. Los logs nativos de MySQL se consultan desde la pestaña Logs del servicio de base de datos. El panel ADMIN muestra solo métricas agregadas y no reemplaza esos logs. Consulta `docs/OPERACION_LOGS.md` para los campos registrados y las comprobaciones. No habilites el general query log en producción si puede capturar DNI, formularios o parámetros SQL.

## Seguridad y límites
Es un prototipo universitario, no una plataforma oficial de PNP. No introduzcas denuncias auténticas, datos de DNI reales, teléfonos, fotografías ni información sensible en el sitio público. Antes de compartir, cambia la contraseña predeterminada en las variables del servicio; ninguna contraseña debe incluirse en capturas. Revisa consumo, costos y expiración del plan. Para la demostración evita compartir el panel administrativo con usuarios no autorizados.

### Problemas comunes
- Error de conexión SQL: revisa `DB_URL` y las tres referencias MySQL; asegura que MySQL y web estén en el mismo proyecto.
- Bind error: Spring debe leer `PORT` y `server.address=0.0.0.0`.
- Error de compilación: revisa los Deployment Logs del servicio web.
- Error 502: comprueba el estado ACTIVE del servicio, errores en logs y el puerto.
