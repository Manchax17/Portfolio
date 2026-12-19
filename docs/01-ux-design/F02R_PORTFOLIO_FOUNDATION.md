# F02-R · Fundación integrada del portafolio (PR #8)

Documento de cierre técnico y visual de la recuperación de integración (`PR #7` y `PR #8`) y de la primera fundación real del producto en `/` y `/en`, construido sobre componentes Astro reutilizables sin dependencias nuevas ni acoplamiento al backend.

## 1. Estado de Git y resolución de conflictos

- **Estado inicial observado:**
  - `develop` en `1610378` (con PR #5 `docs/phase-00-discovery` y PR #6 `feature/f02a-visual-foundation` ya fusionadas).
  - `feature/f02b-immersive-experience` (PR #7) y `feature/f02a-visual-foundation` habían divergido desde `3b69940` con copias paralelas de `copy.ts` y `[...path].astro`.
  - `feature/f02c-interactive-books` (PR #8) estaba apilada sobre `feature/f02b-immersive-experience`.
- **Resolución ejecutada (sin `force-push` ni `reset` destructivos):**
  1. En `feature/f02b-immersive-experience` (PR #7), el merge `8435a4c` integró `origin/develop` (`1610378`) conservando las vistas y diccionarios de F02-A y F02-B; el commit `4b1611e` refinó portada y escritorio como componentes reutilizables en `frontend/src/components/portfolio/`. La rama fue publicada en `origin` y la PR #7 actualizada con base `develop`.
  2. En `feature/f02c-interactive-books` (PR #8), se consolidó la refactorización de los libros (`a8177d9`) y se sincronizó con `feature/f02b-immersive-experience` (`ab412fc`), resolviendo los conflictos en `ImmersiveExperience.astro` y `copy.ts` a favor de los componentes compartidos (`PortfolioHero`, `PortfolioDesktop`, diccionario `immersive` unificado).
  3. Sobre esa base limpia se integró la página principal real (`/` y `/en`) reutilizando los mismos componentes que las rutas experimentales, sin duplicar implementaciones.

## 2. Arquitectura y componentes reutilizables

Todos los bloques principales viven en `frontend/src/components/portfolio/`:

| Archivo | Responsabilidad |
| --- | --- |
| `PortfolioPage.astro` | Composición completa de la portada (`/` y `/en`), navegación activa sincronizada por scroll/hash y selector de idioma con preservación de fragmento (`#trayectoria`, `#bk-projects-*`, `#bk-technologies-*`). |
| `PortfolioHeader.astro` | Cabecera fija con marca, enlaces de sección (`#inicio`, `#sobre-mi`, `#proyectos`, `#tecnologias`), selector de tema (`Sistema`/`Claro`/`Oscuro`), conmutador `ES / EN` y acceso `#contacto`. |
| `PortfolioHero.astro` | Banda `01 / Portada`: presentación, acciones principales, enlaces confirmados (GitHub/LinkedIn) e ilustración `Workstation.astro`. |
| `PortfolioDesktop.astro` | Banda `02 / Sobre mí`: explorador de archivos, editor con numeración de líneas y terminal narrativa simulada (`cat trayectoria.md`, `whoami`, `ls projects/`) con alternativa completa sin JS. |
| `PortfolioBand.astro` | Contenedor de banda con rail numerado, relieve de montaña y `scroll-margin-top`. |
| `Workstation.astro` | Ilustración SVG original adaptativa para claro y oscuro. |
| `Books.astro`, `BookArt.astro`, `BookMark.astro` | Bandas `03 / Proyectos` y `04 / Tecnologías` con doble página editorial dividida en hojas físicas (`#bk-half-left`, `#bk-half-right`), centrado óptico independiente, perspectiva 3D coherente con la curvatura del papel, índice desplegable nativo, swipe táctil, teclado y enlaces cruzados entre tecnologías y proyectos. |
| `bookContent.ts` | Fuente tipada ES/EN de los 4 proyectos verificados y 7 categorías tecnológicas con enlaces por `slug` estables frente al reordenamiento por `order`. |
| `bookNavigation.ts` | Motor compartido de navegación de libros (`initBook`), gestión de foco, historial (`pushState` + `hashchange`) y hoja 3D de doble cara (`bk-leaf` + `bk-underlay`) que rota contenido visual sanitizado (`inert`, `aria-hidden`, sin enlaces ni controles duplicados) solidario con el papel alrededor del lomo. |
| `PortfolioFooter.astro` | Banda de cierre `#contacto` con navegación, enlaces verificados y nota de canal protegido, sin exponer ningún correo ni textos internos de proceso. |

Las rutas experimentales (`/experiments/*`) se mantienen aisladas bajo `PUBLIC_ENABLE_EXPERIMENTS=true` y reutilizan los mismos componentes (`PortfolioHero`, `PortfolioDesktop`, `Books`). El build normal (`npm run build`) genera exclusivamente `/` y `/en`, sin meta `noindex`.

## 3. Comparación visual con los mockups

Comparando el renderizado real de `/` en claro y oscuro a 1440 px (`portfolio-1440-light.png` / `portfolio-1440-dark.png`) frente a `mockups/Light_Frontpage.png` y `mockups/Night_Frontpage.png`:

- **Composición y continuidad:** se mantiene la secuencia vertical por franjas numeradas (`01 / Portada` → `02 / Sobre mí` → `03 / Proyectos` → `04 / Tecnologías` → footer `#contacto`), con relieve pastel en cada sección y transición de color coherente en claro y oscuro.
- **Portada:** presentación a la izquierda y estación de trabajo a la derecha desde el primer encuadre, sin desvanecimiento del texto ni secuestro del scroll.
- **Escritorio (`02 / Sobre mí`):** explorador junto al resumen y monitor con editor + terminal sobre paisaje, con foco independiente por ventana y legibilidad nativa.
- **Libros (`03` y `04`):** volumen con lomo, cantos superpuestos y papel pastel incluso en modo nocturno; en móvil (`≤ 700 px`) pasa a lectura vertical en una columna sin rotación 3D.
- **Limpieza editorial:** retirados de la vista de visitante los identificadores de fase/prototipo (`F02-*`, `Estado D`, `Pendiente de F09`).

## 4. Puntos de integración futuros (fuera del alcance de F02-R)

- **F03 (Design System):** consolidar los tokens preliminares `--vf-*` de `visual-foundation.css` y extraer las hojas de estilo de componentes hacia el sistema de diseño definitivo.
- **F09 (Contenido real y capturas):** sustituir los 3 diagramas esquemáticos de proyectos sin captura (`Pamplona Conecta`, `TransPamplona`, `Policy Iteration`) y ampliar `bookContent.ts` con capturas y aportes confirmados por el propietario (ver `docs/01-ux-design/F02R_PROJECT_SOURCES.md`).
- **F10 / ADR-0015 (Contacto protegido):** reemplazar la nota del footer por el formulario/endpoint acordado en Q-014, manteniendo el email destino exclusivamente en servidor.
- **F11–F13 (Comunidad `/community`):** añadir la sección `05 / Comunidad` entre `04 / Tecnologías` y `#contacto`, conectándola con la API compartida del backend Spring Boot cuando esté implementada.

## 5. Comandos para compilar y probar

Desde `frontend/`:

```bash
npm run build                                  # Build normal de producción (/, /en)
PUBLIC_ENABLE_EXPERIMENTS=true npm run build   # Build con rutas experimentales (10 páginas)
npm run preview                                # Previsualización local de dist/

# Pruebas automatizadas en navegador headless (Node 22 + google-chrome-stable)
npm run build && node --test tests/portfolio.test.mjs
PUBLIC_ENABLE_EXPERIMENTS=true npm run build && node tests/desktop.mjs
PUBLIC_ENABLE_EXPERIMENTS=true npm run build && node --test tests/books.test.mjs tests/books-order.test.mjs
```

## 6. Resultados verificados y limitaciones conocidas

- **Builds:** `npm run build` genera 2 páginas (`/index.html`, `/en/index.html`); `PUBLIC_ENABLE_EXPERIMENTS=true npm run build` genera 10 páginas (incluyendo todas las vistas de F02-A, F02-B y F02-C).
- **Suite integrada (`tests/portfolio.test.mjs`):** verifica rutas ES/EN sin `noindex`, sin `mailto:`, sin correos en DOM y sin textos internos; navegación por cabecera con compensación de scroll fijo; preservación de hash al cambiar de idioma; interacción completa del escritorio y libros; `prefers-reduced-motion`; gesto táctil a `390 px`; modo sin JavaScript; y matriz de `360`, `390`, `768`, `1024`, `1440` y `1920 px` en ES/EN y `light`/`dark`/`system` con **0 desbordamientos**, **CLS = 0**, **0 long tasks en interacciones reales** y contraste mínimo muestreado de **5,67:1** en claro y **7,01:1** en oscuro.
- **Limitaciones:**
  - `astro check` / `tsc` no ejecutados porque `@astrojs/check` y `typescript` no están instalados (se respetó la restricción de no añadir dependencias).
  - Lighthouse no instalado en el entorno local (`which lighthouse` sin resultados); pendiente de ejecución o autorización.
  - Captura de Firefox headless realizada a `1440 × 1080` en `/en?theme=light`; la matriz completa automatizada se ejecutó en `google-chrome-stable`.
  - Tres proyectos conservan esquemas técnicos en lugar de capturas hasta recibir imágenes autorizadas de las interfaces (ver `F02R_PROJECT_SOURCES.md`).

