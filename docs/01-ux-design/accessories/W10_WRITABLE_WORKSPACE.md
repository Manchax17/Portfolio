# W10 — Workspace virtual escribible

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** W10. **Objetivo:** que el escritorio funcione como espacio de trabajo virtual interactivo, no solo como visor de documentos oficiales.

> Aclaración de alcance: W10 es **100% local en el navegador** (sin Spring Boot, sin backend, sin red). Un foro/comunidad con conversaciones compartidas sería una fase posterior con backend propio; no forma parte de W10.

## Principio rector
La base oficial (`portfolio-content.ts` desde `copy.ts`/`bookContent.ts`) es **inmutable y protegida**. Todo lo que haga el visitante vive en una **capa local superpuesta** (overlay) persistida solo en su navegador: nunca se escribe el repositorio, un servidor ni el sistema de archivos real, y los documentos oficiales no se pueden borrar ni mover (cualquier intento devuelve `EPERM`).

## Implementado
- **Núcleo puro** `writable-fs.ts` sobre el VFS W03: `buildEffectiveFileSystem(base, overlay)` combina árbol base + overlay sin mutar la base; operaciones puras e inmutables `createOverlayFile`, `createOverlayDir`, `writeOverlayFile`, `moveOverlayPath`, `copyOverlayPath` (con recursivo) y `removeOverlayPath`, con errores tipados nuevos `EPERM`/`EEXIST`/`ENOSPC` además de los de W03. Escribir en una ruta oficial crea una **copia sombreada** editable en el overlay (el original no cambia); borrar esa sombra revela de nuevo el oficial.
- **Persistencia versionada** `vf-vfs-overlay` v1 (`{version, files, dirs}`) en `localStorage`. Al cargar, `parseOverlay` revalida todo: JSON corrupto, versión distinta, entradas no-cadena, rutas relativas, archivos sobredimensionados o exceso de límites ⇒ overlay descartado a vacío, base intacta. Límites duros: 100 archivos, 100 carpetas, 50 000 bytes por archivo y 200 000 bytes totales; la cuota de `localStorage` se captura con error legible (`saveOverlay` devuelve `false`).
- **Terminal** (W04): comandos nuevos `mkdir` (con `-p`), `touch`, `mv`, `cp` (`-r` para carpetas), `rm` (`-r` para carpetas) y `reset-ws` (exige `--yes`; sin confirmar no borra nada). Solo mutan el overlay; oficiales → error «protegido». Cada mutación persiste y emite `vfsoverlaychange` para sincronizar explorador y visor. Sin sesión escribible, los comandos de mutación devuelven error controlado de solo lectura.
- **Explorador** (W05): botones «Nuevo archivo»/«Nueva carpeta» con formulario inline (sin `prompt()`), renombrar y borrar (con confirmación en dos pasos) solo sobre nodos del overlay, insignias «Local»/«Editado» (sombra de un oficial) y escucha de `vfsoverlaychange` para reflejar al instante lo creado en terminal/visor.
- **Visor Markdown** (DTE05): en modo Source el contenido pasa a un `<textarea>` editable; «Guardar copia local» escribe en el overlay (si es un oficial, crea su sombra editable y lo comunica en la ayuda) y sincroniza terminal/explorador. Reabrir una pestaña refresca su contenido efectivo. Al cambiar el overlay desde otra app, la pestaña activa se recarga conservando su modo.
- La perspectiva, el WindowManager y ADR-0016 no cambian: una sola instancia por app; el overlay es estado funcional separado de la geometría.

## Criterios de aceptación verificables
- [x] Crear/editar/renombrar/mover/copiar/borrar funciona solo sobre la capa local; oficiales protegidos con errores tipados (`EPERM`) sin mutar la base.
- [x] Persistencia versionada segura: overlay corrupto o de otra versión se descarta sin romper el árbol base; `reset-ws --yes` restaura el original.
- [x] Límites de almacenamiento aplicados y comunicados (`ENOSPC`); sin red, sin FS real, sin persistir en servidor.
- [x] ES/EN, móvil (390px sin overflow), teclado/táctil simulado y regresión completa W01–W09/DTE02–DTE06/A02–A04 pertinente.

## Pruebas
- Puro: `node frontend/scripts/check-writable-fs.mjs` (overlay, sombras, `EPERM`, límites, persistencia corrupta) y `check-terminal.mjs` con la sección W10.
- Navegador: `node frontend/scripts/check-w10-writable-workspace-browser.mjs <dist> [evidenceDir]` — 12 checks (terminal mkdir/touch/cat, sincronización explorador, crear/renombrar por formulario, borrar oficial protegido, edición con sombra + `cat`, `reset-ws`, persistencia tras recarga, overlay corrupto descartado, móvil, 0 errores de consola).
- Regresiones en verde: puras (window-manager, VFS, Disc, Bit), W09 15/15, DTE05-tabs 12/12, DTE06 11/11, DTE02-shell 32/32, lifecycle W05 38/38, DTE03-tray 14/14, W06 17/17, W07 20/20, professional-apps y audio 0 fallos; DTE04-lifecycle 20/20 tras adaptar su check al volumen oculto a ≤36rem de DTE06 (heredado). Build ES/EN. Capturas locales no versionadas en `docs/01-ux-design/evidence/w10-writable-workspace/`.
- Revisión visual, tacto real y lector de pantalla reales quedan para A06/M06 con el propietario.

## Dependencias
W03 (VFS), W04 (terminal), W05 (explorador/visor), DTE05 (pestañas), W09 (experiencia). Rama `feature/w10-writable-workspace` apilada sobre `feature/dte06-advanced-interactions` (cadena #49 → #50 → #51 → W10); al fusionarse cada PR en orden, retargetar la siguiente a `develop`. Sin fusionar sin revisión del propietario.
