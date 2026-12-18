# Especificación de accesibilidad

**Estado:** requisitos y plan de verificación. No se ha ejecutado ninguna
auditoría ni prueba con usuarios. Cualquier afirmación de cumplimiento es un
criterio a validar en F03–F06, F10–F12 y F18.

## 1. Objetivo y estándar

- Objetivo: **WCAG 2.2 nivel AA** en portada, libros, Desktop Experience,
  contacto y comunidad; comportamiento razonable sin JavaScript.
- Accesibilidad integrada desde el diseño, no añadida al final.
- Prioridades: contenido legible sin metáfora, navegación por teclado, foco
  visible, movimiento reducido, contraste y estados no dependientes del color.

## 2. Requisitos por área

### 2.1. Contenido y estructura

- Un `h1` por página (Hero en `/`; título en `/community` y demás vistas).
- Jerarquía de headings sin saltos; landmarks (`header`, `nav`, `main`,
  `footer`, `section` con nombre accesible cuando corresponda).
- Skip links al contenido principal, secciones clave y footer/contacto.
- Orden del DOM = orden visual = orden de lectura; el orden confirmado de la
  portada se respeta.
- Textos alternativos: informativos descriptivos; decorativos `aria-hidden` o
  alt vacío; capturas reales con alt y contexto.
- Idioma declarado (`lang`); contenido en otros idiomas marcado.
- No usar solo color/forma/posición para comunicar estado, error o selección.
- Enlaces con texto descriptivo; externos indicados cuando aporta.

### 2.2. Teclado y foco

- Todo control es alcanzable y operable por teclado y no requiere gesto
  exclusivo ni arrastre.
- Orden de tabulación lógico; foco visible en ambos temas con contraste
  suficiente y sin clipping.
- Sin trampas de foco; diálogos modales atrapan foco solo dentro y lo devuelven
  al origen; Escape cierra.
- Componentes compuestos (tabs, acordeón, índice, paginación, menú móvil)
  siguen patrones ARIA y teclado estándar.
- Atajos de un solo carácter (por ejemplo `/` en búsqueda) no se activan al
  escribir en campos y se pueden desactivar/entender; no secuestran teclas.
- Gestión de foco en navegación de libros, cambio de página, apertura de
  contacto, errores de formulario y publicación de comentarios.

### 2.3. Scroll y movimiento

- Scroll nativo; no secuestro de rueda/touch/teclado; barra nativa conservada.
- `prefers-reduced-motion`: elimina parallax, acercamientos, tipeo, 3D, autoplay
  y transiciones de cámara; contenido visible de inmediato.
- Ninguna animación parpadea >3 veces/segundo ni causa mareo.
- El contenido esencial no depende de completar una animación.
- Movimiento reversible e interrumpible; sin autoplay de audio/vídeo.
- Capa ambiental desactivable y respetuosa de reduced motion.

### 2.4. Formularios y contacto

- Labels visibles asociados; ayudas y errores vinculados
  (`aria-describedby`, `aria-invalid`).
- Errores claros, específicos y accesibles; foco al primer error o resumen.
- No depender del placeholder como único label.
- Honeypot oculto de forma que no afecte a lectores ni teclado (no
  `display:none` engañoso que interfiera; validar patrón).
- Estados de envío/éxito/error anunciados; evitar doble envío.
- Diálogo de contacto: título, `aria-modal`, foco inicial, retorno al
  disparador, cierre con Escape/botón accesible.
- Aviso de privacidad legible; nunca pedir más datos de los necesarios.
- Si el proveedor falla, mensaje comprensible y alternativa; el resto del sitio
  sigue operativo.

### 2.5. Libros y Desktop Experience

- Libros operables por botones, índice/lista, teclado y touch; controles con
  nombre accesible; indicador de página; anuncio de cambio de página.
- Contenido de cada página es HTML real (no imagen de texto); capturas con alt.
- La lista/índice ofrece los mismos datos y enlaces.
- Desktop Experience: trayectoria completa en HTML semántico sin animación, sin
  tipeo, sin monitor y sin JS; terminal narrativa con alternativa textual; no
  atrapa foco; escena decorativa oculta a lectores cuando duplica contenido.
- Tema y reduced motion no ocultan contenido.

### 2.6. Contraste y percepción

- Texto normal ≥4.5:1; texto grande/UI ≥3:1; foco/bordes de control ≥3:1
  respecto a adyacentes.
- Contenido sobre ilustraciones/atmósfera usa velo/superficie que garantice
  contraste.
- No texto en imágenes para información esencial (o alternativa equivalente).
- Reflow a 320 px CSS y zoom 200% sin pérdida de contenido ni scroll horizontal.
- Espaciado de texto configurable (WCAG 1.4.12) razonablemente soportado.
- Objetivos táctiles ≥24 × 24 px mínimo WCAG 2.2 (2.5.8); presupuesto propio
  ≥44 × 44 px.

### 2.7. Comunidad y autenticación

- Búsqueda con label, atajo accesible, resultados anunciados.
- Tabs/filtros/orden/paginación semánticos y por teclado; estado no solo color.
- El pin y etiquetas tienen texto/nombre accesible.
- Estados de carga/vacío/error/sin resultados accesibles y sin ruido continuo.
- Markdown renderizado con headings/enlaces/listas correctos; bloques de código
  con contraste y desplazamiento accesible.
- Comentarios: regiones/estructura comprensible; anuncio y foco tras publicar;
  acciones disponible sin hover.
- Login/registro: páginas con `h1`, foco, errores accesibles; sin modal
  obligatorio.
- Contenido de usuario no puede inyectar HTML/JS ni romper el foco.

## 3. Estados de los componentes

Cada componente debe documentar y verificar:

- default, hover, focus-visible, active, disabled;
- loading, error, success, empty;
- seleccionado/actual (`aria-selected`, `aria-current`, `aria-pressed`);
- claro/oscuro;
- reduced motion;
- teclado, táctil y lector de pantalla;
- ampliación/zoom y reflow.

## 4. Pruebas y verificación futura

| Nivel | Qué verifica | Fase |
| --- | --- | --- |
| Automatizado | Axe/pa11y u equivalente, contraste de tokens, HTML válido, enlaces/landmarks | F03–F18 |
| Manual teclado | Recorrido completo de cada vista, foco, diálogos, libros, terminal, foro | F05–F12, F18 |
| Lector de pantalla | Navegación con al menos un lector (NVDA/VoiceOver) en flujos clave | F05–F12, F18 |
| Zoom/reflow | 200%, 320 px CSS, orientación | F05–F12, F18 |
| Reduced motion | Sistema activado; contenido completo y sin animación | F03–F12 |
| Contraste | Pares reales de componentes y sobre atmósfera | F03, F18 |
| Usuarios | Pruebas con personas reales si el propietario lo autoriza | Posterior a prototipos |

En F01 solo se han hecho comprobaciones aritméticas preliminares de algunos
pares de color (ver [THEME_SPECIFICATION.md](THEME_SPECIFICATION.md)); no
constituyen una auditoría.

## 5. Criterios de aceptación

- [ ] No hay barreras de teclado ni trampas de foco en flujos principales.
- [ ] Trayectoria, libros y comunidad son legibles/operables sin animación,
      sin JS de isla y con reduced motion.
- [ ] Todos los pares de texto/UI cumplen AA en claro y oscuro.
- [ ] Formulario de contacto accesible con errores/estados y honeypot
      compatible con lectores.
- [ ] Deep links y navegación por anclas conservan foco y contexto.
- [ ] Contenido de usuario saneado y accesible.
- [ ] Sin críticos/altos en auditoría F18.

## 6. Riesgos

- Metáforas visuales que ocultan contenido a lectores o teclado.
- Contraste insuficiente en metadatos, chips y fondos escénicos.
- Atajos de teclado que interfieren con escritura.
- Animaciones de scroll que marean o secuestran entrada.
- Datos de mockup con contadores/estados falsos que confunden.
- Iconos sin etiqueta (M-02).

## 7. Referencias

- [THEME_SPECIFICATION.md](THEME_SPECIFICATION.md)
- [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md)
- [INTERACTION_STORYBOARDS.md](INTERACTION_STORYBOARDS.md)
- [RESPONSIVE_STRATEGY.md](RESPONSIVE_STRATEGY.md)
- [COMMUNITY_UX.md](COMMUNITY_UX.md)
- [DESIGN_VALIDATION_PLAN.md](DESIGN_VALIDATION_PLAN.md)
