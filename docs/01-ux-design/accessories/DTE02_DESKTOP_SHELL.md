# DTE02 — Desktop Shell: wallpapers, iconos, menú y taskbar

**Estado:** Planificado (sin implementar). **Módulo:** DTE02. **Objetivo:** Superficie con wallpaper Pink Noir (Light/Dark, recursos independientes sin UI incrustada; rutas exactas del propietario, nunca las capturas mockup como fondo), iconos de aplicaciones/archivos/carpetas seleccionables (sin duplicar contenido), menú de aplicaciones, taskbar única inferior (ancladas, indicadores abierta/activa/minimizada), eliminar la doble fila actual. Diferenciar app/ventana/documento/acceso: abrir documentos no crea iconos de tarea ni resalta todos los accesos a la vez.

## Dependencias
- DTE01; wallpapers aprobados del propietario (o degradado CSS provisional aceptado). Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- Superficie con wallpaper Pink Noir (Light/Dark, recursos independientes sin UI incrustada; rutas exactas del propietario, nunca las capturas mockup como fondo), iconos de aplicaciones/archivos/carpetas seleccionables (sin duplicar contenido), menú de aplicaciones, taskbar única inferior (ancladas, indicadores abierta/activa/minimizada), eliminar la doble fila actual. Diferenciar app/ventana/documento/acceso: abrir documentos no crea iconos de tarea ni resalta todos los accesos a la vez.
- Sin funcionalidades fuera de este módulo; no reconstruir aplicaciones existentes (singleton por app, traslado de nodo ADR-0016).

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Una sola instancia funcional por aplicación; estado conservado al cerrar/minimizar/cambiar de perspectiva.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión (con el seguimiento de rendimiento de A06/M06 vigente).
- [ ] Sin JS: perspectiva convencional SSR completa en #sobre-mi.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04/C01–C03 pertinentes. Revisión visual, tacto real y lector de pantalla quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte02-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
