# Especificación de vistas y estados

**Estado:** especificación documental. Ninguna vista está implementada. Los
mockups cubren principalmente portada y lista de foro; el resto son propuestas
sujetas a revisión/diseño posterior. No se generan imágenes nuevas sin
autorización.

## 1. Inventario mínimo

### 1.1. Portafolio (público)

| Vista/estado | Tema | Responsive | Origen |
| --- | --- | --- | --- |
| Portada `/` | Claro y oscuro | Desktop, tablet, móvil | Mockups + especificación |
| Hero | Claro y oscuro | Desktop, tablet, móvil | Mockup + requisitos |
| Sobre mí / trayectoria | Claro y oscuro | Desktop, tablet, móvil | Mockup + requisitos |
| Desktop Experience (monitor, secuencia A→D) | Claro y oscuro | Desktop; alternativa estática en móvil/tablet según presupuesto | Requisitos + interpretación |
| Project Book | Claro y oscuro | Doble página desktop; una página móvil/tablet; lista | Mockup parcial + requisitos |
| Technology Book | Claro y oscuro | Igual que Project Book | Mockup parcial + requisitos |
| Comunidad integrada | Claro y oscuro | Desktop, tablet, móvil | Mockup portada + requisitos |
| Footer / contacto | Claro y oscuro | Desktop, tablet, móvil | Mockup footer + requisitos; contacto no visible en mockup |
| Estados de carga/error/vacío/404 | Ambos | Todos | Especificación |

### 1.2. Comunidad

| Vista/estado | Tema | Responsive | Origen |
| --- | --- | --- | --- |
| Lista de discusiones `/community` | Claro y oscuro | 3/2/1 columnas | Mockups foro |
| Lista filtrada/buscada | Claro y oscuro | Igual | Especificación |
| Detalle `/community/t/[slug]` | Claro y oscuro | Igual | Pendiente de diseño/mockup |
| Crear discusión | Claro y oscuro | Igual | Pendiente de diseño/mockup |
| Comentarios y respuestas | Claro y oscuro | Igual | Pendiente de diseño/mockup |
| Login `/login` | Claro y oscuro | Igual | Pendiente de diseño/mockup |
| Registro `/register` | Claro y oscuro | Igual | Pendiente de diseño/mockup |
| Estados de autenticación (anónimo, autenticado, expirado, sin permisos) | Ambos | Todos | Especificación |
| Carga/vacío/error/sin resultados | Ambos | Todos | Especificación |
| Moderación/admin | Ambos | Todos | Pendiente de diseño; F13 |
| Perfil/recuperación/edición | Ambos | Todos | Pendiente; Q-038 |

## 2. Portada `/` — vista general

### 2.1. Propósito

Presentar a Diego Alejandro Contreras, demostrar su trayectoria, proyectos y
tecnologías con evidencia, acercar la comunidad y ofrecer contacto seguro.

### 2.2. Orden y anclas

1. `#inicio` — Hero.
2. `#sobre-mi` — Sobre mí/trayectoria + Desktop Experience.
3. `#proyectos` — Project Book.
4. `#tecnologias` — Technology Book.
5. `#comunidad` — Comunidad integrada.
6. `#contacto` — Footer/contacto.

### 2.3. Estados de página

- Tema claro/oscuro/sistema.
- Motion normal/reducido.
- Con/sin JavaScript de islas.
- Backend de comunidad disponible/caído/sin datos.
- Contacto disponible/no disponible/enviando/éxito/error.
- Con/sin imágenes/capturas reales disponibles (estado honesto documentado).
- 404 para rutas inexistentes.

## 3. Hero

| Aspecto | Especificación |
| --- | --- |
| Propósito | Identidad y propuesta en segundos |
| Contenido | Nombre completo como máxima jerarquía; alias «Manchax17»; rol/descripción breve; enlaces GitHub y LinkedIn confirmados; CTA a proyectos y a contacto; navegación y selector de tema |
| Layout | Dos columnas en desktop (texto + ilustración/atmósfera); una columna en móvil con ilustración reducida/opcional |
| Datos | Contenido estático validado; sin métricas ni datos de mockup sin aprobar |
| Interacción | Anclas/CTA; enlaces externos `rel="noopener noreferrer"`; tema |
| Accesibilidad | `h1` único; contraste; foco; texto alternativo o decorativo de la ilustración; no ocultar CTA por animación |
| Estados | Normal, focus, hover; sin autoplay; reduced motion |
| Pendientes | Ilustración final, fama tipográfica, CTA exacto del header (Q-039) |

## 4. Sobre mí / trayectoria y Desktop Experience

| Aspecto | Especificación |
| --- | --- |
| Propósito | Explicar formación, experiencia, enfoque e intereses de forma narrativa y directa |
| Contenido | Resumen editorial; lista/selector de bloques (Formación, Experiencia, Enfoque, Intereses); contenido completo en HTML semántico; monitor visual con escritorio inspirado en Linux |
| Desktop Experience | Secuencia A→D ligada al scroll nativo, terminal narrativa limitada (`whoami`, `cat trayectoria.md`, `ls projects/`), editor/archivos/paneles/wallpaper/workspace bar evaluados en F02 |
| Alternativa | Trayectoria apilada/estática completa en móvil, teclado, reduced motion y sin JS; sin esperar tipeo |
| Estados | A/B/C/D, reposo, interrumpido, reduced motion, fallback sin JS |
| Accesibilidad | Contenido real fuera de la escena; no foco atrapado; sin dependencia de hover/arrastre; comandos narrativos con alternativa textual |
| Pendientes | Tecnología de animación, nivel de terminal, PoC F02 |

Detalle en [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md).

## 5. Project Book

| Aspecto | Especificación |
| --- | --- |
| Propósito | Presentar proyectos como casos editoriales defendibles |
| Contenido | Orden por relevancia configurable; ficha: nombre, descripción, problema, tecnologías, responsabilidades, decisiones técnicas, resultados verificables, enlaces repositorio/demo y capturas reales; doble página de referencia: presentación + capturas/evidencias |
| Navegación | Anterior/siguiente, indicador de página, índice/selector, teclado (flechas/Home/End/PageUp/PageDown según corresponda), swipe táctil, lista alternativa |
| Estados | Página actual, transición, reduced motion, sin capturas (estado honesto), deep link inválido → fallback |
| Responsive | Doble página en desktop; una página por vista en móvil/tablet; sin scroll horizontal |
| Accesibilidad | Botones etiquetados; anuncio de cambio de página; foco gestionado; sin trampas; contenido legible fuera de la metáfora |
| Datos | Fuente central; sin métricas/capturas ficticias |
| Pendientes | Motor compartido con Technology Book (PoC F02); Q-036 detalle extenso |

## 6. Technology Book

| Aspecto | Especificación |
| --- | --- |
| Propósito | Mostrar tecnologías con contexto y evidencia, no niveles arbitrarios |
| Categorías | Lenguajes, Frameworks, Bases de datos, Infraestructura, Herramientas, Sistemas operativos, Tecnologías de ingeniería |
| Contenido | Por tecnología: nombre, descripción breve, evidencia/enlaces a proyectos reales donde se use; sin porcentajes/barras/niveles |
| Navegación | Páginas, índice/selector, teclado, touch y lista alternativa; share principles/engine con Project Book si el PoC lo confirma |
| Estados | Categoría/página, reduced motion, categoría vacía honesta, deep link |
| Responsive | Igual que Project Book |
| Pendientes | Contenido real; categorías vacías o sin evidencia aprobada; Q-032 fuentes |

## 7. Comunidad integrada en portada

| Aspecto | Especificación |
| --- | --- |
| Propósito | Mostrar actividad real y llevar al foro sin acoplar el portafolio |
| Contenido | Tabs/filtros acordados (p. ej. recientes/populares/categorías); lista breve de discusiones reales con título, extracto, tags, respuestas/actividad y enlace al hilo; tarjeta «Únete a la comunidad» con CTA a `/community` cuando aporte |
| Estados | Carga (skeleton no bloqueante), datos reales, vacío honesto, error/timeout con fallback y reintento, backend caído |
| Datos | Misma API/datos que `/community`; sin usuarios, contadores ni actividad inventados |
| Accesibilidad | Semántica de lista/tabs; enlaces individuales; estados anunciados; sin solo color |
| Responsive | Una columna en móvil; tabs desplazables o menú accesible |
| Pendientes | Número de hilos, filtros exactos y umbral de publicación; reemplazo de referencia a laboratorio |

## 8. Footer y contacto

| Aspecto | Especificación |
| --- | --- |
| Propósito | Cierre, navegación, identidad y contacto seguro |
| Contenido | Logo/nombre; descripción breve; columnas de navegación/más/conecta; GitHub/LinkedIn; acceso a contacto por email; legal cuando aplique; formulario compacto o diálogo equivalente |
| Contacto | Campos mínimos a definir (nombre, email de respuesta, mensaje, consentimiento); validación; honeypot/antispam; estados carga/confirmación/error; aviso de privacidad |
| Privacidad | **Nunca** email destino en HTML/JS/JSON/metadatos/assets/variables públicas/código; sin `mailto:` ni ofuscación; proveedor Q-014 |
| Estados | Cerrado, abierto, enviando, éxito, error, validación, backend/foro caído |
| Accesibilidad | Diálogo con `aria-modal`/foco inicial/retorno; formulario con labels/errores asociados; botón de cierre; Escape; foco visible |
| Responsive | Footer apilado; formulario/diálogo a ancho completo en móvil |
| Pendientes | Proveedor, campos exactos, textos legales, retención |

## 9. Estados transversales del portafolio

| Estado | Especificación |
| --- | --- |
| Carga | Solo para datos dinámicos (comunidad/contacto); el HTML esencial ya está; evitar CLS |
| Vacío | Explicación breve y acción siguiente; sin datos inventados |
| Error de API | Mensaje claro, reintento y fallback estático; sin detalles internos |
| Sin conexión | Contenido estático visible; aviso discreto |
| 404 | Enlaces a inicio, proyectos y contacto |
| 500 | Página segura sin trazas |
| Reduced motion | Contenido completo, transiciones instantáneas o mínimas |
| Sin JS | Trayectoria y libros legibles; contacto con fallback/aviso honesto si depende de JS/proveedor |

## 10. Comunidad `/community` — lista

| Aspecto | Especificación |
| --- | --- |
| Propósito | Leer, buscar y filtrar discusiones técnicas; entrar al detalle y participar |
| Layout desktop | Header + hero de comunidad/búsqueda; 3 columnas: sidebar (nueva discusión, navegación, categorías, actividad), centro (tabs, orden, tarjetas, paginación), panel derecho (perfil real, sobre la comunidad, reglas) |
| Layout tablet | 2 columnas; panel secundario colapsable/accesible |
| Layout móvil | 1 columna; filtros/búsqueda accesibles; sidebar/panel como drawers o secciones apiladas |
| Contenido | Búsqueda; categorías; discusiones reales; contadores solo si son reales; paginación; actividades reales |
| Estados | Carga, datos, vacío, sin resultados, error/timeout, sin conexión, filtros activos |
| Accesibilidad | Búsqueda con label y atajo no secuestrante; tabs/select/paginación semánticos; orden de lectura lógico; foco visible; pin no solo icono/color |
| Datos | API `/api/v1/community`; sin usuarios/contadores/actividad de mockup |
| Pendientes | Categorías reales, filtros «Siguiendo/Sin responder», Q-039 CTA, Q-018 |

## 11. Detalle de discusión `/community/t/[slug]`

| Aspecto | Especificación |
| --- | --- |
| Propósito | Leer una discusión completa y comentarios; participar si autenticado |
| Contenido | Título, autor, categoría, tags, fechas, cuerpo Markdown saneado, reacciones, acciones (responder, reportar, editar/borrar propias), comentarios/respuestas anidados con profundidad limitada, backlinks a proyecto/publicación real si aplica |
| Estados | Carga, 404/no encontrada, eliminada/oculta, error, autenticado/anónimo, enviando comentario, error de validación |
| Accesibilidad | Jerarquía de headings, regiones para comentarios, respuestas anidadas semánticas, foco tras enviar, enlaces permanentes |
| Pendientes | Diseño/mockup, moderación visible, orden de comentarios, paginación |

## 12. Crear discusión

| Aspecto | Especificación |
| --- | --- |
| Acceso | Requiere sesión; si es anónimo, explicar y ofrecer login/registro conservando intención |
| Contenido | Título, categoría, etiquetas, cuerpo Markdown con vista previa opcional, vínculo opcional a proyecto/publicación real |
| Validación | Campos requeridos, longitudes, categoría válida, errores accesibles, sanitización servidor |
| Estados | Borrador local opcional, enviando, éxito (redirige al detalle o muestra enlace), error con reintento |
| Accesibilidad | Formulario con labels, ayudas, errores asociados, foco en primer error, confirmación accesible |
| Responsive | Una columna; editor usable en móvil |
| Pendientes | Editor Markdown, política de enlaces/cuentas nuevas, límites |

## 13. Comentarios y respuestas

| Aspecto | Especificación |
| --- | --- |
| Contenido | Markdown saneado, autor/fecha, respuestas anidadas con profundidad limitada, reacciones, editar/borrar propias, reportar |
| Estados | Carga, vacío («sé el primero en comentar»), error, enviando, éxito, edits |
| Accesibilidad | Anuncio tras publicar, foco al nuevo comentario, botones etiquetados, no depender de hover |
| Pendientes | Profundidad máxima, orden, notificaciones in-app |

## 14. Login y registro

| Aspecto | Especificación |
| --- | --- |
| Rutas | `/login`, `/register` (propuestas) |
| Contenido | Explicación breve, proveedor(es) decididos (Q-006), enlaces entre login/registro, aviso de privacidad, retorno seguro |
| Estados | Anónimo, redirigiendo al proveedor, error/cancelado, sesión expirada, ya autenticado, cuenta suspendida |
| Seguridad | Sin tokens en URL/localStorage; cookies de sesión; redirect allowlist; CSRF |
| Accesibilidad | Página con `h1`, foco, mensajes de error accesibles; no modal obligatorio si bloquea |
| Pendientes | Proveedor, métodos, recuperación, textos legales, diseño |

## 15. Moderación y administración (cuando aplique)

| Aspecto | Especificación |
| --- | --- |
| Alcance | Reportes, cola, acciones con motivo, ocultar/restaurar, suspensión, auditoría |
| Estados | Cola vacía, abierta, en revisión, resuelta/descartada; permisos por rol |
| Accesibilidad | Semántica, confirmaciones claras, foco, errores; acciones destructivas con confirmación |
| Pendientes | Rutas y diseño (Q-038), textos, notificaciones |

## 16. Matriz mínima de estados por vista

| Vista | Carga | Vacío | Error | Auth | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| Portada estática | No aplica al HTML base | N/A | Fallback comunidad/contacto | N/A | Sí |
| Desktop Experience | Activación de isla | N/A | Fallback estático | N/A | Sí |
| Project Book | Activación de isla | Sin proyectos/evidencias (honesto) | Deep link inválido | N/A | Sí |
| Technology Book | Activación de isla | Categoría sin tecnologías | Deep link inválido | N/A | Sí |
| Comunidad portada | Sí | Sin discusiones reales | Timeout/error | No requerida para leer | Sí |
| `/community` | Sí | Sin discusiones | Error/timeout | Lectura pública; participación autenticada | Sí |
| Detalle | Sí | Sin comentarios | 404/error | Autenticado para comentar | Sí |
| Crear discusión | N/A | N/A | Validación/servidor | Requerida | Sí |
| Login/registro | Redirección | N/A | Proveedor/cancelado | Estados propios | Sí |
| Footer/contacto | Enviando | N/A | Validación/proveedor | No requerida | Sí |

## 17. Pendientes de diseño/validación

- Mockups o wireframes futuros de detalle, creación, comentarios, auth,
  moderación, contacto y estados (sin generar imágenes sin autorización).
- Versiones móviles de todas las vistas.
- Estados hover/focus/active/disabled en ambos temas.
- Contenido real y capturas auténticas.
- Decisiones Q-006, Q-014, Q-036, Q-038, Q-039.
