# Gestión de sesiones — arquitectura

**Estado:** implementado (esta rama). **Relacionado:** ADR-0008, ADR-0018.

## Arquitectura actual

- **Proveedor de identidad:** Google OAuth2 (scopes `profile`, `email`; sin
  `openid`, no se guardan access tokens de Google).
- **Sesión de aplicación:** servidor, cookie `JSESSIONID` HttpOnly.
  Persistencia en PostgreSQL vía **Spring Session JDBC** — sobreviven
  reinicios del backend y permiten revocar borrando la fila.
- **Esquema:** tablas `SPRING_SESSION` / `SPRING_SESSION_ATTRIBUTES`
  propiedad de Flyway (`V4__spring_session_jdbc.sql`), con
  `spring.session.jdbc.initialize-schema=never`. No hay otro mecanismo de
  inicialización compitiendo.
- **Configuración explícita:** `@EnableJdbcHttpSession` en
  `JdbcSessionConfig` — en Boot 4.2 la autoconfiguración JDBC de sesión no
  se activa solo con la dependencia en el classpath, por eso se declara.

## Flujo de autenticación (Google OAuth2)

1. El navegador pide `/oauth2/authorization/google` → redirige a Google
   (con PKCE, `code_challenge_method=S256`).
2. Google devuelve el código a `/login/oauth2/code/google`.
3. `ForumOAuth2UserService` obtiene el perfil, crea la cuenta local la
   primera vez (rol `MEMBER`, handle único derivado) y refresca solo el
   email en logins posteriores — nombre/avatar/bio editables nunca se
   sobrescriben.
4. Spring Security rota el identificador de sesión (session fixation
   protection, `migrateSession` — comportamiento por defecto).
5. El handler de éxito redirige a `{FRONTEND_BASE_URL}/#comunidad`.

## Ciclo de vida

| Etapa | Mecanismo |
|---|---|
| Creación | Al autenticarse (cookie `JSESSIONID` nueva y rotada). |
| Persistencia | Filas en PostgreSQL (`SPRING_SESSION` enlaza `PRINCIPAL_NAME` con la cuenta). |
| **Idle timeout** | `spring.session.timeout` — **30 min** por defecto (`SESSION_TIMEOUT`); cada actividad autenticada lo desliza. |
| **Timeout absoluto** | `AbsoluteSessionTimeoutFilter` — **12 h** desde el primer uso autenticado (`SESSION_ABSOLUTE_TIMEOUT`), aunque haya actividad. Al excederlo: invalida la sesión y limpia el contexto → la siguiente petición a la API responde `401`. |
| Expiración en BD | El repositorio JDBC marca sesiones expiradas por `EXPIRY_TIME`; una fila expirada no se devuelve como sesión viva. |
| Invalidación | Logout (`invalidateHttpSession(true)` + borrado de la cookie), filtro de timeout absoluto y borrado directo de la fila (revocación administrativa). |
| Renovación tras login | El id de sesión cambia siempre en autenticación (anti-fijación). |

## Cookie de sesión

| Atributo | Valor |
|---|---|
| Nombre | `JSESSIONID` (el de Spring Session/JDBC) |
| HttpOnly | `true` (siempre) |
| Secure | `SESSION_COOKIE_SECURE` — `false` en local, **`true` obligatorio en producción HTTPS** |
| SameSite | `Lax` (funciona con el retorno desde Google y bloquea CSRF cross-site básico) |
| Path | `/` |

## Política de concurrencia

- Máximo **5 sesiones simultáneas** por principal
  (`maximumSessions(5)`). Al superarlas se expulsa la más antigua
  (`maxSessionsPreventsLogin(false)`): el usuario nunca queda bloqueado,
  su sesión más vieja deja de valer.

## CSRF

- `CookieCsrfTokenRepository.withHttpOnlyFalse()`: la cookie `XSRF-TOKEN`
  es legible por el JS del frontend y se reenvía como cabecera
  `X-XSRF-TOKEN`. En despliegues mismo-origen (proxy) el token se lee de
  la cookie; en desarrollo separado (4321 ↔ 18080) el frontend usa el
  cuerpo de `GET /api/v1/csrf` porque el navegador no puede leer cookies
  de otro origen.
- Sin token válido, todo POST/PUT/DELETE responde **403**.

## Autorización (estado real verificado en código)

| Ruta | Acceso |
|---|---|
| `GET /actuator/health`, `GET /api/v1/community/**`, `GET /api/v1/users/{idOrHandle}`, `GET /api/v1/csrf` | Público |
| `GET /api/v1/me`, `PUT /api/v1/me/profile` | Autenticado (401 si no; cuenta desconocida también 401) |
| `DELETE /api/v1/admin/users/{id}/sessions` | **ROLE_ADMIN** (403 si no; 400 si intentas revocarte a ti mismo) |
| `POST /api/v1/auth/email/reset` (tras éxito) | Revoca **todas** las sesiones de la cuenta (re-login obligatorio) |
| `POST/DELETE /api/v1/community/**` | Autenticado (+ CSRF) |
| Resto | Permitido (actuator solo expone `health`) |

Roles: la autoridad `ROLE_MEMBER/MODERATOR/ADMIN` se aplica en el
servicio al borrar comentarios (autor o personal) y en la cadena HTTP
para `/api/v1/admin/**` (`hasRole("ADMIN")`). El endpoint de revocación
verifica además la cuenta en BD (rol persistido) y rechaza la
auto-revocación.

## Configuración de producción

```text
SESSION_COOKIE_SECURE=true
SESSION_TIMEOUT=30m
SESSION_ABSOLUTE_TIMEOUT=12h
FRONTEND_BASE_URL=https://<dominio>
DB_URL=jdbc:postgresql://<host>:5432/portfolio
GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET  (secrets del entorno, nunca en Git)
# Sin perfil dev: la semilla nunca corre en producción.
```

## Identidades normalizadas (V6)

La cuenta (`AppUser`) puede tener varias identidades (`user_identities`,
unicidad `(provider, provider_subject)`): Google y correo resuelven a la
**misma** cuenta. El enlace automático Google↔correo exige doble
verificación (claim `email_verified` de Google + cuenta local verificada);
en caso contrario, 409 sin duplicar cuentas. Detalle en
`docs/architecture/AUTHENTICATION.md`.

## Implementado vs. planeado

- ✅ Implementado: sesiones JDBC en PostgreSQL, rotación anti-fijación,
  idle 30 min deslizable, absoluto 12 h, concurrencia máx. 5 con
  expulsión de la más antigua, logout con invalidación, CSRF por cookie.
- ✅ Implementado (esta misión): revocación administrativa por usuario
  (`DELETE /api/v1/admin/users/{id}/sessions`, borra todas sus filas en
  `SPRING_SESSION` vía índice por principal) y ruta administrativa
  protegida por rol en la cadena HTTP.
- ⏳ Planeado: panel visual de moderación (F13) sobre esta API;
  auditoría de eventos de seguridad (login/logout/revocación) en log
  estructurado.
