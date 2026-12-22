# DTE03 — System Tray: reloj, calendario y audio

**Estado:** Implementado (pendiente revisión visual del propietario). **Módulo:** DTE03. **Objetivo:** Reloj real del dispositivo con formato ES/EN (Intl.DateTimeFormat, actualización por minuto), calendario desplegable del mes, control de volumen enlazado a audio.ts (misma fuente que Configuración, sin duplicar estado), acceso a configuración y control de expandir/fullscreen. Sin datos ficticios de batería/Wi-Fi/CPU/RAM como reales.

## Dependencias
- DTE02. Arquitectura general: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Implementado
- **Reloj** (`DesktopSystemTray.astro` + `system-tray.ts` puro): fecha/hora **locales reales del visitante** vía `Date`/`Intl.DateTimeFormat` (sin zona horaria fijada ni servicios externos), hora arriba y fecha debajo, actualización por un único intervalo de 15s que se suspende fuera de viewport o con la pestaña oculta y se resincroniza al volver (cambios de día/mes/año incluidos).
- **Calendario mensual** anclado a la taskbar: título mes/año localizado, navegación anterior/siguiente con rollover de año, rejilla de días con cabeceras según locale (ES lunes primero, EN domingo), día actual resaltado (`aria-current="date"`) y botón «Hoy». Sin eventos ni agenda: los días no son botones ni aparentan guardar nada. Bisiestos correctos (2024-02 = 29 días).
- **Volumen**: botón con icono de altavoz (estado mudo visible) y panel con slider 0–100 + botón silenciar/activar, conectados a `audio.ts` (`applySoundPreferences`/`getSoundPreferences`, claves `vf-sound-*` existentes: un solo `AudioContext`, sin persistencia nueva). Sincronía bidireccional: el panel global de Configuración refleja los cambios de la bandeja al instante vía `soundchange` (listener añadido en `settings.ts`) y viceversa. Sin sonidos al cargar/restaurar/cambiar de perspectiva.
- **Coordinación de paneles**: calendario, volumen y menú de aplicaciones son mutuamente excluyentes (evento `vdesktoppanelopen`), se cierran con Escape (restaurando el foco al disparador), clic exterior o al salir el foco de la bandeja (sin robarlo), con z-index sobre las ventanas (1000) y sin bloquear el scroll de la página. Estructura preparada para el modo expandido/fullscreen de DTE04 (la bandeja vive dentro de la taskbar/superficie), sin implementarlos todavía.
- Sin indicadores ficticios (batería/Wi-Fi/CPU/RAM/conectividad). `fastfetch` conserva su naturaleza virtual etiquetada.

## Alcance
- Lo anterior se reutiliza sin reconstruir aplicaciones, WindowManager ni shell (DTE02). Sin reloj en otros sitios de la página ni duplicación del panel global de preferencias.

## Criterios de aceptación verificables
- [x] Reloj real ES/EN con fecha debajo; se actualiza solo y se resincroniza al volver visibilidad.
- [x] Calendario correcto (bisiestos, rollover de años, hoy resaltado, navegación y vuelta a hoy) y navegable por teclado.
- [x] Volumen/mute sincronizados con Configuración en ambas direcciones y persistentes; sin sonidos al cargar ni al cambiar de perspectiva.
- [x] Paneles mutuamente excluyentes con Escape/clic exterior/fuera de foco y foco restaurado; móvil 390 sin overflow; 0 errores nuevos de consola.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W09/A02–A04 pertinentes. Revisión visual, tacto real y lector de pantalla reales quedan para A06/M06 con el propietario.
- DTE03: `node frontend/scripts/check-system-tray.mjs` (formatos ES/EN, rejillas leap/offset por locale, today, shiftMonth) + `node frontend/scripts/check-dte03-tray-browser.mjs <dist> [evidenceDir]` — 14 checks (hora real, calendario/hoy/navegación, Escape+foco, volumen persistido y espejo en Configuración, mute/unmute, exclusión menú↔bandeja, EN, móvil, 0 errores). Regresiones re-ejecutadas: suites puras completas, W09 15/15, W06 17/17, W07 20/20, lifecycle 38/38, C03 15/15, audio 0 fallos; build ES/EN. Capturas locales no versionadas en `docs/01-ux-design/evidence/dte03-system-tray/` (calendario claro/oscuro, coordinación, móvil). Pendiente humano: revisión visual, tacto real, lector de pantalla; el seguimiento de rendimiento/lifecycle de A06/M06 sigue vigente.

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte03-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
