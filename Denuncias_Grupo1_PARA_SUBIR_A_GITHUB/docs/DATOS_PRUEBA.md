# Datos ficticios para comparar filtros del Dashboard

Este proyecto es una **demostración académica**, no un registro oficial de delitos.

## Carga automática
- Con `app.datos-demo=true`, al iniciar el servicio se crean **120 denuncias ficticias** con códigos `SIM-2026-0001` a `SIM-2026-0120`.
- Se cubren las **75 subcategorías** del catálogo vigente, además de ejemplos repetidos de homicidio, robo, lesiones, extorsión y otros delitos para comparar concentraciones.
- Cada código se comprueba antes de insertar: reiniciar Railway **no duplica** estos 120 registros.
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
