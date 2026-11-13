# Validación pendiente y pruebas disponibles

Se entregan archivos Java, HTML, CSS, JavaScript, SQL y pruebas JUnit. **No se verificó la ejecución completa de la versión final sobre XAMPP en este entorno**: el wrapper Maven intentó descargar Maven pero no tuvo acceso al repositorio. El equipo debe importar en STS, actualizar dependencias y ejecutar pruebas.

## Verificaciones para la exposición

- [ ] Spring Boot inicia conectado a la base `denuncias_ciudadanas` de XAMPP.
- [ ] Se insertan 10 casos ficticios cuando la base es nueva y está vacía.
- [ ] Inicio permite escoger anónimo o identificado.
- [ ] Modalidad identificada permite solo DNI ficticio `80000001`.
- [ ] El formulario revisa datos antes de registrar y genera un código de constancia.
- [ ] No hay página, menú ni API de consulta ciudadana de estado.
- [ ] Dashboard requiere sesión de administrador.
- [ ] Dashboard filtra por fecha y tipo, muestra 4 KPI y 3 gráficos.
- [ ] Cambio de estado administrativo queda reflejado en historial y KPI.
- [ ] Cerrar sesión impide volver al dashboard sin autenticar.
- [ ] Accesibilidad: navegación con teclado, contraste, ampliación, narración y diseño responsive.

## Nota

Las imágenes de `docs/capturas/` corresponden a una versión previa y deben renovarse para representar el proyecto final.
