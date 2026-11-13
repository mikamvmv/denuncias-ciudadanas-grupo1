# Versión visual institucional · Grupo 1

Esta versión mantiene los mockups y flujos del informe, con tipografía, tarjetas y espaciado pulidos. No es una página oficial del MININTER ni de la PNP.

## Datos

- Al ejecutar el proyecto por primera vez con una base VACÍA, `DatosDemo.java` inserta **10 casos ficticios pero verosímiles**; todos se guardan en MySQL y alimentan los indicadores del dashboard.
- Cada caso utiliza una subcategoría del catálogo SQL, distrito, fecha, breve descripción y un estado. Las fechas corresponden a 2026.
- Los códigos de prueba tienen formato XXXX-XXXX-XXXX-XXXX.
- El archivo `database/casos_prueba_10.csv` permite revisar las filas.
- `database/03_importar_10_casos_ficticios.sql` permite incorporarlas mediante phpMyAdmin **después de arrancar Spring al menos una vez**. No repite los diez códigos si ya existen. **Si tienes registros de otras versiones**, la importación puede sumar estos 10 registros a los anteriores. Haz una copia de seguridad antes.
- Los ejemplos no son denuncias auténticas; evita emplear datos reales de personas.

## Accesos

Ciudadano: `http://localhost:8083/inicio`
Administrador: `http://localhost:8083/personal/login`

La contraseña de demostración debe cambiarse antes de publicar una URL en internet (`APP_ADMIN_PASSWORD`).

## Comprobación

En phpMyAdmin, después de iniciarse Spring Boot, ejecuta:

```sql
USE RegistroDenunciasCiudadanas;
SELECT codigo_seguimiento,tipo,distrito,estado,fecha_registro FROM denuncia ORDER BY fecha_registro DESC;
```
