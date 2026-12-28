# ADR-0019 — Sesiones JDBC persistentes con límites de vida y revocación

- **Estado:** Accepted (implementado en la rama `feature/session-management-hardening`, PR contra `develop`)
- **Fecha:** 2026-12-27
- **Relacionados:** ADR-0008, ADR-0018, `docs/architecture/SESSION_MANAGEMENT.md`

## Contexto

Las sesiones vivían solo en memoria del proceso: reiniciar el backend
cerraba todas las sesiones, no había tope absoluto de vida ni límite de
sesiones concurrentes, y no existía forma de revocar las sesiones de un
usuario ante un incidente. La autorización por rol existía a nivel de
servicio (borrado de comentarios) pero ninguna ruta HTTP la ejercía.

## Decisión

- **Persistencia:** Spring Session JDBC sobre el PostgreSQL existente
  (misma cookie `JSESSIONID`, mismo flujo OAuth2 de Google, sin JWT).
  Esquema propiedad de Flyway (`V4`), `initialize-schema=never`.
  `@EnableJdbcHttpSession` explícito: en Boot 4.2 la dependencia por sí
  sola no activa la autoconfiguración JDBC.
- **Vida de la sesión:** idle 30 min deslizable (`SESSION_TIMEOUT`) +
  tope absoluto 12 h desde el primer uso autenticado
  (`AbsoluteSessionTimeoutFilter`, `SESSION_ABSOLUTE_TIMEOUT`).
- **Concurrencia:** máximo 5 sesiones por usuario; al superarlas se
  expulsa la más antigua (el usuario nunca queda bloqueado).
- **Revocación administrativa:** `DELETE /api/v1/admin/users/{id}/sessions`
  (solo `ROLE_ADMIN`, no uno mismo) borra todas las filas del usuario en
  `SPRING_SESSION` vía el índice por principal.
- **Autorización por ruta:** `/api/v1/admin/**` exige `ROLE_ADMIN` en la
  cadena de seguridad; el resto mantiene el mapa vigente.

## Consecuencias

### Positivas

- Las sesiones sobreviven reinicios y despliegues; la revocación es
  inmediata y auditable a nivel de fila.
- Cada proceso comparte el mismo almacén (escalable a >1 instancia sin
  sesiones pegajosas).
- Sin cambios de contrato para el frontend.

### Negativas / costes

- Una dependencia más (Spring Session JDBC 4.2.0, alineada con Boot) y
  dos tablas nuevas gestionadas por Flyway.
- El índice por principal depende de que Spring Session registre el
  nombre del principal al guardar (subject para OAuth2), verificado por
  tests.

## Alternativas consideradas

- **Sesiones en memoria (statu quo):** simple, pero pierde sesiones en
  cada reinicio y no permite revocación.
- **JWT:** descartado por ADR-0008 (revocación difícil, tokens en cliente).
- **Spring Session Redis:** correcto pero añade infraestructura; JDBC
  reutiliza el PostgreSQL ya operado.

## Referencias

- `docs/architecture/SESSION_MANAGEMENT.md`
- `docs/security/SECURITY_CONTROLS.md`
- `docs/testing/AUTHENTICATION_TEST_PLAN.md`
