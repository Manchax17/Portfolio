# ADR-0011 — Estrategia de ramas e integración

- **Estado:** Accepted (decisión del propietario, consolidada en F02-A 2026-12-17; sin integrar aún)
- **Fecha:** 2026-12-15
- **Actualización F02-A (2026-12-17):** el propietario confirmó `main` = versiones
  estables aprobadas por él; `develop` = integración; ramas independientes
  `feature/*`, `fix/*`, `docs/*`; PR hacia `develop` con CI y revisión
  independiente antes de integrar; sin promoción automática `develop` → `main`.
  `origin/develop` existe hoy (3b69940) y es la base de la rama experimental
  `feature/f02a-visual-foundation`. F00/F01 siguen sin integrar (ver
  `CURRENT_STATE.md`). Esta actualización no se integra ni se publica sin
  autorización expresa.
- **Decisores:** Propietario del proyecto
- **Relacionados:** CURRENT_STATE, AGENTS.md, OPEN_QUESTIONS Q-001

## Contexto

El estado observado no coincide con el contexto inicial:

- La rama actual era `base` (sigue a `origin/base`).
- Existe `main`, que está 1 commit por delante de `origin/main`.
- No existe `develop`, ni local ni remota.
- No existía `docs/phase-00-discovery`.

Con autorización del propietario, se creó `docs/phase-00-discovery` desde `base`
para documentar la Fase 00, sin commits ni push.

## Decisión propuesta

Adoptar **trunk-based development con ramas cortas**:

- `main` como rama de integración y despliegue.
- Ramas cortas por tarea: `feature/<scope>`, `fix/<scope>`, `docs/<scope>`.
- Pull request obligatorio (o revisión del propietario) antes de integrar.
- Protección de `main`: CI verde, sin force-push, sin secretos.
- Releases mediante tags cuando aplique.
- Eliminar/archivar ramas obsoletas (`base`) tras revisión del propietario.
- No crear `develop` salvo que el propietario prefiera GitFlow.

Si el propietario prefiere GitFlow:

- `develop` como integración y `main` como producción.
- `feature/*` → `develop`; `release/*` → `main`; `hotfix/*` → `main` y
  `develop`.

## Consecuencias

### Positivas

- Menos divergencia y merges complejos.
- CI y despliegue alineados con una única rama de integración.
- Proceso sencillo para un maintainer.

### Negativas / costes

- Requiere disciplina con ramas cortas y PRs pequeños.
- Cambios incompatibles deben usar feature flags o migraciones
  expand-contract.

### Neutrales

- La rama de Fase 00 (`docs/phase-00-discovery`) es coherente con la propuesta
  de ramas cortas.

## Alternativas consideradas

- **GitFlow con `develop`:** más ceremonia; útil si hay releases paralelas.
- **Ramas de larga duración:** mayor riesgo de conflictos.
- **Trabajar directamente en `base`:** no recomendado para features.

## Referencias

- `CURRENT_STATE.md`, `OPEN_QUESTIONS.md`, `AGENTS.md`
