# W01 — Componente base de escritorio

**Estado:** Implementado (pendiente revisión visual/técnica del propietario). **Módulo:** W01. **Objetivo:** VirtualDesktop.astro reutilizable: escritorio, iconos, taskbar y anfitriones; dos instancias con perspectivas convencional/virtual (traslado de nodo, ADR-0016).

## Implementado
- `virtual-desktop/VirtualDesktop.astro` (shell reutilizable: barra con control mínimo de perspectiva accesible, superficie de escritorio Pink Noir, iconos, área de ventanas, taskbar, parking y anfitrión convencional por slot), `DesktopWindow.astro` (chrome mínimo título+cerrar, sin arrastre/min/max: eso es W02), `DesktopIcon.astro`, `application-registry.ts` (registro declarativo tipado + contrato `DesktopWindowContract`; alta de app = definición + vista SSR existente) y `perspective.ts` (traslado del nodo único con restauración de foco; sin eventos de aplicación ni sonidos).
- Instancias reales: **professional** en `#sobre-mi` con las vistas existentes editor/terminal de `PortfolioDesktop` como primeras aplicaciones alojadas (archivos/explorador llegan en W05/W06; ningún icono abre algo inoperante); **accessories** con Bit y Disc Player reutilizados sin reimplementar, anfitriones convencionales = paneles A01. Ambas arrancan en convencional (SSR completo sin JS; virtual por defecto llegará en A05/W08 cuando la experiencia esté lista).
- Adaptación mínima necesaria: el script de `PortfolioDesktop` acota sus botones a `.pn-files button, .pn-commands button` para no tratar iconos/controles del escritorio como archivos.

## Dependencias
- W00 aceptado. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- VirtualDesktop.astro reutilizable: escritorio, iconos, taskbar y anfitriones; dos instancias con perspectivas convencional/virtual (traslado de nodo, ADR-0016) sin aplicaciones todavía (instancia de prueba vacía).
- Sin funcionalidades fuera de este módulo; no modificar el comportamiento de Bit/Disc Player salvo la adaptación mínima indicada en W07.

## Criterios de aceptación verificables
- [x] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo. *(CDP Chrome: EN label, teclado Space, móvil sin overflow.)*
- [x] Sin JS: la perspectiva convencional SSR sigue mostrando el contenido completo. *(Build: `data-perspective="conventional"` ×2 y superficies `hidden` en el HTML; las vistas viven en sus anfitriones convencionales.)*
- [x] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión. *(CDP con 0 errores; sin bucles nuevos por frame.)*
- [x] Una sola instancia funcional por aplicación tras cambios de perspectiva. *(CDP: identidad del mismo nodo `[data-pet]`/`[data-disc-player]` antes/después, conteo =1, cero osciladores nuevos al trasladar, estado de Bit/Disc conservado, foco restaurado.)*
- [x] Regresiones: disc 36 checks, pet, audio-engine y audio-browser (con geometría del navegador lateral exit 0) en verde; build ES/EN.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.
- W01: CDP Chrome ad hoc (38 checks, script local no versionado) — dos instancias e IDs, arranque convencional, traslado con identidad de nodo, cerrar→parking→reabrir por icono, foco tras cierre y tras toggle por teclado, Bit/Disc funcionales dentro de ventanas, instancia profesional (editor/terminal alojados y selección de archivo operativa), EN, móvil 390 y 0 errores. Capturas locales en `docs/01-ux-design/evidence/w01-virtual-desktop/` (convención existente, no versionadas). Regresiones: `check-disc-player.mjs` (36), `check-pet-state.mjs`, `check-audio-engine.mjs`, `check-audio-browser.mjs` (geometría exit 0).

## Estrategia Git
Rama `docs/w00-virtual-desktop-architecture` es solo W00; este módulo abre su propia rama `feature/w01-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
