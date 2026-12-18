# Medición de arranque: Chrome y Edge (PC)

## Ejecutar en Windows

Usar Node.js 22 o posterior, Google Chrome y Microsoft Edge instalados:

```powershell
npm install
npm test
npm run test:browsers
```

El runner Windows de GitHub Actions también puede ejecutar ambas pruebas desde el pull request; descarga el artefacto `pulso-browser-startup-metrics` para ver los datos.

## Métricas

Se guarda un registro NDJSON por navegador en `test-results/startup-metrics.ndjson` con tiempo hasta `window.__pulsoGameReady`, first contentful paint, duración/tamaños de cada recurso y disponibilidad del canvas/WebGL. El tiempo refleja el entorno del navegador donde se ejecuta: **no es un benchmark real hasta correr el test**. Una ejecución que no está lista en 25 segundos falla; el umbral se puede ajustar con `PULSO_STARTUP_BUDGET_MS`.

Hacer tres ejecuciones con caché fría y tres con caché caliente por navegador, usando un equipo de gama media. Informar la mediana, percentil 95 y fallos. Usar los datos antes de imponer presupuestos más estrictos. La suite actual verifica inicio y consola, **no certifica física ni calidad visual**.

## Arquitectura de migración

El HTML todavía contiene gran parte del motor. No separar fragmentos de un módulo ES en scripts clásicos sin aislar dependencias y validar sus imports: el scope, el orden de inicialización y la API global `window.__game` son críticos. Primero extraer módulos autónomos (materiales, shaders, geometría y lógica de niveles), después adaptar el bootstrap y correr los tests de navegador. No sustituir la mecánica por un demo vacío.
