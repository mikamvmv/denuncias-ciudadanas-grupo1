# Publicación segura de Denuncias Ciudadanas — Grupo 1

- La contraseña de demostración local fue sustituida por una cadena de configuración no destinada a iniciar sesión.
- Antes de publicar en Railway, establece `APP_ADMIN_PASSWORD` con una contraseña exclusiva que NO se suba a GitHub.
- Configura DB_URL, DB_USER y DB_PASSWORD mediante referencias privadas al servicio MySQL de Railway.
- No cargues denuncias reales ni datos personales de ciudadanos. Los 10 casos incluidos son ficticios.
- GitHub: sube los ARCHIVOS del interior de esta carpeta al repositorio y asegúrate de que `pom.xml`, `Dockerfile` y `src/` estén en la raíz.
- Railway: el despliegue se realiza una vez completada la carga y la configuración de variables.
