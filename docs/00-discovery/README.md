# Fase 00 — Discovery, Requirements & Architecture

**Estado:** revisión documental F00-R1 completada para revisión del propietario.
La especificación F01 está disponible en
[docs/01-ux-design/](../01-ux-design/README.md). Ninguna de las dos autoriza
iniciar F02 ni implementar funcionalidades.
**Fecha de inspección/revisión:** 2026-12-15.
**Rama de trabajo:** `docs/phase-00-discovery`, creada desde `base`.
**Alcance:** descubrimiento, requisitos, arquitectura, roadmap y documentación.
**Fuera de alcance:** código de negocio, componentes visuales, dependencias
nuevas, migraciones, bases de datos, autenticación, infraestructura y despliegue.

## Propósito

Esta carpeta consolida el estado real del monorepo, la visión del producto, los
requisitos priorizados, el alcance del MVP, la arquitectura propuesta, las
decisiones tecnológicas y los riesgos conocidos. Su objetivo es permitir una
revisión informada antes de invertir en implementación.

## Orden de lectura recomendado

1. [CURRENT_STATE.md](CURRENT_STATE.md) — qué existe hoy y qué se verificó.
2. [PROJECT_VISION.md](PROJECT_VISION.md) — qué se quiere construir y por qué.
3. [REQUIREMENTS.md](REQUIREMENTS.md) — requisitos funcionales y no funcionales.
4. [MVP_SCOPE.md](MVP_SCOPE.md) — qué entra y qué no entra en el MVP.
5. [UX_DIRECTION.md](UX_DIRECTION.md) — dirección de experiencia e información.
6. [MOTION_DESIGN.md](MOTION_DESIGN.md) — sistema de movimiento.
7. [ENGINEERING_AMBIENT.md](ENGINEERING_AMBIENT.md) — capa ambiental.
8. [ARCHITECTURE.md](ARCHITECTURE.md) — contexto, contenedores y módulos.
9. [TECHNOLOGY_EVALUATION.md](TECHNOLOGY_EVALUATION.md) — stack y alternativas.
10. [DATA_MODEL.md](DATA_MODEL.md) — modelo conceptual y lógico preliminar.
11. [COMMUNITY_SCOPE.md](COMMUNITY_SCOPE.md) — foro y moderación.
12. [GITHUB_INTEGRATION.md](GITHUB_INTEGRATION.md) — generación SVG y Actions.
13. [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md) — despliegue e infraestructura.
14. [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md) — objetivos y presupuestos.
15. [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md) — amenazas y controles.
16. [TESTING_STRATEGY.md](TESTING_STRATEGY.md) — calidad y pruebas.
17. [ROADMAP.md](ROADMAP.md) — fases, dependencias y criterios de salida.
18. [RISK_REGISTER.md](RISK_REGISTER.md) — riesgos y mitigaciones.
19. [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) — decisiones pendientes.
20. [../adr/README.md](../adr/README.md) — decisiones de arquitectura.

## Especificación F01

Después de esta revisión, continúa la lectura en
[docs/01-ux-design/README.md](../01-ux-design/README.md), que consolida:

- dirección visual pastel confirmada por el propietario (ADR-0014);
- análisis individual de los cuatro mockups originales;
- arquitectura de información de página única y comunidad;
- especificación de vistas, componentes, Desktop Experience, libros,
  interacciones, responsive, temas, accesibilidad y comunidad;
- inventario de assets pendientes, plan de validación y handoff/PoCs de F02.

Los originales se conservan en `mockups/` y no deben modificarse.

## Resumen ejecutivo

- El monorepo existe y está limpio: 26 archivos versionados, sin repositorios
  anidados.
- El frontend Astro 7.5.1 compila correctamente en modo estático (1 página).
- El backend Spring Boot 4.2.0 está inicializado, pero **no se compiló**: sus
  dependencias no están en la caché local y la descarga requiere autorización.
- El proyecto declara Java 25, pero la máquina tiene JDK 27. Es una discrepancia
  de reproducibilidad, no un fallo confirmado.
- La plantilla de Astro instalada corresponde a **Basics**, no a Minimal, según
  el `README.md` y los archivos `Welcome.astro`/assets.
- No existe la rama `develop`; `main` está un commit por delante de
  `origin/main` y `base` contiene el frontend.
- No hay `README.md` raíz, `AGENTS.md` raíz, `docs/`, CI, Dockerfiles ni
  configuración de calidad previos a esta fase.
- No se encontraron secretos ni archivos `.env`.
- **F00-R1:** la visión se actualizó a una página única inmersiva con Desktop
  Experience acotada, Project Book, Technology Book, comunidad integrada y
  contacto en footer; el Engineering Laboratory fue retirado (F14 cancelada,
  `FR-LAB-001…003` históricos).
- **F01:** la dirección visual pastel y el requisito de email destino no
  expuesto están confirmados; el proveedor de contacto y otros pendientes no se
  cerraron unilateralmente.

## Convenciones de esta documentación

- Los requisitos usan identificadores estables: `FR-<ÁREA>-NNN` y
  `NFR-<ÁREA>-NNN`.
- Las prioridades usan MoSCoW: Must, Should, Could, Won't.
- Las fases usan el formato `F00`…`F18` definido en el roadmap; F14 figura solo
  como referencia histórica cancelada.
- Las decisiones aceptadas se registran en `docs/adr/`; las propuestas no se
  consideran cerradas hasta autorización del propietario.
- Las afirmaciones sobre el estado real se basan en comandos ejecutados y se
  documentan en `CURRENT_STATE.md`. Lo no verificado se marca explícitamente.

## Mantenimiento

- Actualiza `CURRENT_STATE.md` cuando cambie el estado del repositorio.
- Añade o modifica requisitos con criterios de aceptación verificables.
- Registra decisiones nuevas como ADR; no reescribas el historial de una ADR
  aceptada, créale una sucesora.
- Mantén el README raíz sin afirmar funcionalidades no implementadas.
- No cierres preguntas de `OPEN_QUESTIONS.md` sin evidencia o autorización.
