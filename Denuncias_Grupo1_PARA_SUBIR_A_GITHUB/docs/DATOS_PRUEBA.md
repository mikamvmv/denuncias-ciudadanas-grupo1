# Datos ficticios para comparar filtros del Dashboard

Este proyecto es una **demostración académica**, no un registro oficial de delitos.

## Carga automática
- Con `app.datos-demo=true`, al iniciar el servicio se crean **320 denuncias ficticias** con códigos `SIM-2026-0001` a `SIM-2026-0320`.
- Se cubren las **75 subcategorías** del catálogo vigente, además de ejemplos repetidos de homicidio, robo, lesiones, extorsión y otros delitos para comparar concentraciones.
- Cada código se comprueba antes de insertar: reiniciar Railway **no duplica** estos 320 registros.
- Los **10 ejemplos anteriores** solo se actualizan si coinciden exactamente con los códigos académicos originales y tienen `simulado=true`. No se editan ni eliminan denuncias reales ni otros registros.
- Se incluyen fechas entre mayo y noviembre de 2026, distintos departamentos y distritos, estados, modalidades, género y edades **solo para registros identificados**, respuestas sobre armas, tipos/marcas/colores/placas ficticias, y algunos adjuntos de muestra.
- Las ubicaciones son **coordenadas urbanas aproximadas e inventadas**. El mapa de calor prueba la visualización, no identifica dónde ocurrió un delito real.

## Cómo comprobarlos
1. Asegúrate de que Railway ejecutó el nuevo commit y que el servicio está **Online**.
2. En el Dashboard, usa un período que incluya **mayo a noviembre de 2026**.
3. Pulsa **Restablecer** para borrar filtros anteriores, y revisa los indicadores, el mapa y las gráficas.
4. Filtra por género, edad, homicidio, arma de fuego, tipo de vehículo, marca, color y departamento para comparar resultados.
5. Para distinguir pruebas, los casos nuevos llevan el código `SIM-2026-...` y la descripción `CASO FICTICIO - DEMOSTRACIÓN ACADÉMICA`.

El estado **«Sin datos»** seguirá siendo legítimo cuando la selección no incluya registros compatibles (por ejemplo, un distrito o combinación de filtros sin casos). No se rellenan datos faltantes de denuncias reales.

Para desactivar futuras cargas automáticas, configura `app.datos-demo=false` en la aplicación o perfil correspondiente; la desactivación no borra las muestras existentes.

## Distribución de demostración más plausible (noviembre de 2026)

La nueva versión genera **320 registros inventados**. Las aproximadamente 240 denuncias identificadas se reparten principalmente entre los géneros femenino y masculino (ambos predominan ampliamente); las demás respuestas siguen disponibles en pequeñas cantidades. Esta proporción es **una elección para probar los gráficos**, no una estadística sobre la población peruana.

Los casos adicionales dan mayor presencia a **hurto, robo, estafa, extorsión y violencia familiar** y mantienen un número menor de homicidios y otros delitos. La mayor concentración geográfica de la muestra se ubica en ciudades principales, pero se incluyen ejemplos de las 25 jurisdicciones para probar los filtros. Las combinaciones de vehículo, color, marca, arma específica y horario son simuladas y se ajustan a tipos compatibles del formulario.

Los casos con códigos `SIM-2026-0001` a `SIM-2026-0120` ya creados en la base de datos se actualizan **solo si están marcados como simulados**, reequilibrando género y edad de los identificados. Los nuevos `SIM-2026-0121` a `SIM-2026-0320` se insertan una única vez, sin duplicarse en cada arranque. Los ejemplos antiguos con códigos especiales siguen siendo reconocidos por su código y la marca `simulado`.

### Referencias para elegir los temas

- INEI, *Estadísticas de Seguridad Ciudadana*, febrero-julio 2026: https://www.inei.gob.pe/media/MenuRecursivo/boletines/boletin-seguridad-ciudadana-feb-jul-2026.pdf
- Ministerio Público, denuncias de extorsión durante el primer semestre de 2026: https://www.gob.pe/institucion/mpfn/noticias/1420343-ministerio-publico-reporta-mas-de-12-mil-delitos-denunciados-por-extorsion-durante-el-primer-semestre-de-2026

**Estas fuentes sirven para escoger tipos de hechos relevantes; no se copiaron ni extrapolaron sus cifras para generar los casos, porcentajes por género o ubicaciones.** Los gráficos siguen siendo exclusivamente académicos y no describen la incidencia real de la delincuencia en el Perú.
