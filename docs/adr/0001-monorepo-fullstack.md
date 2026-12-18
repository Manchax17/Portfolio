# ADR-0001 — Monorepo fullstack único

- **Estado:** Accepted (heredada del estado inicial)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0002, ADR-0003, ADR-0011

## Contexto

El repositorio `Manchax17/Portfolio` contiene dos proyectos inicializados:
`backend/` (Spring Boot) y `frontend/` (Astro). Ambos pertenecen a un único
repositorio Git en la raíz. No existen repositorios Git anidados ni submódulos.

## Decisión

Mantener un monorepo único con dos aplicaciones independientes en carpetas
separadas:

- `backend/`: API Spring Boot.
- `frontend/`: sitio Astro.
- `docs/`: documentación de producto, arquitectura y ADRs.
- Contenido y herramientas compartidas en la raíz cuando se definan (F04/F09).

Cada aplicación conserva su propio gestor de dependencias (Maven y npm) y su
propio ciclo de build, pero se versionan y despliegan desde el mismo repositorio.

## Consecuencias

### Positivas

- Coordinación atómica de cambios de frontend, backend, contenido y docs.
- Trazabilidad requisito–código–decisión en un solo historial.
- CI/CD y revisión centralizados.
- Facilita compartir contenido y tokens con el generador SVG.

### Negativas / costes

- Un pipeline más complejo que en repos separados.
- Riesgo de acoplar despliegues si no se mantienen builds independientes.
- El tamaño del repositorio crece con el tiempo (mitigado con `.gitignore` y
  sin artefactos binarios).

### Neutrales

- No implica un orquestador de monorepo (Nx/Turborepo/npm workspaces) en el
  MVP; la decisión queda para F04.

## Alternativas consideradas

- **Polyrepo (repos separados para frontend/backend):** mayor independencia,
  pero peor trazabilidad y coordinación para un solo maintainer.
- **Submódulos Git:** complejidad de sincronización y errores frecuentes.
- **Monorepo con framework orquestador:** sobredimensionado para dos proyectos.

## Referencias

- `README.md`, `CURRENT_STATE.md`, `TECHNOLOGY_EVALUATION.md`
