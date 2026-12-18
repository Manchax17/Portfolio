# Storyboards e interacción

**Estado:** especificación previa a implementación. No se ha programado ninguna
interacción ni se ha elegido tecnología de animación. Los diagramas describen
estados y comportamiento; los tiempos son orientativos y se validan en F02/F03.

## 1. Convenciones

Cada storyboard indica: estado inicial, disparador, estados intermedios, estado
final, reversión, interrupciones, navegación directa, foco,
alternativa móvil/reduced motion y riesgo de rendimiento.

La regla común: **ninguna información esencial depende de que una transición
termine**. Si el usuario interrumpe, salta o desactiva movimiento, el contenido
queda disponible.

## 2. Hero → Desktop Experience

```mermaid
stateDiagram-v2
    [*] --> A_Hero
    A_Hero --> B_Monitor: scroll nativo > umbral
    B_Monitor --> C_Zoom: scroll nativo continua
    C_Zoom --> D_Desktop: scroll nativo alcanza sección
    D_Desktop --> E_Book: scroll nativo hacia Project Book
    B_Monitor --> A_Hero: scroll inverso
    C_Zoom --> B_Monitor: scroll inverso
    D_Desktop --> C_Zoom: scroll inverso
    A_Hero --> D_Desktop: ancla #sobre-mi / deep link
```

- **Inicial:** Hero visible, escena en A/reposo.
- **Disparador:** progreso de scroll dentro de la sección.
- **Intermedio:** B y C son estados visuales; el DOM de trayectoria ya existe.
- **Final:** D con trayectoria legible y transición a libros.
- **Reversión:** cualquier scroll inverso vuelve a un estado anterior sin
  reiniciar contenido.
- **Interrupción:** salto de ancla, Tab, búsqueda del navegador, cambio de tema
  o resize dejan la escena en un estado coherente.
- **Navegación directa:** `/#sobre-mi` muestra D o fallback estático al
  instante; nunca deja la pantalla vacía esperando.
- **Foco:** el scroll no mueve el foco; los enlaces de trayectoria reciben foco
  visible al tabular.
- **Móvil/reduced motion:** sin secuencia animada; B/C/D se sustituyen por
  trayectoria estática (ver [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md)).
- **Riesgo de rendimiento:** trabajo en scroll; usar progreso observado sin
  bloquear el hilo principal; medir long tasks en F02.

## 3. Apertura de terminal narrativa

```mermaid
stateDiagram-v2
    [*] --> MonitorReposo
    MonitorReposo --> TerminalVisible: selección de comando o foco en control
    TerminalVisible --> SalidaCompleta: comando elegido
    TerminalVisible --> MonitorReposo: Escape / cierre
    SalidaCompleta --> MonitorReposo: Escape / cierre
    SalidaCompleta --> TerminalVisible: nuevo comando
```

- **Comandos:** `whoami`, `cat trayectoria.md`, `ls projects/` únicamente.
- **Inicial:** terminal visible en el escritorio, sin foco forzado.
- **Disparador:** clic/teclado en un comando o control equivalente.
- **Intermedio:** salida sin obligar a tipeo; con movimiento reducido aparece
  completa; con movimiento normal puede revelarse brevemente.
- **Final:** salida visible y anunciada; el contenido textual equivalente ya
  está en la página.
- **Reversión/interrupción:** Escape o cierre vuelve al monitor; cambiar de
  sección no deja foco atrapado.
- **Navegación directa:** si la terminal es decorativa o no se muestra, la
  trayectoria sigue disponible.
- **Foco:** el foco permanece en el control o se mueve a la salida solo si es
  una región navegable; siempre retorna al origen.
- **Móvil/reduced motion:** sin terminal interactiva obligatoria; contenido
  textual directo.
- **Riesgo:** teclado y lectores no deben leer línea por línea decorativa;
  limitar animación y tiempo.

## 4. Trayectoria progresiva (Formación/Experiencia/Enfoque/Intereses)

```mermaid
stateDiagram-v2
    [*] --> Resumen
    Resumen --> Formacion: selección
    Resumen --> Experiencia: selección
    Resumen --> Enfoque: selección
    Resumen --> Intereses: selección
    Formacion --> Experiencia: selección
    Experiencia --> Enfoque: selección
```

- **Inicial:** contenido completo disponible en HTML; un bloque visible o todos
  apilados en fallback.
- **Disparador:** tab/acordeón/enlace.
- **Intermedio/final:** panel seleccionado visible y anunciado.
- **Reversión:** cambiar de bloque no pierde estado; en fallback todos los
  bloques legibles.
- **Deep link:** opcional por subancla si se valida en F03.
- **Foco:** roving tabindex si son tabs; flechas/Home/End; `aria-expanded` si
  acordeón.
- **Móvil/reduced motion:** acordeón o lista apilada; sin animación de altura
  obligatoria.
- **Riesgo:** contenido oculto no debe ser la única copia de un dato.

## 5. Desktop Experience → Project Book

```mermaid
stateDiagram-v2
    [*] --> DesktopD
    DesktopD --> TransicionLibro: scroll nativo hacia #proyectos
    TransicionLibro --> ProjectBook: sección visible
    DesktopD --> ProjectBook: clic/ancla #proyectos
    ProjectBook --> DesktopD: scroll inverso
```

- **Inicial:** estado D.
- **Disparador:** scroll o ancla/CTA.
- **Intermedio:** transición visual breve; el libro puede renderizarse cerrado
  o en su primera página.
- **Final:** Project Book visible con primera página/último proyecto visitado.
- **Reversión:** scroll inverso vuelve a D sin reiniciar la trayectoria.
- **Interrupción:** abrir índice o pulsar una página durante la transición
  cancela la animación y completa el estado.
- **Navegación directa:** `/#proyectos` abre el libro en página válida (o en
  estado por defecto si no hay slug).
- **Foco:** enlaces/CTA mueven foco al heading del libro cuando se navega por
  acción explícita; el scroll no roba foco.
- **Móvil/reduced motion:** corte directo entre secciones; libro en una página
  o lista.
- **Riesgo:** no solapar scroll horizontal ni bloquear el paso.

## 6. Cambio de página en Project Book

```mermaid
stateDiagram-v2
    [*] --> PaginaN
    PaginaN --> Anuncio: siguiente/anterior/flecha/teclado/swipe
    Anuncio --> PaginaN1: dentro de rango
    Anuncio --> PaginaN: límite alcanzado
    PaginaN1 --> PaginaN: siguiente/anterior
    PaginaN --> IndiceAbierto: abrir índice
    IndiceAbierto --> PaginaSeleccionada: selección
```

- **Inicial:** página/proyecto activo (desde URL o por defecto).
- **Disparador:** botones anterior/siguiente, índice/selector, teclado
  (flechas/Home/End/PageUp/Down según contexto), swipe táctil.
- **Intermedio:** transición de página; en desktop doble página; en móvil una
  página.
- **Final:** página visible, URL/ancla actualizada si se acuerda, región viva
  anuncia «Proyecto X de Y: nombre».
- **Límites:** en primera/última página, control deshabilitado o envuelve según
  decisión F07; no debe fallar.
- **Reversión/interrupción:** nuevo cambio durante la transición cancela y
  navega a la última intención; no hay cola infinita.
- **Deep link:** `/#proyectos/<slug>` (o equivalente validado en F03) abre la
  página correcta; slug inválido → página por defecto + aviso honesto.
- **Foco:** permanece en el control activado o en el heading de la página si es
  navegación por índice; nunca se pierde fuera del documento.
- **Móvil/reduced motion:** una página por vista, sin animación 3D; swipe
  opcional y botones siempre presentes.
- **Riesgo:** anuncios demasiado verbosos; contenido pesado por página; evitar
  re-render completo de la escena.

## 7. Project Book → Technology Book

```mermaid
stateDiagram-v2
    [*] --> ProjectBook
    ProjectBook --> TransicionTecnologia: scroll/ancla #tecnologias
    TransicionTecnologia --> TechnologyBook: visible
    TechnologyBook --> ProjectBook: scroll inverso
```

- **Inicial:** libro de proyectos activo.
- **Disparador:** scroll, enlace del header/rail/footer.
- **Intermedio/final:** corte o transición breve; Technology Book en primera
  categoría o categoría de URL.
- **Reversión/interrupción:** igual que §5.
- **Navegación directa:** `/#tecnologias` o categoría directa si se acuerda.
- **Foco:** el enlace explícito mueve foco al heading del libro.
- **Móvil/reduced motion:** corte directo, libro en una página/lista.
- **Riesgo:** dos libros con motores duplicados; validar motor compartido en
  P-04.

## 8. Technology Book → Comunidad en portada

```mermaid
stateDiagram-v2
    [*] --> TechnologyBook
    TechnologyBook --> CommunitySection: scroll/ancla #comunidad
    CommunitySection --> Cargando: sin datos en cache
    Cargando --> DatosReales: API responde
    Cargando --> Fallback: timeout/error
    DatosReales --> Foro: clic «Ir al foro completo»
    Fallback --> Reintento: reintento manual
```

- **Inicial:** libro de tecnologías.
- **Disparador:** scroll o enlace.
- **Intermedio:** la sección de comunidad se muestra; si requiere datos,
  skeleton estable sin CLS; nunca bloquea el resto.
- **Final:** discusiones reales con enlaces, o estado vacío/fallback honesto.
- **Interrupción:** el backend caído no rompe la página; reintento disponible.
- **Navegación directa:** `/#comunidad` funciona con o sin backend.
- **Foco:** enlaces a hilos son enlaces reales; estados de carga/error se
  anuncian sin robar foco.
- **Móvil/reduced motion:** misma lógica; sin animaciones de entrada
  necesarias.
- **Riesgo:** acoplar portada a backend; evitar datos inventados; limitar
  peticiones y cachear.

## 9. Portafolio → foro

```mermaid
stateDiagram-v2
    [*] --> Portada
    Portada --> Foro: enlace a /community o hilo
    Foro --> Lista: carga de discusiones
    Lista --> Detalle: clic en título
    Detalle --> Foro: volver
    Foro --> ErrorForo: API caída
    ErrorForo --> Foro: reintento
```

- **Inicial:** portada o sección comunidad.
- **Disparador:** enlace `Ir al foro completo` o título de hilo.
- **Intermedio:** navegación a `/community` o `/community/t/[slug]`.
- **Final:** foro con header/footer compartidos, mismo tema y tokens.
- **Interrupción:** si la API falla, error claro con reintento; enlaces de
  portada siguen funcionando.
- **Navegación directa:** URL del hilo carga detalle o 404 honesto.
- **Foco:** navegación normal de página; al cargar, foco en `h1`/contenido si
  es navegación de cliente; conservar scroll en «volver» si es posible.
- **Móvil/reduced motion:** diseño responsive; sin depender de hover.
- **Riesgo:** duplicar header/footer/estilos; evitar frameworks distintos.

## 10. Cambio de tema

```mermaid
stateDiagram-v2
    [*] --> Sistema
    Sistema --> Claro: preferencia manual claro
    Sistema --> Oscuro: preferencia manual oscuro
    Claro --> Oscuro: toggle
    Oscuro --> Claro: toggle
    Claro --> Sistema: restablecer
    Oscuro --> Sistema: restablecer
```

- **Inicial:** preferencia guardada o `prefers-color-scheme`.
- **Disparador:** selector de tema accesible.
- **Intermedio:** cambio de tokens; sin recarga; opcional transición breve de
  color si no hay reduced motion.
- **Final:** tema aplicado, `aria-pressed`/estado anunciado, persistencia.
- **Interrupción:** toggles rápidos convergen al último valor sin parpadeo.
- **Navegación directa:** sin flash de tema incorrecto en carga inicial
  (script mínimo en head o estrategia equivalente a validar en F03).
- **Foco:** el control retiene foco.
- **Móvil/reduced motion:** cambio instantáneo de color.
- **Riesgo:** FOUC; necesidades de contraste en ambos temas; tema de imágenes.

## 11. Apertura de contacto

```mermaid
stateDiagram-v2
    [*] --> FooterCerrado
    FooterCerrado --> DialogoAbierto: activar «Contacto»
    DialogoAbierto --> Validacion: intentar enviar
    Validacion --> DialogoAbierto: errores
    Validacion --> Enviando: válido
    Enviando --> Exito: 200/202
    Enviando --> ErrorEnvio: fallo/red
    Exito --> FooterCerrado: cerrar
    ErrorEnvio --> DialogoAbierto: reintentar
    DialogoAbierto --> FooterCerrado: Escape/cerrar
```

- **Inicial:** footer con acceso a contacto.
- **Disparador:** botón/enlace de contacto.
- **Intermedio:** diálogo o formulario inline equivalente; aviso de privacidad;
  campos mínimos a definir.
- **Final:** confirmación clara; el foco vuelve al disparador al cerrar.
- **Interrupción:** cerrar durante envío no deja estado inconsistente; evitar
  doble envío; Escape cierra si no hay envío bloqueante.
- **Navegación directa:** si el proveedor permite enlace directo seguro, se
  puede abrir el formulario; nunca mediante `mailto:` ni email expuesto.
- **Foco:** foco inicial en primer campo o título; trampa de foco dentro del
  diálogo modal; retorno al origen.
- **Móvil/reduced motion:** diálogo a ancho completo o formulario en footer; sin
  animaciones obligatorias.
- **Riesgo:** email destino jamás en HTML/JS/JSON/metadatos/variables públicas;
  proveedor pendiente Q-014; honeypot/antispam; fallo no bloquea el sitio.

## 12. Acceso a autenticación (desde comunidad)

```mermaid
stateDiagram-v2
    [*] --> Anonimo
    Anonimo --> ExplicaLogin: intenta crear/comentar
    ExplicaLogin --> Login: ir a /login
    ExplicaLogin --> Registro: ir a /register
    Login --> Redirigiendo: proveedor OIDC
    Redirigiendo --> Autenticado: éxito
    Redirigiendo --> ErrorAuth: cancelado/fallo
    ErrorAuth --> Login: reintentar
    Autenticado --> VolverDestino: retorno seguro
```

- **Inicial:** lectura pública; el usuario intenta participar.
- **Disparador:** botón crear discusión/comentar/reaccionar.
- **Intermedio:** explicación breve y enlaces a `/login` o `/register` con
  retorno seguro al hilo; proveedor pendiente Q-006.
- **Final:** sesión iniciada y vuelta al destino permitido o mensaje de error.
- **Interrupción:** cancelar proveedor vuelve a login con mensaje claro.
- **Navegación directa:** `/login` y `/register` funcionan; si ya autenticado
  redirige o muestra estado.
- **Foco:** foco en heading/error; mensajes accesibles.
- **Móvil/reduced motion:** páginas simples; sin modales obligatorios.
- **Riesgo:** no exponer tokens en URL; allowlist de redirección; CSRF;
  cookies seguras; rutas de recuperación/perfil pendientes Q-038.

## 13. Verificación futura

Cada storyboard debe traducirse en F05–F12/F18 a pruebas E2E y de
accesibilidad (teclado, focus, reduced motion, deep links, interrupciones,
errores). En F01 no se ejecutaron pruebas.

## 14. Referencias

- [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md)
- [VIEW_SPECIFICATIONS.md](VIEW_SPECIFICATIONS.md)
- [RESPONSIVE_STRATEGY.md](RESPONSIVE_STRATEGY.md)
- [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md)
- [MOTION_DESIGN.md](../00-discovery/MOTION_DESIGN.md)
