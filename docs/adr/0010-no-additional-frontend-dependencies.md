# ADR-0010 — Sin dependencias frontend adicionales en Fase 00

- **Estado:** Accepted (para Fase 00; revisable en fases posteriores)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0002, TECHNOLOGY_EVALUATION, OPEN_QUESTIONS

## Contexto

El frontend solo depende de Astro 7.5.1. No hay justificación basada en PoCs
para añadir React, Svelte, Tailwind, GSAP, Three.js, Lottie ni librerías de
estado. El proyecto prioriza rendimiento, accesibilidad y simplicidad.

## Decisión

- No instalar dependencias frontend adicionales durante Fase 00.
- Partir de HTML, CSS (custom properties) y TypeScript vanilla.
- Añadir una dependencia solo si:
  1. Resuelve un problema concreto demostrado.
  2. Se ha comparado con la alternativa nativa.
  3. Existe un PoC o medición que justifica el coste.
  4. El propietario autoriza explícitamente.
- Las dependencias de desarrollo para typecheck/lint/test (por ejemplo
  `typescript`, `@astrojs/check`, ESLint, Prettier, Vitest, Playwright) se
  evalúan en F04 con autorización, no en Fase 00.

## Consecuencias

### Positivas

- Menor superficie de ataque y de mantenimiento.
- Presupuestos de rendimiento más fáciles de cumplir.
- Evita decisiones prematuras de framework/estilo.

### Negativas / costes

- Algunas interacciones requerirán más código manual.
- El typecheck no está disponible hasta F04.

### Neutrales

- El uso de View Transitions API o WAAPI no requiere instalar dependencias.

## Alternativas consideradas

- **Instalar React/Svelte por defecto:** descartado sin PoC.
- **Tailwind por defecto:** CSS con tokens cubre la necesidad inicial.
- **GSAP/Three.js por defecto:** coste y riesgo de rendimiento.

## Referencias

- `TECHNOLOGY_EVALUATION.md`, `MOTION_DESIGN.md`, `REQUIREMENTS.md`
