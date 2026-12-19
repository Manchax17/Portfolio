# F02-R · Portada y escritorio para la PR #7

La portada y la trayectoria ya son dos componentes Astro reutilizables. Se leen sin JavaScript, sin backend y sin esperar una animación. La ruta de B sirve para revisarlos; **la página principal integrada corresponde a la PR #8**. No se ha publicado el producto ni se da por aprobada la dirección visual.

## Cómo revisar B

Desde `frontend/`, con las dependencias ya instaladas:

```sh
PUBLIC_ENABLE_EXPERIMENTS=true npm run build
node tests/desktop.mjs --capture
npm run preview
```

Abrir `/experiments/immersive-experience` o `/experiments/immersive-experience/en`. Probar `?theme=light`, `?theme=dark` y `?theme=system`. Seguir «Sobre mí», elegir `projects/`, activar `whoami` y volver a `trayectoria.md`. El marco activo debe corresponder a la última zona utilizada, no a la ventana que recibió el resultado.

El script necesita Node 22 y `google-chrome-stable`. Sirve `dist/` en un puerto efímero de loopback, usa un perfil temporal y cierra navegador y servidor al terminar. Sin `--capture` solo hace las comprobaciones de Chrome. Con la opción, imprime el directorio temporal de PNG del resultado e intenta además una captura en Firefox. No lee los mockups. Las capturas no están versionadas ni adjuntas aquí; su publicación requiere un canal autorizado.

## Qué se corrigió

Se compararon directamente las portadas originales clara y nocturna con `01-hero-light-1440` y `05-desktop-full-1440` de [B-R1](F02B_R1_REFINEMENT_REPORT.md). Las referencias sitúan el nombre, las acciones y los perfiles a la izquierda, frente a una estación de trabajo; la segunda franja abre la trayectoria. No se copiaron los PNG ni se tomaron sus datos de muestra como credenciales.

| Antes y causa | Ahora |
| --- | --- |
| La misma escena fijada durante 340 vh (260 en móvil) desvanecía el nombre desde el primer encuadre. La etiqueta técnica, los huecos y el monitor centrado desplazaban la presentación. | Dos franjas contiguas en flujo normal. Nombre en dos niveles, acceso a proyectos y trayectoria, GitHub y LinkedIn. Numeración, relieve y paleta enlazan las secciones sin capturar el desplazamiento. |
| La escena dependía del escalado de las ventanas reales, de 0,64 a 1,03. | Ilustración SVG original: ventana al atardecer, sierras, reflejo en el monitor, lámpara, planta, teclado y auriculares. Solo se adapta el dibujo; los controles y el texto de la segunda franja mantienen tamaño nativo. |
| Marco fijo 16:10, explorador de ancho parcial y nombres sin salto dejaban poco espacio al editor. Los cuatro números de escritorio no hacían nada. | Explorador junto al resumen, editor numerado y terminal sobre `MountainArt`. El contenido determina la altura. En móvil se apilan. La barra identifica la ventana activa, sin escritorios ficticios. |
| `role="img"` envolvía botones. La selección de archivos volvía a activar la terminal; `whoami` no cambiaba de documento y `ls` cedía la actividad al editor. | Grupo etiquetado, botones nativos, foco y selección independientes, salida `role="status"`. Cada elección actualiza archivo, comando, resultado y título. `technologies.md` desmarca los comandos. No hay entrada libre, shell, HTML dinámico ni un cuarto comando. |
| Sin JS quedaban controles sin función y documentos ocultos. | Los cuatro artículos se generan completos. Solo tras inicializarse se muestran los controles y se selecciona el documento. |

Se priorizó la lectura sobre el zoom de cámara de la propuesta inicial. El tono de la acción principal es más oscuro que en la referencia clara para sostener el contraste. La trayectoria describe el trabajo visible en el repositorio; no atribuye títulos, empleos, instituciones ni resultados sin confirmar.

## Integración y límites

A y B divergieron desde `3b69940`: B ya tenía una copia de la base visual, no el commit `0b13154` como antecesor. El merge `8435a4c` incorpora `develop` (`1610378`) a B (`42ba0bb`). En las dos altas coincidentes se conservaron el diccionario bilingüe con el bloque `immersive` y la ruta `src/pages/experiments/[...path].astro` con las vistas de A y B, sus destinos ES/EN y la condición `PUBLIC_ENABLE_EXPERIMENTS`. Frente al segundo padre, el merge solo diferenciaba esos dos archivos y los dos de la experiencia. No se necesitan copias paralelas de A.

En C, importar desde `frontend/src/components/portfolio/` **una vez por página**:

- `PortfolioHero.astro` y `PortfolioDesktop.astro` reciben `lang: 'es' | 'en'`. Exponen `#inicio`, `#sobre-mi` y `#trayectoria`; los libros deben aportar `#proyectos` y `#tecnologias` en ambos idiomas.
- `PortfolioBand.astro` recibe `id`, `number` y `label`. El contenido del slot debe incluir un encabezado con `id="<id>-title"`. `Workstation.astro` es decorativo, sin controles.
- Cargar `src/experiments/visual-foundation/visual-foundation.css` en el layout para los tokens `--vf-*`, botones, enlaces y foco. Resolver `data-theme` y `color-scheme` en la raíz. Ajustar `--portfolio-header` al alto de la cabecera fija. Los textos proceden de `getExperimentCopy(lang)`.
- No importar el adaptador `ImmersiveExperience.astro`: solo en B añade destinos de proyectos, tecnologías y comunidad, sincroniza la navegación y oculta las notas internas del footer experimental compartido. C aporta su propia navegación y footer, sin esas notas. No se implementan foro ni envío de correo.

## Evidencia local

| Comando desde `frontend/` | Resultado observado |
| --- | --- |
| `node tests/desktop.mjs` sobre el build de `8435a4c` | Falló como se esperaba: portada incompleta, `#tecnologias` y `#comunidad` sin destino, controles bajo imagen, desbordamientos, estados cruzados y alternativa sin JS incompleta. |
| `time npm run build` | Salida 0, 1 página (solo `/`), 0,719 s de reloj. |
| `time PUBLIC_ENABLE_EXPERIMENTS=true npm run build` | Salida 0, 7 páginas, 0,757 s de reloj. |
| `node tests/desktop.mjs --capture` | Salida 0, 400 comprobaciones sin fallos en Chrome. Captura adicional de Firefox EN claro a 1440 × 1080, inspeccionada visualmente. |

- Chrome: 360, 390, 768, 1024, 1440 y 1920 px; ES y EN; claro, oscuro y sistema emulando oscuro. Con movimiento reducido se verificaron teclado, foco, archivos, comandos y anclas. También se abrió cada ancho e idioma sin JS. Sin desbordamientos detectados en los elementos medidos. La inspección de capturas llevó a corregir la proporción del dibujo en tableta y el recorte del selector de tema.
- `CSS.getPlatformFontsForNode` (ES, 1440): de Noto Sans Black en el nombre, Noto Sans Mono en controles y Noto Sans en el artículo, a Noto Sans y Liberation Mono para archivos, comandos y editor. Son las fuentes locales realmente usadas en este entorno, no una garantía en otros sistemas.
- Contraste mínimo de la muestra de botones, enlaces de portada y párrafos del editor a 1440: **5,67:1 claro y 7,01:1 oscuro** sobre colores CSS de superficie. No es una auditoría WCAG ni una medición de cada píxel ilustrado.
- Preservación: las huellas SHA-256 abreviadas del cuerpo HTML de A antes y después coinciden: `b8579500d46c738b`, `47b78ae9c3a126c1`, `77acf26c595c7691`, `b087daccbc9f0b0b` (portada ES/EN y componentes ES/EN).
- No se ejecutaron typecheck ni Lighthouse: faltan `@astrojs/check`, `typescript` y Lighthouse. No se midieron Core Web Vitals, tiempos de fotograma ni tareas largas; no hay animación continua de cámara. Firefox se revisó visualmente, no con la matriz automatizada de Chrome. Quedan la revisión del propietario y la verificación de la página integrada.
