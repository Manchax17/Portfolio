# DTE01 — Escritorio unificado (instancia única)

**Estado:** Implementado (pendiente revisión visual del propietario). **Módulo:** DTE01. **Objetivo:** Unificar professional+accessories en una sola instancia VirtualDesktop: registro único createUnifiedApps (terminal, explorador, documentos, Bit, Disc Player, configuración), manager único con siembra vf-wm-unified desde vf-wm-professional/vf-wm-accessories (claves viejas conservadas hasta A06/M06), preferencia de perspectiva unificada sembrada desde las anteriores, hosts convencionales como alternativa sin escritorio y distribución inicial sobria reutilizando W02/W09. Sin shell nueva todavía (la fila actual sigue funcionando dentro de la instancia única).

## Dependencias
- DTE00 aceptado. Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Implementado
- **Una instancia**: `PortfolioDesktop` monta un único `<VirtualDesktop instanceId="unified">` que envuelve la zona profesional (intro + monitor con hosts editor/terminal/explorer/viewer), los paneles de accesorios (hosts pet/disc, ahora sin su propio VirtualDesktop) y el host del lanzador de Configuración. Hero y Codec intactos.
- **Registro único** `createUnifiedApps()` = profesionales (W05/W06) + `pet`/`disc` (A02/A04) + `settings` (lanzador cuyo nodo botón reabre el panel global existente, sin duplicar el componente de configuración). Las vistas se siguen renderizando una vez y se trasladan (ADR-0016); accesos de archivo/carperta (W06) y eventos entre apps (`vdesktopopenapp`, `openmarkdown`, `openexplorerpath`) sin cambios de contrato.
- **Manager único + migración**: `mergeLegacyGeometries()`/`loadWindowManager('unified')` siembran `vf-wm-unified` desde las claves legacy (validadas con los parsers W02: datos corruptos caen a defaults acotados; z-order = profesionales y luego accesorios, sin colisiones; todo re-acotado a la superficie). La migración es idempotente (si `vf-wm-unified` existe se parsea directamente, sin re-sembrar), **no borra** las claves viejas (se conservan hasta A06/M06) y no toca `vf-pet`, `vf-disc-player` ni `vf-sound-*`. La preferencia de perspectiva se siembra desde `vf-desktop-perspective-professional` y, si no existe, desde la de accessories (solo valores explícitos válidos).
- **Distribución inicial (primera visita)**: abiertos Editor, Terminal y Bit; cerrados Explorador, Visor, Disc Player y Configuración (se abren desde iconos/accesos). Con geometrías guardadas se respeta lo persistido.
- Corrección necesaria por la nueva composición: el script heredado de `PortfolioDesktop` ahora consulta editor/terminal en el documento (singletons), porque en virtual viven en las ventanas fuera de `.pn-desktop`.

## Alcance
- Lo anterior se reutiliza sin reconstruir aplicaciones, WindowManager ni shell (DTE02). Sin wallpaper nuevo, menú nuevo, reloj, fullscreen, pestañas ni preferencias globales (A05/W08).

## Criterios de aceptación verificables
- [x] Una única instancia `[data-virtual-desktop]` y un único manager `vf-wm-unified` en primera visita y tras recargas.
- [x] Todas las apps registradas y operativas (iconos, accesos de archivo, dock) sin duplicar nodos ni sesiones.
- [x] Migración desde claves legacy correcta e idempotente; corrupción → defaults; claves viejas y funcionales intactas.
- [x] Cambio convencional/virtual con identidad y estado conservados (terminal, explorador, visor, Bit, Disc Player).
- [x] ES/EN, claro/oscuro, teclado, móvil 390px sin overflow, fallback SSR sin JS, 0 errores nuevos de consola.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04/C01–C03 pertinentes. Revisión visual, tacto real y lector de pantalla reales quedan para A06/M06 con el propietario.
- DTE01: migración pura en `check-window-manager.mjs` (merge, z-order, idempotencia vía parseo de lo sembrado, corrupción) + suites de navegador adaptadas al default unificado (`check-w09-workspace-browser.mjs` 15/15, `check-w06-workspace-browser.mjs` 17/17, `check-w07-accessories-browser.mjs` 20/20, lifecycle W05 38/38, audio 0 fallos). Regresiones puras completas y build ES/EN en verde. Capturas locales no versionadas en `docs/01-ux-design/evidence/dte01-unified-desktop/` (superficie por defecto, escritorio vacío, explorador 300px, móvil).

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte01-unified-desktop` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
