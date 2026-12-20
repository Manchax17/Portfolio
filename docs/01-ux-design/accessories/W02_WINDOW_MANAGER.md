# W02 — Gestor de ventanas

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** W02. **Objetivo:** DesktopWindow + window-manager.ts puro: abrir/cerrar, arrastre, minimizar/maximizar/restaurar, foco, orden z, límites del contenedor, teclado/táctil, adaptación móvil y sonidos desktop.* vía audio.ts. Estado por instancia, sin duplicar apps singleton.

## Implementado
- `window-manager.ts` (puro, sin DOM): estado por instancia (`conventional/open/minimized/closed`, `bounds`, `prevBounds`, `maximized`, `z`, activa), operaciones `open/focus/close/minimize/restore/toggleMaximize/move/resize/clampAll` con límites (mínimos 260×180, siempre alcanzable dentro del escritorio) y persistencia segura.
- `perspective.ts` (controlador): arrastre desde la barra de título y resize desde la esquina con Pointer Events (listeners en `window`, captura best-effort, `pointercancel` contemplado, sin selección de texto al arrastrar); doble clic en título = maximizar; teclado: título enfocado + `Alt+←→↑↓` mueve, `Alt+Shift+flechas` redimensiona; `focusin` eleva; `ResizeObserver` re-acota al cambiar el contenedor. Envolver/activar desde iconos y dock (minimizadas marcadas en la taskbar).
- `DesktopWindow.astro`: botones minimizar/maximizar-restaurar/cerrar (44px, `aria-pressed` en maximizar), grip de resize, distinción activa/inactiva. Móvil (contenedor ≤36rem): ventanas a pantalla completa del área de trabajo con acciones esenciales.
- Audio: efectos `desktop.open/close/minimize/maximize/restore`, categoría `desktop` con clave `vf-sound-desktop` (activada por defecto, toggle «Sonidos del escritorio» vía la infraestructura de A03). Solo desde acciones de usuario; nunca al arrastrar, restaurar persistencia ni cambiar de perspectiva.

## Política de persistencia y ciclo de vida
- Se persiste **geometría + estado de ventana** por instancia (`vf-wm-professional`, `vf-wm-accessories`): bounds validada y re-acotada, maximizada, abierta/minimizada/cerrada. Datos corruptos o apps desconocidas caen a defaults acotados (parseo seguro, verificado).
- Restaurar tras recargar es **silencioso** (sin gestos → sin sonidos) y no toca el estado funcional: Bit/Disc conservan sus propias persistencias (`vf-pet`, `vf-disc-player`); cerrar aparca el nodo existente (nunca se destruye), minimizar preserva estado, y cambiar de perspectiva conserva identidad de nodo, listeners, temporizadores y foco según ADR-0016.

## Dependencias
- W00, W01. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- DesktopWindow + window-manager.ts puro: abrir/cerrar, arrastre, minimizar/maximizar/restaurar, foco, orden z, límites del contenedor, teclado/táctil, adaptación móvil y sonidos desktop.* vía audio.ts. Estado por instancia, sin duplicar apps singleton.
- Sin funcionalidades fuera de este módulo; no modificar el comportamiento de Bit/Disc Player salvo la adaptación mínima indicada en W07.

## Criterios de aceptación verificables
- [x] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo. *(CDP: teclado Alt+flechas, móvil a pantalla completa; temas vía variables `--vf-*` existentes.)*
- [x] Sin JS: la perspectiva convencional SSR sigue mostrando el contenido completo. *(Sin cambios en ese camino; verificado en regresión W01.)*
- [x] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión. *(CDP con 0 errores; listeners de arrastre solo durante el gesto.)*
- [x] Una sola instancia funcional por aplicación tras abrir/cerrar/minimizar y cambiar de perspectiva. *(Identidad de nodo Bit/Disc verificada; reaperturas sin duplicar.)*
- [x] Persistencia de geometría segura y silenciosa; independencia entre instancias. *(CDP: recarga restaura posición sin osciladores, corrupción recuperada, claves separadas.)*

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.
- W02: `node frontend/scripts/check-window-manager.mjs` (lógica pura: duplicados, foco/z, min/max, clamps, resize de contenedor, persistencia corrupta) + CDP Chrome ad hoc (script local no versionado): arrastre y resize por puntero, minimizar/restaurar desde dock con foco al botón, maximizar y recuperación de geometría, z-order, teclado, cierre→parking→reapertura con identidad, persistencia tras recarga sin sonidos, corrupción segura, gating `vf-sound-desktop=off`, independencia de claves por instancia, móvil y 0 errores. Regresiones: CDP de W01 sobre W02, disc (36), pet, audio-engine, audio-browser (geometría exit 0). Capturas locales en `docs/01-ux-design/evidence/w02-window-manager/` (no versionadas). Pendiente humano: escucha de blips `desktop.*` y tacto real en dispositivo.

## Estrategia Git
Rama `docs/w00-virtual-desktop-architecture` es solo W00; este módulo abre su propia rama `feature/w02-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
