# Pulso Fino

Juego de precisión 3D para navegador, con físicas, niveles, desafíos y progresión. La meta de producto es ofrecer partidas cortas y comprensibles, experiencia sólida en móviles y motivos para volver, sin mecánicas de presión ni pagos intrusivos.

## Cómo jugar

Abrí `index.html` en un servidor web o publicá el proyecto con GitHub Pages. Arrastrá hacia atrás para ajustar la fuerza, mové a los costados para apuntar y soltá para lanzar la botella. Usá los controles en pantalla para frenar y navegar entre niveles y modos. También hay atajos de teclado.

## Archivos

- `index.html`: motor y escenas 3D.
- `performance-and-accessibility.js`: calidad adaptativa, aviso de errores gráficos y ajustes.
- `player-experience.js`: métricas de progreso **locales**, bienvenida de retorno y compartir mediante API nativa del navegador.

## Privacidad

Las métricas de partidas se almacenan solamente en `localStorage` del dispositivo. No se envían a servidores ni se usan identificadores personales. Compartir requiere acción explícita del jugador.

## Próximos hitos antes de un lanzamiento público

1. Probar inicio y 10 partidas consecutivas en Android, iOS y escritorio, incluyendo redes lentas.
2. Medir tiempo de primera interacción, porcentaje que termina un nivel y fallas de carga con telemetría consentida y agregada (todavía no implementada).
3. Mover el motor y los recursos integrados a módulos/archivos con caché, compresión y carga progresiva: el HTML actual supera 2 MB.
4. Revisar marcas, personajes y escenarios inspirados en franquicias antes de monetizar o promocionar el juego.
5. Ensayar con jugadores reales el tutorial, la dificultad, accesibilidad y la retención saludable antes de lanzar cuentas, tiendas o rankings.

**Estado:** prototipo jugable en evolución; no se afirma que haya pasado pruebas automáticas en dispositivos físicos.
