# Arquitectura web de Pulso Fino

## Carga

1. `index.html` aporta el DOM, la pantalla de carga y los estilos.
2. `vendor/three-bundle.js` carga el renderizador local antes del juego.
3. `game-loader.js` recupera **en paralelo** 11 fragmentos (motor y datos); los ejecuta **en orden** como un módulo combinado para preservar el ámbito léxico de la versión original.
4. Los scripts de experiencia y recuperación operan como complementos y observan `pulso:ready`.

El diseño reduce el tamaño del HTML y permite editar subsistemas por separado. **No representa** una separación definitiva en módulos ES independientes: hay referencias compartidas entre fragmentos. Separar estos contratos requerirá tests funcionales y migración controlada.

## Límites

- Física: `engine/physics.js`.
- Bucle/estado y control: `engine/runtime.js`, `engine/gameplay.js`.
- Mundo: `engine/scenarios.js`, `engine/environments.js`.
- Presentación del producto: `engine/bottles.js`, `engine/menus.js`, `engine/finale.js`.
- Datos de niveles/miniaturas: `data/*.js`.
- Integración de navegador: `startup-guard.js`, `performance-and-accessibility.js` y otros `*-experience.js`.

## Riesgos a controlar

- El import dinámico de una URL `blob:` requiere CSP permisiva para ese tipo de scripts. Comprobar la política real de alojamiento antes de producción; preferir un bundler estático si hace falta, en vez de habilitar `blob:` sin evaluación.
- El tiempo hasta primer frame depende también de tamaño de recursos y compilación WebGL; medirlo en dispositivo real.
- La caché debe respetar versionado: archivos JSON/JS cambian en cada despliegue, evitar recursos obsoletos.
- No definir varias envolturas sobre `window.__bootOK` porque causa recursiones. Usar `pulso:ready`.
- El progreso es local al navegador; no prometer sincronización entre dispositivos.

## Verificación

```sh
node scripts/serve.mjs
npm test
npm install
npm run test:browsers
```

CI web utiliza runners gestionados por GitHub. No depende de una PC encendida ni de Unreal Engine. Un test estructural exitoso no prueba el equilibrio de 72 escenarios ni los FPS reales.
