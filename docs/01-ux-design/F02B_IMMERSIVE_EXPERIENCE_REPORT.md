# F02-B — Informe de Immersive Experience, Desktop Storytelling & Engineering Ambient

**Fecha:** 2026-12-17 · **Bloques:** P-01 + P-02 + P-05 (+ P-07 comparativa)
**Clasificación:** ver §27. **F02 no está completa.** Sin avance a F02-C.
**Rama/worktree:** `feature/f02b-immersive-experience` en
`/home/manchax/Estudio/INDEPENDIENTE/JAVA/SPRINGBOOT/portfolio-f02b` (base
3b69940). Sin commits, push ni PR.
**Evidencia:** `evidence/f02b/` (13 capturas + `audit.json` + `recorrido-f02b.mp4`).

## 1. Estado inicial real del repositorio

Verificado el 2026-12-17 (no asumido del informe F02-A): worktrees
`portfolio` (docs, `docs/phase-00-discovery` @4b57508) y `portfolio-f02a`
(`feature/f02a-visual-foundation` @3b69940); `origin/develop`=3b69940,
`origin/main`=91c896e divergente; PR #1–#4 fusionados. Sin cambios ajenos
commiteados desde F02-A: el experimento F02-A seguía **sin versionar** y la
documentación F00/F01 igual. Frontend Astro 7.5.1 + TS; backend intacto.

## 2. Estado de conservación e integración de F02-A

F02-A sigue **sin integrar y sin commitear**, intacta en su worktree
(`git status` idéntico antes y después). **Preservación aplicada:** antes de
crear F02-B se copió (no se movió) todo el experimento sin versionar de F02-A
a `portfolio-f02b` y se reutilizó `node_modules` por symlink; el original no
se tocó. No se hizo-commit porque no hay autorización de commit/push/PR.
**Propuesta de consolidación segura (pendiente de autorización):** commits
separados con PR a `develop` en orden: (1) `docs/` F00/F01 sin `mockups/`
binarios pesados si el propietario lo decide; (2) experimento F02-A; (3) F02-B
encima. Nunca mezclar los tres en un solo PR sin revisión.

## 3. Rama y worktree utilizados

- Rama: `feature/f02b-immersive-experience` desde `feature/f02a-visual-foundation` (3b69940).
- Worktree: `/home/manchax/Estudio/INDEPENDIENTE/JAVA/SPRINGBOOT/portfolio-f02b`.
- Contiene copia completa de F02-A (sin versionar) + código F02-B (sin versionar).

## 4. Archivos creados y modificados

Creados:

- `frontend/src/experiments/immersive-experience/ImmersiveExperience.astro`
- `frontend/src/experiments/immersive-experience/immersive.css`
- Este informe + `evidence/f02b/` (en el worktree documental, sin versionar).

Modificados (en la copia F02-B del worktree):

- `frontend/src/experiments/visual-foundation/copy.ts` — sección `immersive` ES/EN.
- `frontend/src/pages/experiments/[...path].astro` — rutas `immersive-experience[/en]`, `view: 'immersive'`.

Sin cambios: backend, mockups, Netlify, perfil, dependencias. F02-A en su
worktree original queda byte a byte intacto (copia, no edición).

## 5. Estructura experimental

`ImmersiveExperience.astro` compone: ambiente fijo (P-05) → escenario sticky
340vh (260vh móvil) con hero (Estado A) y monitor (B→C) → sección de salida
(Estado D). Dentro de la pantalla: barra superior con espacios de trabajo,
ventana terminal y ventana editor con pestañas de archivo. JS mínimo inline:
botones de comando en terminal y pestañas de archivo en el editor.

## 6. URL local y comandos de ejecución

```bash
cd /home/manchax/Estudio/INDEPENDIENTE/JAVA/SPRINGBOOT/portfolio-f02b/frontend
PUBLIC_ENABLE_EXPERIMENTS=true npm run build
./node_modules/.bin/astro preview --host 127.0.0.1 --port 4322
```

- ES: `http://127.0.0.1:4322/experiments/immersive-experience/`
- EN: `http://127.0.0.1:4322/experiments/immersive-experience/en/`
- F02-A sigue en el mismo preview: `/experiments/visual-foundation/`
- Build normal (`npm run build`): 1 página, **0 rutas experimentales** ✔.

## 7. Resultado de P-01 (Hero → Desktop, scroll nativo)

**Funciona con scroll nativo real**, reversible e interrumpible (sin autoplay
ni secuestro): el monitor arranca integrado en el hero (escala ~0,77 en el
primer viewport), se aproxima al desplazarse (0,92 a mitad, 1,03 al final),
el héroe se desvanece y el soporte del monitor se retira (Estado C); al
terminar el sticky aparece la salida a proyectos (Estado D). Verificado en
Chrome 156 con rueda programada, anclas y captura de vídeo ida/vuelta
(`recorrido-f02b.mp4`, 24 s). Sin scroll horizontal en ningún ancho.

Limitación honesta: las alternativas se probaron en Chrome; Firefox/Safari
no se ejecutaron en esta sesión. Sin soporte de scroll-driven animations la
página degrada a lectura lineal (hero → monitor → salida), que sigue siendo
usable. No se midió fluidez en dispositivo físico.

## 8. Resultado de P-02 (Desktop Experience y terminal narrativa)

Escritorio acotado dentro de la pantalla: barra superior (4 espacios de
trabajo, anfitrión, bandeja), terminal oscura siempre, editor con pestañas
(`trayectoria.md`, `about.md`, `projects.md`) y wallpaper-montañas reutilizado
de F02-A. Terminal **sin shell real**: transcripción completa en HTML por
defecto; botones `whoami` / `cat trayectoria.md` / `ls projects/` muestran la
salida correspondiente; `cat` activa la pestaña del editor y `ls` la de
proyectos. Se descartó el efecto typewriter: oculta contenido, añade
movimiento y no aporta información (decisión documentada en §10). Sin
arrastre/redimensión/WM: no aportan narrativa en esta fase.

## 9. Resultado de P-05 (Engineering Ambient)

Capa fija `pointer-events:none`, `aria-hidden`, sin interactuar con el layout:
gradientes pastel por capas + retícula técnica con máscara, coherente con el
monitor y el fondo. Alternativa elegida: **CSS estático** con una deriva
lenta (26 s) solo en `prefers-reduced-motion: no-preference` y ≥769 px; en
móvil se simplifica (sin retícula); sin JS, sin Canvas/WebGL. Al ser fondo
fijo no genera CLS ni trabajo fuera de pantalla; las pestañas ocultas pausan
las animaciones CSS del navegador. **No** se midió consumo de batería ni se
implementaron tiers por `saveData` (queda como propuesta F03/F08).

## 10. Alternativas técnicas evaluadas

| Alternativa | Resultado |
| --- | --- |
| A. CSS scroll-driven (`view-timeline`) | **Seleccionada.** Fluida, sin JS, reversible por naturaleza. Requiere cuidado: el minificador CSS fusionaba `animation`+`animation-timeline` y colapsaba `animation-range` (animación congelada); resuelto con propiedades largas — hallazgo a vigilar en F03. |
| B. TS + IntersectionObserver/rAF | Viable pero innecesaria para transformaciones ligadas al scroll; más código y riesgo de layout thrashing. Se reserva el JS mínimo para terminal/editor. |
| C. Editorial por estados discretos | Es el fallback natural ya implementado sin `@supports` (lectura lineal). Como experiencia principal sería un fade genérico: insuficiente para la hipótesis manufacturera A→D. |

GSAP/ScrollTrigger/Three.js: **no** necesarios con la evidencia actual; no se
instalaron. Reconsiderar solo si F02-D necesita coreografías multi-elemento
que CSS no resuelva sin perder rendimiento.

## 11. Justificación de la alternativa seleccionada

CSS scroll-driven resuelve P-01 con coste cero de JS, respeta el scroll
nativo (rueda/trackpad/táctil/teclado/anclas sin código extra), es
reversible/interrumpible por construcción y degrada con elegancia. El JS
queda limitado a interacciones (terminal/editor), donde sí aporta valor.

## 12. Comparación con los mockups

Fiel a la dirección Pink Noire (pastel claro, violeta oscuro, rosa de acento,
terminal y paisaje). El monitor integra hero y escritorio en una sola
escena, como en los mockups de portada. Diferencias deliberadas: escritorio
simplificado (2 ventanas + barra, sin dock ni menús), salida a proyectos como
teaser honesto («pendiente F02-C») y ausencia de retrato/avatar de mockup. No
se usó ninguna imagen completa de mockup.

## 13. Evaluación visual de ambos temas

Claro: rosa pastel/marfil, monitor oscuro como ancla. Oscuro: carbón-violeta,
terminal integrada, acentos rosa legibles (mismos tokens F02-A validados).
La escena se percibe como el mismo producto en ambos temas (ver capturas
01/02 y 09/10). El terminal es superficie oscura constante en ambos temas
(identidad), con texto #f2dce9 de alto contraste.

## 14. Evaluación responsive

360/390/768/1024/1440/1920: **overflow horizontal 0 en todos**, CLS 0.
Móvil: escenario más corto (260vh), monitor simplificado, editor primero y
terminal debajo (orden narrativo: trayectoria legible sin ventanas diminutas),
con enlace «Ir directo a la trayectoria» (44 px) siempre visible. Hallazgo:
durante la aproximación los controles dentro del monitor miden <44 px por la
propia escala (mínimo ≥24 px en todo momento; a tamaño completo, 0 controles
<44). En F03/F05 conviene escalar desde ≥0,8 o desactivar interacción hasta
el Estado C.

## 15. Evaluación de internacionalización

Ruta EN completa: hero, narrativa, salidas de comandos («Education/Focus»),
editor y controles traducidos; los comandos técnicos se conservan
(`cat trayectoria.md` se mantiene en ES y se adapta el contenido). La
longitud inglesa no rompe la composición (captura 13). Misma estrategia
F02-A: diccionario tipado + rutas estáticas, sin dependencias.

## 16. Pruebas de accesibilidad

- Teclado: botones de comando/pestañas alcanzables con foco visible (tokens F02-A); sin trampas; skip link y enlace directo a trayectoria.
- Semántica: `<section>` con `aria-labelledby` por ventana, landmarks heredados, botones con `aria-pressed`, `aria-controls` en pestañas.
- Contraste: tokens AA de F02-A; persiste el hallazgo del borde claro (2,50:1) — no se reescribió F02-A; el foco no depende de él.
- Movimiento reducido: escenario sin sticky ni transformaciones (lectura lineal, verificado por emulación).
- Sin JS: transcripción completa visible; los tres archivos del editor se apilan por CSS `<noscript>`; hero y salida accesibles.
- Zoom 200 %: heredado de F02-A (sin overflow a 720 px CSS); no re-medido en F02-B.
- No se ejecutaron auditoría automática (axe/Lighthouse), lector de pantalla ni pruebas con usuarios: no se declara conformidad completa.

## 17. Mediciones de rendimiento (comparativa con F02-A)

Chrome 156 headless vía CDP, preview local, 2026-12-17 (`evidence/f02b/audit.json`).
Sin throttle a 1440 px salvo indicación; no son métricas de usuarios reales.

| Métrica | F02-A (hero) | F02-B (immersive) |
| --- | --- | --- |
| LCP (sin throttle) | ~44 ms (H1) | 132 ms (PRE terminal) |
| CLS | 0 | 0 (también durante el scroll) |
| Long tasks | 0 | 0 |
| Transferido documento | 4 812 B | 5 168 B |
| HTML gzip | 4,5 KB | 4,8 KB |
| CSS gzip (bundle) | 7,2 KB | 8,9 KB (+1,6 KB: escenario/escritorio) |
| JS externo | 0 | 0 (inline: layout + ~1 KB terminal/editor) |
| Imágenes | 0 `<img>` | 0 `<img>` (SVG inline) |
| Nodos DOM | 240 | 181 |
| Overflow horizontal | 0 (6 anchos) | 0 (6 anchos) |

Coste añadido atribuible a monitor/transición/escritorio/ambiente: ~+1,6 KB
gzip de CSS y ~+350 B de documento; sin long tasks durante el scroll
programado. INP, Lighthouse, frames perdidos y medición en dispositivo real:
**no ejecutados** (sin Lighthouse/dispositivo en esta sesión).

## 18. Comparación con F02-A

- **Reutilizado tal cual:** layout experimental (tema/noindex/FOUC), header y
  footer, tokens `--vf-*`, `MountainArt`, estrategia i18n y puerta de entorno.
- **Conservado como válido:** rampa de tipos editoriales, botones, foco,
  terminal oscura y footer-paisaje.
- **Adaptado:** header reutilizado con anclas mapeadas a la nueva página
  (compromiso menor: «Tecnologías» apunta al editor); título del hero más
  contenido para que quepa el monitor en el primer viewport.
- **Problemas nuevos:** (a) minificador CSS vs scroll-driven (resuelto, §10);
  (b) captura CDP `captureBeyondViewport` incompatible con `sticky`
  (resuelto usando captura de viewport); (c) controles <44 px durante la
  aproximación por escala (§14).
- **Descartar tras el PoC:** la superficie de componentes como ayuda de
  navegación en esta página; el tipo «mapa de secciones» de F02-A no aplica.
- **Candidatos a definitivo (F03):** patrón sticky+view-timeline con
  fallback, transcripción única terminal↔editor, capa ambiental CSS.

## 19. Evidencias visuales y grabaciones

`evidence/f02b/`: `01-hero-light`, `02-hero-dark`, `03-monitor-initial`,
`04-approach-mid`, `05-desktop-full`, `06-terminal`, `07-editor`,
`08-exit-projects`, `09-mobile-light-390-end`, `10-mobile-dark-390-end`,
`11-reduced-motion`, `12-nojs`, `13-desktop-english` (1440×1000 salvo móvil
390×844) y **`recorrido-f02b.mp4`** (24 s, recorrido completo ida/vuelta con
interrupción y salida, grabado del navegador real vía screencast CDP +
ffmpeg). Ninguna evidencia es imagen/vídeo generado por IA.

## 20. Revisión independiente

**No realizada y no simulada** (mismo bloqueo que F02-A: sin PR ni mecanismo
autorizado). Se solicita al integrar: revisión de fluidez real en
dispositivo, recuerdo de la secuencia y detección de mareo/distracción.

## 21. Riesgos y deuda técnica

- El minificador puede romper futuras animaciones scroll-driven (mitigado con propiedades largas; añadir prueba de regresión visual en F03/F04).
- Compatibilidad scroll-driven no probada en Firefox/Safari en esta sesión; el fallback lineal limita el impacto.
- Controles <44 px durante la aproximación (escala del monitor).
- Deuda: CSS de ~700 líneas solo para el experimento; `copy.ts` crece con literales de terminal/editor (aceptable en PoC, a estructurar en F09).
- Riesgo R-001 (metáfora que confunde) sigue abierto: hacen falta usuarios reales.

## 22. Código recomendado para conservar

- Patrón P-01 completo (sticky 340vh + `view-timeline` + fallback `@supports` + reduced-motion lineal).
- Ambiente P-05 por capas CSS sin JS.
- Terminal con fuente única de verdad (transcripción = suma de comandos) y sincronía terminal↔editor.
- La pareja de rutas ES/EN con la misma puerta de entorno.

## 23. Código recomendado para modificar o descartar

- Escala inicial del monitor: subir el mínimo a ~0,8 en F05 para targets táctiles.
- Mapeo de anclas del header reutilizado: definir navegación propia en P-08/F02-D.
- Descartar el efecto typewriter si se propone en F05 (decisión §8).

## 24. Dependencias o assets que requieran autorización

Ninguna incorporada. Para fases posteriores se requeriría autorización para:
fuentes self-hosted (hoy stacks del sistema), un set de iconos definitivo
(hoy SVG inline propios) y, solo si la evidencia lo exige, GSAP/ScrollTrigger
(hoy innecesarios). El wallpaper reutiliza `MountainArt` de F02-A; un asset
de paisaje definitivo sería producción F03/F09, no descarga externa.

## 25. Estado final de Git

- `portfolio-f02b`: `feature/f02b-immersive-experience` @3b69940, cambios
  F02-A (copia) + F02-B **sin commitear**; `node_modules` por symlink.
- `portfolio-f02a`: intacto, cambios F02-A sin commitear.
- `portfolio` (docs): documentación y evidencia sin versionar.
- Sin push, sin PR, sin merge; `main` sin tocar.

## 26. Bloqueos y limitaciones

- Sin autorización de commits/push/PR: la consolidación de F00/F01/F02-A/F02-B sigue pendiente (§2).
- Sin Firefox/Safari/dispositivo físico, Lighthouse, INP, lector de pantalla ni usuarios reales.
- Revisión independiente no disponible por falta de mecanismo autorizado (requiere PR).
- La revisión visual/funcional del propietario está pendiente: es el siguiente paso.

## 27. Clasificación y recomendaciones para F02-C

- **P-01: completa en alcance experimental.** Secuencia A→D real con scroll
  nativo, reversible, con fallback y reduced-motion verificados en Chrome.
- **P-02: completa en alcance experimental.** Escritorio acotado con terminal
  narrativa accesible y editor sincronizado; sin interacción de WM.
- **P-05: parcialmente completa.** Ambiente CSS coherente y sin CLS con
  simplificación móvil; faltan tiers por `saveData`/batería y medición de
  consumo (F03/F08).
- **F02-B: completa en alcance experimental**, pendiente de revisión visual
  del propietario. **F02 no está completa.**

Recomendaciones para F02-C (P-04, no autorizada): doble página en desktop y
una en móvil con el mismo principio de fuente única (índice ↔ libro),
navegación por teclado/touch, deep links y lista accesible sin JS; medir su
coste contra esta línea base (CSS ≤ ~12 KB gzip objetivo, CLS 0). GSAP solo
si el paso de página CSS no alcanza la fluidez buscada.
