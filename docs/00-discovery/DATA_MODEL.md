# Modelo de datos preliminar

> **Fase 00 no crea tablas, entidades JPA ni migraciones.** Este documento es un
> modelo conceptual y lógico para revisión. La implementación comienza en F10
> (persistencia) y F11–F13 (identidad y comunidad).

## 1. Principios

1. **El contenido profesional no vive en la base de datos.** Es estático,
   versionado y validado en build.
2. **PostgreSQL es la única base de datos.** Sin Redis, MongoDB ni brokers.
3. **Integridad primero.** Claves foráneas, restricciones `NOT NULL`, `UNIQUE`,
   `CHECK` y tipos adecuados.
4. **Migraciones versionadas con Flyway.** Cambios expand-contract y compatibles
   hacia atrás.
5. **Privacidad por diseño.** Minimización, anonimización, retención definida.
6. **Sin porcentajes de conocimiento.** Las tecnologías se evidencian con
   proyectos y enlaces.
7. **Contacto protegido.** El email destino no forma parte del contenido
   público ni de snapshots/JSON del frontend; vive solo como secreto de
   servidor/proveedor (ADR-0015). Los mensajes de contacto, si se persisten,
   tienen minimización y retención definidas según Q-014.
8. **Timestamps con zona horaria** (`timestamptz`).
9. **Borrado lógico donde la recuperación importa**; borrado físico o
   anonimización cuando lo exige la privacidad.

## 2. Convenciones propuestas

- Tablas y columnas en `snake_case`, nombres en singular.
- Claves primarias `id BIGINT GENERATED ALWAYS AS IDENTITY` (índice eficiente,
  no expuestas innecesariamente). Los recursos públicos usan `slug`/`username`.
- Fechas: `created_at`, `updated_at`, `deleted_at` con `timestamptz`.
- Concurrencia optimista: columna `version BIGINT NOT NULL DEFAULT 0` en
  entidades editables.
- Enumeraciones cerradas como `VARCHAR` con `CHECK` o tipos enum de PostgreSQL;
  preferir `VARCHAR + CHECK` para facilitar migraciones.
- Restricciones de unicidad sobre slugs normalizados (`lower(slug)` o slug ya
  normalizado en aplicación).
- Migraciones `V1__...`, `V2__...`; nunca editar una migración ya aplicada.

## 3. Modelo de contenido profesional (estático)

No es un esquema de base de datos. Se describe para el esquema de validación de
build.

```mermaid
erDiagram
    PROFILE ||--o{ EXPERIENCE : has
    PROFILE ||--o{ EDUCATION : has
    PROFILE ||--o{ CERTIFICATION : has
    PROFILE ||--o{ PUBLICATION : has
    PROFILE ||--o{ SOCIAL_LINK : has
    PROFILE ||--|| CV : provides
    PROJECT }o--o{ TECHNOLOGY : uses
    EXPERIENCE }o--o{ TECHNOLOGY : uses
    PROJECT ||--o{ PROJECT_DECISION : documents
    PROJECT ||--o{ PROJECT_EVIDENCE : evidences
```

### 3.1. Entidades de contenido

| Entidad | Campos mínimos | Reglas |
| --- | --- | --- |
| `Profile` | `name`, `headline`, `summary`, `location`, `contact`, `links`, `avatar` | `summary` legible; enlaces `https`; sin teléfono/email destino público; `contact` limitado a textos/acción opaca, nunca dirección destino |
| `Experience` | `id`, `company`, `role`, `startDate`, `endDate`/`current`, `summary`, `achievements[]`, `technologies[]`, `links[]` | Fechas ISO válidas; `endDate` ≥ `startDate`; logros verificables |
| `Education` | `id`, `institution`, `degree`, `field`, `startDate`, `endDate`, `details[]` | Fechas coherentes |
| `Project` | `slug`, `title`, `summary`, `status`, `featured`, `order`, `relevance`, `role`, `timeline`, `technologies[]`, `problem`, `architecture`, `decisions[]`, `results[]`, `evidence[]`, `links` | `slug` único; `order` configurable; resultados con evidencia; sin métricas inventadas |
| `Technology` | `slug`, `name`, `category`, `description`, `projects[]`, `links[]` | Categoría cerrada; sin porcentajes; evidencia obligatoria o justificación |
| `Certification` | `name`, `issuer`, `date`, `credentialUrl`, `skills[]` | Solo certificaciones reales; enlace verificable |
| `Publication` | `slug`, `title`, `publisher`, `date`, `url`, `summary`, `tags[]` | URL accesible; fecha ISO |
| `SocialLink` | `label`, `url`, `rel`, `icon` | `rel` seguro; sin URLs `javascript:` |
| `CV` | `locale`, `url`, `updatedAt` | PDF/HTML real; fecha de actualización |

### 3.2. Reglas de validación

- Esquema JSON Schema (o equivalente) versionado junto al contenido.
- Fallo de validación = fallo de build, no advertencia.
- Slugs únicos y estables (no romper URLs publicadas; usar redirects si cambian).
- Referencias entre proyectos, tecnologías y evidencias deben resolver.
- Campos opcionales explícitos; no se publican placeholders.
- Datos de resultados solo si existe evidencia enlazada o aprobación del
  propietario.
- El generador SVG y Astro consumen la misma fuente y las mismas reglas.

## 4. Modelo lógico de comunidad, identidad y moderación

Este modelo se implementa por fases: identidad en F11, comunidad en F12,
moderación/auditoría en F13. No se crea nada en Fase 00.

```mermaid
erDiagram
    APP_USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : assigned
    APP_USER ||--o{ POST : writes
    APP_USER ||--o{ COMMENT : writes
    APP_USER ||--o{ REACTION : creates
    APP_USER ||--o{ REPORT : files
    APP_USER ||--o{ MODERATION_ACTION : performs
    APP_USER ||--o{ NOTIFICATION : receives
    APP_USER ||--o{ USER_SESSION : owns
    CATEGORY ||--o{ POST : groups
    POST ||--o{ COMMENT : contains
    COMMENT ||--o{ COMMENT : replies
    POST }o--o{ TAG : tagged
    POST ||--o{ REACTION : receives
    COMMENT ||--o{ REACTION : receives
    POST ||--o{ REPORT : reported
    COMMENT ||--o{ REPORT : reported
    REPORT ||--o{ MODERATION_ACTION : resolved_by
    APP_USER ||--o{ AUDIT_LOG : acts
```

### 4.1. Identidad y acceso

| Tabla | Columnas principales | Restricciones |
| --- | --- | --- |
| `app_user` | `id`, `public_id` (UUID opcional), `username`, `email`, `email_verified_at`, `display_name`, `avatar_url`, `bio`, `status`, `created_at`, `updated_at`, `deleted_at`, `version` | `username` único (case-insensitive), `email` único; `status` ∈ `ACTIVE`, `SUSPENDED`, `DELETED` |
| `role` | `id`, `code`, `name`, `description` | `code` único: `MEMBER`, `MODERATOR`, `ADMIN` |
| `user_role` | `user_id`, `role_id`, `granted_at`, `granted_by` | PK compuesta; FK; no duplicados |
| `oauth_identity` | `id`, `user_id`, `provider`, `subject`, `email_at_provider`, `created_at` | Único `(provider, subject)`; un usuario puede tener varios proveedores |
| `user_session` | `id`, `user_id`, `created_at`, `last_accessed_at`, `expires_at`, `revoked_at`, `ip_hash`, `user_agent` | Índice por `user_id`, `expires_at`; idealmente Spring Session JDBC si se adopta |
| `login_attempt` | `id`, `identifier_hash`, `ip_hash`, `success`, `created_at` | Para rate limiting; retención corta |

**Decisión pendiente:** si las sesiones usan Spring Session JDBC (tablas
gestionadas) o una tabla propia. En ambos casos deben ser revocables y expirar.

### 4.2. Comunidad

| Tabla | Columnas principales | Restricciones e índices |
| --- | --- | --- |
| `category` | `id`, `slug`, `name`, `description`, `sort_order`, `created_at`, `updated_at` | `slug` único; orden |
| `tag` | `id`, `slug`, `name`, `created_at` | `slug` único; uso moderado |
| `post` | `id`, `author_id`, `category_id`, `title`, `slug`, `body_markdown`, `body_html_sanitized` (o render en servidor), `status`, `pinned`, `locked`, `linked_resource_type`, `linked_resource_slug`, `created_at`, `updated_at`, `deleted_at`, `version` | `slug` único; `status` ∈ `DRAFT`, `PUBLISHED`, `HIDDEN`, `DELETED`; índices `(category_id, created_at)`, `(author_id, created_at)`, `(status)` |
| `post_tag` | `post_id`, `tag_id` | PK compuesta; FKs |
| `comment` | `id`, `post_id`, `author_id`, `parent_id`, `body_markdown`, `body_html_sanitized`, `status`, `created_at`, `updated_at`, `deleted_at`, `version` | `parent_id` mismo `post`; profundidad máxima (p. ej. 3); índices `(post_id, created_at)`, `(parent_id)` |
| `reaction` | `id`, `user_id`, `post_id`, `comment_id`, `type`, `created_at` | CHECK exactamente un objetivo (`post_id` XOR `comment_id`); único activo por usuario/objetivo/tipo; índices por objetivo |
| `report` | `id`, `reporter_id`, `post_id`, `comment_id`, `reason_code`, `details`, `status`, `created_at`, `resolved_at`, `resolved_by` | CHECK un objetivo; `status` ∈ `OPEN`, `REVIEWING`, `RESOLVED`, `DISMISSED`; índice `(status, created_at)` |
| `moderation_action` | `id`, `moderator_id`, `report_id`, `target_type`, `target_id`, `action`, `reason`, `previous_state`, `new_state`, `created_at` | `action` ∈ `HIDE`, `RESTORE`, `DELETE`, `LOCK`, `PIN`, `WARN`, `SUSPEND`, `BAN`; auditoría |
| `notification` | `id`, `user_id`, `type`, `payload_json`, `read_at`, `created_at` | Índice `(user_id, read_at, created_at)` |
| `audit_log` | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `metadata_json`, `ip_hash`, `created_at` | Append-only desde la aplicación; sin secretos ni datos personales innecesarios |
| `content_filter` | `id`, `pattern`, `kind`, `active`, `created_at` | Opcional; evaluar antes de añadir |

### 4.3. Reglas de integridad y borrado

- `post.author_id` y `comment.author_id`: al eliminar una cuenta, **anonimizar**
  el usuario y conservar el contenido (o borrar según política). Evitar
  `ON DELETE CASCADE` indiscriminado que destruya conversaciones.
- `comment.parent_id`: `ON DELETE SET NULL` o borrado lógico; no permitir
  ciclos ni padres de otro post.
- `reaction` y `report`: CHECK de objetivo único; unicidad para evitar duplicados.
- `post_tag`: `ON DELETE CASCADE` al borrar post/tag.
- `moderation_action` y `audit_log`: sin borrado desde la aplicación.
- `user_session`: borrado/expiración; revocación inmediata en logout/suspensión.
- Búsqueda: inicialmente `ILIKE` con límites; si el volumen lo exige, columna
  `tsvector` generada + índice GIN. No añadir extensiones sin justificar.
- Enlaces a recursos profesionales: `linked_resource_type` ∈ `PROJECT`,
  `PUBLICATION`, `LAB_EXPERIMENT`; `linked_resource_slug` validado contra el
  snapshot de contenido. No hay FK porque el contenido es estático; se valida en
  aplicación/build y se muestra fallback si el recurso ya no existe.

## 5. Índices y consultas previstas

| Consulta | Índice |
| --- | --- |
| Posts por categoría, recientes | `post(category_id, created_at DESC)` |
| Posts por autor | `post(author_id, created_at DESC)` |
| Posts publicados | parcial `post(status) WHERE status='PUBLISHED'` |
| Búsqueda por título/cuerpo | trigram/GIN o `tsvector` (evaluar) |
| Comentarios de un post | `comment(post_id, created_at)` |
| Respuestas de un comentario | `comment(parent_id, created_at)` |
| Reacciones por objetivo | índice parcial/compuesto por `post_id`/`comment_id` |
| Reportes abiertos | `report(status, created_at)` |
| Notificaciones no leídas | `notification(user_id, read_at)` |
| Sesiones activas | `user_session(user_id, expires_at)` |
| Auditoría por entidad | `audit_log(entity_type, entity_id, created_at)` |

## 6. Migraciones y evolución

- Flyway con ubicación `classpath:db/migration` (propuesta).
- `V1__baseline.sql`: solo cuando exista el primer módulo persistente (F10/F11).
- Cambios destructivos en dos despliegues (expand → migrate → contract).
- Migraciones idempotentes no: Flyway garantiza ejecución única; escribir SQL
  claro y probado.
- Pruebas de migración con Testcontainers sobre PostgreSQL de versión fijada.
- Estrategia de rollback: migraciones compatibles hacia atrás; backup antes de
  cambios de riesgo.
- No usar `ddl-auto=update/create` en ningún entorno compartido.

## 7. Retención y privacidad (propuesta)

| Dato | Retención | Acción |
| --- | --- | --- |
| Cuenta activa | Mientras exista | — |
| Cuenta eliminada | Periodo de gracia (p. ej. 14 días) y luego anonimización/borrado | Definir política legal |
| Sesiones | Hasta expiración/revocación | Limpieza periódica |
| Login attempts | 30–90 días | Agregados/hash |
| Reportes y moderación | 1–2 años | Auditoría |
| Audit log | 1–2 años | Sin datos personales innecesarios |
| Notificaciones | 90 días o hasta lectura + X | Limpieza |
| Backups | Según proveedor (7–30 días) | Cifrado y acceso restringido |

Los plazos definitivos requieren revisión legal y decisión del propietario; no
se presentan como obligación legal.

## 8. Copias de seguridad y restauración

- Backup automático diario de PostgreSQL; retención según proveedor.
- Backups cifrados en reposo y en tránsito.
- Restauración documentada y probada al menos una vez antes del lanzamiento y
  ante cambios mayores de esquema.
- RPO/RTO preliminares: RPO ≤24 h, RTO ≤4 h (ajustar según proveedor/coste).
- No almacenar backups en el repositorio Git.

## 9. Lo que explícitamente no se hace en Fase 00

- No crear tablas, schemas, extensiones ni bases de datos.
- No crear entidades JPA, repositorios, DTOs ni migraciones.
- No crear el esquema de contenido como archivo de datos todavía: el contenido
  real lo aporta el propietario en F09.
- No elegir todavía proveedor OAuth2 ni versión exacta de PostgreSQL.
- No implementar búsqueda, notificaciones ni moderación.

## 10. Decisiones pendientes

- Estrategia de PK: BIGINT identity vs UUID (propuesta: BIGINT interno + slug).
- Sesiones: Spring Session JDBC vs tabla propia.
- Renderizado de Markdown y sanitización (servidor vs cliente; librería).
- Búsqueda: `ILIKE` vs `tsvector` vs trigram.
- Profundidad máxima de comentarios.
- Política de anonimización vs borrado de contenido.
- Retención legal definitiva.
- Versión de PostgreSQL y extensiones permitidas.
- Notificaciones por email (requiere proveedor y consentimiento).
