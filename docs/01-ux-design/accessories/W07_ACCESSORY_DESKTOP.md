# W07 — Escritorio de accesorios (instancia 02)

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** W07. **Objetivo:** Bit y Disc Player como ventanas reutilizando VirtualPet.astro/DiscPlayer.astro y su estado; traslado de nodo único entre DesktopAccessories (convencional) y ventanas; suspensión del tick del reproductor con la vista oculta. Sin reimplementar aplicaciones.

## Dependencias
- W01, W02; A02/A04 ya integrados. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Implementado
La instancia de accesorios ya funcionaba desde W01/W02 (iconos Bit/Disc Player, ventanas con arrastre/min/max/dock, perspectiva por traslado de nodo, estado independiente del profesional). W07 consolida y cierra el único hueco pendiente:
- **Suspensión del tick del Disc Player** (`DiscPlayer.astro`, adaptación mínima): el intervalo único (250ms) no avanza la posición simulada cuando la vista no tiene rects (ventana minimizada, cerrada/aparcada, o cualquier ocultación por `display:none`); se suma al ya existente corte por `document.hidden`. Política explícita: **el progreso se congela en el segundo exacto y se reanuda desde ahí al volver a ser visible; no se reconstruye por timestamps** (transcurrir oculto no avanza). Nunca hay dos temporizadores: sigue existiendo un único intervalo por aplicación.
- **Bit**: sin cambios (decay por timestamps al cargar/volver visible, temporizador de reacción único; sin timers periódicos nuevos).
- Resto reutilizado sin modificaciones: registro (`createAccessoryApps`), WindowManager con persistencia `vf-wm-accessories` independiente de `vf-wm-professional`, audio compartido (un solo `AudioContext`; `desktop.*` de ventanas + blips propios, sin duplicar al abrir por icono), fallback convencional SSR y control de perspectiva existente. Sin apps adicionales y sin tocar el escritorio profesional (solo se comparte el contrato de perspectiva ya existente).

## Criterios de aceptación verificables
- [x] Apertura/enfoque/cierre/minimizar/maximizar de Bit y Disc Player desde iconos/dock, ES/EN, teclado y móvil 390px. *(check-w07 + regresiones W01/W02.)*
- [x] Sin JS: paneles convencionales SSR completos. *(Sin cambios en ese camino.)*
- [x] Cero errores nuevos de consola (CDP); sin regresión de rendimiento atribuible en esta sesión (seguimiento W05/W06 intacto para A06/M06).
- [x] Una sola instancia funcional por app tras ciclos completos y cambios repetidos de perspectiva (identidad de nodo verificada).
- [x] Tick suspendido con vista oculta (minimizada y cerrada/aparcada) y reanudación desde la misma posición; estado `playing` conservado sin reinicio.

## Pruebas
Build (`cd frontend && npm run build`), checks puros existentes, validación CDP y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.
- W07: `node frontend/scripts/check-w07-accessories-browser.mjs <dist>` — 20 checks (ventanas, avance en ventana, congelación al minimizar y al cerrar con reanudación, maximizar/restaurar, persistencia independiente, identidad tras perspectiva, recarga pausada de A04, EN, móvil, 0 errores). Regresiones re-ejecutadas: VFS, terminal, window-manager, Disc 36, pet, audio-engine/browser (geometría exit 0), suites W05 (apps/lifecycle —un fallo de timing al primer pase, verde al re-ejecutar— y W06 17/17); build ES/EN. Captura local no versionada: `docs/01-ux-design/evidence/w07-accessories-workspace/01-accessories-windows.png`. Pendiente humano: revisión visual, tacto real, escucha.

## Estrategia Git
Rama `feature/w07-accessories-workspace` desde `develop` actualizado (con PR #35 integrada); PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
