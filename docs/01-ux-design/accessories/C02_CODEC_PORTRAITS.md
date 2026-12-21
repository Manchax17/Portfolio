# C02 — Retratos animados del Codec

**Estado:** Implementado (pendiente revisión visual del propietario). **Módulo:** C02. **Objetivo:** incorporar los retratos definitivos aprobados (UNKNOWN/MANCHAX17) con manifiesto centralizado y selección de fotogramas sincronizable con la escritura de C03, sin modificar los diseños ni versionar fotografías originales.

## Dependencias
- C00, C01. Recursos directos del propietario en `/home/manchax/Downloads/codec-portraits/` (ruta exacta indicada; acceso exclusivo a ese directorio).

## Implementado
- **Recursos validados e incorporados sin modificar** en `frontend/public/codec/`: los 9 WebP aprobados cumplen 320×400, sRGB (perfil ICC «sRGB built-in» en los nueve) y 21–25KB (<30KB). Alineación comprobada por hoja de contacto y diff entre frames: mismo encuadre en todos (las diferencias fuertes se concentran en ojos/boca; el bbox global viene del dithering regenerado por frame). Solo derivados ilustrados en el repo; ninguna fotografía original.
- **`codec-assets.ts`**: manifiesto `PORTRAIT_ASSETS` (personaje×estado→URL `/codec/*.webp`), `portraitUrl()` con fallback a idle (UNKNOWN no tiene `smile` por diseño), `allPortraitUrls()`, `preloadPortraits()` y el selector puro determinista `selectPortraitFrame()`: reduced-motion→idle; writing→alterna `talk-01/02` cada 170ms; ventana de parpadeo cada 3,6s (150ms); `smile` de MANCHAX17 en su ventana; resto `idle`.
- **`CodecCommunication.astro`**: las siluetas provisionales se sustituyen por `<img>` definitivos (320×400, `image-rendering:pixelated`, aspecto 4/5, sin deformar). Runtime aislado de animación (C03 lo conducirá con la escritura): precarga de todos los frames (sin parpadeos de carga), **un solo** intervalo de 120ms, suspensión fuera de viewport o con la pestaña oculta, e idle fijo con `prefers-reduced-motion`. Controles siguen deshabilitados hasta C03/C04.

## Alcance
- Sin diálogos (C03), sin audio (C04), sin integración final de preferencias (C05). UNKNOWN izquierda / MANCHAX17 derecha conservados.

## Criterios de aceptación verificables
- [x] 9/9 recursos cumplen specs y alineación (check-codec-portraits + contacto visual).
- [x] Retratos visibles en claro/oscuro y móvil sin recortes ni deformaciones; placeholders retirados.
- [x] Blink observable en navegador en ≤6s; talk/smile verificados en lógica pura; reduced-motion = idle sin timer.
- [x] Sin temporizadores duplicados (un intervalo), sin otros AudioContext, 0 errores nuevos de consola.

## Pruebas
Build (`cd frontend && npm run build`), checks puros (`frontend/scripts/check-*.mjs`), validación CDP y regresión de fases previas. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.
- C02: `node frontend/scripts/check-codec-portraits.mjs` (specs/manifiesto/selección) + `node frontend/scripts/check-c02-codec-browser.mjs <dist> [evidenceDir]` — 13 checks (carga 320px, blink real, reduced-motion, temas, EN, móvil, 0 errores). El check de C01 se actualizó al nuevo estado (retratos definitivos). Regresiones puras y build ES/EN en verde. Capturas locales no versionadas en `docs/01-ux-design/evidence/c02-codec-portraits/`.

## Estrategia Git
Rama `feature/c02-codec-portraits` desde `develop` actualizado (con PR #39 integrada); PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
