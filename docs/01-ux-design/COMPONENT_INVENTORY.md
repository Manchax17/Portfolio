# Inventario de componentes

**Estado:** inventario de diseño y comportamiento. Ningún componente está
implementado; no se instalan frameworks ni librerías. Los componentes se
validan y construyen en F03/F05–F12.

## 1. Capas

1. **Primitivas compartidas:** tokens, botones, enlaces, campos, chips, foco,
   iconos, tipografía, superficies.
2. **Estructura:** header, footer, skip links, rail, layout, contenedor.
3. **Portafolio:** Hero, trayectoria, Desktop Experience, libros, comunidad
   integrada, footer/contacto, ambiente.
4. **Comunidad:** búsqueda, navegación lateral, categorías, lista de hilos,
   detalle, comentarios, editor, auth, moderación.
5. **Estados:** carga, vacío, error, éxito, sin conexión, reduced motion.

## 2. Primitivas compartidas

| Componente | Variantes/estados | Origen | Requisitos de accesibilidad | Fase |
| --- | --- | --- | --- | --- |
| Tokens semánticos | Claro, oscuro | Especificación / ADR-0014 | Contraste AA; componentes sin hex directos | F03 |
| `Button` | Primario, secundario, terciario, icon-only; default/hover/focus/active/disabled/loading | Mockups + especificación | Foco visible; nombre accesible; target ≥44 px; no solo color | F03 |
| `Link` | Inline, nav, CTA, externo | Mockups | Subrayado/indicador; `rel` externo; foco | F03 |
| `Icon` | Decorativo, informativo, botón | Mockups | SVG optimizado; `aria-hidden` o etiqueta; no icon-only sin nombre | F03 |
| `TextField` / `Textarea` | Default, focus, error, disabled, help | Especificación | Label asociado, ayuda/error vinculados, `aria-invalid` | F03 |
| `Checkbox` | Consentimiento, filtros | Especificación | Label, estado, target ≥44 px | F03 |
| `Select` | Orden/filtros | Mockup foro | Label, teclado, opciones legibles | F03 |
| `Chip` / `Tag` | Categoría, tecnología, estado | Mockups | Texto, contraste; no solo color | F03 |
| `Card` / `Surface` | Editorial, foro, diálogo | Mockups | Semántica adecuada; evitar tarjetas anidadas innecesarias | F03 |
| `Tabs` | Recientes/Populares/Categorías | Mockup portada/foro | Roles, navegación con flechas, asociación panel, foco | F03/F12 |
| `Dialog` | Contacto, confirmaciones | Especificación | `aria-modal`, foco inicial, Escape, retorno de foco, scroll bloqueado solo dentro | F03/F10 |
| `Toast` / `StatusMessage` | Éxito, error, info, carga | Especificación | Región viva adecuada; no solo color; no robar foco | F03 |
| `Skeleton` | Bloques de carga | Especificación | No anunciar ruido; respeta reduced motion; dimensiones estables | F03/F12 |
| `Pagination` | Anterior/siguiente, páginas | Mockup foro | Navegación semántica, página actual, teclado | F03/F12 |
| `Breadcrumb` | Foro/detalle | Especificación | `nav` etiquetado, enlaces | F03/F12 |
| `SearchField` | Header de foro | Mockup foro | Label/placeholder, atajo `/` no secuestra escritura, botón limpiar accesible | F03/F12 |
| `ThemeToggle` | Sistema/claro/oscuro | Requisito/observado icono ambiguo | Nombre accesible, estado, persistencia, sin flash | F03 |
| `SkipLinks` | Inicio/contenido/secciones | Especificación | Visibles al foco, orden lógico | F03/F05 |

## 3. Estructura del portafolio

| Componente | Descripción | Estados | Origen | A11y/riesgos | Fase |
| --- | --- | --- | --- | --- | --- |
| `SiteHeader` | Marca, nav, tema, CTA contextual | Default, activo, menú abierto, sticky opcional | Mockups | Un `nav` etiquetado; iconos con nombre; CTA unificado (Q-039); no tapar anclas | F03/F05 |
| `BrandMark` | `>_` + «MANCHAX17 / PORTFOLIO» | Claro/oscuro | Mockup | Texto alternativo/enlace a inicio | F03 |
| `SectionRail` | Lista 01–05 con activo | Desktop, oculto/índice móvil | Mockup | Enlaces/anclas, estado no solo color | F03/F05 |
| `SiteFooter` | Identidad, columnas, GitHub/LinkedIn, contacto, legal | Claro/oscuro, con/sin legal | Mockup + requisitos | Contraste sobre fondo escénico; targets; sin email destino | F03/F10 |
| `SectionShell` | Contenedor de sección con ancla, heading y ritmo | — | Especificación | Landmark/heading correcto; skip link | F03/F05 |
| `PageBackground` | Atmósfera/paisaje por sección | Claro/oscuro, reduced motion | Mockup | Decorativo `aria-hidden`; no compite con texto | F03/F08 |

## 4. Hero y trayectoria

| Componente | Descripción | Estados | Origen | A11y/riesgos | Fase |
| --- | --- | --- | --- | --- | --- |
| `Hero` | Nombre, alias, rol, descripción, CTAs, enlaces, ilustración | Claro/oscuro, móvil | Mockup + requisitos | `h1`; contraste; alt; no sobrecargar | F05 |
| `HeroIllustration` | Escritorio/monitor ilustrado con paisaje | Estático/animado opcional | Mockup | Decorativo o descripción breve; no bloquear LCP; optimizar peso | F05/F08 |
| `SocialLinks` | GitHub y LinkedIn confirmados | Default/focus | Mockup + identidad | URLs exactas, `rel`, nombres claros | F05/F09 |
| `ProfileTabs` / `TrajectorySelector` | Formación, Experiencia, Enfoque, Intereses | Seleccionado, focus, teclado | Mockup | Tabs/acordeón semántico; estado anunciado; contenido disponible sin JS | F05 |
| `TrajectoryContent` | Versión textual completa de trayectoria | Estático, reduced motion | Requisito | Coincide con la escena; legible sin monitor | F05 |
| `DesktopExperience` | Escena del monitor y secuencia A→D | A/B/C/D, fallback, reduced motion | Requisito + mockup | Ver [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md) | F05/F06 |
| `MonitorFrame` | Marco/pantalla del monitor | Escena activa/estática | Interpretación | No es un shell global; contenido fuera de la escena | F05 |
| `WorkspaceBar` | Barra de workspace Linux-inspired | Visual | Interpretación evaluada F02 | Decorativa o nombres accesibles; no foco atrapado | F05 |
| `NarrativeTerminal` | Terminal con comandos limitados | Reposo, comando seleccionado/resultado | Mockup + requisito | Texto real; sin shell; alternativa textual; no exigir tipeo | F05 |
| `EditorPane` | Editor tipo `trayectoria.md` | Estático/seleccionado | Mockup | HTML real, no imagen; contraste; line numbers decorativas ocultas | F05 |
| `FileExplorerPanel` | Explorador/ventanas/paneles internos | Visual | Interpretación evaluada F02 | No requerido para leer; sin trampa de foco | F05 |

## 5. Libros interactivos

| Componente | Descripción | Estados | Origen | A11y/riesgos | Fase |
| --- | --- | --- | --- | --- | --- |
| `BookShell` | Contenedor de libro con páginas, lomo y controles | Desktop doble página; móvil una; lista | Mockups + requisitos | Motor compartido si es viable; foco gestionado | F07 |
| `BookPage` | Página editorial | Activa, inactiva, transición | Mockup | Heading y contenido legibles; sin 3D en reduced motion | F07 |
| `BookControls` | Anterior/siguiente, indicador, índice | Default/focus/disabled | Mockup + requisitos | Botones etiquetados; teclado; anuncio de página | F07 |
| `BookIndex` / `BookListView` | Índice/alternativa de lista | Abierto/cerrado, filtro | Requisito | Mismos datos/enlaces; accesible sin metáfora | F07 |
| `BookPageAnnouncer` | Región viva de página actual | Cambio | Requisito | Anuncio conciso, no interrumpe | F07 |
| `ProjectSpread` | Ficha de proyecto + capturas/evidencias | Con/sin captura real | Mockup + requisitos | Campos completos; capturas reales con alt; sin métricas inventadas | F07/F09 |
| `ProjectMeta` | Chips de tecnologías/estado | — | Mockup | Texto legible | F07 |
| `TechnologySpread` | Categorías/tecnologías y enlaces a proyectos | Categoría activa | Mockup + requisitos | Sin porcentajes; enlaces verificables | F07/F09 |

## 6. Comunidad integrada y foro

| Componente | Descripción | Estados | Origen | A11y/riesgos | Fase |
| --- | --- | --- | --- | --- | --- |
| `CommunityTeaser` | Sección de portada con discusiones reales | Carga, datos, vacío, error | Mockup + requisito | Sin datos inventados; enlaces a hilos; fallback estático | F12 |
| `CommunityHeader` | Hero «Comunidad / Foro y discusión técnica» | Claro/oscuro | Mockup foro | `h1` en `/community`; contraste | F12 |
| `CommunitySearch` | Buscador con pista `/` | Default/focus/loading/empty | Mockup foro | Label, atajo no secuestra, limpiar accesible | F12 |
| `CommunitySidebar` | Nueva discusión, nav, categorías, actividad | Desktop/colapsado móvil | Mockup foro | Orden lógico; contadores reales; actividad real | F12 |
| `NewDiscussionButton` | CTA principal | Anónimo → login | Mockup + requisitos | Explica autenticación requerida | F12 |
| `CategoryList` | Categorías y contadores | Seleccionada, vacía | Mockup foro | Datos reales; no solo color; navegación | F12 |
| `RecentActivity` | Actividad reciente | Datos/vacío/carga | Mockup foro | Solo real; enlaces; evitar ruido para lectores | F12 |
| `DiscussionFilters` | Tabs y orden | Activo, focus | Mockup foro | Semántica de tabs/select; estado en URL | F12 |
| `DiscussionCard` | Hilo con pin, título, extracto, tags, métricas | Normal, fijado, leído, hover/focus | Mockup foro | Título enlace principal; pin con texto/aria; métricas reales | F12 |
| `DiscussionList` | Lista paginada | Carga, vacío, sin resultados, error | Mockup/requisito | Lista semántica; anuncios de actualización | F12 |
| `ProfileSummary` | Tarjeta de perfil | Propietario/usuario, stats reales | Mockup foro | Ocultar stats no reales; imagen alt | F12 |
| `CommunityInfo` / `CommunityRules` | Sobre la comunidad y reglas | — | Mockup foro | Enlaces y texto legible | F12 |
| `DiscussionDetail` | Hilo y comentarios | Carga/404/oculto | Requisito | Markdown saneado; jerarquía | F12 |
| `CommentThread` | Comentarios/respuestas anidadas | Vacío, carga, enviando | Requisito | Semántica de lista/hilos; foco tras publicar | F12 |
| `MarkdownEditor` | Creación/edición | Default/error/preview | Requisito | Labels, límites, vista previa accesible | F12 |
| `AuthPanel` | Login/registro | Anónimo/redirigiendo/error/expirado | Requisito | Foco, errores accesibles, retorno seguro | F11/F12 |
| `ModerationQueue` | Reportes y acciones | Estados de moderación | Requisito | Confirmaciones, motivo, auditoría | F13 |

## 7. Contacto y ambiente

| Componente | Descripción | Estados | Origen | A11y/riesgos | Fase |
| --- | --- | --- | --- | --- | --- |
| `ContactTrigger` | Acceso visible en footer | Default/focus | Requisito | Nombre claro; sin `mailto:` | F10 |
| `ContactForm` | Formulario compacto | Default/validación/enviando/éxito/error | Requisito | Labels, errores asociados, aviso privacidad, honeypot oculto accesible | F10 |
| `ContactDialog` | Diálogo equivalente | Abierto/cerrado | Requisito | Foco, Escape, retorno, `aria-modal` | F10 |
| `AmbientLayer` | Capa pastel no interactiva | Activa/pausada/estática/off | Requisito/ADR-0014 | `aria-hidden`, `pointer-events:none`, toggle, reduced motion | F08 |
| `MotionAuditFlag` | Utilidad de desarrollo (Could) | On/off | Requisito | Solo desarrollo; no afecta producción | F03 |

## 8. Matriz de estados mínimos

Todo componente interactivo debe definir, cuando aplique:

- default, hover, focus-visible, active/pressed, disabled;
- loading (si async), error, success;
- claro/oscuro;
- reduced motion;
- móvil/touch y teclado;
- estado vacío si muestra datos.

## 9. Reglas de implementación futura

- Composición con HTML semántico; islas mínimas en Astro.
- Sin framework adicional sin PoC y autorización (Q-010, ADR-0010).
- Sin dependencias de iconos/fuentes/animation sin revisar licencia y peso.
- Icon-only prohibido sin nombre accesible y tooltip.
- No usar `innerHTML` con contenido no confiable.
- Todos los datos de comunidad/contacto pasan por cliente API con timeout,
  estados y fallback.
- Los componentes de portada y foro comparten primitivas siempre que sea viable.

## 10. Inventario de componentes no cubiertos por mockups

Requieren diseño/validación antes de implementarse: `ContactForm/Dialog`,
`AuthPanel`, `DiscussionDetail`, `CommentThread`, `MarkdownEditor`,
`ModerationQueue`, estados de carga/error detallados, vistas móviles y
`DesktopExperience` en sus cuatro estados. Se especifican aquí a nivel de
comportamiento; no se generan imágenes nuevas sin autorización.
