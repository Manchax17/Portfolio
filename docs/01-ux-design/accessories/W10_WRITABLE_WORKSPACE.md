# W10 — Workspace virtual escribible (planificación)

**Estado:** Planificado (no implementar hasta después de C05). **Módulo:** W10. **Objetivo:** que el escritorio funcione como espacio de trabajo virtual interactivo, no solo como visor de documentos oficiales.

## Principio rector
La base oficial (`portfolio-content.ts` desde `copy.ts`/`bookContent.ts`) es **inmutable y protegida**. Todo lo que haga el visitante vive en una **capa local superpuesta** (overlay) persistida solo en su navegador: nunca se escribe el repositorio, un backend ni el sistema de archivos real, y los documentos oficiales no se pueden modificar ni borrar (cualquier intento devuelve un error claro, p. ej. `EPERM`).

## Diseño propuesto
- `virtual-fs.ts` gana una vista efectiva: `createOverlayFileSystem(base, overlay)` o una envoltura `WritableVirtualFileSystem` que combina árbol base (solo lectura) + overlay, delegando en las operaciones W03 puras; sin estado global mutable en el módulo base.
- **Overlay versionado** en `localStorage` (`vf-vfs-overlay` v1): operaciones registradas como cambios sobre la base —`{op:'create-file'|'create-dir'|'write'|'rename'|'delete', path, content?}`— o como snapshot de nodos creados/editados + tombstones de borrados; al cargar se rejuega/valida contra la base (rutas corruptas o incompatibles ⇒ overlay descartado de forma segura, base intacta). Copia de un oficial para editar = snapshot editable en overlay (el original no cambia).
- **Comandos nuevos** en terminal: `mkdir`, `touch`, `mv`, `cp`, `rm` (solo sobre nodos del overlay: oficiales → error `EPERM`; inexistentes → `ENOENT`), más `reset-ws` (confirmación explícita) para restaurar el estado original borrando el overlay.
- **Editor Markdown**: una aplicación registrable posterior sobre el visor (Preview/Source + edición de la copia overlay), guardado explícito en overlay; no autocreación de archivos al abrir oficiales.
- **Límites duros**: máximo de nodos del overlay, tamaño total de contenido y de cada archivo, nombres validados con las mismas reglas del VFS; `try/catch` de cuota de `localStorage` con error legible y sin romper la base. Nada sale del navegador.
- **Consumidores**: explorador (crear/renombrar/eliminar solo overlay, badges «editado/nuevo»), visor (desde copia editable), terminal (comandos anteriores). La perspectiva y el WindowManager no cambian; ADR-0016 sigue aplicando (una sola instancia por app; el overlay es estado funcional separado de la geometría).

## Criterios de aceptación (futuros)
- [ ] Crear/editar/renombrar/mover/copiar/borrar funciona solo sobre la capa local; oficiales protegidos con errores tipados nuevos (`EPERM`) sin mutar la base.
- [ ] Persistencia versionada segura: overlay corrupto o de otra versión se descarta sin romper el árbol base; `reset-ws` restaura el original.
- [ ] Límites de almacenamiento aplicados y comunicados; sin red, sin FS real, sin persistir en servidor.
- [ ] ES/EN, móvil, teclado y regresión completa W01–W09/A02–A04.

## Dependencias
W03 (VFS), W04 (terminal), W05 (explorador/visor), W09 (experiencia). Se implementa **después de C05**, en su propia rama/PR.
