# Medición de arranque: Chrome y Edge (PC)

## Ejecutar

En Windows con Node.js 22+, Chrome y Edge:

```powershell
npm install
npm test
npm run test:browsers
```

Los flujos de GitHub Actions ejecutan la suite en Windows y adjuntan el artefacto `pulso-browser-startup-metrics`. Cada ejecución prueba carga inicial y recarga, comprueba la API del juego, la existencia del canvas, el estado del loading y la ausencia de errores JavaScript no controlados.

## Interpretación de métricas

`test-results/startup-metrics.ndjson` tiene una línea JSON **por navegador**; no es una cadena con el texto literal `\\n`. Incluye tiempo de arranque, primer contenido pintado, DOMContentLoaded y detalles de recursos. El tiempo es **del runner de CI**, no una garantía para los equipos reales de jugadores. El límite por defecto es 25 segundos; se puede configurar mediante `PULSO_STARTUP_BUDGET_MS`.

Para medir rendimiento representativo, repetir con caché fría y caliente en una PC de gama media (al menos tres muestras por combinación), documentar hardware y calcular mediana, p95 y tasa de fallos. El CI actual detecta regresiones de carga; **no demuestra fidelidad visual ni precisión de colisiones**.

## Plan incremental de extracción del motor

El motor ya fue extraído en `engine/` y `data/`. `index.html` contiene la interfaz y el arranque. `game-loader.js` conserva el orden y el ámbito léxico del original para no alterar la física. Para cambios posteriores, revisar [ARCHITECTURE.md](ARCHITECTURE.md), preservar `window.__game` y `pulso:ready`, ejecutar `npm test` y ambas pruebas Playwright. No reemplazar el motor con una maqueta que solo supere comprobaciones superficiales.
