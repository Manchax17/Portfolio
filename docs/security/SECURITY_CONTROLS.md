# Controles de seguridad — autenticación y sesiones

**Estado:** implementado en esta rama. **Relacionado:** ADR-0008, ADR-0018,
`docs/architecture/SESSION_MANAGEMENT.md`.

## Autenticación y autorización

- Login exclusivamente con **Google OAuth2** (`profile`+`email`, PKCE
  S256). No se guardan contraseñas ni access tokens de Google.
- La cuenta local se crea en el primer login; el email se refresca en
  cada login, el resto del perfil editable no.
- La API responde **401** (no redirige a login) en rutas protegidas para
  clientes JSON; la lectura del foro es pública por diseño.
- Roles `MEMBER` (al registrarse), `MODERATOR`, `ADMIN`: controlan el
  borrado de comentarios a nivel de servicio y el acceso HTTP a
  `/api/v1/admin/**` (solo ADMIN). El panel visual de moderación es F13;
  la API de revocación ya está protegida y probada.

## Cookie de sesión

| Control | Valor | Dónde |
|---|---|---|
| HttpOnly | `true` | `application.properties` (`server.servlet.session.cookie.http-only`) |
| Secure | `true` en producción vía `SESSION_COOKIE_SECURE` | Invertir a `false` solo vale en local HTTP |
| SameSite | `Lax` | Permite el retorno OAuth desde Google sin abrir CSRF cross-site |
| Rotación tras login | Sí (`migrateSession`) | Anti-fijación de sesión |

## HTTPS

- En producción todo el tráfico debe entrar por HTTPS (proxy/ALB de
  ADR-0007 o el equivalente del homelab); con `Secure=true` la cookie
  simplemente no viaja por HTTP claro.
- HSTS/CSP: responsabilidad del proxy frontal en despliegue; el backend
  no fuerza redirección http→https porque detrás del proxy el esquema
  ya es https (se documenta como pendiente del despliegue).

## CSRF

- Protección activa en escritura (`CookieCsrfTokenRepository`): token en
  cookie `XSRF-TOKEN` (legible por JS) + cabecera `X-XSRF-TOKEN`.
- `GET /api/v1/csrf` solo prima la cookie/cuerpo del token; no autentica.
- Logout = POST con CSRF (el frontend lo envía como formulario real).

## CORS

- Orígenes permitidos por entorno (`CORS_ALLOWED_ORIGINS`), credenciales
  activadas, métodos acotados (GET/POST/PUT/DELETE/OPTIONS).
- Por defecto solo desarrollo: `http://localhost:4321` y
  `http://127.0.0.1:4321`.
- En el despliegue mismo-origen (proxy) CORS no interviene.

## Gestión de secretos

- `GOOGLE_CLIENT_ID/SECRET`, `DB_*`: variables de entorno del servidor
  (o Secrets Manager en AWS). El repo solo contiene `.env.example`.
- Nunca `localStorage`/`sessionStorage` para tokens (no hay JWT).
- Atención operativa: los `.env` **no viajan entre worktrees** de Git;
  al lanzar el backend desde otro worktree hay que copiar el archivo y
  verificar en el log que `source .env` no falla (síntoma: redirect a
  Google con `client_id=not-configured` → `invalid_client`).

## Revocación de sesiones

| Vía | Efecto |
|---|---|
| Logout | Invalida la sesión HTTP y borra cookies (302 al frontend) |
| Timeout absoluto 12 h | Invalida aunque esté activa |
| Idle 30 min | Deja de ser válida sin actividad |
| Expulsión por concurrencia | La 6ª sesión expulsa la más antigua (máx. 5) |
| Borrado de fila (admin/BD) | Revocación inmediata, independiente del proceso |
| `DELETE /api/v1/admin/users/{id}/sessions` | Revocación administrativa de **todas** las sesiones del usuario (solo ADMIN; no a uno mismo) |
| Reset de contraseña completado | Revocación total automática de las sesiones de la cuenta |
| Rate limiting (429) | login 10, registro 5, reset-request 3, reset 5, verify 10 por 15 min (en proceso; distribuido pendiente) |
| Auditoría `security-audit` | Login ok/fallo, registro, verificación, resets, revocaciones y límites — sin secretos; IP solo con `portfolio.audit.log-ip=true` |
| Reinicio del backend | **No** cierra sesiones (persistidas en PostgreSQL) |

## Registro de eventos de seguridad

- Hoy: logs estándar de Spring/Tomcat (arranques, errores).
- Pendiente (documentado, no implementado): auditoría estructurada de
  login/logout/revocación/expiración con actor e IP. No debe registrarse
  ningún secreto ni el email en claro más allá de lo necesario.
