# C01 — Interfaz del Codec

**Estado:** C01 implementado; corrección C05 en revisión. **Módulo:** C01. El objetivo original situaba Codec dentro del monitor del Hero; esa ubicación fue sustituida por la decisión C05 indicada abajo.

> **Actualización C05 — decisión vigente:** la integración dentro del polígono del monitor descrita históricamente abajo queda sustituida por dos perspectivas hermanas, independientes y exclusivas. El SVG conserva su mini-terminal. Sin JavaScript se muestra la ilustración. C02 y C03 ya aportan retratos y sesión; C04 (audio Codec) sigue pendiente. Ver [C05](C05_CODEC_HERO_INTEGRATION.md). La revisión visual y funcional del propietario sigue pendiente.

## Registro histórico de C01

Las secciones siguientes conservan el alcance y la evidencia de C01 en su momento; sus afirmaciones sobre anidamiento, fallback, placeholders y controles no describen el candidato C05 actual.

### Implementado en C01
- `virtual-desktop/CodecCommunication.astro` (único componente nuevo; sin subcomponentes por innecesarios) + slot en `Workstation.astro`: el wrapper `.studio` conserva exactamente su geometría y aloja el panel HTML en la misma caja que el SVG, así los porcentajes coinciden con el polígono `pn-screen` (bbox 38.9%/6.5% del viewBox, `clip-path` al trapecio). Texto siempre recto (sin skews). La capa SVG es decorativa (`pointer-events:none`, `aria-hidden`); el panel activa `pointer-events:auto`. En móvil (≤48rem) el panel se presenta como tarjeta legible bajo la ilustración, sin recorte ni solape con la columna de texto.
- Composición Pink Noir 1998: retratos UNKNOWN (izq.) y MANCHAX17 (der.) con siluetas provisionales **etiquetadas como tales**, frecuencia ficticia central `140.85`, barras de señal, estado «Canal en espera», diálogo en espera y controles Llamar/Avanzar/Repetir/Finalizar **deshabilitados** hasta C03/C04 (con tooltip de módulo posterior). Scanlines sutiles, dithering en retratos, tipografía monoespaciada, contrastes por tokens `--vf-*` (claro/oscuro).
- **Especificación exacta pedida al propietario para C02:** por personaje (UNKNOWN y MANCHAX17), 5 estados (`idle`, `talk-01`, `talk-02`, `blink`, `smile` si aplica) en **WebP 320×400px** (aspecto 4:5, el de los contenedores), fondo transparente o tinta monocroma sobre fondo oscuro, mismo encuadre/alineación de rostro en todos los frames, sRGB, peso objetivo ≤30KB por imagen, nombres `unknown-idle.webp`, `manchax17-talk-01.webp`, etc. Sin versionar fotografías originales: solo estos derivados aprobados, por rutas exactas que indique el propietario.

## Integración preparada (sin adelantar módulos)
Puntos para `codec-session.ts`/`codec-dialogues.ts`/`codec-animation.ts`/`codec-assets.ts` (C02–C04): `data-codec-panel`, `data-codec-portrait="unknown|manchax17"`, `data-codec-dialog`, botones `data-codec-call|advance|replay|end`. Ningún JS en C01 (SSR puro): el fallback sin JS es la propia interfaz visible sobre la ilustración.

## Dependencias
- C00 aceptado. Arquitectura general: [C00_CODEC_ARCHITECTURE.md](C00_CODEC_ARCHITECTURE.md).

## Alcance
- CodecCommunication.astro dentro del monitor derecho del Hero: marcos rectangulares, retratos izq/dcha, señal, caja de diálogo y controles (llamar/avanzar/repetir/finalizar), estructura accesible (región rotulada, botones con nombre, foco visible) y la ilustración actual como alternativa tras el panel. Sin diálogos definitivos ni audio todavía (siluetas provisionales de desarrollo solo si hacen falta y marcadas como tales).
- Sin funcionalidades fuera de este módulo; no modificar libros ni escritorios virtuales.

## Criterios de aceptación verificables
- [x] Interfaz alineada con la pantalla a 1440 (bbox/% verificados) y legible en móvil como tarjeta; ES/EN y claro/oscuro vía tokens. *(check-c01-codec-browser 11/11 + capturas locales.)*
- [x] Sin JS: ilustración y panel SSR visibles (el panel no depende de JS en C01).
- [x] Cero errores nuevos de consola; sin JS nuevo (coste cero en C01).
- [x] Sin audio ni animación: controles deshabilitados hasta C03/C04; retratos placeholder etiquetados, sin fotos en el repo.
- [x] Regresiones: audio-browser, lifecycle W05 (38), disc/terminal puros y build ES/EN en verde.

## Pruebas

En el candidato C05, `node frontend/scripts/check-c01-codec-browser.mjs /tmp/c05-hero-v3.sFPmLkpU/dist` dio **10/10** en la ejecución del agente. La expectativa histórica de polígono fue sustituida por la de perspectivas independientes. Véase [C05](C05_CODEC_HERO_INTEGRATION.md) para el resto de evidencia, capturas y validaciones humanas pendientes. C04 no está implementado y A06/M06 mantienen el seguimiento de rendimiento y lifecycle.

**Registro histórico de C01:** Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W07/A02–A04. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.
- C01: `node frontend/scripts/check-c01-codec-browser.mjs <dist> [evidenceDir]` — 11 checks (geometría bbox vs SVG, clip-path, placeholders sin fotos, controles deshabilitados, temas, EN, móvil sin overflow, 0 errores). Capturas locales no versionadas: `docs/01-ux-design/evidence/c01-codec-interface/` (01 desktop claro, 02 oscuro, 03 móvil), revisadas visualmente en esta sesión (corregidos: texto literal de un comentario y recortes de frecuencia/controles detectados en la primera captura).

## Estrategia Git
Rama `docs/c00-codec-architecture` es solo C00; este módulo abre su propia rama `feature/c01-codec-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
