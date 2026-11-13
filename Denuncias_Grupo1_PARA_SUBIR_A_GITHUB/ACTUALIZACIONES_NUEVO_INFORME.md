# Ajustes según «Interfaces documentacion.docx» (nuevo informe)

- Selección anónima / identificada con mockups rojo y blanco.
- Identificación con QR únicamente **simulado**.
- Formulario de 4 pasos: detalle del incidente (categoría/subcategoría, fecha, hora), ubicación, descripción (vehículos) y evidencia.
- Vehículos guardados en tabla `vehiculo` y enlazados con `denuncia.vehiculo_involucrado`.
- Tablas `ciudadano`, `categoria`, `subcategoria`, `vehiculo`, `ubicacion`, `denuncia`, `evidencia` adaptadas desde el SQL entregado para MariaDB/XAMPP; más historial para administración.
- Accesibilidad: narrador, contraste, lupa flotante, tamaño A+/A-, lectura fácil, teclado en pantalla y atajos.
- Panel administrativo exclusivamente tras login en `/login` (no accesible públicamente).
- Sin ruta ni botón de consulta pública de estados; la consulta de estado queda fuera del prototipo por petición del equipo.
- Datos de demostración: diez denuncias ficticias iniciales y cuatro KPI/tres gráficos con filtros de fecha y subcategoría.

## Importación

1. Inicia **MySQL** en XAMPP.
2. En phpMyAdmin crea la BD ejecutando `database/01_crear_base.sql` en la pestaña SQL.
3. En Spring Tool Suite importa **Existing Maven Projects**, eligiendo la carpeta que contiene `pom.xml`.
4. Usa JDK 17+, `Maven > Update Project`; luego `Run As > Spring Boot App` en `DenunciasApplication.java`.
5. Abre `http://localhost:8083/` (puerto configurable en `application.properties`).
6. Admin `http://localhost:8083/login`: credenciales de prueba documentadas en `LEEME_PRIMERO.md`.

**Aviso:** prototipo académico sin integración real con servicios de identidad ni denuncias oficiales; usa datos ficticios.
