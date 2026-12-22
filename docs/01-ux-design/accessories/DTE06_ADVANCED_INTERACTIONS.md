# DTE06 — Interacciones avanzadas del escritorio

**Estado:** Planificado (sin implementar). **Módulo:** DTE06. **Objetivo:** Pulido de shell: menú contextual en escritorio/iconos/ventanas/taskbar (acciones reales existentes, sin inventar funciones), «mostrar escritorio» (minimiza/restaura todas conservando geometría y foco), snap a mitades por teclado/arrastre a bordes si el contrato lo admite sin coste desproporcionado, y organización de iconos (rejilla ordenada por tipo/nombre; persistencia de posiciones solo si DTE02 ya la contempla —sin arrastre libre de iconos si no forma parte del contrato—). Todo accesible por teclado y táctil.

## Dependencias
- DTE02–DTE05 (según la interacción). Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- Pulido de shell: menú contextual en escritorio/iconos/ventanas/taskbar (acciones reales existentes, sin inventar funciones), «mostrar escritorio» (minimiza/restaura todas conservando geometría y foco), snap a mitades por teclado/arrastre a bordes si el contrato lo admite sin coste desproporcionado, y organización de iconos (rejilla ordenada por tipo/nombre; persistencia de posiciones solo si DTE02 ya la contempla —sin arrastre libre de iconos si no forma parte del contrato—). Todo accesible por teclado y táctil.
- Sin funcionalidades fuera de este módulo; no reconstruir aplicaciones existentes (singleton por app, traslado de nodo ADR-0016).

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Una sola instancia funcional por aplicación; estado conservado al cerrar/minimizar/cambiar de perspectiva.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión (con el seguimiento de rendimiento de A06/M06 vigente).
- [ ] Sin JS: perspectiva convencional SSR completa en #sobre-mi.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04/C01–C03 pertinentes. Revisión visual, tacto real y lector de pantalla quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte06-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
