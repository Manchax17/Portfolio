# W03 — Sistema de archivos virtual

**Estado:** Planificado (sin implementar). **Módulo:** W03. **Objetivo:** virtual-fs.ts puro y de solo lectura: árbol /home/manchax17 (about.md, trayectoria.md, technologies.md, projects/), resolver rutas, listar y leer; semilla desde copy.ts y datos reales de proyectos. Sin acceso al FS real.

## Dependencias
- W00 (contrato); independiente de W02. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- virtual-fs.ts puro y de solo lectura: árbol /home/manchax17 (about.md, trayectoria.md, technologies.md, projects/), resolver rutas, listar y leer; semilla desde copy.ts y datos reales de proyectos. Sin acceso al FS real.
- Sin funcionalidades fuera de este módulo; no modificar el comportamiento de Bit/Disc Player salvo la adaptación mínima indicada en W07.

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Sin JS: la perspectiva convencional SSR sigue mostrando el contenido completo.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión.
- [ ] Una sola instancia funcional por aplicación (conteo de nodos/listeners/timers) tras abrir/cerrar/minimizar y cambiar de perspectiva.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.

## Estrategia Git
Rama `docs/w00-virtual-desktop-architecture` es solo W00; este módulo abre su propia rama `feature/w03-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
