# Motion — Plan modular (M00 ejecutado; M01–M06/D01 planificados)

> Índice de continuidad. Un agente con pocos tokens debe leer **solo** este archivo,
> el módulo asignado y `.local/HANDOFF.md`. No releer fases históricas.

## Estado verificado (19-dic-2026, M00)
- `origin/develop` = `859c0e3` (PR #13, `agent-the-astro-frontend-build-d842`); `origin/main` = `dd8c87b` (PR #14, desde `develop`); árboles idénticos (`git diff origin/develop origin/main` vacío).
- Sitio publicado: https://portfolio-891l.netlify.app (segundo sitio detectado en checks: `portfolio-e24m`, previews).
- `frontend/netlify.toml`: base `frontend`, `npm run build`, publish `dist`, Node 22.23.5, `PUBLIC_ENABLE_EXPERIMENTS=false`.
- GitHub Deployments: **vacío**; sin environments; los checks de Netlify en PRs son check-runs `neutral` (Header/Pages/Redirect rules), no deployments → ver D01.
- Sin `.github/workflows`; sin suite frontend (scripts: `dev/build/preview`); backend fuera de alcance.
- Hallazgos de código clave: navegación/idiomas/hash ya resueltos en `PortfolioPage.astro:33-91`; rail editorial en `PortfolioBand.astro:17,47-79`; `h1` en dos `span` en `PortfolioHero.astro:21,54-62`; reduced-motion parcial y sin tokens globales; tema claro/oscuro/sistema en `Layout.astro`.

## Grafo de dependencias y orden recomendado
```
M01 ──► M02 ──┐
M01 ──► M03   ├──► M06
M04 ──────────┤   (D01 independiente, en paralelo)
M01+M04 ─► M05┘
```
Orden: **M01 → M03 → M02 → M04 → M05 → M06** (M03 es pequeño y valida M01; M04 antes que M05 porque M05 se integra con su estado). D01 puede hacerse en cualquier momento y no bloquea.

## Módulos
| ID | Doc | Estado |
|---|---|---|
| M01 | [Motion Foundation](M01_MOTION_FOUNDATION.md) | Implementado (pendiente validación manual en navegador) |
| M02 | [Sakura Ambient](M02_SAKURA_AMBIENT.md) | Implementado (PR apilada sobre la rama de M03) |
| M03 | [Hero Typewriter](M03_HERO_TYPEWRITER.md) | Implementado (pendiente audición con lector de pantalla) |
| M04 | [Section Navigator](M04_SECTION_NAVIGATOR.md) | Implementado (pendiente revisión y pruebas manuales SR/táctil) |
| M05 | [Section Transitions](M05_SECTION_TRANSITIONS.md) | Implementado (pendiente revisión) |
| M06 | [Integrated Validation](M06_INTEGRATED_VALIDATION.md) | Ejecutado (apto condicionado a fusionar #22) |
| D01 | [GitHub Deployment Tracking](../../deployment/GITHUB_DEPLOYMENTS.md) | Diagnóstico planificado, sin implementar |

## Protocolo de continuidad (resumen; detalle en MOTION_ROADMAP.md)
Leer `AGENTS.md` → este índice → módulo asignado (+dependencias) → `.local/HANDOFF.md`; verificar rama/SHA/árbol; continuar desde el checkpoint de `.local/PROGRESS.md`; actualizar estado/checkpoint antes de acabar. Nunca declarar «terminado» sin evidencia.

## Decisiones pendientes del propietario
1. M04: ¿se conserva la numeración editorial `.rail` por sección además del navegador, o el navegador la sustituye?
2. M02: densidad por defecto y paleta Pink Noire (propuesta en M02).
3. M06: ¿dónde se versiona la evidencia visual?
4. D01: confirmar en la UI de Netlify rama de producción y repo vinculado (no verificable desde `gh`).

## Exclusiones vigentes
Sin rediseño de libros/fotografía/escritorio, sin foro, sin cambios en Spring Boot/PostgreSQL, sin Engineering Laboratory, sin efectos visuales durante M00.
