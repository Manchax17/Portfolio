# Architecture Decision Records (ADR)

Registro de decisiones arquitectónicas del proyecto. Una ADR describe el
contexto, la decisión, sus consecuencias y las alternativas consideradas.

## Estados

- **Accepted:** decisión vigente.
- **Proposed:** propuesta pendiente de revisión/autorización del propietario.
- **Superseded:** reemplazada por otra ADR (indicar cuál).
- **Deprecated:** ya no se recomienda, pero no se ha reemplazado.
- **Rejected:** considerada y descartada.

Las decisiones aceptadas no se reescriben; si cambian, se crea una nueva ADR que
las sustituya.

## Índice

| ADR | Título | Estado | Fecha |
| --- | --- | --- | --- |
| [0001](0001-monorepo-fullstack.md) | Monorepo fullstack único | Accepted (heredada) | 2026-12-15 |
| [0002](0002-astro-frontend.md) | Frontend con Astro y TypeScript | Accepted (heredada) | 2026-12-15 |
| [0003](0003-spring-boot-backend.md) | Backend con Spring Boot y Maven | Accepted (heredada) | 2026-12-15 |
| [0004](0004-postgresql-flyway.md) | PostgreSQL y Flyway como persistencia | Accepted (heredada) | 2026-12-15 |
| [0005](0005-static-content-source-of-truth.md) | Contenido profesional estático como fuente de verdad | Proposed | 2026-12-15 |
| [0006](0006-modular-monolith.md) | Monolito modular por funcionalidad | Proposed | 2026-12-15 |
| [0007](0007-same-origin-reverse-proxy.md) | API same-origin mediante reverse proxy | Proposed | 2026-12-15 |
| [0008](0008-oauth2-server-sessions.md) | OAuth2/OIDC con sesiones de servidor | Proposed | 2026-12-15 |
| [0009](0009-java-25-toolchain.md) | Fijar JDK 25 LTS como toolchain | Proposed | 2026-12-15 |
| [0010](0010-no-additional-frontend-dependencies.md) | Sin dependencias frontend adicionales en Fase 00 | Accepted (F00) | 2026-12-15 |
| [0011](0011-branch-strategy.md) | Estrategia de ramas e integración | Proposed | 2026-12-15 |
| [0012](0012-backend-read-api-snapshot.md) | API de lectura de proyectos desde snapshot validado | Proposed | 2026-12-15 |
| [0013](0013-immersive-portfolio-remove-lab.md) | Portafolio inmersivo de página única y retirada del Engineering Laboratory | Accepted (F00-R1/F01) | 2026-12-15 |
| [0014](0014-confirmed-visual-direction.md) | Dirección visual pastel rosa, lavanda, malva y violeta oscuro | Accepted (F01) | 2026-12-15 |
| [0015](0015-contact-footer-protected-email.md) | Contacto en footer con email destino no expuesto | Accepted (requisito); proveedor pendiente | 2026-12-15 |
| [0016](0016-virtual-desktop-single-node-perspectives.md) | Virtual Desktop: perspectivas por traslado de nodo único | Accepted | 2026-12-20 |
| [0017](0017-unified-pink-noir-desktop.md) | Escritorio virtual unificado (una sola instancia) | Accepted | 2026-12-21 |
| [0018](0018-forum-backend-google-oauth.md) | Foro con backend propio y login con Google (OAuth2) | Accepted | 2026-12-24 |
| [0019](0019-jdbc-backed-session-management.md) | Sesiones JDBC persistentes, topes de vida y revocación admin | Accepted | 2026-12-27 |

## Plantilla

```markdown
# ADR-NNNN — Título

- **Estado:** Proposed | Accepted | Superseded | Deprecated | Rejected
- **Fecha:** YYYY-MM-DD
- **Decisores:** ...
- **Relacionados:** ...

## Contexto
...

## Decisión
...

## Consecuencias
### Positivas
### Negativas / costes
### Neutrales

## Alternativas consideradas
...

## Referencias
...
```

## Proceso

1. Identificar una decisión con impacto arquitectónico.
2. Crear una ADR con estado `Proposed`.
3. Revisar con el propietario; aprobar o rechazar.
4. Actualizar el estado y los documentos afectados (requisitos, arquitectura,
   roadmap, riesgos).
5. Si una decisión cambia, crear una ADR sucesora y marcar la anterior como
   `Superseded`.
