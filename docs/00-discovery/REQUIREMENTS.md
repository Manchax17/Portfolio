# Requisitos

> **Revisión F00-R1:** requisitos actualizados conforme a la visión confirmada
> por el propietario (página única inmersiva, contacto en footer con email
> protegido, retirada del Engineering Laboratory y dirección visual pastel).
> Los IDs existentes se conservan; los retirados no se reutilizan.

## 1. Convenciones

- **ID:** `FR-<ÁREA>-NNN` para requisitos funcionales; `NFR-<ÁREA>-NNN` para no
  funcionales.
- **Prioridad MoSCoW:**
  - **Must:** necesario para el MVP o para la visión confirmada (se indica
    «visión» cuando corresponde a comunidad, posterior al MVP público).
  - **Should:** importante, previsto después del MVP inmediato.
  - **Could:** deseable, sujeto a tiempo y evidencia.
  - **Won't:** explícitamente fuera del alcance actual.
  - **Retirado:** requisito eliminado del producto; el ID se conserva solo como
    referencia histórica y no se reutiliza.
- **Fase:** fase del [roadmap](ROADMAP.md) en la que se implementa o verifica.
- **Criterio de aceptación:** condición observable y verificable. No se acepta
  «funciona» como criterio.
- Los requisitos Must del MVP se detallan en [MVP_SCOPE.md](MVP_SCOPE.md).
- Las decisiones confirmadas se registran en ADRs; las pendientes en
  [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## 2. Supuestos y restricciones globales

- El contenido profesional es estático y debe seguir disponible sin backend.
- La página de inicio es una experiencia continua con anclas; no se crean rutas
  independientes por sección sin justificación.
- El contacto vive en el footer; el email destino nunca se expone en cliente
  (ADR-0015).
- El Engineering Laboratory está retirado del producto y del roadmap activo
  (ADR-0013). Engineering Ambient se mantiene como capa ambiental sutil.
- La dirección visual confirmada es pastel rosa/lavanda/malva/marfil en claro y
  fondos violetas profundos en oscuro (ADR-0014); los tokens definitivos se
  validan en F03.
- El foro usa backend propio; no se delega a Giscus, GitHub Discussions ni BaaS.
- La comunidad se entrega después del lanzamiento del portafolio público, pero
  la primera integración fullstack (F10) no se retrasa por ella.
- No se introducen microservicios, CQRS, event sourcing, Redis ni brokers sin
  necesidad demostrable.
- No se instalan React, Svelte, Tailwind, GSAP, Three.js ni equivalentes sin
  justificación y autorización.
- No se inventan datos profesionales, métricas, usuarios, actividad ni
  resultados. Los datos de los mockups son ilustrativos.
- Las decisiones pendientes están en [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) y
  no se cierran unilateralmente.

---

## 3. Requisitos funcionales

### 3.1. Desktop Experience

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-DESKTOP-001 | **Navegación convencional.** Header, rail de secciones y footer dan acceso directo a todo el contenido esencial sin depender de la experiencia de escritorio. *Justificación:* reclutadores y visitantes no deben aprender una metáfora para encontrar información. | Must | F03, F05, F09 | Desde `/` se llega a Hero, Sobre mí/trayectoria, Proyectos, Tecnologías, Comunidad y contacto (footer/enlaces) en ≤2 clics o mediante anclas; funciona sin el JS de la experiencia; GitHub y LinkedIn están accesibles. | F05 |
| FR-DESKTOP-002 | **Experiencia de escritorio inmersiva acotada.** Monitor/PC visual dentro de «Sobre mí» con un entorno de escritorio inspirado en Linux: workspace bar, terminal narrativa, editor de texto/código, explorador de archivos, ventanas/paneles, wallpaper e indicadores activos, evaluados en F02. *Justificación:* es el diferenciador narrativo de la trayectoria, sin simular un sistema operativo. | Must | F03, F06 | La escena se integra en la página, no es un shell global; no hay boot ni SO emulado; los elementos evaluados son acotados y documentados; la trayectoria es legible sin interactuar con ventanas ni terminal. | F05 |
| FR-DESKTOP-003 | **Deep links y estado.** Anclas y URLs que representen secciones, página/proyecto del libro y estados relevantes, restaurables al recargar o compartir. *Justificación:* mejora usabilidad, SEO y soporte; evita estados solo en memoria. | Should | F05, F06, F07 | Una URL con ancla/página/estado relevantes restaura la vista; enlaces compartidos funcionan; un estado inválido cae a un fallback seguro y legible. | F05–F07 |
| FR-DESKTOP-004 | **Alternativa responsive y accesible.** En móvil/tablet, teclado, movimiento reducido o sin JS, la experiencia se degrada a una trayectoria apilada/estática completa. *Justificación:* la mayoría del tráfico y la evaluación inicial ocurren en móvil. | Must | F05 | A 360 px no hay scroll horizontal; todo el contenido es accesible; acciones táctiles ≥44 px; la alternativa muestra la misma trayectoria que la escena de escritorio. | F05 |
| FR-DESKTOP-005 | **Terminal narrativa acotada.** La terminal, si existe interacción, es narrativa y limitada a `whoami`, `cat trayectoria.md` y `ls projects/`, con texto/resultado definido por contenido. *Justificación:* refuerza la identidad técnica sin convertirse en shell real ni superficie de riesgo. | Could | F05, F06 | No existe ejecución de shell, comandos arbitrarios ni entrada libre; la trayectoria y los proyectos se leen sin escribir comandos ni esperar animación de tipeo; funciona por teclado y tiene alternativa textual. | F05/F06 |
| FR-DESKTOP-006 | **Menús contextuales.** Acciones secundarias con equivalentes de teclado. *Justificación:* completaría la metáfora clásica, pero no pertenece a la experiencia acotada confirmada. | Won't (MVP) | F05 | No requerido en la visión actual. Si un PoC futuro lo justifica: cada acción tiene teclado/equivalente visible, Escape cierra y el foco vuelve al origen. | F05+ |
| FR-DESKTOP-007 | **Tutorial opcional.** Guía dismissible solo si las pruebas de usabilidad la justifican. *Justificación:* evita imponer un onboarding largo; la necesidad debe demostrarse. | Won't (MVP) | F01, F05 | Si se implementa: se puede omitir, no bloquea, persiste la preferencia y no es la única forma de aprender a navegar. | F05+ |
| FR-DESKTOP-008 | **Secuencia inmersiva A→D ligada al scroll nativo.** A: Hero; B: monitor descubierto; C: acercamiento a pantalla; D: escritorio revela la trayectoria; transición a Project Book. *Justificación:* conecta narrativa y contenido profesional sin convertir el scroll en una presentación obligatoria. | Must | F02, F03, F06 | Rueda, touch, barra nativa y PageUp/Down funcionan sin secuestro; la secuencia progresa y retrocede de forma reversible e interrumpible; enlaces directos muestran el estado correcto; no bloquea lectura ni foco; no hay long tasks >50 ms atribuibles a la narrativa. | F05/F06 |
| FR-DESKTOP-009 | **Alternativa directa de trayectoria.** Trayectoria completa en HTML semántico (formación, experiencia, enfoque, intereses y enlaces) disponible sin animación, sin tipeo y sin monitor. *Justificación:* accesibilidad, móvil, reducción de movimiento y lectura rápida. | Must | F05/F06 | El contenido de trayectoria es legible de inmediato con JS desactivado, `prefers-reduced-motion`, teclado y móvil; coincide con los datos de la escena; dispone de skip link/enlaces directos. | F05/F06 |

### 3.2. Experiencia continua, Hero y portada

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-HOME-001 | **Estructura de la página de inicio.** Orden de secciones: 1) Hero, 2) Sobre mí/trayectoria mediante Desktop Experience, 3) Project Book, 4) Technology Book, 5) Comunidad/discusiones destacadas, 6) Contacto integrado en footer. *Justificación:* concentra la información esencial en una experiencia continua y predecible. | Must | F03, F05–F07 | El orden del DOM coincide con el orden confirmado; cada sección tiene ancla estable y navegación directa; no hay rutas separadas por sección sin justificación; la sección de comunidad degrada sin backend; el contacto está en el footer. | F05–F07 |
| FR-HERO-001 | **Hero de portada.** Nombre completo «Diego Alejandro Contreras» como máxima jerarquía tipográfica, alias «Manchax17», descripción profesional breve, enlaces GitHub/LinkedIn, acceso a proyectos y contacto, navegación principal y selector de tema. *Justificación:* primera impresión clara y reclutamiento rápido sin sobrecargar la primera pantalla. | Must | F03, F05, F09 | El nombre es el elemento tipográfico dominante; el alias y la descripción son legibles; GitHub y LinkedIn apuntan a las URLs confirmadas; hay acceso visible a proyectos y contacto; el selector de tema es accesible; en móvil no hay desbordamiento ni exceso de bloques; no se publican datos no validados. | F05 |
| FR-HOME-002 | **Sección de comunidad en portada.** Muestra discusiones recientes/destacadas, comentarios/actividad y enlaces a discusiones individuales, con botón a `/community` cuando existan datos reales; usa la misma API/datos que el foro, sin comentarios duplicados. *Justificación:* acerca la comunidad al visitante sin acoplar el portafolio a su disponibilidad. | Must (visión) | F03, F12 | Con backend y datos reales muestra contenido real y enlaces correctos; sin datos/backend muestra estado vacío/fallback estático sin usuarios, métricas ni actividad inventados; el portafolio y sus enlaces siguen operativos si el foro cae; el botón al foro completo aparece cuando aporta. | F12 |
| FR-STORY-001 | **Narrativa continua y editorial.** Secciones editoriales con revelación progresiva y transiciones vinculadas al desplazamiento natural, desde el Hero hasta el contacto en footer. *Justificación:* presenta trayectoria, proyectos y tecnologías como un relato coherente, no como una lista de tarjetas. | Must | F03, F06 | El contenido es legible sin animación; hay jerarquía editorial clara; las transiciones no bloquean la lectura ni el scroll; la narrativa cubre la secuencia Hero→Desktop→Books→Comunidad/footer. | F06 |
| FR-STORY-002 | **Scroll nativo.** No se secuestra ni se reemplaza el desplazamiento del navegador. *Justificación:* accesibilidad, compatibilidad y control del usuario. | Must | F06 | Rueda, touch, barra, PageDown/PageUp, espacio y anclas funcionan; no se usa `preventDefault` para secuestrar el scroll. | F06 |
| FR-STORY-003 | **Divulgación progresiva con escape.** Resumen siempre visible, detalles bajo demanda y enlaces para saltar. *Justificación:* evita obligar a recorrer toda la narrativa o esperar una animación para obtener un dato. | Must | F06 | Hay skip links; cada sección tiene resumen; ningún dato esencial depende de completar una animación, un tipeo o abrir una ventana. | F06 |
| FR-STORY-004 | **Movimiento reducido.** La narrativa y la experiencia de escritorio se adaptan a `prefers-reduced-motion`. *Justificación:* requisito de accesibilidad y confort. | Must | F03, F06 | Con movimiento reducido no hay parallax, autoplay, tipeo animado ni desplazamientos animados; todo el contenido queda visible en estados estáticos o instantáneos. | F06 |
| FR-STORY-005 | **Acceso directo.** Enlaces profundos a secciones, proyectos, tecnologías y páginas del libro. *Justificación:* permite a un reclutador o ingeniero ir directo a lo que necesita. | Must | F06, F07 | Cada sección tiene ancla; cada proyecto/página de libro tiene enlace directo; se puede llegar sin recorrer secciones previas; el foco y el scroll aterrizan correctamente. | F06/F07 |

### 3.3. Interactive Book Experience

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-BOOK-001 | **Project Book exclusivo de proyectos.** Proyectos en páginas/dobles páginas editoriales, con orden de relevancia configurable; referencia de doble página: presentación + capturas/evidencias. *Justificación:* ofrece una alternativa creativa al carrusel y convierte proyectos en casos de estudio. | Must | F03, F07, F09 | El orden proviene de la fuente de contenido; todos los proyectos son accesibles; cada página muestra contenido validado; la doble página de referencia incluye descripción y capturas/evidencias reales; el libro no se usa para otras secciones. | F07 |
| FR-BOOK-002 | **Navegación de páginas.** Controles anterior/siguiente, indicador de página, índice/selector, teclado y gesto táctil, con foco gestionado. *Justificación:* el libro debe ser operable sin ratón y sin gestos exclusivos. | Must | F07 | Botones anterior/siguiente con etiquetas; indicador de página; índice/selector; flechas/Home/End y PageUp/PageDown según corresponda; swipe táctil; el foco no queda atrapado; hay anuncio accesible de cambio de página. | F07 |
| FR-BOOK-003 | **Índice y vista de lista.** Alternativa al libro para acceso rápido. *Justificación:* no todos los usuarios quieren o pueden usar la metáfora del libro. | Must | F07 | Un toggle muestra índice/lista con los mismos datos y enlaces; funciona por teclado; en móvil/reduced motion es una alternativa completa. | F07 |
| FR-BOOK-004 | **Ficha de proyecto completa.** Nombre, descripción, problema, tecnologías, responsabilidades, decisiones técnicas, resultados verificables, enlaces a repositorio/demo y capturas reales. *Justificación:* convierte el portafolio en casos de estudio defendibles en entrevistas. | Must | F09 | Todos los campos obligatorios están validados; los resultados tienen evidencia; los enlaces son verificables; las capturas son reales o se documenta su ausencia; no hay métricas inventadas. | F09 |
| FR-BOOK-005 | **Technology Book.** Segundo libro interactivo con categorías: Lenguajes, Frameworks, Bases de datos, Infraestructura, Herramientas, Sistemas operativos y Tecnologías de ingeniería; cada tecnología enlaza a proyectos reales donde se evidencie. *Justificación:* presenta el stack con contexto y evidencia, sin niveles arbitrarios. | Must | F03, F07, F09 | Las siete categorías existen y son navegables; cada tecnología muestra descripción y enlaces a proyectos reales (o justificación aprobada); no hay porcentajes ni niveles arbitrarios; comparte principios/motor con el Project Book cuando sea viable; tiene páginas, índice y alternativa accesible. | F07/F09 |
| FR-BOOK-006 | **Sin porcentajes arbitrarios.** No se usan barras, porcentajes ni «niveles» de dominio. *Justificación:* los porcentajes no son evidencia y suelen ser engañosos. | Must | F07, F09 | No existe ningún indicador porcentual o nivel arbitrario de habilidad; la evidencia enlaza a proyectos, repositorios o artefactos reales. | F07/F09 |
| FR-BOOK-007 | **Adaptación móvil, teclado, movimiento reducido y deep link.** *Justificación:* el libro no puede ser una experiencia exclusiva de escritorio. | Must | F07 | En móvil se usa una página por vista sin scroll horizontal; con movimiento reducido no hay animación 3D de página; cada página/proyecto tiene URL o ancla directa; foco visible y retorno correcto. | F07 |
| FR-BOOK-008 | **Capturas y evidencias reales.** Las capturas de proyectos deben ser reales y verificables; si faltan, se documenta el asset pendiente y se muestra un estado honesto o se omite, nunca una captura ficticia. *Justificación:* integridad profesional y credibilidad. | Must | F09 | Cada captura publicada corresponde a un proyecto real; tiene texto alternativo y dimensiones/optimización; el inventario de assets faltantes está documentado; no se usan placeholders generados como capturas reales. | F09 |
| FR-BOOK-009 | **Motor de libro compartido.** Project Book y Technology Book comparten principios de navegación, estado, accesibilidad y, cuando sea viable, motor común. *Justificación:* consistencia, menos duplicación y menor coste de mantenimiento. | Should | F02, F07 | Existe una base/contrato común si el PoC lo confirma viable; ambas experiencias comparten controles, atajos, estados y fallback accesible; la decisión técnica se documenta en F02/F03. | F07 |

### 3.4. Engineering Ambient

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-AMBIENT-001 | **Capa ambiental sutil coherente con la identidad pastel.** Fondos/atmósferas discretas inspiradas en paisaje, trazos técnicos, circuitos/grafos/retícula con estética pastel, estáticas o animadas según contexto; no debe confundirse con el Engineering Laboratory (retirado). *Justificación:* refuerza la identidad visual sin competir con el contenido. | Should | F03, F08 | Al menos dos variantes sutiles aprobadas tras F02; se pueden desactivar; no cubren texto ni controles y no introducen ruido visual; funcionan en claro y oscuro. | F08 |
| FR-AMBIENT-002 | **No interactiva.** La capa no intercepta puntero, foco ni scroll. *Justificación:* evita frustración y problemas de accesibilidad. | Must | F08 | `pointer-events: none`, `aria-hidden="true"`, sin elementos enfocables; el scroll no cambia. | F08 |
| FR-AMBIENT-003 | **Tiers por capacidad.** Selección de complejidad según dispositivo, datos y preferencias. *Justificación:* no todos los dispositivos pueden sostener animaciones costosas. | Must | F08 | Se detectan `prefers-reduced-motion`, `saveData`, memoria/núcleos cuando estén disponibles; hay fallback estático. | F08 |
| FR-AMBIENT-004 | **Pausa fuera de pantalla y en pestaña oculta.** *Justificación:* reduce CPU/GPU y consumo de batería. | Must | F08 | `IntersectionObserver` y `visibilitychange` detienen el loop; no hay `requestAnimationFrame` cuando no se ve. | F08 |
| FR-AMBIENT-005 | **Desactivación manual persistente.** *Justificación:* el usuario debe poder reducir estímulos y consumo. | Must | F08 | Control accesible; preferencia persistida; respeta el valor del sistema por defecto. | F08 |
| FR-AMBIENT-006 | **Movimiento reducido.** *Justificación:* accesibilidad y confort visual. | Must | F03, F08 | Con movimiento reducido se muestra una versión estática o de opacidad mínima; no hay animación continua. | F08 |
| FR-AMBIENT-007 | **Carga diferida y sin CLS.** *Justificación:* la capa no puede bloquear el contenido ni provocar saltos. | Must | F08 | Se inicializa después del LCP o en idle; el contenedor tiene tamaño fijo; CLS atribuible = 0. | F08 |
| FR-AMBIENT-008 | **Temas claro/oscuro y bajo coste.** La capa se adapta a ambos temas sin neón, glow excesivo, gradientes o partículas desmedidas; mantiene bajo consumo de CPU/GPU y no compite con la ilustración/atmósfera de las secciones. *Justificación:* coherencia visual y rendimiento sostenible. | Must (si se implementa) | F03, F08 | Variante clara y oscura aprobadas; sin efectos prohibidos en ADR-0014; CPU/GPU dentro del presupuesto en gama media; no bloquea interacción ni carga. | F08 |

### 3.5. Motion Design System

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-MOTION-001 | **Motion tokens.** Duraciones, curvas, distancias y escalas centralizadas. *Justificación:* el movimiento debe ser un sistema coherente, no efectos aislados. | Must | F03 | Tokens documentados y usados por los componentes; no hay valores mágicos dispersos. | F03 |
| FR-MOTION-002 | **Estados de interacción.** Hover, focus, active, disabled, loading, success y error. *Justificación:* retroalimentación consistente y accesible. | Must | F03, F05 | Cada estado tiene definición visual y de movimiento; el foco es visible; no depende solo del color. | F03/F05 |
| FR-MOTION-003 | **Reversible e interrumpible.** Las animaciones pueden cancelarse o invertirse sin saltos. *Justificación:* el usuario debe mantener el control. | Must | F03–F08 | Interrumpir una apertura/cierre/cambio de página/secuencia deja un estado consistente; no hay bloqueos ni colas infinitas. | F03–F08 |
| FR-MOTION-004 | **Transiciones de monitor, páginas, libros y tema.** *Justificación:* coherencia entre contextos. | Should | F05–F08 | La secuencia del monitor, apertura de libros, cambio de página y tema usan tokens; hay fallback con movimiento reducido; ninguna transición bloquea navegación o foco. | F05–F08 |
| FR-MOTION-005 | **Auditoría y depuración.** Modo de desarrollo para ralentizar y revisar movimiento. *Justificación:* facilita QA y detección de regresiones. | Could | F03 | Un flag de desarrollo aplica una escala de tiempo; existe checklist de auditoría. | F03 |

### 3.6. Design System

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-DESIGN-001 | **Design tokens.** Color, tipografía, espaciado, bordes, radios, sombras, elevación, iconografía, breakpoints y movimiento. *Justificación:* base para consistencia y temas. | Must | F03 | Existe una fuente única de tokens documentada; los componentes la consumen. | F03 |
| FR-DESIGN-002 | **Temas claro/oscuro/sistema.** Detección automática, selección manual y persistencia. *Justificación:* preferencia del usuario y accesibilidad. | Must | F03 | El tema inicial respeta el sistema; el cambio manual persiste; no hay flash de tema incorrecto; el selector es accesible desde la navegación. | F03 |
| FR-DESIGN-003 | **Colores semánticos y contraste.** *Justificación:* evita decisiones ad hoc y garantiza legibilidad. | Must | F03 | Texto normal ≥4.5:1; texto grande/UI ≥3:1; ambos temas cumplen; el contenido sobre fondos escénicos usa velos/superficies que garantizan contraste. | F03 |
| FR-DESIGN-004 | **Iconografía consistente.** *Justificación:* claridad y coherencia visual. | Should | F03 | Set único, SVG optimizado, etiquetas accesibles cuando corresponde; iconos decorativos ocultos a lectores. | F03 |
| FR-DESIGN-005 | **Extensibilidad de temas.** *Justificación:* permite temas personalizados futuros sin reescribir componentes. | Could | F03 | Un contrato de tokens permite añadir un tema sin cambios de componentes. | F03 |
| FR-DESIGN-006 | **Dirección visual confirmada.** Paleta pastel rosa/lavanda/malva/blanco marfil en claro; fondos oscuros con matiz violeta, rosa pastel y superficies diferenciadas en oscuro; tipografía limpia y detalles técnicos monoespaciados; evitar estética genérica de IA, neón intenso, glow/gradientes/partículas/glassmorphism excesivos. *Justificación:* decisión del propietario (ADR-0014). | Must | F01, F03 | Los tokens y componentes reflejan la dirección en ambos temas; no hay desviaciones de neón/glow/glassmorphism no justificadas; claro y oscuro se perciben como el mismo producto; revisión visual del propietario. | F03 |
| FR-DESIGN-007 | **Coherencia portafolio↔foro.** Portada y `/community` comparten tokens, tipografía, componentes base, patrones de header/footer y treatment de temas. *Justificación:* el foro es parte del mismo producto, no una aplicación ajena. | Must | F03, F12 | Existen primitivas compartidas para header/footer, botones, campos, chips, tarjetas, foco y estados; ambos temas son coherentes en `/` y `/community`; diferencias solo justificadas por contexto. | F03/F12 |

### 3.7. Contenido profesional

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-CONTENT-001 | **Fuente centralizada.** Un único origen estructurado para Astro y el generador SVG. *Justificación:* evita duplicación y desincronización. | Must | F09 | Astro y el generador leen la misma fuente; no hay copias manuales de los mismos datos. | F09 |
| FR-CONTENT-002 | **Validación en build.** Esquema y validación de campos. *Justificación:* detecta errores antes de publicar. | Must | F09 | Un campo inválido o faltante falla el build con un mensaje claro. | F09 |
| FR-CONTENT-003 | **Cobertura de contenido.** Perfil, formación, experiencia, proyectos, tecnologías, certificaciones (solo si existen), publicaciones (solo si existen), CV si está disponible, enlaces y datos de contacto público. *Justificación:* cubre las necesidades de las audiencias. | Must | F09 | Todas las secciones tienen modelo y datos aprobados; campos opcionales declarados; el email destino del contacto no forma parte del contenido público; enlaces GitHub/LinkedIn confirmados. | F09 |
| FR-CONTENT-004 | **Ficha de proyecto completa.** Orden/relevancia, tecnologías, problema, arquitectura, responsabilidades, decisiones técnicas, resultados verificables, evidencias/capturas y enlaces. *Justificación:* sostiene casos de estudio y entrevistas. | Must | F09 | El esquema valida los campos; los proyectos publicados los cumplen; cumple FR-BOOK-004. | F09 |
| FR-CONTENT-005 | **Sin datos inventados.** *Justificación:* integridad profesional y credibilidad. | Must | F09 | El propietario revisa y aprueba cada dato; no se publican placeholders, usuarios, métricas ni actividad de mockups como reales. | F09 |
| FR-CONTENT-006 | **Disponibilidad estática.** El contenido esencial no depende del backend. *Justificación:* degradación controlada y SEO. | Must | F09 | El sitio compila y muestra el contenido con el backend apagado; la sección de comunidad muestra fallback sin inventar datos. | F09 |
| FR-CONTENT-007 | **Preparación i18n ES+EN desde el diseño.** Modelo capaz de soportar español e inglés en navegación, metadatos y componentes. *Justificación:* decisión del propietario (F02-A): ambos idiomas aprobados desde el diseño, con capacidades nativas de Astro antes de añadir dependencias. | Could | F01, F09 | El modelo admite locale; las cadenas de UI no están rígidas en componentes; la composición admite textos ES/EN sin romper jerarquía (validado preliminarmente en F02-A; sistema definitivo en F03/F09). | F01/F09 |
| FR-CONTENT-008 | **Identidad profesional confirmada.** Nombre «Diego Alejandro Contreras», alias «Manchax17», GitHub `https://github.com/Manchax17` y LinkedIn `https://www.linkedin.com/in/diego-contreras-652aa61b7/`; sin otras redes sin aprobación; sin email personal público; README de perfil solo preliminar y sujeto a confirmación del propietario. *Justificación:* datos confirmados explícitamente y control de exposición. | Must | F09, F15/F16 | El sitio y el generador usan exactamente esos datos; no aparecen otras redes ni email público; no se publican experiencia, certificaciones, skills, métricas, resultados o publicaciones no aprobados; el README de perfil no se publica sin validación. | F09 |

### 3.8. Comunidad y foro

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-COMMUNITY-001 | **Backend propio.** El foro se implementa con Spring Boot. *Justificación:* demuestra ingeniería backend real y evita dependencias de BaaS. | Must (visión) | F10, F11 | No hay Giscus/GitHub Discussions/BaaS; los endpoints viven bajo `/api/v1/community`. | F12 |
| FR-COMMUNITY-002 | **Usuarios, autenticación y roles.** Registro/login/logout, verificación y roles; lectura pública sin autenticación; participación requiere autenticación. *Justificación:* base de autorización y moderación con baja fricción para leer. | Must (visión) | F11 | Leer discusiones públicas funciona sin sesión; crear/comentar/reaccionar exige sesión; roles aplicados; sesión segura; `/login` y `/register` operativas según proveedor decidido (Q-006). | F11 |
| FR-COMMUNITY-003 | **Categorías, etiquetas, publicaciones, comentarios y respuestas.** *Justificación:* núcleo de discusión técnica. | Must (visión) | F12 | CRUD autorizado; paginación; contenido sanitizado; respuestas anidadas; los datos y comentarios son los mismos que consume la sección de portada, sin duplicación. | F12 |
| FR-COMMUNITY-004 | **Reacciones.** *Justificación:* señal ligera de interés sin ruido. | Should | F12 | Una reacción por usuario/objeto; toggle; conteos consistentes. | F12 |
| FR-COMMUNITY-005 | **Búsqueda.** *Justificación:* el contenido debe ser descubrible. | Should | F12 | Búsqueda por título/cuerpo/etiqueta; paginada; sin inyección; accesible por teclado. | F12 |
| FR-COMMUNITY-006 | **Reportes y moderación.** *Justificación:* protege a la comunidad y la calidad del contenido. | Must (visión) | F13 | Cualquier miembro reporta; moderador oculta/restaura con motivo; queda auditoría. | F13 |
| FR-COMMUNITY-007 | **Notificaciones.** *Justificación:* facilita el seguimiento de conversaciones. | Could | F13 | In-app con leídas/no leídas; opt-out; sin spam. | F13 |
| FR-COMMUNITY-008 | **Administración y auditoría.** *Justificación:* operación y trazabilidad. | Must (visión) | F13 | Panel/API admin con control de rol; acciones auditadas. | F13 |
| FR-COMMUNITY-009 | **Discusiones vinculadas.** *Justificación:* conecta comunidad con proyectos y publicaciones reales. | Should | F12 | Un post puede vincularse a un proyecto o publicación real; el recurso puede mostrar backlinks; no existen vínculos a laboratorio/experimentos. | F12 |
| FR-COMMUNITY-010 | **Antispam, rate limiting y privacidad.** *Justificación:* protege disponibilidad, usuarios y cumplimiento. | Must (visión) | F11–F13 | Límites por IP/usuario; controles antispam; exportación/eliminación de cuenta; retención documentada. | F11–F13 |
| FR-COMMUNITY-011 | **Vista independiente `/community` y rutas propuestas.** Rutas propuestas: `/community`, `/community/t/[slug]`, `/login`, `/register`; perfil, recuperación, edición y moderación se evalúan más adelante. *Justificación:* la comunidad necesita una experiencia dedicada sin duplicar la sección de portada. | Must (visión) | F03, F11, F12 | `/community` es una vista independiente y accesible desde navegación/footer y portada; lectura pública sin login; participación redirige o abre login/registro; si el backend falla, `/community` muestra estado de error claro y el portafolio no se degrada; las vistas no cubiertas por mockups se especifican antes de implementarse. | F12 |

### 3.9. Engineering Laboratory (retirado)

> **Estado:** retirado del producto en F00-R1 (ADR-0013). La fase F14 queda
> cancelada y no forma parte del roadmap activo. Los IDs se conservan como
> referencia histórica y **no se reutilizarán**.

| ID | Requisito histórico | Estado | Motivo |
| --- | --- | --- | --- |
| FR-LAB-001 | Espacio de laboratorio con ruta e índice de demostraciones técnicas | Retirado — fuera de alcance | El propietario retiró Engineering Laboratory del producto; no se planifica ruta ni demo. |
| FR-LAB-002 | Al menos una demo interactiva determinista | Retirado — fuera de alcance | Dependía de F14 cancelada. |
| FR-LAB-003 | Fallback accesible de demos | Retirado — fuera de alcance | Sin laboratorio ni demos activas. |

No existen dependencias activas de otros requisitos hacia FR-LAB ni hacia F14.

### 3.10. Integración con GitHub

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-GITHUB-001 | **Generador SVG.** Recursos generados desde datos y tokens compartidos. *Justificación:* mantiene coherencia entre sitio y perfil. | Should | F09, F15 | El generador lee la fuente central; no hay datos duplicados a mano; usa los tokens aprobados en F03. | F15 |
| FR-GITHUB-002 | **Variantes clara y oscura.** *Justificación:* GitHub admite ambos temas y debe ser coherente con la dirección pastel/violeta. | Should | F15 | Ambas variantes existen, comparten datos y cumplen contraste. | F15 |
| FR-GITHUB-003 | **Conjunto de recursos.** Banner, presentación, tecnologías, proyectos, estadísticas verificables (solo si se aprueban) y diagramas. *Justificación:* perfil visual y profesional. | Could | F15 | Los recursos priorizados se generan y validan; los datos no verificados se omiten; el README de perfil preliminar requiere aprobación del propietario antes de publicar. | F15 |
| FR-GITHUB-004 | **GitHub Actions.** Validar datos, generar recursos, actualizar README y publicar SVG. *Justificación:* automatización reproducible. | Should | F16 | Workflow manual/programado; logs claros; fallo seguro. | F16 |
| FR-GITHUB-005 | **Permisos mínimos.** Tokens de granularidad fina o GitHub App. *Justificación:* seguridad de la cadena de suministro. | Must | F16 | Scopes mínimos; secretos enmascarados; rotación documentada. | F16 |
| FR-GITHUB-006 | **Salida reproducible.** *Justificación:* evita diffs ruidosos y facilita auditoría. | Should | F15, F16 | Misma entrada → mismo SVG; versiones fijadas; diff estable. | F15/F16 |
| FR-GITHUB-007 | **Repositorio de perfil intacto en Fase 00.** *Justificación:* restricción explícita del proyecto. | Must | F00 | No hay cambios en `Manchax17/Manchax17` durante la fase; su README solo es referencia preliminar pendiente de confirmación. | F00 |

### 3.11. Plataforma e integración

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-PLATFORM-001 | **Monorepo único.** Backend y frontend en un solo repositorio Git, sin repos anidados. *Justificación:* simplifica coordinación y trazabilidad. | Must | F00 | Un solo `.git`; `backend/` y `frontend/` versionados. | F00 |
| FR-PLATFORM-002 | **Documentación operativa raíz.** README, AGENTS y docs de descubrimiento/F01. *Justificación:* continuidad y colaboración. | Must | F00/F01 | Los archivos existen y describen el estado real; mockups y specs enlazados relativamente. | F00/F01 |
| FR-PLATFORM-003 | **Orquestación local.** Un comando levanta frontend, backend y PostgreSQL. *Justificación:* reduce fricción y errores de entorno. | Must | F04 | `docker compose up` o comando documentado levanta el stack; health checks. | F04 |
| FR-PLATFORM-004 | **Configuración por entorno.** Variables y perfiles, sin secretos versionados. *Justificación:* separación dev/test/prod. | Must | F04 | `.env.example`; perfiles; el arranque falla claro si falta configuración; ninguna variable pública contiene el email destino. | F04 |
| FR-PLATFORM-005 | **Cliente API con fallback.** Cliente tipado, timeouts, errores y contenido estático de respaldo. *Justificación:* el sitio no debe romperse si el backend falla. | Must | F10 | Con backend apagado, el contenido esencial sigue visible; la sección de comunidad muestra fallback; el contacto no depende del foro; hay estados de error/retry. | F10 |
| FR-PLATFORM-006 | **Same-origin o CORS decidido.** Estrategia documentada para cookies y CSRF. *Justificación:* afecta seguridad y despliegue. | Must | F04, F17 | ADR con decisión; configuración dev/prod coherente; cookies seguras. | F04/F17 |
| FR-PLATFORM-007 | **Health, OpenAPI y versionado.** `/actuator/health`, `/api/v1`, contrato OpenAPI. *Justificación:* operabilidad y contratos claros. | Must | F10 | Health responde; API versionada; OpenAPI generado y validado. | F10 |
| FR-PLATFORM-008 | **CI/CD.** Build, tests, lint, typecheck y despliegue con gates. *Justificación:* evita regresiones y despliegues manuales. | Must | F04, F17 | GitHub Actions verde; despliegue solo tras gates; rollback documentado. | F04/F17 |
| FR-PLATFORM-009 | **Lanzamiento independiente del portafolio y la comunidad.** El portafolio público puede lanzarse sin comunidad operativa; la primera integración fullstack (F10) no espera a F11–F13; el contacto no depende de la disponibilidad del foro. *Justificación:* reduce riesgo de bloqueo mutuo y entrega valor antes. | Must | F04, F10, F17 | Checklist de release separa portafolio MVP y comunidad; el sitio público funciona con comunidad caída/no entregada; F10 se integra antes de F11–F13; el canal de contacto seleccionado no depende del foro. | F17 |

### 3.12. Contacto

> La ubicación y la privacidad del email están confirmadas por el propietario
> (ADR-0015). El proveedor concreto (Netlify Forms o endpoint propio Spring
> Boot) permanece abierto en Q-014 y no se decide unilateralmente.

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| FR-CONTACT-001 | **Contacto integrado en footer.** Footer con identidad, enlaces de navegación, GitHub, LinkedIn, acceso a contacto por email y enlaces legales cuando aplique; formulario compacto, diálogo o equivalente. *Justificación:* contacto accesible sin sección extensa ni ruta dedicada. | Must | F03, F05, F09, F10 | No existe una sección extensa de contacto independiente; el footer aparece en portada y comunidad; ofrece acceso visible y operable a contacto, GitHub, LinkedIn, navegación e identidad; enlace legal cuando aplique; en móvil y teclado es usable. | F05/F09/F10 |
| FR-CONTACT-002 | **Email destino nunca expuesto.** El email destino no puede aparecer en HTML, JS, JSON público, `mailto:`, metadatos, assets, variables de entorno públicas ni código fuente publicado; la ofuscación Base64/CSS/JS no es suficiente. *Justificación:* requisito obligatorio de privacidad y antifraude. | Must | F10, F17 | Auditoría de artefactos publicados, red, repositorio y variables públicas sin dirección ni `mailto:`; solo se usa endpoint opaco de proveedor o backend que reenvía server-side; la dirección vive como secreto de servidor/proveedor. | F10/F17 |
| FR-CONTACT-003 | **Formulario/contacto con validación, antispam, accesibilidad y estados.** Validación de campos, honeypot y rate limiting/antispam, aviso de privacidad, estados de carga/confirmación/error, accesible por teclado y lector, disponible aunque el foro esté caído. *Justificación:* contacto fiable sin abuso ni exclusión. | Must | F10, F17 | Según proveedor aprobado: validación cliente/servidor, honeypot, rate limiting documentado, mensajes de error asociados a campos, foco y anuncios accesibles, confirmación y error claros; funciona con foro no disponible; datos tratados conforme a privacidad. | F10/F17 |

---

## 4. Requisitos no funcionales

### 4.1. Accesibilidad

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| NFR-A11Y-001 | **WCAG 2.2 AA.** *Justificación:* requisito transversal y legal. | Must | F03–F18 | Auditoría automatizada y manual sin incidencias críticas; checklist AA documentada. | F03–F18 |
| NFR-A11Y-002 | **Teclado y foco.** *Justificación:* operabilidad sin ratón. | Must | F05–F08 | Todo interactivo es alcanzable; foco visible; sin trampas; skip links; orden lógico en home, libros, contacto y foro. | F05–F08 |
| NFR-A11Y-003 | **Contraste.** *Justificación:* legibilidad. | Must | F03 | Texto ≥4.5:1; grande/UI ≥3:1; ambos temas; fondos escénicos con velo/superficie que garantice contraste. | F03 |
| NFR-A11Y-004 | **Movimiento reducido.** *Justificación:* confort y seguridad. | Must | F03–F08 | Todas las animaciones respetan la preferencia; sin autoplay; secuencia del monitor y libros en estado estático/instantáneo. | F03–F08 |
| NFR-A11Y-005 | **Contenido no bloqueado.** *Justificación:* la experiencia inmersiva/3D/foro no puede impedir el acceso. | Must | F05–F10 | Con JS desactivado, movimiento reducido, ambiente apagado, contacto con error o backend caído, el contenido esencial es usable; trayectoria legible sin esperar animación/tipeo; libros con lista/índice; comunidad con fallback. | F05–F10 |

### 4.2. Rendimiento

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| NFR-PERF-001 | **Lighthouse ≥95.** Performance y Accessibility en móvil. *Justificación:* objetivo aspiracional verificable. | Must | F04, F18 | Lighthouse CI ≥95 en rutas clave, condiciones documentadas. | F18 |
| NFR-PERF-002 | **Core Web Vitals.** LCP ≤1.5 s, INP ≤100 ms, CLS ≤0.05. *Justificación:* experiencia real. | Must | F18 | Medición p75 en laboratorio de rendimiento y RUM cuando exista; tendencia estable. | F18 |
| NFR-PERF-003 | **Presupuestos.** JS, CSS, imágenes, fuentes y recursos gráficos. *Justificación:* evita degradación silenciosa. | Must | F04, F18 | Los límites de [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md) se verifican en CI. | F04/F18 |
| NFR-PERF-004 | **60 FPS.** Animaciones principales en dispositivos compatibles. *Justificación:* fluidez percibida. | Should | F08 | Traces sin long tasks >50 ms en rutas críticas; frame budget respetado. | F08 |
| NFR-PERF-005 | **Laboratorio de rendimiento vs RUM.** *Justificación:* las métricas de laboratorio no representan a todos los usuarios. | Must | F18 | Se reportan por separado; condiciones y dispositivos documentados. | F18 |

### 4.3. Seguridad y privacidad

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| NFR-SEC-001 | **Modelo de amenazas y OWASP.** *Justificación:* prioriza controles según riesgo real. | Must | F00, F18 | Documento con activos, actores, límites y controles; revisión periódica. | F00/F18 |
| NFR-SEC-002 | **Autenticación y sesión seguras.** OAuth2/OIDC, cookies HttpOnly/Secure/SameSite, rotación y logout. *Justificación:* protege cuentas y comunidad. | Must | F11 | Configuración verificada; sesión revocable; no hay tokens en localStorage. | F11 |
| NFR-SEC-003 | **Validación y encoding.** Bean Validation, parametrización y escape de salida. *Justificación:* evita inyección y XSS. | Must | F10–F12 | Entradas inválidas rechazadas; UGC no se renderiza como HTML crudo; pruebas de XSS/SQLi. | F10–F12 |
| NFR-SEC-004 | **CSRF, CORS y cabeceras.** *Justificación:* protege sesiones y origen. | Must | F11, F17 | CSRF token; allowlist CORS; CSP/HSTS/XCTO/frame-ancestors. | F11/F17 |
| NFR-SEC-005 | **Gestión de secretos.** *Justificación:* evita filtraciones. | Must | F04, F17 | Sin secretos en repo; gestor/entorno; rotación; escaneo. | F04/F17 |
| NFR-SEC-006 | **Dependencias.** *Justificación:* cadena de suministro. | Must | F04, F18 | Escaneo; sin críticas/altas conocidas al desplegar; política de actualización. | F04/F18 |
| NFR-SEC-007 | **Privacidad y retención.** *Justificación:* datos de usuarios, contacto y cumplimiento. | Must | F11–F13, F10 | Política de privacidad; exportación/eliminación; retención de datos del foro y de contacto; logs redactados. | F11–F13/F17 |
| NFR-SEC-008 | **Email de contacto como secreto.** La dirección destino se almacena solo en configuración secreta de servidor/proveedor; nunca en variables públicas ni artefactos cliente; acceso restringido y rotación posible. *Justificación:* privacidad obligatoria del contacto. | Must | F04, F10, F17 | Revisión de repo, build, JSON, assets, red y variables públicas sin la dirección; documentación del proveedor/endpoint muestra almacenamiento server-side y mínimo privilegio. | F04/F10/F17 |

### 4.4. Calidad

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| NFR-QUALITY-001 | **Pirámide de pruebas.** Unitarias, integración y e2e. *Justificación:* detecta regresiones en distintas capas. | Must | F04–F18 | Pruebas en CI; rutas críticas cubiertas; Testcontainers para DB. | F04–F18 |
| NFR-QUALITY-002 | **Pruebas de contrato.** *Justificación:* evita romper frontend/backend. | Should | F10 | OpenAPI validado; compatibilidad cliente/servidor verificada. | F10 |
| NFR-QUALITY-003 | **Análisis estático, lint y formato.** *Justificación:* consistencia y detección temprana. | Must | F04 | CI falla por lint/format/typecheck; configuración versionada. | F04 |
| NFR-QUALITY-004 | **Cobertura significativa.** *Justificación:* la cobertura global sola no mide calidad. | Should | F04–F18 | Dominio/servicios ≥80%; rutas críticas 100%; no se persigue cobertura artificial. | F04–F18 |
| NFR-QUALITY-005 | **Documentación y ADRs.** *Justificación:* mantenibilidad y defensa técnica. | Must | F00–F18 | Cambios de decisión actualizan docs/ADR; trazabilidad requisito-fase; documentación F01 enlazada desde F00. | F00–F18 |

### 4.5. Operación

| ID | Requisito y justificación | Prioridad | Dependencias | Criterio de aceptación | Fase |
| --- | --- | --- | --- | --- | --- |
| NFR-OPS-001 | **Entornos separados.** Local, preview, staging y producción. *Justificación:* evita probar en producción. | Must | F17 | Configuración separada; datos no productivos en staging. | F17 |
| NFR-OPS-002 | **Backups y restauración.** *Justificación:* recuperación ante fallos. | Must | F17 | Backup automático; restore probado; RPO/RTO documentados. | F17 |
| NFR-OPS-003 | **Observabilidad.** Health, logs, métricas y alertas. *Justificación:* detección y diagnóstico. | Must | F10, F17 | Health checks; logs estructurados; alertas mínimas; sin PII ni email destino en logs. | F10/F17 |
| NFR-OPS-004 | **Rollback.** *Justificación:* despliegues seguros. | Must | F17 | Procedimiento documentado y probado; migraciones compatibles hacia atrás. | F17 |

---

## 5. Matriz de trazabilidad resumida

| Grupo | Requisitos | Fases | Evidencia de aceptación |
| --- | --- | --- | --- |
| Desktop | FR-DESKTOP-001…009 | F05/F06 | Navegación, secuencia A→D, alternativa estática, terminal narrativa, teclado y reduced motion |
| Home/Hero/Story | FR-HOME-001…002, FR-HERO-001, FR-STORY-001…005 | F05–F07, F12 | Orden DOM, anclas, Hero, fallback de comunidad, scroll nativo y acceso directo |
| Book | FR-BOOK-001…009 | F07, F09 | Project/Technology Book, índice/lista, teclado/touch, fichas, capturas reales y motor común |
| Ambient | FR-AMBIENT-001…008 | F08 | Variantes claro/oscuro, pausa offscreen, tiers, toggle, CLS y presupuestos |
| Motion | FR-MOTION-001…005 | F03–F08 | Tokens, estados, reversibilidad, transiciones y reduced motion |
| Design | FR-DESIGN-001…007 | F01, F03, F12 | Tokens, contraste, temas, dirección visual confirmada y coherencia portafolio↔foro |
| Content | FR-CONTENT-001…008 | F09 | Esquema, contenido aprobado, identidad confirmada y ausencia de datos inventados |
| Community | FR-COMMUNITY-001…011 | F11–F13 | Lectura pública, auth, CRUD, moderación, `/community` y degradación |
| Contact | FR-CONTACT-001…003 | F05, F09, F10, F17 | Footer, email no expuesto, formulario accesible/antispam y disponibilidad |
| Lab (retirado) | FR-LAB-001…003 | — | Sin implementación; IDs históricos no reutilizables |
| GitHub | FR-GITHUB-001…007 | F15–F16 | SVG deterministas, variantes, Actions y permisos mínimos |
| Platform | FR-PLATFORM-001…009 | F00, F01, F04, F10, F17 | Repo, docs F00/F01, Compose, API, CI/CD y lanzamientos independientes |
| Accessibility | NFR-A11Y-001…005 | F03–F18 | axe + auditoría manual + teclado + reduced motion + alternativas |
| Performance | NFR-PERF-001…005 | F04, F18 | Lighthouse CI, CWV, presupuestos y separación laboratorio/RUM |
| Security | NFR-SEC-001…008 | F00, F04, F10–F18 | Threat model, scans, pruebas y email de contacto protegido |
| Quality | NFR-QUALITY-001…005 | F00–F18 | CI, cobertura, contratos, trazabilidad y ADRs |
| Operations | NFR-OPS-001…004 | F10, F17 | Entornos, backups, observabilidad y rollback |

La trazabilidad detallada por requisito está en la columna «Fase» y en el
criterio de aceptación de cada fila. El [ROADMAP.md](ROADMAP.md) define los
criterios de salida de cada fase y la [especificación F01](../01-ux-design/README.md)
concreta la experiencia y las validaciones pendientes.

## 6. Prioridad global

- **Must del MVP:** FR-DESKTOP-001/002/004/008/009, FR-HOME-001, FR-HERO-001,
  FR-STORY-001…005, FR-BOOK-001…008, FR-AMBIENT-002…007, FR-MOTION-001…003,
  FR-DESIGN-001…003/006/007 (007 en F12), FR-CONTENT-001…006/008,
  FR-CONTACT-001…003, FR-PLATFORM-001…009, NFR-A11Y-001…005,
  NFR-PERF-001…003/005, NFR-SEC-001…008, NFR-QUALITY-001/003/005,
  NFR-OPS-001…004.
- **Must de visión (posteriores al MVP público):** FR-AMBIENT-008 (si se
  implementa), FR-HOME-002, FR-COMMUNITY-001/002/003/006/008/010/011.
- **Should:** FR-DESKTOP-003, FR-BOOK-009, FR-AMBIENT-001, FR-AMBIENT-008 si
  aplica, FR-MOTION-004, FR-DESIGN-004, FR-COMMUNITY-004/005/009,
  FR-GITHUB-001/002/004/006, NFR-QUALITY-002/004, NFR-PERF-004.
- **Could:** FR-DESKTOP-005, FR-MOTION-005, FR-DESIGN-005, FR-CONTENT-007,
  FR-COMMUNITY-007, FR-GITHUB-003.
- **Won't en MVP:** FR-DESKTOP-006/007, foro completo y autenticación en el
  primer corte público, generación SVG y escenas 3D complejas. No son «Won't»
  del producto completo, sino del primer corte.
- **Retirados:** FR-LAB-001, FR-LAB-002, FR-LAB-003 (no reutilizar).
