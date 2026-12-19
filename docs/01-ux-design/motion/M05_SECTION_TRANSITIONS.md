# M05 — Section Transitions

**Estado:** Implementado en `feature/m05-section-transitions` (pendiente de revisión). **Módulo:** M05. **Objetivo:** Transiciones suaves de aparición entre secciones con continuidad ambiental.

**Entrega M05:** nuevo `transitions.ts` + reglas en `motion.css` (tokens `--motion-duration-reveal: 520ms`, `--motion-distance-reveal: 14px`, easing decelerate de M01). Estado oculto solo con `html[data-transitions='on']` (fijado pre-paint en `Layout.astro`: stored `off`, movimiento almacenado `reduced` o SO reduced → `off`); `IntersectionObserver` (threshold 0.12) revela **una sola vez** por elemento; red de seguridad que solo rescata elementos ya en viewport. Targets: riel editorial de banda (`head`, salvo el hero, que conserva su typewriter sin reveal), intro de trayectoria (`head`), escritorio como conjunto (`body`, +110ms), cada libro como conjunto (`body`), interior del footer (`body`) — 6 elementos, sin animar internos de componentes complejos. Interruptor «Transiciones entre secciones» en el panel (activadas por defecto, persistencia `vf-transitions`, aplicación inmediata; al desactivar a mitad de animación el CSS completa todo al instante; al reactivar se re-observaron los no revelados y los ya revelados no se repiten). Ajuste M05: el **navegador lateral pasa a desactivado por defecto** (solo se muestra con `vf-nav-visible=on` explícito; posición por defecto = izquierda; el reset recupera off+izquierda).

## Dependencias
- M01 y M04. Se apoya en M02 si está activo (sin depender de él).

## Alcance
- Aparición progresiva con desplazamientos pequeños al entrar en viewport (`IntersectionObserver` con fallback).
- Integración con tokens M01 y con el estado de sección de M04.

## Exclusiones
Sin scroll hijacking; sin ocultar contenido permanentemente (sin JS/reduced-motion: todo visible); no modificar el motor de libros.

## Archivos afectados (probables; verificar antes de editar)
- Clase/utilidad de reveal en el CSS de M01 o `portfolio.css`; aplicación selectiva en bandas de `PortfolioPage`/`PortfolioBand` (nunca dentro de los libros).

## Requisitos funcionales
- Elementos ocultos solo si hay JS y no reduced-motion, y con timeout de seguridad que los revele si `IntersectionObserver` falla.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- Solo `transform`/`opacity`; una vez por elemento (sin repetir al volver).

## Criterios de aceptación verificables
- [x] Sin JS / reduced-motion / IO deshabilitado: contenido 100% visible. *(sin JS el estado oculto nunca se activa — depende de `data-transitions` puesto por script; con reduced-motion emulado al cargar, `data-transitions=off` y opacidad 1)*
- [x] Scroll arriba/abajo rápido no deja huecos ni elementos invisibles. *(CDP: ida/vuelta a Sobre mí sin re-ocultar; deep-link `#tecnologias` visible y revelado; toggle off con footer sin revelar → opacidad 1 inmediata, y reactivar re-obseva sin repetir los ya revelados)*
- [x] Libros intactos visualmente (diff y captura); build verde. *(diff vacío en libros/hero/desktop en esta rama salvo atributos `data-reveal` en contenedores; build ES/EN verde; typewriter completa `data-done`)*

## Evidencia (M05)
- CDP Chrome: primera visita con Sakura **off** y navegador **off** (`display:none`, sin destello: datasets pre-paint), transiciones `on`; 6 targets `head/body` según lo previsto; panel muestra el interruptor nuevo y el navegador apagado; activar el navegador persiste `vf-nav-visible=on`; reset verificado aparte (vuelve a off+izquierda, claves solo `vf-*`).
- Capturas locales: `23-m05-sobre-mi-revealed.png`, `24-m05-mobile-sobre-mi.png`.
- Pendiente manual (sin cambios respecto a módulos anteriores): lector de pantalla real, gestos táctiles reales, rendimiento en móvil real, arrastre en Firefox real.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Recargar con hash de sección media (`#tecnologias`) y verificar visibilidad inmediata.

## Riesgos
Contenido invisible si el observer falla. Mitigación: clase aplicada por JS tras montar + fallback por timeout.

## Estrategia Git
Rama `feature/section-transitions` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Aplicar reveal solo a bandas fuera de los libros, con fallback total activado.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## M05-R1 — Navigator Regression & Responsive Settings (2026-12-19)

**Causa raíz de la regresión (reproducida antes de corregir):** M05 cambió el defecto del navegador a *oculto*. Al mostrarlo después desde el panel, `layoutMarkers()` ya había medido el track con `display:none` (alto 0): `insetRatio()` se topaba en su cap 0.45 y **todos los marcadores se mapeaban al 45–55 % central del track** (spread medido: 14px, 7% del track), mientras el thumb —medido ya visible— recorría el rango completo. Las transformaciones de M05 no eran la causa (`offsetTop` no las refleja; drift medido tras la corrección: 0px). **Corrección:** `layoutMarkers()` no mide con altura <10px (conserva los defaults CSS), se re-ejecuta en `navchange` al mostrarse, en `transitionschange`, y vía `ResizeObserver` sobre `<main>` ante cambios de altura del contenido. **Prueba de regresión versionada:** `frontend/scripts/check-navigator-geometry.mjs` (CDP; documentados prerrequisitos en su cabecera) — falla si los marcadores se agrupan, salen del track o el thumb no alcanza 0%/100%; ejecutada dos veces seguidas en verde (spread 89% del track, alineación línea/último marcador Δ≤1px).

**Panel rediseñado:** escritorio `width: clamp(320px, 25vw, 480px)`, padding 1.35rem, anclado a la derecha, scroll interno si excede el alto; agrupado en APARIENCIA (Tema, Idioma), EFECTOS VISUALES (Sakura, Transiciones, Movimiento) y NAVEGACIÓN (switch + posición Izquierda/Derecha solo visible si el navegador está activado), Restablecer al final; switches alineados a la derecha sin comprimirse. En móvil (≤48rem) es **bottom sheet**: ancho completo, esquinas superiores redondeadas, handle visual, backdrop atenuado/desenfocado, encabezado con botón de cierre, `max-height: 88dvh` con scroll interno, `safe-area-inset-bottom`, targets ≥44px, bloqueo temporal del scroll de fondo con restauración exacta de la posición al cerrar, foco restaurado al engranaje. Un solo componente y una sola fuente de preferencias. Verificado por CDP: anchos 320/360/480px a 1280/1440/1920, bottom-sheet a 320/390/430 (scrollY 500 restaurado al像素), drift de marcadores 0px con transiciones on/off, cero errores de consola, build ES/EN. Capturas: `25-m05r1-panel-1440.png`, `26-m05r1-panel-mobile390.png`. Pendientes sin cambios: SR real, táctil real, rendimiento móvil real.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
