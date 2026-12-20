# W03 — Sistema de archivos virtual

**Estado:** Implementado (pendiente revisión del propietario). **Módulo:** W03. **Objetivo:** virtual-fs.ts puro y de solo lectura: árbol /home/manchax17 (about.md, trayectoria.md, technologies.md, projects/), resolver rutas, listar y leer; semilla desde copy.ts y datos reales de proyectos. Sin acceso al FS real.

## Implementado
- `virtual-desktop/virtual-fs.ts` (puro, sin DOM/storage/audio/red): tipos `VirtualNode` (file/directory), `VirtualFileSystem`, `VfsResult`/`VfsError` tipados (`ENOENT|ENOTDIR|EISDIR|EINVAL`, sin excepciones para errores esperados); `createVirtualFileSystem` (copia profunda congelada; specs inválidos/duplicados se rechazan al construir); `normalizePath` (colapsa `//`, `.`/`..` con clamp en `/`, sin barra final salvo raíz, sensible a mayúsculas); `resolvePath(fs, cwd, input)` (`~`→home, `~user`→EINVAL, vacío→EINVAL, `cwd` debe ser absoluto; **sin cwd global**: lo aporta la sesión en W04); `statPath/getMetadata`, `exists/isFile/isDirectory`, `listDirectory`, `readFile`, `getTree`. Metadatos solo nombre/ruta/tipo/tamaño (sin fechas ficticias). Árbol inmutable: mutar el spec o las listas devueltas no afecta al FS.
- `virtual-desktop/portfolio-content.ts` (adaptador de datos): construye el árbol desde las fuentes existentes —`copy.ts` (about/trayectoria/technologies + stack) y `bookContent.ts` (los 4 proyectos reales con resumen, stack y enlaces públicos ya aprobados)—, ES/EN desde la misma localización de la página, sin duplicar texto a mano ni inventar datos. Sin `.env`, checkpoints ni secretos; el Markdown es **dato** (su render seguro es W05).
- Uso futuro: W04 (`ls`→listDirectory, `cd`→resolvePath+isDirectory, `pwd`→cwd de sesión, `cat`→readFile, `tree`→getTree), W05 (explorador→list/stat, visor→readFile), W06 (iconos→rutas del registro). Ningún consumidor implementado en W03; el módulo aún no se importa en la UI, sin cambios visuales.

## Dependencias
- W00 (contrato); independiente de W02. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- virtual-fs.ts puro y de solo lectura: árbol /home/manchax17 (about.md, trayectoria.md, technologies.md, projects/), resolver rutas, listar y leer; semilla desde copy.ts y datos reales de proyectos. Sin acceso al FS real.
- Sin funcionalidades fuera de este módulo; no modificar el comportamiento de Bit/Disc Player salvo la adaptación mínima indicada en W07.

## Criterios de aceptación verificables
- [x] Árbol inicial íntegro desde datos reales ES/EN (4 archivos home + 4 proyectos de `bookContent.ts`). *(check-virtual-file-system)*
- [x] Rutas absolutas/relativas, `.`/`..`, `~`, `//`, barra final, clamp en raíz y errores tipados correctos. *(check-virtual-file-system)*
- [x] Inmutabilidad y ausencia de acceso al FS/red reales. *(checks de mutación + escaneo de imports `node:fs/fetch/eval/localStorage` en los módulos)*
- [x] Build ES/EN y regresiones verdes (WM, disc, pet, audio+geometría). Sin cambios visuales (el módulo aún no se importa en la UI).

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.
- W03: `node frontend/scripts/check-virtual-file-system.mjs` — 51 checks (construcción ES/EN desde copy/bookContent, normalización/resolución/`~`, límites de raíz, stat/list/read/tree, errores tipados, inmutabilidad, specs inválidos, módulos limpios de APIs reales). Regresiones: window-manager, disc-player, pet-state, audio-engine y audio-browser (geometría exit 0); build ES/EN. Sin cambios visuales que validar en navegador (módulo aún no consumido por la UI).

## Estrategia Git
Rama `docs/w00-virtual-desktop-architecture` es solo W00; este módulo abre su propia rama `feature/w03-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
