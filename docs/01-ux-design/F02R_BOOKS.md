# Libros de proyectos y tecnologías

`frontend/src/components/portfolio/Books.astro` genera las dos secciones en HTML estático. Para incorporarlas a la portada, renderizar **una vez** `<Books lang={lang} />` con `lang: 'es' | 'en'`, después de la trayectoria. No requiere el backend, el layout experimental ni una biblioteca de animación.

## Qué revisar

1. Abrir `/experiments/interactive-books#proyectos` con el build experimental. En **Todos los proyectos**, elegir *TransPamplona*. Cambiar a EN: debe continuar en la misma ficha.
2. Ir a **Technologies**, elegir *Engineering* y seguir el enlace a *GroundSafe Analytics*. La ficha se abre sin recargar. Atrás vuelve a la categoría. Probar también las flechas rápidas en ambos sentidos.
3. Desactivar JavaScript: quedan los dos índices nativos y las once fichas completas, no botones de paginación inactivos.

En la captura local anterior (`01-projects-desktop-light-1440.png`), el encabezado ocupaba una fila completa y dos paneles rectangulares, un separador y una maqueta vacía sustituían al libro. En las referencias clara y oscura, el número y la introducción comparten fila con el volumen. Ahora las secciones 03 y 04 siguen esa composición: relieve de montaña al pie, papel rosa también de noche, contornos curvos, cantos superpuestos y sombra en el lomo. El dibujo es SVG decorativo; la tipografía y los enlaces son HTML sin deformación. Hasta 700 px las dos mitades se leen seguidas sobre una hoja vertical.

## Integración y contenido

- **Anclas compartidas entre idiomas:** `#proyectos`, `#tecnologias`, `#bk-projects-groundsafe-analytics`, `#bk-technologies-engineering`. Las fichas usan `#bk-{projects|technologies}-{slug}`. En `bookContent.ts`, cambiar `order` para priorizar un proyecto sin cambiar su `slug`. La numeración se calcula después de ordenar. Los enlaces de tecnología resuelven el título por identificador, no por posición.
- **Cabecera:** usar fragmentos relativos en la misma página. Para el selector de idioma, conservar el fragmento válido al cargar, en `hashchange` y en `bookchange` (evento que asciende desde la sección tras `pushState`). El adaptador `BookExperience.astro` lo hace para la cabecera experimental. Sin JS se conserva la ruta del libro en el otro idioma, no se transfiere automáticamente el fragmento. La portada controla su cabecera y puede ajustar `--book-scroll-offset` a su altura fija. Los colores del entorno heredan los tokens `--vf-*`.
- **Geometría tipográfica y paso de página:** cada mitad (`bk-sheet--left`, `bk-sheet--right`) agrupa su propio SVG de papel (`#bk-half-left`, `#bk-half-right`) y su bloque impreso (`bk-page` + `bk-page-body` + `bk-count` en hoja izquierda). En desktop (`> 700 px`) y con movimiento permitido, cada hoja aplica márgenes asimétricos adaptados a la encuadernación (`17.5%` exterior / `11.5%` lomo), centrado óptico vertical independiente y una transformación sutil coherente con el plano del libro (`rotateX(4.2deg) rotateY(±5.5deg) skewY(±0.75deg)`). Durante el cambio de página, `.bk-leaf` (`preserve-3d`, `backface-visibility: hidden` en caras planares) rota alrededor del lomo llevando el papel y una copia visual inerte del contenido real (enlaces y botones convertidos a `<span>`, sin `id` ni `tabindex`), mientras `.bk-underlay` mantiene la hoja estacionaria hasta completar el giro. En móvil (`≤ 700 px`) y `prefers-reduced-motion: reduce`, las transformaciones se anulan (`transform: none`) para priorizar la legibilidad.
- **Navegación:** índice por título, puntos, anterior/siguiente, ←/→ e Inicio/Fin dentro de la zona de lectura, y gesto horizontal de más de 40 px. Los controles mantienen el foco; los enlaces directos enfocan la ficha y la hacen visible. El estado cambia antes del giro y otro cambio interrumpe la animación limpiamente. No hay giro en móvil ni con movimiento reducido.
- **Evidencia:** [fuentes, revisiones y capturas solicitadas](F02R_PROJECT_SOURCES.md). El WebP de 832 × 532 muestra una simulación de referencia en **Tinkercad**, no la interfaz de GroundSafe. Los otros tres proyectos tienen esquemas editoriales y enlaces a código, no capturas. Aún faltan imágenes autorizadas de las cuatro interfaces, así como confirmación de aportes personales y resultados. No se infieren niveles de dominio ni despliegues.

## Reproducir las pruebas

Con las dependencias locales existentes, Node 22.23.5 y `google-chrome-stable`, desde `frontend/`:

```bash
PUBLIC_ENABLE_EXPERIMENTS=true npm run build
node --test tests/books.test.mjs
node --test tests/books-order.test.mjs
```

La primera prueba permite `BOOKS_DIST` para usar un build aislado y `BOOKS_EVIDENCE=1` para guardar capturas en un directorio temporal indicado en la salida. La segunda compila una copia temporal con *Policy Iteration* en primer lugar y comprueba los enlaces en ambos idiomas. Se usa Chrome sin interfaz, con perfil temporal, servidor de loopback y WebSocket nativo de Node. No se abren los repositorios externos.

La matriz de Chrome recorre las fichas en ES/EN con tema claro, oscuro y sistema a 360, 390, 768, 1024, 1440 y 1920 px. Comprueba ancho global e interno y colisiones entre enlaces y contador. Como referencia de contraste, los pares planos de etiqueta/fondo dan 4,88:1 en claro y 7,38:1 en oscuro; tinta/papel `#271c32`/`#fbd9e3`, 12,43:1. No es una auditoría completa de accesibilidad. La prueba aislada no acredita la portada integrada, Firefox, Lighthouse, rendimiento de fotogramas ni typecheck. Las capturas temporales son del resultado local; no se publican los mockups ni las capturas automáticamente.
