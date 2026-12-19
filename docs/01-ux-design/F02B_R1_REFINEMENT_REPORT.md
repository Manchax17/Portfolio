# F02-B-R1 — Informe compacto de refinamiento

**Fecha:** 2026-12-17 · **Iteración:** refinamiento visual/interacción sobre F02-B (sin reconstruir)
**Evidencia:** `evidence/f02b-r1/` (separada de `evidence/f02b/`, sin modificar)
**Clasificación:** ver §10. **F02-C/D, F03 y P-06 no autorizadas.**

## 1. Problemas identificados en F02-B

1. El escritorio se leía como dos paneles web lado a lado (tarjetas con padding), no como entorno tiling tipo Hyprland.
2. El editor tenía una gran superficie vacía inferior; sin explorador de archivos real (solo pestañas sueltas).
3. Barra superior sin numeración de workspaces ni indicador de ventana activa; sin título dinámico.
4. El héroe oscurecido (opacity 0,12) **seguía visible** como fantasma fuera de la transición.
5. El monitor inicial se recortaba por abajo en 1440×1000 (soporte cortado).
6. La navegación superior marcaba siempre «Inicio» activo.
7. La terminal tenía jerarquía plana (comandos indistinguibles de la salida).

## 2. Cambios realizados

- **Composición tiling:** huecos de 8 px, ventanas a borde casi completo, radios menores, wallpaper de paisaje a pantalla completa visible entre huecos (superficies al 88 % de opacidad).
- **Barra superior tipo Waybar:** workspaces numerados 1–4 (1 activo), título central dinámico (terminal / archivo activo), bandeja.
- **Ventana activa:** anillo/borde de acento rosa en la ventana enfocada; terminal activa por defecto; al pulsar un archivo, el editor pasa a activo, y viceversa con comandos.
- **Explorador compacto:** rail vertical dentro del editor (`trayectoria.md`, `about.md`, `projects/`, `technologies.md`) que sustituye a las pestañas; en móvil es fila horizontal deslizante. Nuevo archivo `technologies.md` con contenido honesto (sin niveles ni invenciones).
- **Terminal:** líneas de comando resaltadas en rosa (`$ whoami` etc., generadas con escape), tipografía algo mayor; el transcriber sigue siendo la única fuente (sin typewriter).
- **Hero fantasma eliminado:** el keyframe final fija `opacity:0 + visibility:hidden` (ya no queda texto visible tras la transición; al revertir el scroll, reaparece).
- **Monitor inicial completo:** título más contenido y monitor de 820 px → soporte visible en el primer viewport a 1440×1000.
- **Navegación activa:** JS ligero (scroll + rAF) que marca Inicio → Sobre mí → Proyectos según la sección; verificado en estado escritorio («Sobre mí») y móvil.
- **Sincronía:** `cat trayectoria.md` activa terminal + pestaña trayectoria; `ls projects/` abre `projects/`; el título de la barra refleja el foco.

## 3. Justificación visual y técnica

La metáfora mejora sin capas nuevas de complejidad: gaps pequeños y wallpaper
continuo son el lenguaje de los tiling WMs; el explorador da propósito al
espacio que antes quedaba vacío y enlaza terminal↔editor↔proyectos. Todo con
CSS/TS existentes, sin dependencias. La animación ambiental ligera (deriva
26 s, solo ≥769 px y sin reduced-motion) se conserva: aporta continuidad sin
coste medible; P-05 sigue **parcialmente completa** (sin tiers `saveData` ni
medición de batería).

## 4. Comparación antes/después (visual)

- Antes: dos tarjetas con aire interior, editor medio vacío, workspaces como puntos mudos, héroe fantasma.
- Después: escritorio continuo sobre paisaje, terminal con prompt destacado, explorador funcional, ventana activa evidente, héroe invisible al final de la transición y monitor completo desde el inicio (ver `evidence/f02b-r1/01,05,06,07` frente a `evidence/f02b/`).

## 5. Capturas reales (`evidence/f02b-r1/`)

`01-hero-light`, `02-hero-dark`, `03-monitor-initial`, `04-approach-mid`,
`05-desktop-full`, `06-terminal`, `07-editor` (editor+explorador),
`08-exit-projects`, `09-mobile-light-390-end`, `10-mobile-dark-390-end`,
`11-reduced-motion`, `12-nojs`, `13-desktop-english` (1440×1000; móvil
390×844). Chrome 156 vía CDP, 2026-12-17. Captura de viewport (no
`captureBeyondViewport`, incompatible con `sticky`).

## 6. Grabación del recorrido

`recorrido-f02b-r1.mp4` (24 s): recorrido completo ida/vuelta por el scroll
con interrupción y paso por el escritorio, grabado vía screencast CDP +
ffmpeg. Ningún vídeo generado por IA.

## 7. Pruebas ejecutadas

- Builds: normal = 1 página / 0 experimentales; con puerta = 7 páginas (F02-A intacta).
- Responsive 360/390/768/1024/1440/1920: **overflow horizontal 0**, CLS 0.
- Teclado/interacción: botones de comando y explorador operativos (salidas e
  editor sincronizados verificados por clics programáticos); foco visible
  (tokens F02-A); navegación activa verificada (Sobre mí en escritorio).
- Reduced-motion: layout lineal sin sticky/transformaciones ✔.
- Sin JS: transcripción completa; los archivos del editor se apilan por CSS noscript ✔.
- Zoom 200 %, lectores de pantalla, Firefox/Safari, Lighthouse, INP y
  dispositivo físico: **no ejecutados** en esta iteración.

## 8. Comparación de rendimiento (antes/después, Chrome 156/CDP local)

| Métrica | F02-B | F02-B-R1 |
| --- | --- | --- |
| LCP sin throttle | 132 ms | 208 ms (mismo elemento PRE; ruido local, sin throttle comparativo) |
| CLS (6 anchos + scroll) | 0 | 0 |
| Long tasks | 0 | 0 |
| Transferido documento | 5 168 B | 5 877 B |
| CSS gzip | 8 859 B | 9 029 B (+170 B: explorador/ventana activa) |
| HTML immersive gzip | 4 816 B | 5 518 B (explorador + technologies.md) |
| JS externo | 0 | 0 |
| Nodos DOM | 181 | 189 |

Coste del refinamiento: +~0,9 KB gzip por página. Sin regresiones de CLS,
long tasks ni overflow.

## 9. Regresiones y limitaciones

- Controles dentro del monitor <44 px **durante** la aproximación (escala
  0,77–0,92): ≥24 px siempre; a tamaño completo, 0 controles <44 (salvo
  ES/EN 28×44 a ≤390 px, heredado de F02-A). Sin cambios respecto a F02-B.
- En móvil, la fila del explorador es deslizante (`technologies.md` se
  asoma cortado): usable, mejorable con wrap en F05.
- La fila de navegación activa es indicativa (P-08 sigue fuera de alcance).
- Sin pruebas en Firefox/Safari/dispositivo ni auditoría automática a11y.
- El hallazgo del minificador CSS con scroll-driven sigue vigente como
  riesgo de regresión (mitigado con propiedades largas).

## 10. Estado de P-01, P-02 y P-05

- **P-01: completa en alcance experimental.** Transición continua, héroe que
  desaparece por completo al final, reversible, sin hijacking; navegación
  activa coherente.
- **P-02: completa en alcance experimental.** Escritorio tiling creíble:
  barra con workspaces, terminal con jerarquía, explorador funcional y
  ventana activa; sin WM real.
- **P-05: parcialmente completa.** Ambiente refinado y coherente, deriva
  ligera conservada; pendientes tiers por datos/batería y medición de consumo.
- **F02-B-R1: completa como iteración de refinamiento**, pendiente de revisión
  visual/funcional del propietario. **F02-C/D no autorizadas.**

## 11. Código que merece conservarse

- Patrón sticky + `view-timeline` con propiedades largas (anti-minificador).
- Explorador↔terminal↔editor como única fuente de contenido.
- Ventana activa + título dinámico de la barra.
- Sincronización de navegación activa con scroll + rAF (semilla para P-08).

## 12. Archivos modificados

- `frontend/src/experiments/immersive-experience/ImmersiveExperience.astro` (explorador, barra dinámica, JS de foco/nav).
- `frontend/src/experiments/immersive-experience/immersive.css` (tiling, explorer, hero-fade total, pills).
- `frontend/src/experiments/visual-foundation/copy.ts` (archivo `technologies`, etiqueta del explorador, líneas honestas).
- Docs: este informe, `evidence/f02b-r1/`, y notas en `CURRENT_STATE.md` / `RISK_REGISTER.md` / handoff.

## 13. Estado de Git

Mismo worktree/rama que F02-B (`portfolio-f02b`,
`feature/f02b-immersive-experience` @3b69940), cambios **sin commitear**;
F02-A y su worktree intactos; evidencia F02-B sin modificar. Sin push/PR.

## 14. Comandos exactos y URL

```bash
cd /home/manchax/Estudio/INDEPENDIENTE/JAVA/SPRINGBOOT/portfolio-f02b/frontend
PUBLIC_ENABLE_EXPERIMENTS=true npm run build
./node_modules/.bin/astro preview --host 127.0.0.1 --port 4322
```

- `http://127.0.0.1:4322/experiments/immersive-experience/`
- `http://127.0.0.1:4322/experiments/immersive-experience/en/`
- Detener: `./node_modules/.bin/astro preview stop` en esa carpeta.
