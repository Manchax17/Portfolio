# ADR-0002 — Frontend con Astro y TypeScript

- **Estado:** Accepted (heredada de la inicialización)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0001, ADR-0010, ADR-0012

## Contexto

`frontend/` fue generado con el asistente de Astro. El `package.json` declara
`astro ^7.5.1` (instalado 7.5.1), Node `>=22.23.4` y npm. `tsconfig.json`
extiende `astro/tsconfigs/strict`. La salida por defecto es estática y el build
fue verificado con 1 página.

La plantilla real corresponde a **Basics** (página `Welcome`, assets y README
«Astro Starter Kit: Basics»), no a una plantilla minimal.

## Decisión

- Usar Astro con salida estática para el sitio público.
- Usar TypeScript estricto para lógica e islas.
- Priorizar HTML estático, CSS y progressive enhancement.
- Añadir islas interactivas solo donde aporten valor.
- Mantener npm y Node >=22.23.4.
- Aceptar la plantilla Basics y adaptarla en fases posteriores; no regenerar.

## Consecuencias

### Positivas

- Contenido rastreable y disponible sin JavaScript complejo.
- Menor JavaScript inicial que una SPA.
- Buen encaje con contenido validado en build y despliegue en Netlify.
- Flexibilidad para islas con o sin framework.

### Negativas / costes

- `typescript` y `@astrojs/check` no están instalados: no hay typecheck real
  todavía (añadir en F04 con autorización).
- La experiencia de escritorio y el libro requieren estado e islas; su
  complejidad debe acotarse.
- Las integraciones futuras deben validarse contra Astro 7/Vite 8.

### Neutrales

- La plantilla actual es un placeholder; su contenido se sustituirá en F05+.

## Alternativas consideradas

- **Next.js:** más JavaScript y acoplamiento a React; innecesario para
  contenido estático.
- **SvelteKit:** válido, pero reemplazar Astro no aporta valor.
- **Remix:** orientado a aplicaciones con datos; sobredimensionado.
- **HTML/CSS/JS vanilla:** sin gestión de contenido ni componentes integrada.

## Referencias

- `frontend/package.json`, `frontend/astro.config.mjs`,
  `frontend/tsconfig.json`, `CURRENT_STATE.md`
