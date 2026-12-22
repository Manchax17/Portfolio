# DTE04 — Escritorio expandido y Fullscreen API

**Estado:** Planificado (sin implementar). **Módulo:** DTE04. **Objetivo:** Controlador reutilizable desktop-fullscreen.ts sobre las APIs nativas (requestFullscreen/exitFullscreen/fullscreenElement/fullscreenEnabled/fullscreenchange/fullscreenerror/:fullscreen): activación solo por gesto explícito del visitante, sobre el contenedor completo del escritorio (incluida su taskbar, nunca toda la página), salida por botón visible y Escape nativo sincronizado, promesas rechazadas y navegadores incompatibles degradados al modo expandido CSS, recálculo de límites/geometrías al entrar/salir, foco y scroll restaurados, estado completo conservado (ventanas, pestañas, terminal, explorador, Bit, Disc Player) sin reconstruir nada. Expandido y fullscreen son transitorios: jamás auto-activados al recargar ni persistidos.

## Candidato parcial: modo expandido
- El controlador reutiliza el reducer de presentación y aplica expansión CSS solo tras una acción explícita; no solicita Fullscreen API. El modo expandido no se guarda ni se restaura al recargar. Fullscreen real y su degradación quedan para la siguiente unidad.
- Se conserva una instantánea de geometría integrada; el `ResizeObserver` adapta temporalmente las ventanas sin persistir sus dimensiones de viewport. Al salir se reponen las geometrías integradas y se mantienen los estados y el orden de las ventanas. Las operaciones de ventana durante expansión persisten con geometría integrada proyectada.
- Para evitar el recorte del ancestro de página (`overflow: clip`), el candidato traslada temporalmente el mismo nodo raíz del escritorio al `body`, reservando su hueco y restaurando su posición exacta al salir; no se clonan aplicaciones. Configuración sigue siendo el mismo nodo global, sin trasladarlo en expansión CSS; se eleva visualmente mientras dura el modo. Escape da prioridad a los paneles abiertos antes de salir. Esta corrección requiere un nuevo build y verificación real de hit-testing, foco, scroll y geometría.
- La prueba de navegador inicial usa un build ya generado. El RED sobre el baseline no demuestra que el candidato funcione: requiere un nuevo build aislado y GREEN, además de las regresiones solicitadas. Fullscreen nativo deberá probarse por separado de mocks y con recorrido manual cuando headless no lo permita.
- Siguen pendientes revisión visual y funcional del propietario, lector de pantalla y tacto reales, auditoría independiente de DTE02 y rendimiento/INP móvil A06/M06. Los wallpapers definitivos del propietario siguen pendientes; el fondo CSS es provisional.

## Dependencias
- DTE01 (idealmente tras DTE02/DTE03 para integrar el botón en la taskbar). Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- Controlador reutilizable desktop-fullscreen.ts sobre las APIs nativas (requestFullscreen/exitFullscreen/fullscreenElement/fullscreenEnabled/fullscreenchange/fullscreenerror/:fullscreen): activación solo por gesto explícito del visitante, sobre el contenedor completo del escritorio (incluida su taskbar, nunca toda la página), salida por botón visible y Escape nativo sincronizado, promesas rechazadas y navegadores incompatibles degradados al modo expandido CSS, recálculo de límites/geometrías al entrar/salir, foco y scroll restaurados, estado completo conservado (ventanas, pestañas, terminal, explorador, Bit, Disc Player) sin reconstruir nada. Expandido y fullscreen son transitorios: jamás auto-activados al recargar ni persistidos.
- Sin funcionalidades fuera de este módulo; no reconstruir aplicaciones existentes (singleton por app, traslado de nodo ADR-0016).

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Una sola instancia funcional por aplicación; estado conservado al cerrar/minimizar/cambiar de perspectiva.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión (con el seguimiento de rendimiento de A06/M06 vigente).
- [ ] Sin JS: perspectiva convencional SSR completa en #sobre-mi.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04/C01–C03 pertinentes. Revisión visual, tacto real y lector de pantalla quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte04-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
