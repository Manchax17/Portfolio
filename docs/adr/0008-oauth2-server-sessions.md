# ADR-0008 — OAuth2/OIDC con sesiones de servidor

- **Estado:** Proposed
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0003, ADR-0006, SECURITY_AND_PRIVACY, COMMUNITY_SCOPE

## Contexto

El backend incluye `spring-boot-starter-security-oauth2-client`, pero no hay
configuración de seguridad. La comunidad necesita autenticación, roles y
sesiones revocables. No se desea gestionar contraseñas propias ni almacenar
tokens en `localStorage`.

## Decisión

- Autenticación mediante OAuth2/OIDC con un proveedor externo (GitHub, Google u
  otro; decisión en F11).
- Sesiones de servidor gestionadas por Spring Security (evaluar Spring Session
  JDBC para persistencia/revocación).
- Cookies `HttpOnly`, `Secure`, `SameSite=Lax` (o `Strict` si la UX lo permite).
- CSRF activo para peticiones mutantes desde navegador.
- Rotación de sesión tras login y revocación en logout/suspensión/eliminación.
- Sin JWT en `localStorage`/`sessionStorage`.
- Roles `MEMBER`, `MODERATOR`, `ADMIN`; autorización en servidor.

## Consecuencias

### Positivas

- Sin gestión de contraseñas ni recuperación de cuentas.
- Sesiones revocables y cookies protegidas contra XSS.
- Spring Security ya está en el stack.

### Negativas / costes

- Dependencia de un proveedor externo y de su disponibilidad.
- Configuración de redirect URIs, state/nonce/PKCE y secretos.
- El proveedor debe compartir email verificado o se necesita verificación
  adicional.

### Neutrales

- El proveedor concreto no se decide en Fase 00.

## Alternativas consideradas

- **Usuario/contraseña propio:** más superficie de riesgo y mantenimiento.
- **Keycloak/Auth0/Clerk:** externaliza identidad, pero añade coste,
  complejidad o dependencia.
- **JWT en localStorage:** vulnerable a XSS y difícil de revocar.

## Referencias

- `SECURITY_AND_PRIVACY.md`, `COMMUNITY_SCOPE.md`, `DATA_MODEL.md`
