# Recursos 3D de Pulso Fino

El motor Three.js r164 (con sus extensiones) se mantiene como `vendor/three-bundle.js`, conservando el aviso de licencia MIT original. El juego carga este recurso local antes de ejecutar su módulo principal.

## Beneficios y límites

- Separamos aproximadamente 743 KB del HTML, para que el navegador pueda cachear el paquete 3D independientemente del contenido y de los cambios de interfaz.
- La carga inicial total sigue incluyendo estos KB: **no** equivale a reducir el tamaño total de descarga por sí solo.
- No se utiliza CDN: los recursos se sirven desde el mismo origen del juego.
- El motor principal, las físicas y los estados de la partida no se modifican en este cambio.
- La prueba `node tests/assets.mjs` valida la ubicación, la sintaxis del motor y el presupuesto del documento HTML.

## Siguiente etapa

Extraer el resto del JavaScript y el CSS a archivos independientes; generar compilaciones con caché por huella, compresión Brotli/Gzip, medir LCP, tiempos hasta primer frame y fps en PCs reales. Instrumentar errores con un mecanismo opt-in respetuoso con la privacidad.
