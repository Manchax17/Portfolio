# DTE05 — Document Workspace y pestañas Markdown

**Estado:** Implementado (pendiente revisión visual del propietario). **Módulo:** DTE05. **Objetivo:** Evolución de Editor+Visor a una única app de Documentos estilo Obsidian: múltiples documentos en pestañas (abrir desde escritorio/explorador, cambiar activo, cerrar individual sin cerrar las demás), navegación por archivos del VFS, Preview/Source por pestaña recordados en sesión, conservación al minimizar/cambiar de perspectiva. Documentos oficiales protegidos de solo lectura; la edición es W10. Una sola instancia funcional (singleton W05) con estado de pestañas añadido.

## Dependencias
- DTE01, DTE02 (accesos que abren documentos). Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Implementado
- **`markdown-viewer.ts`** (puro): estado con `tabs[]` (path/name/content/mode por documento) + espejo del activo (`path/name/content/mode`, compatible con consumidores W05). `openMarkdownFile` activa la pestaña existente en vez de duplicarla, crea una nueva en Preview (máx. 8, cierra la más antigua no activa al superarlas), conserva el rechazo de no-Markdown (`EINVAL`) y de directorios (`EISDIR`) heredado de W05, y `activateTab`/`closeTab` gestionan el cambio/cierre con activación del vecino. El modo Preview/Source es **por pestaña** y se recuerda durante la visita.
- **`MarkdownViewer.astro`**: barra de pestañas (`role=tablist`, botón por pestaña con `aria-selected` y botón de cierre con nombre accesible) sobre la toolbar existente; abrir desde explorador/accesos (`openmarkdown`) añade/activa la pestaña correcta en la misma instancia; cerrar la última deja el visor vacío sin romper nada; todo persiste en sesión al minimizar/cerrar la ventana y al cambiar de perspectiva (mismo nodo, ADR-0016). Sin JS: fuente SSR en `<pre>` como antes.

## Alcance
- Lo anterior se reutiliza sin reconstruir aplicaciones existentes (singleton por app, traslado de nodo ADR-0016). Los documentos oficiales siguen protegidos (solo lectura, W10 editará).

## Criterios de aceptación verificables
- [x] Múltiples documentos abiertos en pestañas desde explorador y accesos, sin duplicar la app ni los documentos.
- [x] Activar/cerrar pestañas conserva el modo de cada una; cerrar la activa activa la vecina; cerrar todas deja estado vacío estable.
- [x] Estado conservado al minimizar/cerrar/reabrir la ventana y cambiar de perspectiva (identidad de nodo).
- [x] ES/EN, claro/oscuro, teclado (pestañas y cierres enfocables), móvil 390px sin overflow, 0 errores nuevos de consola.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04/C01–C03 pertinentes. Revisión visual, tacto real y lector de pantalla reales quedan para A06/M06 con el propietario.
- DTE05: pestañas puras en `check-professional-apps.mjs` (apertura/activación/cierre/modos/cap) y `check-w05-app-state.mjs` actualizado al contrato por pestaña (12/12); navegador `check-dte05-tabs-browser.mjs` 12/12 (dos documentos, cambio con modo recordado, reapertura sin duplicar, cierre de activa/última, reapertura desde explorador, perspectiva, teclado, móvil). Regresiones: lifecycle W05, W06, DTE02-shell, puras completas; build ES/EN. Capturas locales no versionadas en `docs/01-ux-design/evidence/dte05-document-workspace/`.

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte05-document-workspace` apilada sobre DTE02-R3, PR hacia esa rama; al fusionarse R3, retargetar a `develop`. Sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
