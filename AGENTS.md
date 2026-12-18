# Pulso Fino — instrucciones para asistentes de código

Proyecto activo: **web HTML/CSS/JavaScript**. Rama principal: `main`. No compilar Unreal/C++ ni usar el runner FEDE.

Leer primero [docs/AI_CONTEXT.md](docs/AI_CONTEXT.md) (resumen breve); consultar [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) sólo para cambios estructurales. **No cargar todo el motor ni el viejo monolito** cuando el pedido afecte un módulo.

Priorizar modificaciones pequeñas en `engine/`, `data/`, `index.html` o scripts de experiencia según el objetivo. Los 11 fragmentos del motor **no son módulos ES independientes**: el orden de `game-loader.js` es obligatorio. No volver a envolver `window.__bootOK`; escuchar `pulso:ready`.

Comprobar `npm test`; para cambios de arranque/recursos ejecutar además `npm run test:browsers` con Chrome y Edge en CI. No afirmar haber validado física o FPS con jugadores si sólo pasaron tests automáticos.

Referencias: `archive/html-monolith-2026-12` y `archive/unreal-engine-2026-12` (respaldos históricos).
