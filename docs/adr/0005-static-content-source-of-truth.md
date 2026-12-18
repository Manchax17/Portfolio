# ADR-0005 — Contenido profesional estático como fuente de verdad

- **Estado:** Proposed
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0002, ADR-0004, ADR-0012, REQUIREMENTS FR-CONTENT, GITHUB_INTEGRATION

## Contexto

El portafolio debe seguir disponible aunque el backend de la comunidad no esté
operativo. El contenido profesional (perfil, experiencia, proyectos,
tecnologías, certificaciones, publicaciones, CV, enlaces) debe ser coherente
entre el sitio Astro y el generador de SVG para GitHub. No se quiere duplicar
información a mano ni introducir un CMS o base de datos sin justificación.

## Decisión

- El contenido profesional vive en archivos estructurados versionados
  (JSON/YAML) con un esquema de validación versionado.
- La validación se ejecuta en build y falla ante datos inválidos.
- Astro consume la fuente en build para generar páginas estáticas.
- El generador SVG consume la misma fuente y los mismos tokens.
- PostgreSQL no almacena el contenido profesional.
- No se introduce CMS en el MVP.
- Los datos reales son aportados y aprobados por el propietario; no se inventan.

## Consecuencias

### Positivas

- Contenido siempre disponible sin backend ni JS complejo.
- SEO y rendimiento superiores.
- Una sola fuente de verdad para sitio, CV y SVG.
- Historial de cambios en Git y validación temprana de errores.

### Negativas / costes

- Editar contenido requiere Git (no hay panel CMS).
- Hay que definir la ubicación exacta y el adaptador de carga en Astro.
- La validación debe mantenerse junto al esquema.

### Neutrales

- La fuente puede evolucionar a un paquete compartido si crece.

## Alternativas consideradas

- **CMS headless:** coste, dependencia externa y latencia innecesarios.
- **Base de datos para contenido:** duplica la fuente y acopla el sitio al
  backend.
- **Contenido hardcodeado en componentes:** difícil de validar y reutilizar.

## Referencias

- `REQUIREMENTS.md`, `DATA_MODEL.md`, `GITHUB_INTEGRATION.md`
