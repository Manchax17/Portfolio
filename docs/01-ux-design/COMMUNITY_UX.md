# Experiencia de comunidad

**Estado:** especificación UX a partir de los mockups de foro y de los
requisitos de comunidad. No hay foro implementado ni datos reales. Las vistas
no cubiertas por mockups quedan pendientes de diseño; no se generan imágenes
nuevas sin autorización.

## 1. Principios

1. **Comunidad propia.** Backend Spring Boot; sin Giscus, GitHub Discussions ni
   BaaS (ADR-0002, `FR-COMMUNITY-001`).
2. **Lectura pública, participación autenticada.** Leer no requiere sesión;
   crear, comentar o reaccionar sí.
3. **Un solo origen de datos.** La sección de comunidad de la portada y
   `/community` consumen la misma API/datos; los comentarios no se duplican.
4. **Cero datos inventados.** Usuarios, contadores, vistas, tiempos, actividad
   y estadísticas de los mockups son ilustrativos; se muestran solo datos
   reales o estados vacíos/ocultos.
5. **Portafolio independiente.** El portafolio público funciona si el foro o su
   backend están caídos; la sección de portada muestra fallback honesto.
6. **Coherencia visual.** Mismos tokens, tipografía, header/footer y estados
   que la portada (`FR-DESIGN-007`).
7. **Lenguaje del producto.** La referencia «Engineering Laboratory» de los
   mockups debe sustituirse en el contenido de ejemplo; no se edita la imagen
   original.

## 2. Sección de comunidad en la portada (`/#comunidad`)

### 2.1. Contenido

- Título y texto breve.
- Tabs/filtros acordados, por ejemplo Recientes / Populares / Categorías; el
  número y el nombre se validan en F12/Q-018.
- Lista breve de discusiones reales: título (enlace), extracto, categoría,
  etiquetas, respuestas y actividad reciente si son reales.
- Tarjeta «Únete a la comunidad» y CTA «Ir al foro completo ↗» hacia
  `/community` cuando existan datos reales y aporte.
- Enlace a discusiones individuales (`/community/t/[slug]`).

### 2.2. Estados

| Estado | Comportamiento |
| --- | --- |
| Carga | Skeleton estable, sin bloquear el resto de la portada |
| Datos reales | Lista con enlaces y actividad real |
| Vacío | Mensaje honesto («Aún no hay discusiones publicadas»); CTA coherente |
| Error/timeout | Mensaje breve con reintento; no detalles internos |
| Backend caído | Fallback estático; el portafolio y el contacto siguen operativos |
| Sin JS | Si los datos no vienen en build, enlace a `/community`; sin inventar contenido |

### 2.3. Accesibilidad

- Lista semántica y encabezados jerárquicos.
- Tabs con roles/teclado o enlaces si son filtros de URL; estado no solo color.
- El título es el enlace principal de cada hilo.
- Región viva discreta para cambios de filtro/carga; no robar foco.
- Sin dependencia de hover para ver metadatos.

## 3. Foro `/community` — lista de discusiones

Referencia visual: [Light_Forum.png](../../mockups/Light_Forum.png) y
[Night_Forum.png](../../mockups/Night_Forum.png). Datos ilustrativos.

### 3.1. Estructura

| Zona | Contenido |
| --- | --- |
| Header | Compartido con portada; «Comunidad» activo; CTA unificado (Q-039) |
| Hero de comunidad | Título «Comunidad», subtítulo, buscador con pista de atajo `/` |
| Sidebar izquierdo | Botón «Nueva discusión»; navegación (Inicio, Recientes, Populares, filtro acordado); Categorías con contadores reales si se muestran; Actividad reciente real |
| Centro | Tabs/filtros, orden, lista de hilos, paginación |
| Panel derecho | Perfil real del propietario/usuario (sin stats inventadas), «Sobre la comunidad», reglas y enlace a reglas completas |
| Footer | Compartido con portada, con contacto seguro |

### 3.2. Decisiones pendientes observadas

- **Navegación lateral:** «Siguiendo» en claro vs «Sin responder» en oscuro.
  Decidir filtros reales en F12 (Q-018); no asumir ambos.
- **CTA del header:** «Comunidad ↗» en portada vs «Contacto» en foro. Unificar
  en F03/Q-039.
- **Estadísticas de perfil:** 128 aportes/24 discusiones/496 reacciones son
  ilustrativas; ocultar o calcular con datos reales.
- **Categorías y contadores:** los 7 nombres y números del mockup son
  ilustrativos; definir categorías reales (Q-018) y mostrar contadores solo si
  son reales.
- **Búsqueda:** implementación pendiente Q-020; placeholder orientativo, label
  accesible, atajo `/` que no secuestre escritura.
- **Paginación:** tamaño de página y comportamiento en móvil a validar.

### 3.3. Tarjeta de hilo

Cada tarjeta muestra: título como enlace, extracto breve, categoría/etiquetas,
autor si es público y real, respuestas, vistas si se muestran y tiempo relativo
con fecha absoluta accesible. Fijado (pin) con indicador visual **y** texto o
nombre accesible; no solo icono/color.

Estados: normal, hover, focus, visitado/leído (si se implementa), fijado,
oculto/eliminado si aplica. No usar métricas inventadas.

### 3.4. Búsqueda, filtros y orden

- Búsqueda por título/cuerpo/etiqueta (Q-020); enviar con Enter/botón; botón
  limpiar con nombre accesible.
- Filtros y orden representados en query params compartibles
  (`?sort=recent&category=...`) y restaurables.
- Resultados vacíos con texto claro y acción para limpiar filtros.
- Cambio de filtro actualiza la lista y anuncia el resultado; foco gestionado.
- En móvil, filtros en fila desplazable o selector accesible, sin scroll
  horizontal de página.

### 3.5. Estados de la lista

| Estado | Comportamiento |
| --- | --- |
| Carga | Skeleton con dimensiones estables; sin saltos |
| Vacío | «Aún no hay discusiones» + acción (crear si autenticado, login si no) |
| Sin resultados | Explicar filtros/búsqueda y ofrecer limpiar |
| Error API | Mensaje comprensible, reintento, sin trazas |
| Sin conexión | Aviso discreto; contenido ya cargado se mantiene |
| Paginación | Navegación semántica; página actual; foco/scroll razonable al cambiar |

### 3.6. Autenticación y participación

- «Nueva discusión»: si anónimo, explicar que se requiere sesión y ofrecer
  `/login` o `/register` conservando retorno seguro.
- Acciones de respuesta/reacción/reporte/edit/borrar según sesión y permisos.
- Estados: anónimo, autenticado, sesión expirada, cuenta suspendida/sin
  permisos, proveedor cancelado/error.
- Sin tokens en URL; redirección con allowlist; CSRF.

## 4. Detalle de discusión `/community/t/[slug]`

Vista pendiente de mockup; especificación de comportamiento:

- Breadcrumb/volver a `/community`.
- Título (`h1`), autor/fecha, categoría, tags, cuerpo Markdown saneado,
  reacciones, acciones (responder, reportar, editar/borrar propias).
- Comentarios/respuestas en hilo con profundidad limitada y orden acordado.
- Enlace a proyecto/publicación real si existe vínculo (sin inventar).
- Estados: carga, 404/no encontrada, eliminada/oculta, error, sin comentarios,
  enviando, error de validación.
- Participación requiere sesión; redirige a login si no la hay.
- Accesibilidad: headings, regiones de comentarios, anuncio y foco tras
  publicar, enlaces permanentes, acciones no dependientes de hover.
- Móvil: una columna; sangría limitada; editor usable.

## 5. Crear/editar discusión

- Título, categoría, etiquetas, cuerpo Markdown con vista previa opcional,
  vínculo opcional a proyecto real.
- Validación cliente/servidor, límites, errores accesibles, foco al primer
  error.
- Estados: borrador local opcional, enviando, éxito (redirige al detalle o
  muestra enlace), error con reintento.
- Sanitización en servidor; política de enlaces/cuentas nuevas a definir.
- Editor y preview accesibles; sin `innerHTML` con contenido no confiable.

## 6. Comentarios y respuestas

- Comentario raíz y respuestas anidadas con profundidad máxima definida en
  F12.
- Markdown saneado con allowlist (Q-029).
- Edición/borrado propias; reportar contenido.
- Reacciones (Should) una por usuario/objeto.
- Estados vacío/carga/error/envío; confirmación accesible y foco al nuevo
  contenido.
- Paginación/orden a definir; no anidamiento infinito en móvil.

## 7. Autenticación: login y registro

- Rutas propuestas `/login`, `/register` (proveedor Q-006).
- Explicación breve, botón/proveedor OAuth2/OIDC, enlaces entre ambas,
  aviso de privacidad, retorno seguro.
- Estados: anónimo, redirigiendo, error/cancelado, sesión expirada, ya
  autenticado, cuenta suspendida.
- Sesión segura (cookies, CSRF, expiry); logout claro.
- Recuperación/perfil/edición pendientes de rutas y diseño (Q-038).
- Accesibilidad: página con `h1`, foco, errores anunciados; sin modales
  obligatorios.

## 8. Perfil, moderación y administración

- Perfil público: datos reales, discusiones y actividad real; sin métricas
  inventadas.
- Moderación: reportes, cola, estados abierta/en revisión/resuelta/descartada,
  acciones con motivo, auditoría, permisos por rol.
- Diseño/rutas pendientes (Q-038); no implementar en F01/F12 sin
  especificación.
- Acciones destructivas con confirmación accesible y foco gestionado.

## 9. Coherencia con el portafolio

- Mismos tokens/tema (claro/oscuro/sistema) y componentes base.
- Header/footer compartidos; CTA y navegación unificados (Q-039).
- El foro puede tener densidad mayor (listas, sidebar), pero no debe parecer
  una app ajena ni un dashboard genérico.
- Sin neón/glow/glassmorphism; atmósfera moderada.
- Deep links y estados coherentes con [INFORMATION_ARCHITECTURE.md](INFORMATION_ARCHITECTURE.md).

## 10. Rendimiento y seguridad UX

- Timeouts y fallback; la portada no espera al foro.
- Paginación/caché y búsqueda eficiente (Q-020).
- Rate limiting y antispam invisibles para el usuario legítimo (Q-028).
- Errores sin filtrar trazas ni detalles internos.
- Contenido de usuario siempre escapado/saneado.
- No exponer emails de usuarios ni datos privados en HTML público.
- Markdown: enlaces externos con `rel`, imágenes no confiables restringidas.

## 11. Pendientes y decisiones

- Q-006 proveedor OAuth; Q-018 categorías/normas/filtros; Q-020 búsqueda;
  Q-037 datos ilustrativos; Q-038 rutas de perfil/moderación; Q-039 CTA/iconos;
  Q-039 y textos de reglas; paginación; notificaciones in-app (F13); retención
  legal (Q-017).

## 12. Referencias

- [VIEW_SPECIFICATIONS.md](VIEW_SPECIFICATIONS.md)
- [COMPONENT_INVENTORY.md](COMPONENT_INVENTORY.md)
- [MOCKUP_INVENTORY.md](MOCKUP_INVENTORY.md)
- [COMMUNITY_SCOPE.md](../00-discovery/COMMUNITY_SCOPE.md)
- [ARCHITECTURE.md](../00-discovery/ARCHITECTURE.md)
