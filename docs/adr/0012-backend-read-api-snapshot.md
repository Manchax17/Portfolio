# ADR-0012 — API de lectura de proyectos desde snapshot validado

- **Estado:** Proposed
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0005, ADR-0006, ARCHITECTURE, MVP_SCOPE

## Contexto

El MVP necesita una primera integración funcional frontend/backend sin duplicar
manualmente el contenido profesional ni acoplar la disponibilidad del sitio al
backend. El backend ya incluye JPA, Flyway y PostgreSQL, pero el contenido
profesional es estático y no debe vivir en la base de datos.

## Decisión

- En F10, el módulo `portfolio` del backend expone una API de solo lectura:
  `GET /api/v1/projects` y `GET /api/v1/projects/{slug}`.
- Los datos provienen de un **snapshot validado** generado a partir de la misma
  fuente de contenido usada por Astro, empaquetado en la imagen del backend en
  build. No se edita a mano ni se duplica en una tabla.
- El backend no usa JPA para el contenido profesional.
- El frontend renderiza el contenido desde el build estático; la API es una
  mejora opcional con fallback si el backend falla.
- El contrato se documenta con OpenAPI y se valida en CI.
- PostgreSQL y Flyway se configuran en F10 para la base operativa y se amplían
  con identidad/comunidad en F11–F13.

## Consecuencias

### Positivas

- Primera integración real y verificable sin esperar al foro.
- Una sola fuente de verdad para el contenido.
- El sitio sigue funcionando con el backend apagado.
- Ejercita Spring MVC, validación, OpenAPI, Actuator y Docker sin sobrediseñar
  el dominio.

### Negativas / costes

- Hay que definir el mecanismo de empaquetado del snapshot (copia en build o
  volumen) y su validación.
- La API de proyectos no demuestra JPA/Flyway por sí sola; eso se cubre con la
  base operativa y se amplía en F11.

### Neutrales

- Los endpoints son de solo lectura y públicos.

## Alternativas consideradas

- **Proyectos en PostgreSQL con seed manual:** duplica la fuente y crea
  divergencia.
- **Sin API de proyectos:** retrasa la integración frontend/backend.
- **Backend como dueño del contenido:** contradice ADR-0005 y aumenta el riesgo
  de indisponibilidad.

## Referencias

- `ARCHITECTURE.md`, `MVP_SCOPE.md`, `REQUIREMENTS.md` (FR-PLATFORM-005/007)
