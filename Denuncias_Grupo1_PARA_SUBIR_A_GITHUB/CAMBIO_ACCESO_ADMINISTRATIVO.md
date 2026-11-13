# Nueva entrada al sistema – Grupo 1

Se reorganizó la navegación sin cambiar el formulario de cuatro pasos, el esquema SQL ni el dashboard.

- `http://localhost:8083/`: pantalla de bienvenida para elegir acceso ciudadano o administrativo.
- `/inicio`: landing page ciudadana, sin opción de consultar estado ni acceso administrativo en su menú.
- `/modalidad`: registro anónimo/identificado; el resto del flujo continúa igual.
- `/login`: formulario independiente y limpio de acceso del personal.
- `/dashboard`: exclusivo de ADMIN; si no has iniciado sesión Spring Security envía al login.
- Al cerrar sesión se regresa a `/login?logout`.

Credenciales **solo demostración local**, se deben cambiar antes de publicar: admin / CONFIGURAR_CLAVE_ADMIN_EN_RAILWAY.

Para iniciar: XAMPP MySQL encendido, ejecutar database/01_crear_base.sql en phpMyAdmin, importar como Maven en Spring Tools, ejecutar DenunciasApplication.java, abrir http://localhost:8083/.

No se agregó ninguna función pública de consultar estado. Todos los casos usados para pruebas deben ser ficticios.
