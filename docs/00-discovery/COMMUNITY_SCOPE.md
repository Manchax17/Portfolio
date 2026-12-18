# Alcance de la comunidad y foro técnico

> **Revisión F00-R1/F01:** comunidad como producto propio con vista
> independiente `/community`, sección integrada en la página única y una única
> API/fuente de datos real. Sin Engineering Laboratory ni datos inventados
> (ADR-0013). Especificación UX detallada en
> [COMMUNITY_UX.md](../01-ux-design/COMMUNITY_UX.md).

## 1. Visión

Un foro técnico propio, construido con Spring Boot, integrado con el portafolio
y vinculado a proyectos y publicaciones reales. Debe demostrar autenticación,
autorización, persistencia, moderación, seguridad y operación reales. **No se
sustituye por Giscus, GitHub Discussions ni servicios backend-as-a-service.**

El foro es **posterior al lanzamiento del portafolio público**. Se implementa
en F11–F13, después de que la base técnica y el contenido estén estables. Esa
secuencia no debe retrasar la primera integración fullstack (F10): la sección
de comunidad de portada usa fallback estático hasta que existan datos reales.

## 2. Principios

1. **Backend propio.** Spring Boot + PostgreSQL + Flyway.
2. **Seguridad por defecto.** OAuth2/OIDC, sesiones revocables, cookies seguras,
   CSRF, validación y autorización en servidor.
3. **Contenido generado por usuarios (UGC) tratado como no confiable.** Markdown
   saneado, sin HTML crudo, sin scripts.
4. **Moderación explícita.** Reportes, cola, acciones con motivo y auditoría.
5. **Antispam proporcionado.** Rate limiting, cuentas nuevas limitadas,
   detección de duplicados, moderación.
6. **Privacidad.** Minimización, exportación y eliminación de cuenta.
7. **Accesibilidad.** Teclado, lectores de pantalla, foco, contraste.
8. **Simplicidad.** Sin tiempo real, chat, DMs ni gamificación en el MVP.

## 3. Alcance: Community MVP (F11–F13)

### 3.1. Identidad

- Registro/login mediante OAuth2/OIDC (proveedor a decidir: GitHub, Google u
  otro).
- Perfil público básico: username, display name, avatar, bio opcional.
- Roles: `MEMBER`, `MODERATOR`, `ADMIN`.
- Sesiones de servidor con expiración y revocación.
- Verificación de email cuando el proveedor lo permita.
- Suspensión y baneo con motivo.
- Exportación y eliminación de cuenta.

### 3.2. Discusión

- Categorías configurables (por ejemplo: Anuncios, Proyectos, Ingeniería,
  Preguntas, Meta; contenido real a definir).
- Etiquetas.
- Publicaciones con título, cuerpo Markdown saneado, categoría, etiquetas y
  vínculo opcional a proyecto/publicación real (no a laboratorio/demos
  retiradas).
- Comentarios y respuestas anidadas con profundidad limitada.
- Reacciones (tipo único o conjunto pequeño; a decidir).
- Búsqueda básica por título, cuerpo y etiquetas.
- Edición y borrado lógico por autor.
- Vista de actividad reciente.

### 3.3. Moderación y administración

- Reportes por miembros con motivo y detalle.
- Cola de moderación con estados (`OPEN`, `REVIEWING`, `RESOLVED`, `DISMISSED`).
- Acciones: ocultar, restaurar, borrar, bloquear, fijar, advertir, suspender.
- Motivo obligatorio y registro en auditoría.
- Panel/API de administración con control de rol.
- Política de contenido visible (normas de la comunidad).
- Registro de auditoría de acciones sensibles.

### 3.4. Antispam y abuso

- Rate limiting por IP y por usuario (login, registro, posts, comentarios,
  reportes, búsqueda).
- Límite de publicaciones para cuentas nuevas.
- Detección de duplicados por hash/contenido normalizado.
- Longitud máxima de títulos, cuerpo, comentarios y etiquetas.
- Bloqueo de enlaces o revisión previa para cuentas nuevas (a decidir).
- Lista de bloqueo de términos/dominios (opcional).
- Sin CAPTCHA inicialmente si OAuth2 reduce bots; añadir solo si hay abuso
  medido, evaluando privacidad y accesibilidad.
- Registro de intentos fallidos sin almacenar contraseñas (no hay contraseñas
  propias).

### 3.5. Notificaciones

- Notificaciones in-app: respuesta a tu post/comentario, mención, acción de
  moderación.
- Marcar como leída; preferencias básicas.
- Email fuera del Community MVP (requiere proveedor, consentimiento y plantillas).

## 4. Fuera del Community MVP

- Mensajería directa / chat en tiempo real.
- Subida de imágenes/archivos (evaluar almacenamiento, moderación y coste).
- Votación negativa, karma, badges y gamificación.
- Suscripciones, boletines y digest por email.
- Búsqueda avanzada/facetada.
- Aplicaciones móviles nativas.
- Federación ActivityPub.
- Multi-idioma del foro.
- Proveedor de identidad propio (Keycloak) o contraseñas locales.
- WebSockets.
- Analítica avanzada de usuarios.

## 5. Matriz de permisos propuesta

| Acción | Visitante | Member | Moderator | Admin |
| --- | --- | --- | --- | --- |
| Leer posts/comentarios públicos | Sí | Sí | Sí | Sí |
| Buscar contenido público | Sí | Sí | Sí | Sí |
| Crear post/comentario | No | Sí (con límites) | Sí | Sí |
| Editar/borrar propio contenido | No | Sí | Sí | Sí |
| Reaccionar | No | Sí | Sí | Sí |
| Reportar | No | Sí | Sí | Sí |
| Ver cola de moderación | No | No | Sí | Sí |
| Ocultar/restaurar contenido | No | No | Sí | Sí |
| Suspender usuario | No | No | Evaluar | Sí |
| Gestionar roles | No | No | No | Sí |
| Gestionar categorías/etiquetas | No | No | Evaluar | Sí |
| Ver auditoría | No | No | Parcial | Sí |

La autorización se comprueba en el servidor en cada operación; nunca se confía
en el cliente.

## 6. Flujo de moderación

```mermaid
stateDiagram-v2
    [*] --> OPEN: Miembro reporta
    OPEN --> REVIEWING: Moderador toma el caso
    REVIEWING --> RESOLVED: Acción aplicada con motivo
    REVIEWING --> DISMISSED: Sin infracción
    OPEN --> DISMISSED: Descartado
    RESOLVED --> [*]
    DISMISSED --> [*]
```

- Estados de contenido: `PUBLISHED`, `HIDDEN`, `DELETED`, `PENDING` (si se
  aprueba revisión previa).
- Toda acción genera `moderation_action` y `audit_log`.
- Restaurar debe ser posible y quedar auditado.
- Los moderadores no pueden modificar su propio rol ni borrar auditoría.

## 7. Seguridad

- OAuth2/OIDC con state/nonce/PKCE según proveedor.
- Cookies `HttpOnly`, `Secure`, `SameSite=Lax` o `Strict`.
- CSRF en formularios y mutaciones desde navegador.
- Sesiones revocables al cerrar sesión, suspender o eliminar cuenta.
- Validación de entrada con Bean Validation; límites de tamaño.
- Markdown renderizado con allowlist y sanitización; prohibido HTML crudo,
  `javascript:`, `data:` y estilos inline no confiables.
- Consultas parametrizadas (JPA/SQL preparado).
- Autorización por recurso (evitar IDOR).
- CSP estricta en frontend; sin `unsafe-inline` si es posible.
- Rate limiting en login, post, comentario, reporte y búsqueda.
- Logs sin secretos ni tokens; datos personales minimizados.
- Dependencias escaneadas en CI.
- Protección de la rama principal y revisión de cambios.

Detalle en [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md).

## 8. API propuesta (F11–F13)

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/v1/community/categories` | Categorías |
| GET | `/api/v1/community/tags` | Etiquetas |
| GET | `/api/v1/community/posts` | Listado paginado/filtrable |
| GET | `/api/v1/community/posts/{slug}` | Detalle |
| POST | `/api/v1/community/posts` | Crear (auth + CSRF) |
| PATCH | `/api/v1/community/posts/{id}` | Editar autor |
| DELETE | `/api/v1/community/posts/{id}` | Borrado lógico |
| GET | `/api/v1/community/posts/{id}/comments` | Comentarios |
| POST | `/api/v1/community/posts/{id}/comments` | Crear comentario |
| PATCH/DELETE | `/api/v1/community/comments/{id}` | Editar/borrar |
| POST/DELETE | `/api/v1/community/posts/{id}/reactions` | Reaccionar |
| POST | `/api/v1/community/reports` | Reportar |
| GET/POST | `/api/v1/admin/reports` | Cola de moderación |
| POST | `/api/v1/admin/moderation-actions` | Aplicar acción |
| GET/PATCH | `/api/v1/admin/users` | Gestión de usuarios |
| GET | `/api/v1/me` | Perfil y preferencias |
| DELETE | `/api/v1/me` | Eliminar cuenta |
| GET | `/api/v1/me/export` | Exportar datos |

Los contratos detallados y OpenAPI se definen en F11/F12. Las rutas son una
propuesta, no una implementación.

## 9. Integración con el portafolio

- `/community` es una vista independiente con lectura pública sin autenticación;
  la participación requiere autenticación.
- Rutas propuestas: `/community`, `/community/t/[slug]`, `/login`, `/register`.
  Las vistas de perfil, recuperación, edición y moderación se evalúan más
  adelante y requieren especificación previa (no se asumen rutas definitivas).
- La sección de comunidad de la página única muestra discusiones
  recientes/destacadas, comentarios/actividad y enlaces a discusiones
  individuales, con botón al foro completo cuando existan datos reales.
- La sección de portada y el foro consumen **la misma API y los mismos datos**;
  no se duplican comentarios ni contadores ni se mantienen dos comunidades.
- Las discusiones pueden vincularse a proyectos o publicaciones reales; no
  existen vínculos activos al Engineering Laboratory retirado.
- El contenido profesional y los proyectos siguen siendo estáticos; si el foro
  está caído, el portafolio y sus enlaces no se rompen.
- Sin backend/datos reales, la sección de portada usa estado vacío/fallback
  honesto. Los datos de los mockups (usuarios, contadores, tiempos, vistas) son
  ilustrativos y no se publican como reales.
- La navegación principal no depende del foro para funcionar.
- El lanzamiento del portafolio público es independiente de la entrega de
  comunidad; el contacto en footer tampoco depende del foro.

## 9.1. Experiencia visual y estados

- El foro comparte tokens, tipografía, componentes base, header/footer y temas
  claro/oscuro con el portafolio (ADR-0014).
- Estados requeridos: carga, vacío, error, filtros, detalle, creación,
  comentarios/respuestas, login/registro y moderación cuando aplique.
- Los mockups solo cubren principalmente la lista de foro en claro/oscuro; el
  resto de vistas queda pendiente de diseño/validación, sin generar imágenes
  nuevas sin autorización.

## 10. Privacidad y datos

- Datos mínimos: identificador del proveedor, email (si se comparte), username,
  display name, avatar, bio, contenido y metadatos de actividad.
- Base legal y política de privacidad a definir con el propietario.
- Exportación de datos y eliminación de cuenta.
- Anonimización del contenido tras eliminación (o borrado según política).
- Retención de reportes/auditoría y backups documentada.
- Sin rastreo publicitario ni venta de datos.
- Cookies esenciales para sesión; analítica solo si se aprueba.

## 11. Fases

| Fase | Entregable | Criterio de salida |
| --- | --- | --- |
| F11 | Identidad, OAuth2/OIDC, sesiones, roles, `/me`, export/delete | Login/logout, sesión revocable, roles y pruebas de seguridad |
| F12 | Categorías, tags, posts, comentarios, reacciones, búsqueda, vínculos | CRUD autorizado, paginación, sanitización, e2e |
| F13 | Reportes, moderación, admin, notificaciones, auditoría | Cola de moderación, acciones auditadas, pruebas de abuso |

## 12. Criterios de aceptación del Community MVP

- [ ] Ningún servicio BaaS/Giscus/GitHub Discussions sustituye al backend.
- [ ] Autenticación OAuth2/OIDC funcional con cookies seguras y CSRF.
- [ ] Roles y permisos verificados en servidor con pruebas.
- [ ] Posts/comentarios sanitizados; XSS y SQLi cubiertos por pruebas.
- [ ] Rate limiting y límites de contenido activos.
- [ ] Reportes y moderación con motivo y auditoría.
- [ ] Exportación y eliminación de cuenta funcionales.
- [ ] Accesibilidad WCAG 2.2 AA en las vistas del foro.
- [ ] El sitio profesional funciona con el foro caído; la sección de portada no
      inventa datos ni actividad.
- [ ] `/community` permite lectura pública y redirige participación a
      login/registro.
- [ ] Portada y foro muestran la misma discusión/comentarios desde la misma API.
- [ ] Backups y restauración probados.

## 13. Decisiones pendientes

- Proveedor OAuth2/OIDC (GitHub, Google, ambos).
- Nombre y dominio del foro.
- Categorías iniciales y política de contenido.
- Reacciones: un tipo o varios.
- Markdown: librería y allowlist.
- Búsqueda: `ILIKE` vs full-text.
- Notificaciones in-app vs email.
- Subida de imágenes (fuera del MVP).
- CAPTCHA/antispam adicional si hay abuso.
- Plazos de retención y texto legal.
- Rutas finales de perfil, recuperación, edición y moderación.
- Contenido inicial real de categorías y discusiones (no se usan datos de
  mockup como reales).
- Orden/filtros exactos de la sección de comunidad en portada y umbral de
  publicación cuando no haya datos suficientes.
