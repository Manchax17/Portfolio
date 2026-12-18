# ADR-0006 — Monolito modular por funcionalidad

- **Estado:** Proposed
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0003, ADR-0004, ARCHITECTURE

## Contexto

El backend debe cubrir portafolio (lectura), identidad, comunidad, moderación y
auditoría. Es un proyecto mantenido por una sola persona y con requisitos de
escala moderados. La arquitectura debe poder explicarse y defenderse en
entrevistas, sin complejidad operativa innecesaria.

## Decisión

- Un único backend Spring Boot (monolito).
- Organización por funcionalidad (package-by-feature): `shared`, `platform`,
  `portfolio`, `identity`, `community`, `moderation`, `notification`, `audit`.
- Capas internas por módulo: `api`, `application`, `domain`,
  `infrastructure`.
- Dependencias hacia dentro; sin acceso cruzado a repositorios de otro módulo.
- Límites verificados con pruebas de arquitectura (ArchUnit) cuando se
  incorpore tooling.
- Sin microservicios, CQRS, event sourcing, Redis ni brokers sin necesidad
  demostrable.
- Hexagonal pragmático solo donde aporte valor, no como plantilla obligatoria.

## Consecuencias

### Positivas

- Un solo despliegue, una sola base de datos, operación sencilla.
- Límites claros que facilitan mantenimiento y pruebas.
- Migración futura a servicios solo si aparece una necesidad real.

### Negativas / costes

- Los límites requieren disciplina y revisión en code review.
- Un fallo del proceso afecta a todos los módulos.

### Neutrales

- Los nombres de módulos son una propuesta inicial; pueden ajustarse antes de
  implementarse.

## Alternativas consideradas

- **Monolito por capas globales:** simple, pero difumina límites entre
  funcionalidades.
- **Hexagonal completo:** ceremonia excesiva para CRUD.
- **Microservicios:** coste operativo y de red desproporcionado.

## Referencias

- `ARCHITECTURE.md`, `DATA_MODEL.md`, `TESTING_STRATEGY.md`
