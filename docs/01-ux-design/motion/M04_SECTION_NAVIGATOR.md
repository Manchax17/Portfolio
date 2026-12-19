# M04 — Section Navigator

**Estado:** Implementado en `feature/m04-section-navigator` (PR pendiente de revisión). **Módulo:** M04. **Objetivo:** Extraer la navegación lateral actual a un componente global `SectionNavigator.astro` arrastrable y sincronizado con el scroll nativo.

**Entrega M04:** nuevo `SectionNavigator.astro` (fijo a la derecha, `z-index:55` bajo el header) montado en `PortfolioPage.astro`; la lógica de sección activa/idioma/hash se **movió sin cambios** desde `PortfolioPage` (que conserva solo `initAmbientToggle`) y ahora sincroniza a la vez los enlaces del header y los marcadores del navegador. La numeración editorial `.rail` de cada banda se conserva intacta (es contenido de sección, no chrome duplicado). Decisión de numeración (pendiente del propietario desde M00): se mantiene, sin duplicar indicadores en el navegador más allá de los números de marcador. El thumb es un `role=slider` focuseable (flechas/PgUp/PgDn/Home/End, `aria-valuenow/valuetext`); marcadores = enlaces reales a las 4 secciones del header (extensible añadiendo una entrada a la lista `SECTIONS` del componente y al header). Arrastrar track/thumb usa Pointer Events + captura y Esc cancela; clic en marcadores queda nativo (hash real). Sin JS: marcadores-enlace en posiciones CSS por defecto y thumb oculto. Móvil: riel compacto de puntos (números ocultos, nombre en `aria-label`), thumb táctil de 44px. Sakura: el hit-test de M02 ahora cede también ante `[data-section-navigator]`, así un pétalo nunca roba un gesto del navegador.

## Dependencias
- Ninguna bloqueante; consume M01 para el indicador. Debe coexistir con la lógica existente de `PortfolioPage.astro`.

## Alcance
- Línea vertical continua con marcadores por sección e indicador de progreso arrastrable (Pointer Events ratón/táctil).
- Clic, teclado y enlaces profundos; sincronización bidireccional con scroll nativo sin secuestrarlo.
- Integración con navegación superior, hashes de libros (`#bk-projects-*`, `#bk-technologies-*`) y cambio de idioma.
- Fallback accesible sin JS y presentación móvil simplificada; extensible a «Comunidad».

## Exclusiones
No sustituir la scrollbar nativa; no modificar el motor de libros; no duplicar innecesariamente la numeración editorial (hoy `.rail` en `PortfolioBand.astro:17` muestra `number / label` por banda: 01 inicio, 02 sobre-mi, …).

## Archivos afectados (probables; verificar antes de editar)
- Nuevo `frontend/src/components/portfolio/SectionNavigator.astro`.
- Extraer de `PortfolioPage.astro:33-91` (`markSection`, `resolveHashSection` —incl. `#trayectoria→#sobre-mi`—, `syncLanguage`, listener `bookchange`, rAF pasivo).
- Reducir/retirar `.rail` y pseudoelementos de `PortfolioBand.astro:47-79` según decisión de numeración (pendiente, ver README).

## Requisitos funcionales
- Sin JS: enlaces `#seccion` funcionales como hoy.
- El arrastre usa `setPointerCapture`, es cancelable (Esc) y no impide el scroll táctil fuera del control.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- Objetivo táctil ≥44px en móvil; foco visible; `aria-current=location` como hoy.

## Criterios de aceptación verificables
- [x] Clic/teclado/hash profundo (`#proyectos`, `#bk-projects-1`, `#trayectoria`) marcan la sección correcta en ES y EN. *(CDP Chrome: marcador → `#proyectos` + header/marcador activos; `#trayectoria` → sobre-mi; slug real `#bk-projects-pamplona-conecta` en EN → proyectos. Nota: `#bk-projects-1` no existe como id — los slugs son nombres de proyecto)*
- [x] Arrastrar hace scroll suave y el scroll manual mueve el indicador (bidireccional, sin bucles). *(CDP: scroll nativo al fondo → `aria-valuenow=100` + tecnologías activas; arrastre del thumb arriba→0 y abajo→máx ratio 1.0; teclado ArrowDown/End OK)*
- [x] Sin JS y en móvil: navegación mínima usable; barra nativa intacta. *(dump sin JS: 4 marcadores-enlace presentes; móvil 390: riel compacto, sin overflow-x, thumb visible)*
- [x] Cambio de idioma conserva hash/sección (reutiliza `syncLanguage`); build verde. *(CDP: EN→ES conserva `#bk-projects-pamplona-conecta` y sección activa; cambio de tema no mueve el scroll; 0 errores de consola)*

## Evidencia (M04)
- Build verde ES/EN. CDP Chrome (1440 y 390): sincronización bidireccional, arrastre completo, teclado, hashes profundos reales, idioma/tema/redimensionado, prioridad sobre Sakura (con ambient activado, pulsar el thumb no agarra ningún pétalo), sin errores de consola.
- Capturas locales: `12-m04-desktop-light.png`, `13-m04-mobile-dark.png`, `14-m04-firefox-desktop.png` (EN, navegador visible).
- Pendiente manual: interacción táctil real del thumb en móvil/Firefox y lector de pantalla (la estructura es `nav` + enlaces con `aria-current` + slider con `aria-valuetext`; no ejecutado con SR real). Reduced-motion: verificado por emulación que el arrastre/teclado funcionan con saltos instantáneos (sin smooth).

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Probar hashes de libros al girar páginas y cambiar idioma a mitad de lectura.

## Riesgos
Conflicto con el rAF/`bookchange` existente y doble numeración con `.rail`. Mitigación: mover, no reescribir, la lógica de `PortfolioPage` y decidir la numeración antes del CSS.

## Estrategia Git
Rama `feature/section-navigator` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Mover verbatim la lógica de `PortfolioPage.astro:33-91` al nuevo componente y verificar hashes antes de tocar CSS.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## M04-R1 — Portfolio Settings & Personalization (2026-12-19)

Nuevo `PortfolioSettings.astro` + módulo `settings.ts`: el header queda con marca, navegación, **botón de engranaje** que abre un panel anclado (en móvil, panel fijo bajo el header) y Contacto. Se eliminan del header el select de tema, el toggle de Sakura y el grupo ES/EN (sin controles duplicados). El panel (Pink Noire, claro/oscuro/sistema) incluye: **Tema** (Sistema/Claro/Oscuro, radios puenteados al mecanismo existente `[data-theme-select]` de Layout), **Idioma** (ES/EN conservando la clase `.vf-lang` para que `syncLanguage` siga preservando hashes), **Efectos ambientales** (switch `data-ambient-toggle` de M01, desactivado por defecto, mismo comportamiento M02-R2), **Movimiento** (Sistema/Reducido, nueva clave `vf-motion`; su efecto se suma al de M01 — nunca puede anular el `prefers-reduced-motion` del SO — y se aplicó vía `prefersReducedMotion()` ampliado + reglas en `motion.css`), **Navegador lateral** (switch visible + posición Izquierda/Derecha con mini-diagramas) y **Restablecer preferencias** (borra solo las claves `vf-*` propias — tema vuelve a Sistema vía el mecanismo existente — sin tocar otros datos). Cierre con botón, Escape (devuelve el foco al engranaje) y clic fuera; al abrir, el foco entra en el panel. Sin JS, un `<noscript>` muestra el panel en flujo y el contenido queda completo.

Preferencias del navegador: valores por defecto **visible + izquierda**; se aplican sin recargar (datasets en `<html>` aplicados pre-paint desde el script de `Layout.astro` para evitar destellos) y persisten en `vf-nav-visible`/`vf-nav-position`. Al cambiar de posición se conservan scroll, progreso y sección activa (solo cambia el CSS del riel; typewriter/Sakura/libros no se tocan). Oculto = `display:none` (fuera del árbol de accesibilidad y del tab order); la navegación del header sigue funcionando. Colisión con `.rail`: el riel fijo vive en el margen exterior (1rem) y la numeración editorial en flujo; en capturas conviven sin solapes que bloqueen enlaces (el riel tiene prioridad de hit-test solo sobre su propia columna de 2.5rem).

**Validación R1 (CDP Chrome + captura Firefox):** primera visita izquierda+visible+ambient off; apertura con foco dentro/`aria-expanded`; Escape y clic-fuera cierran; tema oscuro persiste; Sakura on persiste; movimiento Reducido oculta la capa ambiental sin borrar `vf-ambient=on` y Sistema la restaura; posición Derecha conserva `scrollY` (700→700) y progreso; ocultar/mostrar persiste tras recarga; reset vuelve a izquierda/visible/off/sistema conservando una clave ajena de prueba; idioma EN conserva `#proyectos`; panel móvil dentro del viewport; sin overflow-x; cero errores de consola. Capturas: `15-r1-panel-light-left.png`, `16-r1-panel-dark-left.png`, `17-r1-nav-right-dark.png`, `18-r1-panel-mobile.png`, `19-r1-firefox-nav-left.png`. Pendientes sin cambios: lector de pantalla real, táctil real y rendimiento en móvil real.

## M04-R2 — Settings Icon & Navigator Geometry (2026-12-19)

**Causa técnica encontrada:** la línea/progreso ocupaban el 100% del track, pero los marcadores se posicionaban con `offsetTop/scrollable` **sin clamp ni rango común** — el último (`tecnologias`) podía superar el 100% y quedar *debajo* del final de la línea, y el thumb (0%) coincidía exactamente sobre el marcador 01, indistinguible. Además la numeración-como-pill vivía centrada sobre el track, pegada al borde.

**Geometría común (sin offsets por resolución):** línea, progreso, marcadores y thumb comparten ahora un rango útil con inset (`--secnav-inset: 14px`, espejado en JS): cada ratio de scroll `r∈[0,1]` se mapea a `inset + r·(1−2·inset)` derivado del alto real del track; los marcadores usan el mismo mapa con su ratio real **clampeado**, así ninguno sale del track y la línea termina exactamente en el último marcador. El thumb es un anillo hueco con punto central (distinto del dot del marcador incluso en 0%/100%) y no intercepta punteros (el arrastre vive en el track). La numeración sale del track hacia el interior de la página (derecha en posición izquierda y viceversa) junto a un dot sobre la línea; en móvil siguen siendo solo dots. `layoutMarkers` también se recalcula en `bookchange`.

**Icono de configuración:** el botón usaba un círculo con radios que se leía como sol; se sustituye por un engranaje SVG local con dientes (trazo coherente con el resto de iconos), mismo botón/tooltip/`aria-label` «Configuración»/«Settings» y mismos estados. Se añade un encabezado «Configuración»/«Settings» discreto dentro del panel.

**Validación R2 (CDP Chrome + capturas):** primera/última marcador y extremos del thumb dentro del track (track 243–657px: línea 257–643, último marcador 644, thumb@100% 643, Δ≤1px), redimensionado a 800×600 y móvil 390 con todo dentro, numeración al interior en ambas posiciones, arrastre al 100% funcional, prioridad sobre Sakura intacta, cero errores de consola, engranaje + encabezado visibles en claro. Capturas: `20-r2-panel-gear-light.png`, `21-r2-nav-right-light.png`, `22-r2-mobile-left-dark.png`. Pendientes sin cambios: SR real, táctil real, rendimiento móvil real.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
