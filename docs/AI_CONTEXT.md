# Pulso Fino — contexto mínimo para cambios futuros

**Objetivo:** juego 3D de precisión para navegador, compatible con Chrome/Edge. **Fuente de verdad:** rama `main`. **Stack:** HTML, CSS, JavaScript y Three.js (bundle local). No migrar a C++/Unreal ni ejecutar compilaciones pesadas salvo pedido explícito nuevo.

## Dónde editar

- Pantalla y CSS: `index.html` (shell, no motor).
- Lanzamiento/colisiones: `engine/physics.js` y `engine/gameplay.js`.
- Escenarios/niveles: `engine/scenarios.js`, `engine/environments.js`.
- Botellas: `engine/bottles.js`.
- Flujo principal: `engine/runtime.js`, `engine/finale.js`.
- Menús: `engine/menus.js`.
- Datos: `data/*.js`.
- Inicio y errores: `game-loader.js`, `startup-guard.js`.
- Telemetría local: `player-experience.js`, `session-experience.js`.
- Tests: `tests/`; CI: `.github/workflows/`.

## Reglas de cambios

1. Leer solamente el archivo involucrado y sus dependencias inmediatas, no todo el juego en cada consulta.
2. No reconstruir `index.html` monolítico. No duplicar motores ni dependencias.
3. Los 11 archivos del motor comparten ámbito léxico: **no** convertirlos individualmente a ES modules sin rediseñar contratos. `game-loader.js` los concatena en el orden establecido.
4. No envolver `window.__bootOK` desde varios scripts: usar el evento `pulso:ready` para evitar recursión.
5. Usar `node scripts/serve.mjs` para probar; `file://` no funciona por las descargas `fetch`.
6. `npm test`, luego `npm run test:browsers` en Chrome/Edge. Informar las verificaciones realmente ejecutadas.
7. Preservar progreso local (`localStorage`), controles y físicas originales. Minimizar diffs.
8. Antes de eliminar, confirmar uso y conservar referencia en Git.
9. Un fallo de navegador no se resuelve modificando Unreal; el runner FEDE no es necesario.

## Antecedentes

`archive/html-monolith-2026-12` preserva el juego antiguo de un solo HTML. `archive/unreal-engine-2026-12` preserva el antiguo experimento nativo. La rama `unreal-engine-5` apunta a la web y no se utiliza para desarrollo activo. GitHub Pages (si se habilita) permite jugar en Internet sin instalación.

**Para próximas consultas:** indicar objetivo, archivo o captura del error; revisar este documento y el módulo específico. No hace falta volver a leer 1,48 MB del monolito.
