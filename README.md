# Pulso Fino · Web

Juego de precisión 3D que se ejecuta en **Chrome y Edge**. La plataforma principal es **HTML + CSS + JavaScript**, sin Unreal Engine, sin C++ y sin compilar ejecutables Windows. Para compartirlo por Internet se debe servir desde HTTPS (por ejemplo GitHub Pages).

## Ejecutar

- **Online:** publicar la rama `main` en GitHub Pages y abrir la URL de Pages.
- **Local:** `node scripts/serve.mjs` y abrir `http://127.0.0.1:4173`. No abrir `index.html` mediante `file://`: el motor descarga módulos con `fetch`.
- **Pruebas estructurales:** `npm test` (Node.js 22).
- **Pruebas visuales de inicio:** `npm install` y `npm run test:browsers` en una máquina con Chrome y Edge.

## Estructura principal

| Ruta | Responsabilidad |
| --- | --- |
| `index.html` | Interfaz, estilos y arranque; no incluir aquí el motor ni bases de datos. |
| `game-loader.js` | Lista ordenada de los 11 módulos; conserva el ámbito compartido del juego original. |
| `engine/physics.js` | Movimiento y colisiones. |
| `engine/scenarios.js`, `engine/environments.js` | Escenarios, obstáculos y ambientes. |
| `engine/bottles.js` | Modelos y materiales de botellas. |
| `engine/gameplay.js`, `engine/runtime.js`, `engine/finale.js` | Bucle del juego, controles, estados y finales. |
| `engine/menus.js` | Menús y selección. |
| `data/` | Datos pesados separados, descargables y cacheables. |
| `vendor/three-bundle.js` | Renderizador 3D de terceros, servido localmente. |
| `*-experience.js`, `startup-guard.js` | Mejoras opcionales de experiencia, accesibilidad y recuperación. |
| `tests/`, `.github/workflows/` | Verificación automática sin compilar Unreal. |

**Lectura rápida para asistentes:** [docs/AI_CONTEXT.md](docs/AI_CONTEXT.md). Detalles de límites y dependencias: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Principios de mantenimiento

1. Mantener el juego utilizable en navegador, con su mecánica y progreso local.
2. Modificar el módulo mínimo afectado; evitar volver a incrustar recursos grandes en el HTML.
3. Cuidar el orden de `game-loader.js`: los fragmentos comparten un mismo ámbito léxico y no son todavía módulos ES independientes.
4. Verificar `npm test` y los tests Chrome/Edge antes de lanzar versiones.
5. Preferir fallos visibles y recuperación de WebGL antes que cargas infinitas.
6. No introducir personajes, marcas, música o gráficos de terceros sin derechos.

## Estado

Este repositorio **no requiere Unreal Engine ni un runner Windows local** para desarrollar la web. El prototipo Unreal se conserva exclusivamente como respaldo en la rama `archive/unreal-engine-2026-12`. La rama `unreal-engine-5` fue alineada con la versión web para que no vuelva a exigir compilaciones nativas. Las pruebas automáticas no sustituyen pruebas de jugabilidad, física y rendimiento con personas y dispositivos reales.

Las métricas y el progreso del jugador permanecen localmente en el navegador, salvo que se integre explícitamente un servicio con consentimiento adecuado.
