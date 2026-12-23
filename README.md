# Pulso Fino · Web

**Precisión, física y calidez.** Un videojuego casual 3D para PC que busca combinar habilidad, relajación y escenarios memorables, con el objetivo de alcanzar una audiencia masiva.

[▶ Jugar en GitHub Pages](https://michettifederico.github.io/test/)

## Cómo jugar

Con el botón izquierdo, arrastrá hacia abajo para cargar fuerza y hacia los costados para apuntar. Soltá para lanzar. Mantené el botón derecho para frenar. Podés pausar durante la bajada.

### Editor y laboratorio de Milo

- [Creá un nivel](https://michettifederico.github.io/test/milo.html). Configurá de 6 a 36 peldaños, la ruta, las paredes, los peligros y la meta. La vista general muestra toda la escalera.
- Superá el nivel para habilitar el enlace. Quien lo abra recibe los parámetros y el registro de potencia, dirección y frenadas. El navegador simula ese tiro antes de aceptar el reto. Cualquiera con el enlace puede abrirlo y reenviarlo.
- [Laboratorio de Milo](https://michettifederico.github.io/test/milo.html?lab) permite hasta 20 botellas simultáneas. Usa una simulación arcade a 120 Hz en coordenadas del recorrido, independiente del motor de campaña. El derrumbe es visual y las bifurcaciones eligen la ruta al lanzar.
- Después de un fallo, la campaña muestra un tiro de referencia para la botella original. Al segundo, podés ver el ejemplo o activar más ayuda. Desde el cuarto podés cambiar de botella si hay otra más resistente y desde el décimo practicar otra pista. Los retos mantienen la puntería manual.
- **Álbum de Milo** permite cambiar el rincón, el gorro y el pajarito. **Mis videos** guarda hasta seis repeticiones de campaña en el navegador.
- En **Configuración → Panel de juego** se muestran hasta 200 sesiones locales. Los porcentajes se calculan por sesión, sin identificar jugadores ni enviar datos a un servidor. El tiempo de reintento se mide desde el pedido o el fin de la animación hasta el primer cuadro enviado.

### Taller, duelo y opciones

- **Taller y juego libre** permite probar botellas, color, sello, etiqueta y acabado. Elegí una carga entre 20 y 90 %. La cerámica y el metal son opacos. La botella dorada se desbloquea para la colección al superar el nivel 72. El taller permite probarla antes.
- En el taller hay plataformas oscilantes, cintas, tablas que ceden sobre un escalón y dos carriles. El dorado da puntos extra. Las superficies y los objetos interactivos usan la simulación del tiro. La línea de ayuda solo estima el recorrido inicial.
- **Duelo local** admite de dos a cuatro personas con el mismo mouse. Cada una elige su botella y hace cinco tiros. Se juega en una misma casa con el líquido predeterminado. El objetivo es sumar por integridad, distancia al centro y monedas.
- **Opciones** permite activar freno progresivo, protección durante los 130 ms posteriores al inicio de la frenada, corrección lateral limitada y alto contraste. Hay traducción parcial de la interfaz principal a inglés y portugués. Los nombres y parte de la ayuda siguen en español.
- La exportación JSON conserva niveles, estrellas, mejores puntuaciones, monedas, desbloqueos y álbum. Al importar, se combinan las marcas más altas. El diseño, las preferencias y las trayectorias se mantienen en el navegador de origen.
- Los retos incluyen una muestra comprimida de la posición del rival. La rotación es ilustrativa. Solo se comparten coordenadas de la partida, botella, nivel y distancia.
- La aplicación prepara una copia local tras el primer inicio en HTTPS o localhost. Esperá a que se complete la instalación del service worker antes de desconectar la red. Se requiere WebGL. Los navegadores compatibles ofrecen la instalación desde el menú. Compartir enlaces y enviar reportes requieren conexión.

### Campaña de 72 niveles

- Las primeras diez bajadas recorren la cabaña del río, la cocina, la chimenea, la casa de los abuelos, la tormenta, la mansión de cristal, los juguetes, la biblioteca, la casa del árbol y la mansión del reloj. Las curvas de los niveles 5 y 8 usan distancia sobre el recorrido y desplazamiento lateral. El desvío en curva es una aproximación de juego.
- Ganás una estrella al detenerte dentro del círculo, dos si conservás al menos 85 % de integridad y tres si además quedás a menos de 18 cm del centro. Se conservan las estrellas anteriores. Las monedas siguen sumando puntos.
- En el menú podés activar la repetición de dianas perfectas y la trayectoria fantasma. El récord se guarda por nivel y botella en este navegador. La colección permite rotar las botellas y usar las desbloqueadas en el nivel actual. La cerámica se entrega en el nivel 9 y la Esmeralda en el 10.
- En una victoria, **Desafiar** genera un enlace con nivel, botella y distancia en milímetros. Se abre en práctica sin guardar cambios en la campaña. Los retos son informales y los enlaces son editables.
- **Video 9∶16** exporta los últimos cinco segundos de simulación a cámara lenta. En **Mis videos** elegí cámara, una o dos vueltas, puntaje y tamaño de salida (720 × 1280 o 1080 × 1920). Chrome captura el audio del juego. Los impactos se sintetizan al reproducirlos. No se accede al micrófono.
- El primer clic izquierdo tras perder permite saltar el resto de la animación y comenzar otro lanzamiento. Si esperás, las caídas y roturas se muestran completas.
- La tolerancia inicial se reduce gradualmente y se amplía en tramos especialmente difíciles. El indicador avisa cuando se corrige el gesto. Podés desactivarlo en Configuración → Ajustar tiros cercanos. Una corrección permite avanzar con hasta dos estrellas, sin récord ni reto. Con Probar sin ayuda podés buscar la tercera estrella sin perder el progreso.
- Las mediciones locales de arranque, FPS, tiempo activo y reinicio están disponibles en `window.PulsoMetrics`. Los hitos de retorno a uno y siete días se consultan con `PulsoInsights.get()`. Estos datos solo describen el navegador actual.


## [Circuito de curvas](https://michettifederico.github.io/test/curvas.html)

Entrá desde el menú principal o abrí `/curvas.html`. Diez recorridos adicionales con progreso local independiente de la campaña. Terraza de cobre gira 90°, Mirador de lluvia gira 180° y Torre de las luciérnagas completa una vuelta. Bosque de ámbar combina dos rectas y un giro en L. Paso de nieve alterna tres giros entre pinos. El ático del gato abre una puerta al acercarte. Patio de juegos y Turno de limpieza introducen cruces con una pelota y una aspiradora. En El puente que cruje cae un tramo detrás de la botella. Fiesta entre rayos cierra el circuito con público y una bajada de luz. Los índices de los peldaños empiezan en 1.

- Arrastrá hacia abajo para cargar y desplazá el puntero hacia el lado al que querés apuntar. Soltá para lanzar. Mantené el botón derecho para frenar.
- Con teclado, ajustá con las flechas, lanzá con Espacio y mantenelo en una segunda pulsación para frenar. R reinicia. Foto pausa y oculta los controles. Tocá la escena o usá Escape para volver.
- La alfombra roja frena y el encerado turquesa acelera. La botella tiene que detenerse con el centro dentro del círculo durante 0,45 s. Las monedas se acreditan al ganar. La segunda estrella exige al menos 75% de integridad y la tercera exige 95% y los tres globos.
- En **Recorridos** podés ver el mapa de cada escalera y repetirla. Si aún está bloqueada, se abre en práctica sin modificar monedas, récord ni estrellas. Probá [Bosque de ámbar](https://michettifederico.github.io/test/curvas.html#4) o [Paso de nieve](https://michettifederico.github.io/test/curvas.html#5). Sin número se abre el último recorrido disponible.
- Los puntos de color sobre los primeros seis escalones indican la dirección inicial. El freno y los impactos pueden cambiar el resultado.
- Cada tramo de `segments` se expresa como un par de cantidad de peldaños y giro en grados. Cero indica una recta. El radio de giro debe superar la mitad del ancho y el total de peldaños debe coincidir con `steps`.
- Configuración en `data/levels.config.js`, simulación a 120 Hz en `engine/curve-run.js`, escena y controles en `engine/curve-view.js`. El modo usa una aproximación arcade en coordenadas de arco, con caída al perder apoyo central. La repetición tras rotura guarda hasta dos segundos de poses y se omite con movimiento reducido.

### Retos, videos y marcas

- En **Botellas** hay seis estilos cosméticos y un panel local de rendimiento. El arranque mide hasta enviar el primer cuadro al renderizador. El reinicio mide desde el pedido hasta el siguiente cuadro. El promedio de FPS corresponde al descenso activo. Las visitas a uno y siete días se calculan por fecha UTC en ese navegador. Estos datos no se envían al servidor.
- **Desafiar** genera un enlace con nivel, potencia, dirección y cambios de freno (hasta 150). El navegador receptor vuelve a simular la partida. La marca premia integridad, precisión y tiempo. Se puede competir en práctica sin desbloquear la campaña.
- **Crear video** exporta el final del recorrido en WebM vertical. Respeta el silencio, la opción de dos vueltas y la preferencia de puntaje.
- GitHub Pages ofrece récords locales y retos por enlace. Para probar el ranking opcional de diez marcas distintas por recorrido en un proceso Node, ejecutá `PULSO_RANKING_FILE="$HOME/pulso-ranking.json" node scripts/serve.mjs` fuera del directorio personal como raíz pública y abrí `http://127.0.0.1:4173/curvas.html`. Solo **Publicar marca anónima** envía los controles al servicio para verificar la victoria. El archivo de datos conserva únicamente puntajes. Para producción usá un servidor HTTPS de mismo origen que publique los recursos del juego, inserte la etiqueta meta ranking con la ruta /api/curves y derive únicamente ese endpoint al servicio local. No expongas el servidor de pruebas ni el repositorio entero.

## Funcionalidades y estado de desarrollo

| Área | Estado |
| --- | --- |
| Campaña de 72 niveles y niveles extremos | Existente |
| Libre, diario, infinito, racha, gira, duelo local y relevo | Existentes |
| Campaña narrativa de cinco capítulos | Implementación inicial: textos de introducción y resultado |
| Cinco recuerdos y galería persistente | Implementación inicial: premio por victoria con integridad ≥90% |
| Zen | Implementación inicial: sin daño por impactos, sin premios de victoria; las caídas pueden terminar la ronda |
| Música Zen | Síntesis original con Web Audio; pendiente escucha y ajuste |
| Calidez ambiental | Iluminación, plantas, lámparas y 33 paletas temáticas; pendiente revisión visual |
| Lluvia | Decorativa en Tokio, París, Nueva York y Loft |
| Hogares con fuego | Llamas decorativas iniciales en cabaña, castillo, Hogwarts y saloon |
| Superficies especiales | Fricción, rebotes y obstáculos simplificados; excluye peldaños con peligros de cuadrícula |
| Cámara y HUD | Vista clásica, navegación atrás, invitación inferior derecha; pendiente regresión visual |
| Botella de rescate | Tras 4 fallos seguidos en un nivel de campaña se ofrece comprar (o usar, si ya se tiene) una botella más resistente solo para ese nivel; al salir del nivel vuelve la original |
| Rendimiento | Calidad adaptativa, render directo salvo calidad alta, recursos separados y pruebas CI |

## Hoja de ruta hacia consumo masivo

- [ ] P0: verificar arranque, reinicios, memoria, FPS y jugabilidad en Google Chrome; probar equipos básicos.
- [x] P0: validar que cada nivel sigue siendo resoluble tras cambios físicos; actualizar trayectorias de referencia cuando corresponda.
- [ ] P1: personalizar escenarios individualmente con decoración visible, clima, mascotas, chimeneas y narrativa ambiental.
- [ ] P1: mejorar materiales, líquidos, fracturas y sonido ASMR sin bucles de rotura.
- [ ] P1: implementar escaleras L, U, caracol, radial, zigzag, flotantes y alternadas con colisiones y cámara coherentes.
- [ ] P1: completar Zen, recuerdos físicos, finales narrativos y accesibilidad.
- [ ] P2: evaluar infraestructura para competiciones en línea.
- [ ] P2: evaluar monetización cosmética voluntaria, sin ventajas de pago ni presión sobre menores.
- [ ] P2: revisar derechos de marcas, escenarios y recursos antes del lanzamiento comercial.

Metas orientativas (no mediciones): 60 FPS normales, 30 FPS estables en equipos básicos, arranque inferior a 3 s y reinicio inferior a 300 ms. Validar con usuarios reales antes de declarar el producto listo.


Juego de precisión 3D que se ejecuta en **Google Chrome**. La plataforma principal es **HTML + CSS + JavaScript**, sin Unreal Engine, sin C++ y sin compilar ejecutables Windows. Para compartirlo por Internet se debe servir desde HTTPS (por ejemplo GitHub Pages).

## Ejecutar

- **Online:** publicar la rama `main` en GitHub Pages y abrir la URL de Pages.
- **Local:** `node scripts/serve.mjs` y abrir `http://127.0.0.1:4173`. No abrir `index.html` mediante `file://`: el motor descarga módulos con `fetch`.
- **Pruebas estructurales:** `npm test` (Node.js 22).
- **Pruebas visuales de inicio:** `npm install` y `npm run test:browsers` en una máquina con Google Chrome.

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
4. Verificar `npm test` y los tests Google Chrome antes de lanzar versiones.
5. Preferir fallos visibles y recuperación de WebGL antes que cargas infinitas.
6. No introducir personajes, marcas, música o gráficos de terceros sin derechos.

## Estado

Este repositorio **no requiere Unreal Engine ni un runner Windows local** para desarrollar la web. Las ramas históricas `archive/unreal-engine-2026-12` y `unreal-engine-5` fueron alineadas con la versión web; sus nombres no implican que el desarrollo nativo siga activo. No se garantiza la eliminación de commits históricos. Las pruebas automáticas no sustituyen pruebas de jugabilidad, física y rendimiento con personas y dispositivos reales.

Las métricas y el progreso del jugador permanecen localmente en el navegador, salvo que se integre explícitamente un servicio con consentimiento adecuado.
