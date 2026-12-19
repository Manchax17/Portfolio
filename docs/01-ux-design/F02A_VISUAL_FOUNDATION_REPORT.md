# F02-A — Informe de Visual Foundation & Experimental Design

**Fecha:** 2026-12-17 · **Bloque:** solo F02-A (P-03 + medición base P-07)
**Clasificación:** ver §20. **F02 no está completa.**
**Rama:** `feature/f02a-visual-foundation` (worktree `portfolio-f02a`, desde
`origin/develop` 3b69940). Sin commits, push ni PR.
**Evidencia:** `evidence/f02a/` (capturas reales PNG + `audit.json`).

## 1. Estado real inicial del repositorio

- Monorepo Astro 7.5.1 + TypeScript (frontend, plantilla Basics) y backend
  Spring Boot 4.2.0 sin compilar (JDK local 27 vs 25 declarado; no bloquea F02-A).
- Ramas: `main` local 3cf7140, 4 commits por detrás de `origin/main`;
  `base`/`origin/base` = 4b57508; `origin/develop` = 3b69940 (existe y es la
  base usada). PR #1–#4 fusionados; `origin/main` y `origin/develop` divergen.
- **F00/F00-R1/F01 no integradas:** `AGENTS.md`, `README.md`, `docs/` y
  `mockups/` están sin versionar en el worktree documental
  (`docs/phase-00-discovery`). Seguro: experimento en worktree/rama separados.
- No existía código experimental previo; no había `LICENSE`; sin i18n previo.

## 2. Decisiones consolidadas (propietario, F02-A §3)

- Git: `main` estable aprobada por el propietario; `develop` integración;
  ramas `feature|fix|docs/*` con PR a `develop`, CI y revisión independiente;
  sin promoción automática a `main` (ADR-0011 actualizado).
- Identidad: **Pink Noire** pastel, editorial y profesional; mockups como
  referencia principal; sin neón/glow/glassmorphism/ruido (ADR-0014).
- i18n: **ES+EN desde el diseño** (Q-013 resuelta); capacidades nativas de
  Astro antes que dependencias. Licencia: **aplazada** (Q-016); sin `LICENSE`.
- Alcance: Engineering Laboratory eliminado; Engineering Ambient en alcance;
  terminal narrativa parte de la identidad (simplificable, no eliminable).
- Bloques: F02-A=P-03+base P-07 · F02-B=P-01/P-02/P-05 · F02-C=P-04 ·
  F02-D=P-08+P-07 global · P-06 solo autorizado aparte. Solo se ejecutó F02-A.

## 3. Archivos creados y modificados

Creados (rama `feature/f02a-visual-foundation`, sin commitear):

- `frontend/src/pages/experiments/[...path].astro` (puerta de entorno)
- `frontend/src/layouts/ExperimentLayout.astro` (tema temprano + noindex)
- `frontend/src/experiments/visual-foundation/`: `visual-foundation.css`
  (tokens/layout), `copy.ts` (ES/EN), `ExperimentHeader.astro`,
  `HeroSection.astro`, `DesktopScene.astro`, `SectionPreviews.astro`,
  `ComponentLab.astro`, `ThemeComparison.astro`, `ExperimentFooter.astro`,
  `MountainArt.astro`

Modificados solo en el worktree documental (sin versionar): ADR-0011,
ADR-0014, `OPEN_QUESTIONS.md`, `REQUIREMENTS.md`, `PHASE_02_HANDOFF.md`,
`ROADMAP.md`, `RISK_REGISTER.md`, `CURRENT_STATE.md`, `01-ux-design/README.md`
y este informe. Sin cambios en backend, mockups, Netlify ni perfil.

## 4. Estructura del código experimental

- `[...path].astro`: `getStaticPaths()` devuelve `[]` salvo
  `PUBLIC_ENABLE_EXPERIMENTS=true`; 4 rutas: hero ES/EN + componentes ES/EN.
- `ExperimentLayout`: script inline pre-paint (tema desde `?theme=` →
  `localStorage` → sistema), `<meta name="robots" content="noindex,
  nofollow, noarchive">`, selector persistente y fallback sin JS por CSS.
- `copy.ts`: diccionario tipado ES/EN (un solo origen de cadenas por idioma).
- CSS: custom properties semánticas `--vf-*` por tema; layout editorial con
  shell de 1320 px; rail lateral solo ≥1600 px; header que envuelve ≤1100 px.

## 5. URL local y comandos

```bash
cd frontend
PUBLIC_ENABLE_EXPERIMENTS=true npm run build
./node_modules/.bin/astro preview --host 127.0.0.1 --port 4321
# http://127.0.0.1:4321/experiments/visual-foundation/
# http://127.0.0.1:4321/experiments/visual-foundation/en/
# .../components/  y  .../en/components/
npm run build   # build normal: solo /index.html, 0 rutas experimentales
```

## 6. Capturas reales

Chrome 156 headless vía CDP, 2026-12-17. `evidence/f02a/`:

| Archivo | Condiciones |
| --- | --- |
| `01-desktop-light-1440.png` | 1440×1000, `?theme=light`, página completa |
| `02-desktop-dark-1440.png` | 1440×1000, `?theme=dark`, página completa |
| `03-mobile-light-390.png` / `04-mobile-dark-390.png` | 390×844, completa |
| `05-components-desktop-light-1440.png` / `05b-...-390.png` | superficie de componentes |
| `06-theme-comparison-1440.png` | sección `#temas` (claro+oscuro lado a lado) |
| `07-keyboard-focus-1440.png` | sección `#foco` con botón enfocado |
| `08-i18n-comparison-1440.png` / `08b-english-desktop-1440.png` | ES/EN |
| `09-nojs-desktop-1440.png` | JS desactivado, 1440 |
| `viewport-{360,768,1024,1920}.png` | primer viewport por anchura |

Ninguna imagen es generada por IA ni es un mockup como fondo: todo es
HTML/CSS/Astro ejecutándose. `audit.json` guarda las mediciones crudas.

## 7. Comparación con los mockups

- Fiel: paleta pastel clara / violeta oscuro, rosa como acento, tipografía
  editorial con detalles mono, escena de monitor con paisaje y terminal
  narrativa estática, footer oscuro con paisaje de montañas.
- Desviaciones deliberadas y acotadas: escena simplificada (sin ventana de
  editor ni planta interactiva — eso es F02-B); textos de cabecera de sección
  como «mapa» honesto («Pendiente F02-B/C/F12») en vez de contenido fingido;
  nombres/alias/GitHub/LinkedIn son los confirmados, sin métricas inventadas.
- El rail lateral solo aparece ≥1600 px para no colisionar con el shell.

## 8. Evaluación de temas (P-03)

- Claro, oscuro y sistema funcionan; selección manual persiste en
  `localStorage` (`vf-theme`); el sistema se sigue en vivo si la preferencia
  es «sistema». Verificado por emulación del navegador y por cambio real del
  `<select>`.
- Anti-FOUC: el script inline fija `data-theme` antes del primer paint
  (medido: tema oscuro aplicado a t=25 ms, primer paint a 96 ms).
- Sin JS: el contenido se renderiza completo; el tema sigue al sistema por
  CSS (`prefers-color-scheme`), con aviso `<noscript>` visible.
- Tokens preliminares `--vf-*` (fondo, texto ×3, acento, superficies, código,
  footer, bordes). **No** son el Design System de F03.
- Contraste AA (calculado desde variables computadas, ambos temas):
  claro — texto 13,74 · secundario 6,74 · atenuado 4,97 · acento-ink 7,85 ·
  botón primario 5,67 · código 6,40 · footer 14,06/8,76.
  oscuro — texto 15,92 · secundario 9,37 · atenuado 6,14 · acento 9,73 ·
  botón primario 7,01 · código 9,45 · footer 16,77/9,87.
  Hallazgo: `--vf-border-strong` claro 2,50:1 (< 3:1 UI) → endurecer en F03;
  el foco no depende de él (anillo 7,85:1).

## 9. Evaluación responsive

Anchos 360/390/768/1024/1440/1920 (objetivos visibles, CDP):

- **Scroll horizontal: 0 en los 6 anchos** y también en la aproximación de
  zoom 200 % (viewport 720 CSS px).
- Objetivos <44 px: 0 en ≥768 px; en 360/390 quedan 2 (ES/EN, 28×44 px: altura
  44, anchura 28). Ningún objetivo <24 px en ningún ancho (WCAG 2.5.8 ok);
  el 44 px completo queda **parcial** solo en esos dos enlaces a 360/390.
- Header envuelve a ≤1100 px y la navegación se centra a ≤460 px (280 px de
  ancho) sin recortes; la escena se apila bajo el texto; rejillas a 1 columna
  en móvil.

## 10. Evaluación de internacionalización

- Rutas ES (`/visual-foundation`) y EN (`/visual-foundation/en`) con
  `lang`/`title`/metadatos propios, navegación y footer traducidos, selector
  ES/EN con `aria-current="page"`.
- La composición admite el inglés sin romper jerarquía (cabeceras y botones
  se adaptan; ver captura 08). La terminal se localiza (`trayectoria.md` →
  `background.md`, «Formación» → «Education»).
- Estrategia: diccionario tipado + rutas estáticas (capacidad nativa de
  Astro, sin dependencias). El i18n definitivo (contenido F09, hreflang,
  negociación) queda para F03/F09.

## 11. Pruebas ejecutadas y resultados

| Prueba | Método | Resultado |
| --- | --- | --- |
| Builds | `npm run build` normal vs con puerta | 1 vs 5 páginas; 0 rutas experimentales sin puerta ✔ |
| Scroll horizontal | CDP 6 anchos + zoom | 0 en todos ✔ |
| Teclado/foco | Tab programático ×7 + botón demo | foco visible: `solid 2px rgb(143,31,80)`, offset 3 px ✔ |
| Contraste | cálculo WCAG desde variables | AA en pares principales (mín. claro 4,97; oscuro 6,14) ✔ con hallazgo de borde §8 |
| Zoom 200 % | viewport 720 CSS px | sin overflow, 0 objetivos <44 ✔ |
| Movimiento reducido | emulación `prefers-reduced-motion` | `scroll-behavior:auto`, transición ~0 ✔ |
| Sin JavaScript | scripts desactivados | contenido/nav/footer completos; tema del sistema ✔ |
| Sistema/persistencia | emulación + cambio real de `<select>` | sistema ✔ · persistido ✔ |
| Typecheck | — | **no ejecutado**: faltan `@astrojs/check`/`typescript` (no instalados sin autorización) |
| Lighthouse / usuarios | — | **no ejecutados** (no instalados; sin autorización de pruebas con usuarios) |

## 12. Mediciones de rendimiento (base P-07, laboratorio)

Condiciones: Chrome 156 headless vía CDP contra `astro preview` local,
2026-12-17 (`evidence/f02a/audit.json`). Datos de **laboratorio local**, no
de campo/RUM; no extrapolables al producto final.

- **LCP** (elemento: SPAN «Diego Alejandro» del H1): sin throttle ~44 ms;
  con red 150 ms RTT / ~1,6 Mbps y CPU ×4 a 390 px (3 corridas): 440/428/432 ms.
- **CLS:** 0 en todos los anchos y corridas. **Long tasks:** 0. **Animaciones:**
  0 activas (`getAnimations`); solo transiciones CSS de 120 ms en hover/foco.
- **Transferido (documento):** 4 812 B en todas las corridas; DCL ~10–35 ms
  sin throttle y ~391–404 ms throttled (localhost, no comparables a red real).
- **Pesos del build experimental:** HTML hero ES 15 994 B (gzip 4 503) ·
  EN 15 886 (4 386) · componentes ES 20 516 (5 865) · EN 20 200 (5 687) ·
  CSS 33 719 (7 231) · JS externo **0** (2 scripts inline ≈1,8 KB) · imágenes
  **0** `<img>` (SVG inline) · total del build con experimento ≈117,8 KB.
- **Presupuesto** (`PERFORMANCE_BUDGET.md`): CSS inicial 7,2 KB gz ≤ 50 KB ✔ ·
  JS inicial ~0 ≤ 100 KB ✔ · fuentes 0 archivos (stacks del sistema) ✔ ·
  imágenes iniciales 0 ≤ 300 KB ✔ · peso inicial por ruta ≈11,7 KB gz ≤ 1 MB ✔ ·
  solicitudes: documento + CSS + 2 favicon ✔ · nodos DOM: 240 ≤ 1 500 ✔ ·
  LCP throttled ≈0,43 s ≤ 1,5 s ✔ · CLS 0 ≤ 0,05 ✔. INP y Lighthouse: **no
  medidos** (sin trazas de interacción ni Lighthouse instalado).

## 13. Hallazgos de accesibilidad

- Skip link funcional; landmarks presentes con `aria-label`/`aria-labelledby`
  por región; un solo H1 por página; `select` de tema con etiqueta; iconos
  decorativos `aria-hidden`; escena con etiqueta descriptiva.
- Foco visible consistente (anillo 2 px + offset 3 px) en teclado real (Tab).
- Contraste AA en texto/UI principal (§8); excepción menor: borde fuerte
  claro 2,50:1 (decorativo/interactivo — revisar en F03).
- Movimiento reducido y sin-JS verificados (§11); zoom 200 % sin pérdida.
- Brecha 44 px solo en ES/EN a ≤390 px (28×44). No se ejecutó auditoría
  automática (axe/Lighthouse) ni lector de pantalla: no se declara AA auditado.

## 14. Revisión independiente

**No realizada y no simulada.** No se encontró mecanismo autorizado
disponible (sin PR abierto — no hay autorización de commit/push/PR — y sin
revisor externo designado). Queda como paso previo a integrar la rama:
PR a `develop` con revisión separando defectos funcionales, visuales,
accesibilidad, rendimiento y desviaciones de mockup.

## 15. Riesgos y deuda técnica

- Tokens preliminares: riesgo de fosilizarlos sin revisión visual → revisión
  del propietario como punto de parada (§20) y F03 como sistema definitivo.
- `node_modules` por symlink al worktree documental: válido solo en local;
  al integrar hay que ejecutar `npm ci` en la rama.
- Sin typecheck ni Lighthouse en CI (F04): la verificación de tipos y de
  presupuestos sigue manual.
- El CSS experimental (2 186 líneas) mezcla tokens y layout del prototipo:
  deuda aceptable para un PoC; F03 debe separarlos.
- Riesgos actualizados en `RISK_REGISTER.md` §6 (R-06x/y/z).

## 16. Código que se recomienda conservar

- La puerta `PUBLIC_ENABLE_EXPERIMENTS` + ruta catch-all (aislamiento real).
- El patrón de tema temprano anti-FOUC + persistencia + fallback CSS sin JS.
- `copy.ts` como único origen ES/EN y las rutas `/en` estáticas.
- Tokens semánticos `--vf-*` como **insumo** para F03 (no como sistema final).
- La medición CDP (`audit.json`) como línea base reproducible de P-07.

## 17. Código que se recomienda modificar o descartar

- `SectionPreviews`: en F05 se sustituye por secciones reales; no reutilizar
  los textos «pendiente» como contenido.
- `DesktopScene`: es una ilustración estática; la experiencia interactiva es
  F02-B (P-02), no una extensión de esta escena.
- CSS monolítico: extraer tokens a F03 y descartar el resto de la superficie
  de componentes (es herramienta de evaluación, no producto).
- El `<select>` de tema como control definitivo: evaluar en F03/F02-D un
  control segmentado accesible (el select cumple, pero es mejorable).

## 18. Propuesta concreta para F02-B (no autorizada)

P-01 (secuencia Hero→Desktop con scroll nativo) + P-02 (Desktop Experience
acotada con terminal narrativa simplificada) + P-05 (Engineering Ambient
sutil, CSS/SVG estático primero). En la misma rama o en una nueva rama
`feature/f02b-immersive-experience` desde `develop` (tras integrar F02-A),
con pruebas de scroll con rueda/táctil/teclado, reduced-motion y medición
P-07 comparativa contra esta línea base. Requiere autorización expresa.

## 19. Estado final de Git

- `feature/f02a-visual-foundation` @ 3b69940 (= `origin/develop`): cambios
  **sin commitear** (experimento) + `frontend/node_modules` (symlink, no
  versionable). Sin push, sin PR, sin tocar `main`.
- Worktree documental (`docs/phase-00-discovery`): solo documentación sin
  versionar, ahora con este informe y la evidencia en `docs/01-ux-design/`.
- Nada integrado: F00-R1/F01 y F02-A esperan una estrategia de commit/PR
  autorizada (primero docs F00/F01, luego experimento, ambos a `develop`).

## 20. Bloqueos, limitaciones y clasificación

Bloqueos/limitaciones: revisión independiente sin mecanismo autorizado;
typecheck y Lighthouse no instalados (no se pidió autorización de paquetes);
sin pruebas con usuarios; mediciones de laboratorio local (no RUM);
`node_modules` por symlink; F00/F01 aún sin integrar.

**Clasificación de F02-A: COMPLETA en su alcance ejecutable** — prototipo
real y aislado levantado, 8 evidencias visuales obligatorias capturadas,
temas/i18n/responsive/accesibilidad verificados en navegador y línea base
de rendimiento medida y reproducible (`evidence/f02a/audit.json`). Quedan
fuera, por diseño o por falta de autorización: la validación visual del
propietario (este punto de parada), la revisión independiente, typecheck,
Lighthouse y pruebas con usuarios, declarados como pendientes y no superados.
**F02 no está completa** (F02-B/C/D y P-06 no autorizados).

⏸ **Punto de parada. Se espera la revisión visual del propietario.**
