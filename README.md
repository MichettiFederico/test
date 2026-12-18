# Pulso Fino

Juego de precisión 3D para navegador con físicas, desafíos y progresión. El objetivo es convertirlo en un producto masivo **sin perder la mecánica original**: lanzar una botella escaleras abajo, controlar el riesgo y tratar de llegar intacto.

## Jugar

Abrí `index.html` desde un servidor web o publicá el repositorio mediante GitHub Pages. En dispositivos táctiles, arrastrá hacia atrás para elegir la potencia, ajustá el ángulo y soltá para lanzar.

## Arquitectura actual

- `index.html`: juego 3D completo y recursos integrados (~2,2 MB).
- `startup-guard.js`: recuperación visual ante fallas de inicio y cargas atascadas; deja reintentar sin borrar el progreso local.
- `performance-and-accessibility.js`: controles de calidad, accesibilidad y recuperación de WebGL.
- `player-experience.js`: estadísticas locales y compartir voluntariamente.
- `session-experience.js`: HUD discreto exclusivo de escritorio con tiros, precisión, victorias y rachas de la sesión. Sin red y sin modificar las físicas.
- `tests/smoke.mjs`: validaciones mínimas del HTML y de la integración.
- `.github/workflows/smoke.yml`: revisión automática en pushes y pull requests.

## Privacidad y diseño responsable

La información de progreso de `player-experience.js` permanece en el dispositivo, en `localStorage`. No hay envío remoto de datos ni anuncios. Las opciones de compartir se activan por iniciativa del jugador. La progresión debe recompensar habilidad y exploración, sin tácticas de presión sobre niños.

## Prioridades antes de lanzamiento comercial

1. Probar al menos diez partidas seguidas en Android, iOS y escritorio y verificar la recuperación ante fallos, con pruebas reales en los dispositivos.
2. Separar el motor de los grandes recursos inline, aplicar compresión y cacheo, y optimizar el tiempo hasta que el usuario pueda jugar.
3. Validar el tutorial con jugadores nuevos, revisar el equilibrio de niveles y hacer pruebas de accesibilidad.
4. Verificar derechos sobre imágenes, música, personajes y referencias a franquicias; sustituir las imitaciones no autorizadas por ambientes originales.
5. Implementar telemetría agregada y voluntaria si se necesita medir retención, completitud de niveles y fallos reales. No incluir identificadores personales de menores.
6. Definir una identidad visual, capturas, tráiler, ficha de publicación y condiciones de monetización aptas para público infantil.

**Estado:** prototipo en mejora. Los smoke checks son estructurales: no prueban gráficos, físicas o rendimiento en dispositivos físicos.
