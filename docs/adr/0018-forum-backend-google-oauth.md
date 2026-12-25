# ADR-0018 — Foro con backend propio y login con Google (OAuth2)

- **Estado:** Aceptado por el propietario el 2026-12-24 (Google como único proveedor; credenciales OAuth pendientes de crear por el propietario)
- **Fecha:** 2026-12-24
- **Relacionados:** ADR-0003, ADR-0006, ADR-0007, ADR-0008

## Contexto

La sección Comunidad del portafolio era una vista previa estática (comentarios
de ejemplo). El propietario quiere el foro interactivo de verdad: cuentas,
publicar, responder y reaccionar, con backend Spring Boot propio y escalable
(FR-COMMUNITY-001..004), y le gustaría iniciar sesión con Google. No quiere
gestionar contraseñas propias.

## Decisión

- **Proveedor de identidad: Google** (OAuth2, scopes `profile` y `email`;
  sin `openid` para usar el flujo OAuth2 clásico con `userinfo` y revocar
  sesiones de servidor igual que con OIDC). Alternativa descartada por
  ahora: GitHub como proveedor único (útil en audiencias técnicas, pero
  excluye a visitantes sin cuenta GitHub); se podrá añadir como segundo
  registro sin tocar el dominio (`provider`/`provider_subject` ya están
  modelados por proveedor).
- **Sesiones:** Spring Security con cookie `HttpOnly`, `SameSite=Lax`
  (`Secure` en producción), CSRF con cookie legible por el frontend
  (`XSRF-TOKEN`) y logout con invalidación de sesión (ADR-0008).
  Sin JWT en `localStorage`.
- **Cuentas:** se crean al primer login (`app_users`: proveedor, subject,
  email, nombre, avatar, rol). Roles `MEMBER` (al registrarse),
  `MODERATOR` y `ADMIN`; la autorización se aplica en el servidor.
- **Dominio del foro** (módulo `community`, endpoints `/api/v1/community`):
  comentarios con un nivel de respuestas, me gusta único por usuario
  (toggle), borrado lógico solo del autor o del personal. Lectura pública
  sin sesión; escritura solo autenticada.
- **Persistencia:** PostgreSQL + Flyway (`V1__identity_and_community.sql`);
  JPA en modo `validate`. Escalabilidad: monolito modular con índices por
  `parent_id`/`created_at` y paginación en la lista pública.
- **Credenciales:** `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` por entorno;
  nunca en el repositorio. Redirect URI local:
  `http://localhost:8080/login/oauth2/code/google`.

## Consecuencias

### Positivas

- Sin contraseñas propias ni recuperación de cuentas.
- Mismo modelo de sesión que ADR-0008; el frontend degrada a vista previa
  si la API no responde (el contenido profesional nunca depende del backend).
- Añadir GitHub/Microsoft como proveedores después = registrar otro cliente.

### Negativas / costes

- Depende de la disponibilidad de Google y de tener credenciales OAuth
  creadas por el propietario (acción manual única, ver guía del módulo).
- Sin credenciales (`not-configured`), el botón de login lleva a Google,
  que responde `invalid_client`; la lectura pública sigue funcionando.

## Alternativas consideradas

- **Usuario/contraseña propio:** descartado (ADR-0008).
- **Solo GitHub:** fricción para visitantes no técnicos.
- **BaaS/Giscus:** descartado por FR-COMMUNITY-001 (backend propio).

## Referencias

- `docs/00-discovery/ARCHITECTURE.md` §5.4, §6.1, §12.3
- `docs/00-discovery/REQUIREMENTS.md` FR-COMMUNITY-001..004
- Guía operativa: `docs/01-ux-design/accessories/FORUM_BACKEND.md`
