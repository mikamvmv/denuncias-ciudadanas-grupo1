# Correcciones Grupo 1 (12/11/2026)

- Ciudadano: `http://localhost:8083/` o `/inicio`. No contiene enlace al administrador.
- Administrador: `http://localhost:8083/personal/login`. No contiene enlace a la página ciudadana; panel `/personal/dashboard`, solo con sesión ADMIN.
- Para Railway, usar el dominio generado + `/` o `/personal/login`.
- Paso 2: selects dependientes Departamento -> Provincia -> Distrito. El catálogo está en `src/main/resources/static/js/ubicaciones.js`: muestra provincias y distritos seleccionados de cada región (catálogo **demostrativo**, no un UBIGEO exhaustivo).
- Paso 1: categorías y subcategorías ampliadas en el HTML, JavaScript, el SQL y validación del backend.
- Denuncia anónima: se oculta y elimina la sección de información adicional personal; el servidor no guarda víctima, denunciado ni correo para esa modalidad.
- Código alfanumérico de 16 caracteres: `XXXX-XXXX-XXXX-XXXX`. Los nuevos registros cumplen el formato; las denuncias anteriores en la base mantienen sus códigos por trazabilidad.
- Avance del formulario: el paso activo se resalta y los completados conservan solo el círculo y la línea roja de progreso.

**Base existente**: no borres tablas; el archivo `schema.sql` usa CREATE TABLE IF NOT EXISTS e INSERT IGNORE. No ejecutes SQL de prueba con datos reales.
**Publicación**: cambiar `APP_ADMIN_PASSWORD` por una clave privada y utilizar únicamente datos simulados. Las dos rutas públicas son independientes, pero sirven desde el mismo dominio y backend; no son dos servidores físicamente aislados.
