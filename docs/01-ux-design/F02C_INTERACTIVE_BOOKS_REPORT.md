# F02-C — Informe: Interactive Books Experience (P-04) + consolidación Git

**Fecha:** 2026-12-17 · **Bloque:** solo F02-C (P-04). F02-D/F03/P-06 no autorizados.
**Rama:** `feature/f02c-interactive-books` (worktree `portfolio-f02c`), apilada sobre `feature/f02b-immersive-experience`.
**Evidencia:** `evidence/f02c/` (10 capturas + `audit.json` + `recorrido-libros-f02c.mp4`).
**F02 no está completa.**

## Alternativas técnicas evaluadas

| Alternativa | Resultado |
| --- | --- |
| CSS 3D flip propio (hoja con `preserve-3d` clonando caras) + TS mínimo | **Seleccionada.** Paso de página reconocible, reversible, sin dependencias; el clon es un nodo efímero `aria-hidden`. |
| Scroll-snap horizontal entre spreads | Descartada como principal: se lee como carrusel genérico, no como libro (pedido explícito en contra). |
| Librería de page-flip existente | Descartada: peso/licencia sin justificar; el motor propio cubre el alcance experimental. |
| Solo estado discreto sin flip (fade) | Es el fallback móvil/reduced-motion/no-soporte: intercambio instantáneo. |

## Decisiones adoptadas

- **Motor compartido** `initBook()` para ambos libros: índice, anterior/siguiente, indicador `n/total`, teclado (←/→/Inicio/Fin con foco en el marco), swipe táctil, deep link por hash (`#bk-projects-2`, `#bk-technologies-3`…), anuncio `aria-live` cortés y bloqueo de clicks durante el flip (560 ms) sin retrasos artificiales.
- **Datos separados del mecanismo:** `books.ts` tipado con `order` configurable en proyectos y categorías; la presentación solo consume arrays ordenados.
- **Contenido provisional identificado:** 4 spreads de proyecto «maqueta editorial» (sin proyectos, métricas ni capturas inventadas; panel visual tipo wireframe etiquetado «Captura real pendiente (F09)») y 8 categorías tecnológicas sin porcentajes. Contenido real: F09 con aprobación del propietario.
- **Móvil:** spreads en una columna (ambas páginas apiladas, legibles), sin flip ni hoja 3D.
- **Sin JS:** los 12 spreads se apilan visibles (CSS `<noscript>`), controles ocultos. Reduced-motion: intercambio instantáneo sin hoja.

## Arquitectura experimental y componentes

- `frontend/src/experiments/interactive-books/books.ts` — datos ES/EN + tipos.
- `BookExperience.astro` — intro + Project Book + Technology Book + motor JS inline.
- `books.css` — marco/libro, lomo, hoja 3D, controles, móvil.
- Reutilizado de F02-A/B: layout (tema/noindex/FOUC), header/footer, tokens `--vf-*`, i18n por rutas estáticas, puerta `PUBLIC_ENABLE_EXPERIMENTS`.
- Continuidad: la salida de F02-B enlaza «Explorar los libros (F02-C)» → `/experiments/interactive-books/`; el libro enlaza de vuelta a la inmersiva. No se tocó la página principal de producción.

## Resultados de pruebas (Chrome 156/CDP, laboratorio local)

- **Builds:** normal = 1 página / 0 experimentales; con puerta = 9 páginas (F02-A y F02-B intactas).
- **Responsive 360/390/768/1024/1440/1920:** overflow horizontal **0** en todos; CLS **0**; long tasks **0**.
- **Navegación:** botón siguiente (flip real capturado a mitad), teclado ←/→ hasta 4/4 con `next` deshabilitado, índice vuelve a 1/4, `aria-live` anuncia «4/4 — Proyecto 04…».
- **Deep link:** verificado en **carga completa** (`#bk-projects-3` → spread 3 visible, hash conservado). Nota: una navegación same-document al mismo hash no reinicializa (comportamiento de navegador, no fallo).
- **Reduced-motion:** intercambio instantáneo, hoja oculta ✔.
- **Sin JS:** 12/12 spreads visibles apilados ✔.
- **Objetivos táctiles:** ≥44 px en controles del libro; enlaces de texto ≥24 px (sin <24 en ningún ancho); ES/EN 28×44 a ≤390 px (heredado de F02-A).
- **LCP:** no medido en esta página (Chrome headless no emitió entradas LCP; no se declara superado).
- Firefox/Safari, Lighthouse, INP, lector de pantalla y dispositivo físico: **no ejecutados**.

## Comparación de rendimiento (misma sesión/herramienta)

| Métrica | F02-B-R1 | F02-C (libros) |
| --- | --- | --- |
| HTML gzip (ES) | 5 518 B | 5 357 B |
| CSS gzip (bundle) | 9 029 B | 9 797 B (+768 B: libros) |
| Transferido documento | 5 877 B | 5 710 B |
| CLS / long tasks | 0 / 0 | 0 / 0 |
| Nodos DOM | 189 | 350 (ambos libros completos en DOM) |
| JS externo | 0 | 0 (motor inline) |

Datos de laboratorio local; no extrapolables a producción ni usuarios reales.

## Hallazgos, riesgos y deuda técnica

- El clon de la hoja durante el flip duplica temporalmente contenido en el DOM (`aria-hidden="true"`, se retira al terminar): aceptable en el PoC; en F03 valorar caras pre-renderizadas.
- El foco permanece en el control pulsado durante el flip (correcto; sin trampas), pero tras el flip el marco conserva el foco si navegabas con teclado.
- El hash de un libro lo sobreescribe la navegación del otro al interactuar (dos libros, un hash): comportamiento documentado; alternativa futura: estado por libro en la ruta.
- DOM de 350 nodos por renderizar ambos libros: asumible en el PoC; en producción valorar render perezoso por spread.
- Riesgo abierto R-001 (metáfora libro): sigue necesitando usuarios reales.
- Deuda: motor inline en el componente; al pasar a F03 debe extraerse a módulo TS con tests.

## Limitaciones conocidas

Contenido provisional (sin proyectos/tecnologías reales ni capturas), sin comportamiento táctil probado en dispositivo físico (swipe implementado y verificado por código, no en hardware), sin LCP/INP/Lighthouse y sin revisión independiente todavía.

## Propuesta de reutilización para F03 y fases posteriores

Conservar: motor `initBook` (extraído a módulo), modelo de datos con `order`, flip CSS con fallback instantáneo, patrón de una sola fuente de verdad (índice ↔ spreads ↔ hash). Descartes sugeridos: clonar-html en el flip (sustituir por caras con contenido real en F03) y render completo de ambos libros en el HTML inicial si el contenido crece. F02-D debería validar el patrón global de navegación/foco (P-08) incluyendo estos libros.

## Consolidación Git realizada (esta sesión)

Estrategia **apilada** para evitar duplicar los archivos de F02-A dentro de F02-B/F02-C:

1. **PR #5** `docs/phase-00-discovery` → `develop`: commits `04f275f` (F00/F00-R1), `c644670` (F01), `e5044f1` (informes F02-A/B/R1 + audit.json). Excluidos deliberadamente: `mockups/` (recursos personales) y binarios de evidencia PNG/MP4 (~13 MB locales; en Git solo `audit.json`).
2. **PR #6** `feature/f02a-visual-foundation` → `develop`: commit `0b13154`.
3. **PR #7** `feature/f02b-immersive-experience` → **base `feature/f02a-visual-foundation`**: commits `49e819d` (fem: incluye F02-B+R1; el R1 no va en commit separado porque sus cambios ya estaban en el árbol al commitear) y `42ba0bb` (marcador R1). Al fusionar #6, retarget a `develop`.
4. **PR #8** `feature/f02c-interactive-books` → **base `feature/f02b-immersive-experience`** (ver commit en la rama).

Sin force-push, sin integraciones automáticas, `main` intacta. Pendiente: revisión independiente y fusión en orden #5 → #6 → retarget #7 → #8.
