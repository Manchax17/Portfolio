# DTE06 — Interacciones avanzadas del escritorio

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** DTE06. **Objetivo:** Pulido de shell: menú contextual en escritorio/iconos/ventanas/taskbar (acciones reales existentes, sin inventar funciones), «mostrar escritorio» (minimiza/restaura todas conservando geometría y foco), snap a mitades por teclado/arrastre a bordes si el contrato lo admite sin coste desproporcionado, y organización de iconos (rejilla ordenada por tipo/nombre; persistencia de posiciones solo si DTE02 ya la contempla —sin arrastre libre de iconos si no forma parte del contrato—). Todo accesible por teclado y táctil.

## Dependencias
- DTE02–DTE05 (según la interacción). Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Implementado
- **Snap de ventanas**: al soltar un arrastre junto al borde izquierdo/derecho la ventana ocupa exactamente esa mitad (alto completo, `prevBounds` guardado); junto al borde superior se maximiza. Por teclado, con el título enfocado: `Alt+Shift+←/→` acopla a media pantalla, `Alt+Shift+↑` maximiza/restaura, `Alt+Shift+↓` minimiza (sustituye al antiguo Alt+Shift redimensionar; el resize por grip y arrastre se conservan). Lógica pura `snapWindow`/`unsnapWindow` en `window-manager.ts`.
- **Mostrar escritorio**: botón en la taskbar que minimiza todas las ventanas abiertas (un solo sonido `desktop.minimize`) y, al pulsarlo de nuevo, restaura exactamente las que estaban abiertas (geometría y foco conservados; las ya minimizadas antes no se cuentan como restauradas por este gesto).
- **Menú contextual** (un único elemento reutilizable en la superficie): clic derecho en el escritorio (abrir Terminal/Explorador/Documentos/Bit/Disc Player/Configuración + Mostrar escritorio), en un icono/acceso (Abrir), en la cabecera de una ventana y en un botón de tarea (Minimizar/Maximizar-Restaurar/Cerrar o Restaurar según estado). Se cierra con Escape (restaurando el foco al elemento invocante), clic exterior o al elegir; flechas ↑/↓ recorren los ítems y Tab lo abandona sin atrapar. Solo acciones reales ya existentes (W02/W05/W06/DTE03); por teclado las mismas acciones ya existen en botones (el menú es mejora accesible, no vía única).
- **Organización de iconos**: rejilla ordenada existente de DTE02 (aplicaciones y después accesos de archivo, en columna); sin arrastre libre ni persistencia de posiciones, como fijaba el contrato.
- Ajuste móvil derivado: a ≤36rem el botón de volumen de la bandeja se oculta (sigue en Configuración) para que la taskbar de una fila no desborde a 320px; reloj, menú, modos y engranaje permanecen.

## Alcance
- Lo anterior se reutiliza sin reconstruir aplicaciones existentes (singleton por app, traslado de nodo ADR-0016).

## Criterios de aceptación verificables
- [x] Snap por arrastre a los tres bordes y por teclado (mitades/maximizar/minimizar) con geometría restaurable.
- [x] Mostrar escritorio minimiza y restaura el conjunto anterior sin perder geometría ni foco.
- [x] Menú contextual operativo en escritorio/iconos/cabecera/taskbar, con Escape/foco correctos y sin botones decorativos.
- [x] ES/EN, claro/oscuro, teclado y táctil simulado, móvil 390px sin overflow, 0 errores nuevos de consola; estado conservado al cambiar de perspectiva.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04 pertinentes. Revisión visual, tacto real y lector de pantalla reales quedan para A06/M06 con el propietario.
- DTE06: snap puro en `check-window-manager.mjs` + `node frontend/scripts/check-dte06-interactions-browser.mjs <dist> [evidenceDir]` — 11 checks (snap teclado izq/der, snap por arrastre al borde derecho, mostrar/restaurar escritorio, menú contextual de escritorio y de tarea con cierre real, Escape, móvil). Regresiones: DTE02-shell 32/32 (incl. su adaptación móvil), lifecycle W05 38/38, W09 15/15, DTE03 tray 14/14, audio 0 fallos, puras completas; build ES/EN. Capturas locales no versionadas en `docs/01-ux-design/evidence/dte06-advanced-interactions/`.

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte06-advanced-interactions` apilada sobre DTE05, PR hacia esa rama; al fusionarse DTE05, retargetar a `develop`. Sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
