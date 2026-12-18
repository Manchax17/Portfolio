# Dirección UX

> **Revisión F00-R1/F01:** alineada con la página única inmersiva, Desktop
> Experience acotada, libros interactivos, comunidad `/community`, contacto en
> footer y dirección visual pastel confirmada (ADR-0013, ADR-0014, ADR-0015).
> La especificación detallada vive en
> [docs/01-ux-design/](../01-ux-design/README.md).

## 1. Principios de experiencia

1. **La información esencial no se esconde.** Perfil, trayectoria, proyectos,
   tecnologías, comunidad y contacto son accesibles sin aprender la metáfora de
   escritorio ni esperar animaciones.
2. **La creatividad mejora el acceso.** El monitor, los libros y el ambiente
   aportan contexto y personalidad; nunca son un peaje para leer o navegar.
3. **Página única con acceso directo.** La portada es una experiencia continua
   con anclas y rail de secciones; no se crean rutas separadas por sección sin
   justificación.
4. **Progressive disclosure.** Resumen primero, detalle bajo demanda, sin
   obligar a recorrer una narrativa ni a escribir en una terminal.
5. **Control del usuario.** Scroll nativo, movimiento reducido, temas, ambiente
   desactivable, libros con índice/lista y navegación por teclado.
6. **Consistencia.** Un sistema de diseño y movimiento compartido entre
   portafolio y foro, no una colección de efectos.
7. **Claridad editorial.** Textos legibles, jerarquía tipográfica y contenido
   verificable; nada de datos de relleno presentados como reales.
8. **Degradación controlada.** Sin JS, sin backend o sin animación, el contenido
   esencial sigue disponible.
9. **Privacidad por defecto.** El contacto no expone el email destino.

## 2. Audiencias y tareas

| Audiencia | Tarea principal | Éxito |
| --- | --- | --- |
| Recruiter | Entender perfil y contactar | ≤2 minutos hasta perfil/proyectos/contacto |
| Hiring manager | Evaluar trayectoria y encaje | Sobre mí y trayectoria claros, con o sin animación |
| Ingeniero/a | Evaluar decisiones técnicas | Project Book y Technology Book con evidencia |
| Visitante no técnico | Entender qué hace | Hero y Sobre mí sin jerga innecesaria |
| Colaborador | Descubrir áreas e intereses | Technology Book y comunidad |
| Miembro de comunidad | Leer y participar | `/community` usable, lectura pública y participación segura |
| Usuario móvil / teclado / reduced motion | Acceder a todo sin gestos exclusivos | Alternativas completas y sin scroll horizontal |

## 3. Arquitectura de información

### 3.1. Rutas propuestas

| Ruta | Contenido | Prioridad | Nota |
| --- | --- | --- | --- |
| `/` | Página única: Hero, Sobre mí/Desktop Experience, Project Book, Technology Book, Comunidad, footer con contacto | Must | Secciones con anclas, no rutas separadas por sección |
| `/community` | Foro: lista de discusiones, filtros, búsqueda, perfil lateral | Must (visión) | Independiente del portafolio público; lectura pública |
| `/community/t/[slug]` | Detalle de discusión y comentarios | Must (visión) | Slug propuesto; a validar en F11/F12 |
| `/login` | Acceso/inicio de sesión | Must (visión) | Implementación OAuth/credenciales pendiente (Q-006) |
| `/register` | Registro de comunidad | Must (visión) | Implementación pendiente |
| Perfil/recuperación/edición/moderación | Vistas futuras de cuenta y administración | Evaluar más adelante | No asumir rutas definitivas ni diseño |
| `/privacy`, `/terms` u otros legales | Legal | Should (con comunidad/contacto) | Nombres y alcance pendientes; enlazados desde footer cuando aplique |
| Detalle extenso de proyecto | Caso de estudio ampliado | Evaluar | Puede ser ruta propia, vista dentro del libro o sección; no decidido (Q-036) |
| `/cv` | CV si el propietario lo aporta | Could | Sin ruta decidida; acceso desde footer/contacto si existe |
| `404` | Página no encontrada | Must | Enlaces a inicio, proyectos y contacto |

Las rutas son una propuesta alineada con el propietario; los detalles de
proyecto y las vistas de cuenta/moderación se cierran en fases posteriores con
especificación previa. Lo importante es que el contenido esencial tenga URLs
estables y compartibles y que la página única no dependa de rutas adicionales
para secciones.

### 3.2. Orden y jerarquía de la página de inicio

1. **Hero:** nombre completo, alias, rol/descripción breve, GitHub/LinkedIn,
   acceso a proyectos y contacto, navegación principal y selector de tema.
2. **Sobre mí / trayectoria:** texto editorial + Desktop Experience (monitor)
   con alternativa directa estática de formación, experiencia, enfoque e
   intereses.
3. **Project Book:** proyectos ordenados por relevancia; ficha y
   capturas/evidencias reales; índice/lista alternativa.
4. **Technology Book:** tecnologías por siete categorías; enlaces a proyectos
   reales; sin porcentajes.
5. **Comunidad:** discusiones destacadas/recientes reales, actividad y enlaces;
   botón a `/community` cuando existan datos reales; fallback sin inventar.
6. **Footer:** identidad, navegación, GitHub, LinkedIn, acceso a contacto por
   email, legal cuando aplique y formulario/diálogo compacto de contacto.

- **Nivel 1 (esencial):** nombre, rol, propuesta de valor, acceso a proyectos,
  contacto, GitHub/LinkedIn.
- **Nivel 2 (evaluación):** trayectoria, proyectos, decisiones, tecnologías,
  evidencias, comunidad.
- **Nivel 3 (exploración):** experiencia inmersiva del monitor, libro
  interactivo, ambiente, animaciones y terminal narrativa.

## 4. Modelo de navegación

### 4.1. Navegación convencional

- **Header global:** marca `>_` + `MANCHAX17 / PORTFOLIO`, enlaces a Inicio,
  Sobre mí, Proyectos, Tecnologías y Comunidad; selector de tema y acceso a
  contacto/comunidad según la vista. Los iconos sin etiqueta visible deben tener
  nombre accesible o reevaluarse (ver mockups).
- **Rail lateral de secciones (desktop):** indicador `01 / Portada` …
  `05 / Comunidad`, con enlaces/anclas y estado activo; no sustituye al header ni
  al footer y se oculta/adapta en móvil.
- **Footer:** identidad, navegación, «Más», GitHub/LinkedIn y acceso a contacto
  seguro; legal cuando aplique.
- **Skip links** al inicio y al contenido; foco visible en todo momento.
- En móvil, menú accesible; nunca solo gestos.
- En `/community`, la navegación vuelve a la portada y mantiene la misma
  identidad de header/footer; la acción principal observada en mockups
  (Comunidad vs Contacto) debe unificarse en F03/F12.

### 4.2. Desktop Experience (no shell global)

- Vive **dentro de «Sobre mí»** como monitor/entorno de escritorio inspirado en
  Linux, no como escritorio global con ventanas libres.
- Elementos a evaluar en F02: workspace bar, terminal narrativa, editor de
  texto/código, explorador de archivos, ventanas/paneles, wallpaper e
  indicadores activos.
- Secuencia narrativa ligada al scroll: **A** Hero → **B** monitor descubierto
  → **C** acercamiento a la pantalla → **D** el escritorio revela la trayectoria
  → transición a Project Book.
- Terminal narrativa limitada a `whoami`, `cat trayectoria.md` y `ls projects/`,
  sin shell real ni comandos arbitrarios.
- La trayectoria se lee sin esperar animación de tipeo y sin abrir ventanas.
- Alternativa directa en móvil, teclado, `prefers-reduced-motion`, sin JS y
  para lectores de pantalla.
- Reglas: sin boot largo, sin doble clic obligatorio, sin bloquear el scroll,
  sin capturar foco y sin ocultar contenido esencial en la escena.

Detalle completo en [DESKTOP_EXPERIENCE.md](../01-ux-design/DESKTOP_EXPERIENCE.md).

### 4.3. Navegación profunda y anclas

- Cada sección tiene ancla estable (`#hero`, `#sobre-mi`, `#proyectos`,
  `#tecnologias`, `#comunidad`, `#contacto` como propuesta a validar).
- Cada proyecto/página de libro tiene enlace directo o estado restaurable.
- El acceso directo a una sección no obliga a completar la secuencia A→D.
- En `/community` la navegación a discusión individual usa ruta propia
  (`/community/t/[slug]` propuesto) y el retorno conserva filtros/scroll cuando
  sea viable.

## 5. Experiencia de portada y narrativa continua

### 5.1. Estructura

La narrativa recorre las secciones en el orden confirmado sin convertirlas en
diapositivas obligatorias. Los contenidos de cada sección son siempre HTML
semántico legible; las transiciones añaden contexto.

### 5.2. Reglas

- Scroll nativo, sin secuestro.
- Cada sección tiene resumen y enlace directo; skip links entre bloques.
- Las transiciones no son requisito para leer; nunca hay contenido que aparezca
  solo tras una animación o tipeo.
- Movimiento reducido muestra estados estáticos o cambios instantáneos.
- No hay autoplay de audio/vídeo.
- La secuencia del monitor es reversible e interrumpible; hacer scroll rápido o
  saltar por ancla deja un estado consistente.
- El rail de secciones refleja la sección activa sin depender de animación.

### 5.3. Composiciones

- Editorial: texto grande, imágenes/capturas reales, diagramas y citas.
- Atmósfera pastel con fondos de paisaje/abstractos coherentes con los mockups.
- Revelación progresiva con fallback y sin parallax agresivo.
- Transiciones de contexto entre Hero, monitor, libros, comunidad y footer.

## 6. Interactive Books

### 6.1. Project Book

- Exclusivo de proyectos; orden por relevancia configurable.
- Referencia de doble página: presentación/descripción + capturas y evidencias.
- Campos: nombre, descripción, problema, tecnologías, responsabilidades,
  decisiones técnicas, resultados verificables, repositorio/demo y capturas
  reales.
- Controles anterior/siguiente, indicador de página, índice/selector, teclado,
  touch y vista de lista.
- Capturas reales; si faltan, documentar el asset y no simular capturas.

### 6.2. Technology Book

- Segundo libro interactivo con las categorías: Lenguajes, Frameworks, Bases de
  datos, Infraestructura, Herramientas, Sistemas operativos y Tecnologías de
  ingeniería.
- Cada tecnología: descripción y enlaces a proyectos reales donde se evidencie.
- Sin porcentajes, barras ni niveles arbitrarios.
- Comparte principios y, si el PoC lo confirma viable, motor con Project Book.

### 6.3. Accesibilidad del libro

- Botones anterior/siguiente con etiquetas, indicador y anuncio de página.
- Flechas/Home/End/PageUp/PageDown según corresponda; swipe táctil no exclusivo.
- Índice/vista de lista siempre disponible.
- Foco visible y gestionado; sin trampas.
- `prefers-reduced-motion`: transición instantánea o fundido mínimo, sin 3D.
- En móvil, una página por vista; sin scroll horizontal.

## 7. Engineering Ambient

- Capa de fondo sutil coherente con la dirección pastel (rosa, lavanda, malva,
  marfil/violetas), inspirada en paisaje y motivos técnicos discretos; no debe
  confundirse con el Engineering Laboratory retirado.
- No interactiva (`pointer-events: none`, `aria-hidden="true"`).
- Estática o animada según contexto, tema y capacidad; pausa offscreen y en
  pestaña oculta.
- Toggle en ajustes/control accesible, persistente.
- Movimiento reducido: versión estática; nunca compite con el contenido ni
  provoca CLS.
- Sin neón intenso, glow excesivo, partículas desmedidas ni glassmorphism.
- Tecnología CSS/SVG/Canvas/WebGL decidida después de PoCs con presupuesto.

Detalle en [ENGINEERING_AMBIENT.md](ENGINEERING_AMBIENT.md) y
[VISUAL_DIRECTION.md](../01-ux-design/VISUAL_DIRECTION.md).

## 8. Contacto en footer

- Sin sección extensa independiente.
- El footer incluye identidad, navegación, GitHub, LinkedIn, acceso a contacto
  por email, legal cuando aplique y formulario compacto/diálogo equivalente.
- **El email destino nunca se expone** en HTML, JS, JSON público, `mailto:`,
  metadatos, assets, variables públicas ni código publicado; Base64/CSS/JS no
  bastan. Proveedor a decidir entre Netlify Forms y endpoint propio Spring Boot
  (Q-014).
- Antispam (honeypot, rate limiting), validación, estados de carga/confirmación/
  error, accesibilidad y disponibilidad independiente del foro.
- Si el proveedor falla, el resto del portafolio sigue operativo y el footer
  muestra un estado de error claro.

Detalle en [VIEW_SPECIFICATIONS.md](../01-ux-design/VIEW_SPECIFICATIONS.md) y
[INTERACTION_STORYBOARDS.md](../01-ux-design/INTERACTION_STORYBOARDS.md).

## 9. Comunidad y foro

- `/community` es una vista independiente, con lectura pública sin
  autenticación y participación autenticada (`/login`, `/register` propuestas).
- La sección de comunidad de la portada consume la misma API/datos reales; no
  duplica comentarios ni inventa usuarios, contadores o actividad.
- Backend propio Spring Boot/PostgreSQL; sin Giscus, GitHub Discussions ni BaaS.
- Vistas mínimas y estados (carga, vacío, error, filtros, detalle, creación,
  comentarios/respuestas, auth, moderación cuando aplique) se especifican en
  [COMMUNITY_UX.md](../01-ux-design/COMMUNITY_UX.md).
- El portafolio público funciona con el foro caído o no entregado.

## 10. Responsive y dispositivos

### 10.1. Breakpoints preliminares

| Token | Ancho | Uso |
| --- | --- | --- |
| `sm` | 480 px | Móvil grande |
| `md` | 768 px | Tablet |
| `lg` | 1024 px | Desktop |
| `xl` | 1280 px | Desktop amplio |
| `2xl` | 1536 px | Pantallas grandes |

- Diseño mobile-first.
- Objetivos táctiles ≥44×44 px.
- Tipografía fluida con límites.
- No usar hover como única affordance.
- Evitar scroll horizontal.
- Desktop Experience muestra la escena del monitor en desktop; por debajo de
  `lg` (o antes si el presupuesto lo exige) usa la alternativa estática de
  trayectoria.
- Project Book/Technology Book: doble página en desktop, una página por vista en
  móvil/tablet y alternativa de lista siempre disponible.
- Foro: 3 columnas (sidebar, lista, panel de perfil) en desktop; 2 columnas en
  tablet; 1 columna con filtros/drawers accesibles en móvil.

### 10.2. Preferencias

- `prefers-color-scheme`: tema inicial.
- `prefers-reduced-motion`: reduce/elimina movimiento; secuencia A→D y libros
  en modo estático/instantáneo.
- `prefers-contrast`: considerar variante de alto contraste.
- `saveData`: evitar recursos pesados y ambiente animado.
- Zoom hasta 200 % sin pérdida de contenido; reflow a 320 CSS px.

## 11. Accesibilidad

- WCAG 2.2 AA como mínimo.
- Landmarks (`header`, `nav`, `main`, `footer`), headings jerárquicos.
- Skip links y foco visible.
- Navegación completa por teclado; sin trampas de foco.
- Diálogos (contacto, login si aplica) con `aria-modal`, foco inicial y retorno
  de foco.
- Contraste de texto ≥4.5:1; UI ≥3:1; fondos escénicos con velo/superficie.
- No depender solo del color.
- Textos alternativos significativos; decorativos con `alt=""`; iconos sin
  etiqueta visible con nombre accesible.
- Formularios con labels, ayudas y errores asociados.
- Anuncios accesibles para cambios de página/estado (libros, filtros, envío de
  contacto).
- Movimiento reducido, ausencia de parpadeos y alternativas a Desktop
  Experience/libros/ambiente.
- Pruebas con lector de pantalla y teclado (planificadas; no ejecutadas en F01).

Detalle en
[ACCESSIBILITY_SPECIFICATION.md](../01-ux-design/ACCESSIBILITY_SPECIFICATION.md).

## 12. Estados y feedback

| Estado | Comportamiento |
| --- | --- |
| Carga | Skeleton/indicador no bloqueante; evitar layout shift |
| Error de API | Mensaje claro, retry y fallback al contenido estático; portafolio intacto |
| Vacío | Explicación y acción siguiente; nunca datos inventados |
| Sin conexión | Contenido estático disponible; aviso discreto |
| 404 | Enlaces a inicio, proyectos y contacto |
| 500 | Página segura, sin filtrar detalles internos |
| Éxito | Confirmación visible y accesible (contacto, publicación, etc.) |
| Deshabilitado | Explicación, no solo opacidad |
| Reduced motion | Estados estáticos/instantáneos equivalentes |

## 13. Recorridos de usuario

### 13.1. Recruiter (2 minutos)

1. Llega a `/` y ve nombre, rol, propuesta y enlaces en el Hero.
2. Salta a Sobre mí (trayectoria legible sin esperar animación) o Proyectos.
3. Revisa un proyecto destacado y/o abre su repositorio/demo.
4. Encuentra contacto seguro en el footer.

**Requisito:** todo sin completar la secuencia del monitor ni abrir ventanas.

### 13.2. Ingeniero/a (10 minutos)

1. Llega a `/` y salta a Proyectos.
2. Recorre Project Book (o vista de lista), revisa ficha, decisiones,
   tecnología y evidencias reales.
3. Abre Technology Book y sigue enlaces a proyectos reales.
4. Consulta GitHub/demo y vuelve a la portada o comunidad.

### 13.3. Comunidad

1. Ve la sección de comunidad en portada (si hay datos reales) o el fallback.
2. Entra a `/community`, filtra/busca y lee una discusión sin login.
3. Intenta participar y se le guía a `/login` o `/register`.
4. Tras autenticarse, crea/edita/comenta según permisos.

### 13.4. Móvil

1. Navegación apilada/menú accesible y rail simplificado.
2. Hero legible; Desktop Experience sustituida por trayectoria estática.
3. Libros en una página por vista y vista de lista accesible.
4. Comunidad apilada; footer con contacto y enlaces.
5. Sin gestos exclusivos ni scroll horizontal.

### 13.5. Movimiento reducido

1. Sin parallax, autoplay, tipeo ni transiciones largas.
2. Contenido y trayectoria visibles de inmediato.
3. Libros con cambio instantáneo; sin 3D.
4. Ambiente estático o desactivado.

## 14. Dirección visual confirmada

La identidad visual está confirmada por el propietario (ADR-0014), no es
exploratoria:

- **Claro:** rosa pastel, lavanda, malva, blanco marfil; limpio, ligero,
  pastel, texto oscuro, sombras sutiles.
- **Oscuro:** fondos oscuros con matiz violeta, rosa pastel luminoso,
  superficies diferenciadas, texto claro, acentos suaves.
- **Tipografía:** display/body limpia con carácter; monoespaciada para detalles
  técnicos; licencias/rendimiento a validar (Q-032).
- **Textura/atmósfera:** paisaje suave, líneas técnicas y retícula discretas;
  sin neón intenso, glow excesivo, gradientes/partículas desmedidas ni
  glassmorphism.
- **Layout:** editorial, retícula clara, asimetría controlada, espacio de
  respiración; evitar exceso de tarjetas.
- **Iconografía:** lineal, consistente, accesible.
- **Tono:** profesional, técnico, creativo, cercano, sin grandilocuencia.
- **Coherencia:** portafolio y foro comparten lenguaje, tokens y componentes.

Tokens preliminares en
[VISUAL_DIRECTION.md](../01-ux-design/VISUAL_DIRECTION.md) y
[THEME_SPECIFICATION.md](../01-ux-design/THEME_SPECIFICATION.md); los
definitivos se implementan en F03.

## 15. Anti-patrones prohibidos

- Tutorial obligatorio o boot secuencial.
- Scroll hijacking, parallax agresivo o animaciones que causen mareo.
- Contenido esencial solo accesible por hover, arrastre, terminal o animación.
- Trayectoria que exige esperar animación de tipeo o abrir ventanas.
- Texto pequeño, bajo contraste o fuentes solo decorativas.
- Métricas, porcentajes, usuarios o actividad inventados; datos de mockup
  publicados como reales.
- Estética genérica de IA, neón intenso, glow/gradientes/partículas/
  glassmorphism excesivos.
- Exposición del email destino en cliente, `mailto:` u ofuscación.
- Autoplay de audio/vídeo.
- Popups, cookie walls innecesarias y modales al entrar.
- Cursores personalizados que rompen la usabilidad.
- Exceso de 3D/WebGL sin presupuesto.
- Estados que dependen solo del color.
- Ventanas que atrapan el foco o bloquean el scroll.
- Animaciones que no se pueden interrumpir.
- Referencias activas al Engineering Laboratory retirado.

## 16. Validación de UX

- Documental en F01: revisión de coherencia, mockups, accesibilidad
  especificada y enlaces; **no se ejecutaron pruebas con usuarios**.
- Cuando existan prototipos F02/F03: pruebas moderadas con 5–8 participantes de
  perfiles distintos (recruiter, ingeniería, no técnico, móvil/teclado).
- Tareas: encontrar trayectoria/proyectos/contacto, usar libros por teclado,
  activar tema y reduced motion, entender el monitor, probar contacto.
- Métricas: completitud, tiempo, errores, satisfacción (SUS o similar).
- Revisión con lector de pantalla, móvil real y desktop.
- Iterar antes de F05/F06/F07; no validar después de construir todo.

Detalle en
[DESIGN_VALIDATION_PLAN.md](../01-ux-design/DESIGN_VALIDATION_PLAN.md).

## 17. Decisiones pendientes

- Idioma(s) y estrategia i18n (Q-013).
- Rutas finales de detalle de proyecto (Q-036).
- Contenido real y validación de datos ilustrativos de mockups (Q-037).
- Tipo de acceso para `/login` y `/register` y proveedor OAuth (Q-006, Q-038).
- Nivel de interacción de la terminal narrativa y del monitor (FR-DESKTOP-005).
- Proveedor e implementación del contacto (Q-014).
- Tecnología de animación y 3D tras PoCs F02 (Q-010, Q-012, Q-030).
- Tokens y fuentes definitivos en F03 (Q-011, Q-032).
- Acción/iconos del header global (Q-039).
- Analítica y consentimiento (Q-015/Q-035).
- Licencia (Q-016).
- Contenido real disponible y capturas auténticas.
