# Handoff F02 — Pruebas de concepto

**Estado (actualizado 2026-12-17):** el propietario autorizó F02-A (P-03 +
base P-07) y después **F02-B** (P-01/P-02/P-05); ambos se ejecutaron como
prototipos aislados y **no declaran F02 completa**. F02-C/D y P-06 no están
autorizados. Ver `F02A_VISUAL_FOUNDATION_REPORT.md` y
`F02B_IMMERSIVE_EXPERIENCE_REPORT.md`. Cada PoC restante requiere autorización
explícita del propietario y debe respetar las restricciones de `AGENTS.md`
(no añadir dependencias sin justificación y autorización).

**Bloques F02 confirmados por el propietario:** F02-A = P-03 + base P-07;
F02-B = P-01/P-02/P-05; F02-C = P-04; F02-D = P-08 + P-07 global; P-06 solo
cuando se autorice. Engineering Ambient permanece en alcance (F02-B/F08);
la terminal narrativa forma parte de la identidad prevista del Desktop
Experience: puede simplificarse según evidencia, no eliminarse
unilateralmente.

## 1. Objetivo de F02

Reducir la incertidumbre técnica y de experiencia antes de construir el Design
System (F03) y las secciones (F05–F08, F10). Los PoCs son aislados, medibles y
descartables; no son código de producto ni componentes definitivos.

## 2. PoCs propuestos (P-01…P-08)

### P-01 — Secuencia Hero → Desktop y scroll nativo

- **Hipótesis:** una secuencia A→D ligada al scroll nativo puede narrar la
  trayectoria sin secuestrar scroll, sin bloquear contenido y con rendimiento
  aceptable en desktop y móvil.
- **Alternativas:**
  1. CSS scroll-driven animations / `animation-timeline` con fallback.
  2. IntersectionObserver + transformaciones/cambios de estado controlados.
  3. Corte directo entre secciones con transiciones mínimas.
- **Criterio de éxito:** rueda/touch/teclado/barra funcionan; reversible e
  interrumpible; deep link aterriza en estado correcto; sin long tasks >50 ms
  atribuibles en dispositivo/prueba acordados; reduced motion muestra todo;
  sin scroll horizontal a 360 px.
- **Riesgo:** compatibilidad, INP, mareo, complejidad.
- **Decisión que alimenta:** Q-012, Q-030; arquitectura F05/F06.

### P-02 — Desktop Experience y terminal narrativa

- **Hipótesis:** un monitor con escritorio acotado (editor + terminal de 3
  comandos + paneles opcionales) aporta valor narrativo sin coste excesivo ni
  confusión con un shell/OS.
- **Alternativas:**
  1. Todo HTML/CSS (monitor, editor, terminal) con mínima isla JS.
  2. Escena de escritorio ilustrada + capas HTML para texto real.
  3. Monitor estático/editor editorial sin terminal interactiva.
  4. En móvil/reduced motion: trayectoria textual directa.
- **Criterio de éxito:** trayectoria idéntica en escena y alternativa;
  terminal solo `whoami`, `cat trayectoria.md`, `ls projects/`; sin entrada
  libre; teclado/lector; no atrapa foco; legible al 200%; peso y CPU dentro de
  presupuesto; sin obligar a tipeo.
- **Riesgo:** peso de ilustración, accesibilidad, doble mantenimiento.
- **Decisión que alimenta:** Q-010, Q-012, inclusión de terminal (Could).

### P-03 — Tema claro/oscuro/sistema y tokens preliminares

- **Hipótesis:** los tokens semánticos preliminares pueden soportar portada y
  foro en ambos temas con contraste AA y sin FOUC mediante una estrategia
  simple.
- **Alternativas:**
  1. CSS custom properties + clase/atributo en `html` + script mínimo en head.
  2. Media query `prefers-color-scheme` con override manual.
  3. Estrategia server-side/cookies si el hosting lo facilita (evaluar).
- **Criterio de éxito:** sin flash de tema incorrecto en recarga; persistencia;
  sistema/claro/oscuro; contraste AA en pares reales; cambio instantáneo o
  transición corta; funciona sin JS (tema del sistema).
- **Riesgo:** FOUC, contraste en bordes/foco, imágenes/atmósfera.
- **Decisión que alimenta:** Q-011, tokens F03.

### P-04 — Motor de libros (Project Book y Technology Book)

- **Hipótesis:** un motor/contrato común para ambos libros es viable con
  navegación teclado/touch, deep links, doble página desktop y una página móvil.
- **Alternativas:**
  1. Motor JS/TS propio ligero con vistas HTML (progressive enhancement).
  2. CSS scroll-snap + enlaces/anclas y transiciones CSS.
  3. Librería de carrusel/libro existente (evaluar peso, licencia, a11y).
  4. Lista/índice como experiencia principal con libro como mejora.
- **Criterio de éxito:** anterior/siguiente/indicador/índice; teclado
  (flechas/Home/End/PageUp/Down), swipe opcional, foco gestionado, anuncio de
  página, deep link restaurable, fallback inválido, reduced motion sin 3D, sin
  scroll horizontal a 360 px, contenido sin JS/lista accesible.
- **Riesgo:** complejidad de animación de páginas, accesibilidad, doble
  mantenimiento, SEO/links.
- **Decisión que alimenta:** Q-010, Q-012, Q-036; F07.

### P-05 — Engineering Ambient sutil

- **Hipótesis:** una capa ambiental pastel (estática o animada según contexto)
  puede aportar identidad sin coste perceptible ni distracción.
- **Alternativas:**
  1. CSS puro (gradientes muy suaves/formas estáticas) sin JS.
  2. SVG/CSS animado limitado con `IntersectionObserver`/`visibilitychange`.
  3. Canvas 2D ligero si demuestra valor.
  4. Descartar animación y dejar solo atmósfera estática.
- **Criterio de éxito:** 1–2 variantes aprobadas claro/oscuro; no interactiva
  (`pointer-events:none`, `aria-hidden`); sin CLS; carga diferida; pausa fuera
  de pantalla/pestaña oculta; tiers por reduced motion/saveData; CPU/GPU y
  batería razonables en prueba acordada; sin neón/glow/partículas excesivas.
- **Riesgo:** coste CPU/GPU, distracción, CLS, peso.
- **Decisión que alimenta:** Q-012, Q-030; F08 condicional.

### P-06 — Canal de contacto en footer (Netlify Forms vs endpoint Spring Boot)

- **Hipótesis:** evaluar **Netlify Forms** frente a un **endpoint propio
  Spring Boot** puede encontrar un canal de contacto que cumpla privacidad
  estricta, antispam, accesibilidad y disponibilidad sin depender del foro.
- **Alternativas:**
  1. Netlify Forms (si el plan/cuenta lo permite): evaluar dónde se almacena
     el email destino, notificaciones, exportación, antispam, privacidad y
     dependencia de Netlify.
  2. Endpoint Spring Boot (`POST /api/v1/contact` o similar): validación
     servidor, honeypot, rate limiting, envío por proveedor de email o
     almacenamiento mínimo, secreto de email destino solo en servidor.
  3. Híbrido/otro proveedor solo si se justifica y autoriza.
- **Criterio de éxito:** el email destino **nunca** aparece en HTML, JS, JSON
  público, `mailto:`, metadatos, assets, variables públicas ni código
  publicado; sin ofuscación Base64/CSS/JS; validación y errores accesibles;
  honeypot/rate limiting; estados carga/éxito/error; funciona con foro caído;
  privacidad/retención documentadas; carga y disponibilidad aceptables.
- **Riesgo:** spam, fuga de email, dependencia de proveedor, plan/coste,
  accesibilidad.
- **Decisión que alimenta:** Q-014; F10/F17.

### P-07 — Presupuesto de rendimiento y carga de medios/ilustraciones

- **Hipótesis:** la portada puede cumplir los presupuestos de
  `PERFORMANCE_BUDGET.md` con las ilustraciones/atmósfera previstas si se
  optimizan y cargan de forma diferida.
- **Alternativas:**
  1. Ilustración SVG/HTML/CSS ligera.
  2. Imágenes AVIF/WebP responsive + LCP controlado.
  3. Composición CSS sin imagen pesada.
  4. Reducir/simplificar escena en móvil/saveData.
- **Criterio de éxito:** LCP/INP/CLS/peso dentro del presupuesto vigente en
  condiciones de prueba documentadas; sin recursos que bloqueen render; sin
  CLS por imágenes; fallback si no carga; claro/oscuro.
- **Riesgo:** imágenes generadas pesadas, fuentes, JS de islas.
- **Decisión que alimenta:** assets F03/F09, Q-032, arquitectura F05.

### P-08 — Patrón de navegación, header y foco entre secciones/anclas

- **Hipótesis:** header + rail + skip links + anclas + deep links de libros
  pueden convivir sin duplicar estados ni romper foco/back button.
- **Alternativas:**
  1. Header sticky + rail desktop + anclas nativas.
  2. Header no sticky + índice/rail.
  3. Navegación solo header/footer con índice de secciones.
- **Criterio de éxito:** estado activo sincronizado (no solo color); foco
  visible y retorno correcto; deep link/scroll llega a la sección; skip links;
  menú móvil accesible; sin solapamiento de header con anclas; CTA/iconos
  resueltos (Q-039); funciona sin JS (anclas).
- **Riesgo:** doble fuente de verdad, sobrecarga visual, accesibilidad móvil.
- **Decisión que alimenta:** Q-039; F03/F05.

## 3. Orden y dependencias sugerido

```mermaid
flowchart LR
    P03["P-03 Tema/tokens"] --> P01["P-01 Scroll"]
    P03 --> P04["P-04 Libros"]
    P03 --> P05["P-05 Ambient"]
    P01 --> P02["P-02 Desktop"]
    P02 --> P08["P-08 Nav/foco"]
    P03 --> P08
    P04 --> P08
    P07["P-07 Rendimiento"] --> P01
    P07 --> P02
    P07 --> P05
    P06["P-06 Contacto"] --> F10["F10 (futuro)"]
    P01 --> F03["Decisiones F03"]
    P02 --> F03
    P03 --> F03
    P04 --> F03
    P05 --> F08["F08 (condicional)"]
    P08 --> F03
```

- P-03 puede ejecutarse primero junto con P-07 (medición base).
- P-06 es independiente de las animaciones; puede ejecutarse en paralelo, pero
  requiere decisión Q-014 y autorización.
- Cada PoC debe documentar resultado, evidencia de medición, limitaciones y
  recomendación; los números obtenidos (si se autorizan y ejecutan) se
  registran sin extrapolar claims no medidos.

## 4. Restricciones obligatorias de F02

- No instalar dependencias/frameworks/fuentes sin justificación y autorización
  explícita (Q-010, Q-011, Q-012, Q-032).
- No implementar componentes definitivos ni funcionalidades de negocio.
- No crear base de datos/migraciones/entidades (salvo PoC autorizado y aislado
  con su propio alcance; por defecto no).
- No modificar mockups originales, Netlify ni `Manchax17/Manchax17`.
- No hacer commits/push/PR sin petición explícita.
- No publicar datos de mockup como reales.
- Respetar accesibilidad, reduced motion y presupuesto de rendimiento.
- Si un PoC no cumple el criterio, documentar el descarte y elegir alternativa;
  no forzar la solución.

## 5. Entregables esperados de F02 (cuando se autorice)

- Una nota/expediente por PoC: hipótesis, alternativas, configuración de
  prueba, resultados medidos, decisión/recomendación.
- Comparativa resumida y actualización de ADR si se decide tecnología/patrón
  (sin reescribir ADRs aceptados; crear sucesores si procede).
- Propuesta de tokens/arquitectura para F03 basada en evidencia.
- Lista de riesgos actualizados y decisiones pendientes restantes.

## 6. Preguntas abiertas relevantes para F02

- Q-010 framework de islas; Q-011 sistema de estilos; Q-012 GSAP/Three/Lottie;
  Q-030 necesidad de 3D.
- Q-014 proveedor de contacto.
- Q-032 fuentes; Q-013 idiomas; Q-016 licencia.
- Q-036 detalle extenso de proyecto; Q-039 header/CTA/iconos.
- Q-037 validación de datos de mockups (no bloquea PoCs técnicos, sí
  contenido).

## 7. Referencias

- [README.md](README.md)
- [DESIGN_VALIDATION_PLAN.md](DESIGN_VALIDATION_PLAN.md)
- [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md)
- [INTERACTION_STORYBOARDS.md](INTERACTION_STORYBOARDS.md)
- [ROADMAP.md](../00-discovery/ROADMAP.md)
- [OPEN_QUESTIONS.md](../00-discovery/OPEN_QUESTIONS.md)
- [PERFORMANCE_BUDGET.md](../00-discovery/PERFORMANCE_BUDGET.md)
- [ADR-0015](../adr/0015-contact-footer-protected-email.md)
