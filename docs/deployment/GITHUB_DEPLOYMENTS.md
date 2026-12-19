# D01 — GitHub Deployment Tracking (diagnóstico; no implementar aún)

**Objetivo:** que el sitio publicado en Netlify aparezca en GitHub Deployments con el estado real, su URL y el commit desplegado, sin duplicar builds ni crear registros ficticios.

## Estado verificado (19-dic-2026)
- `gh api repos/Manchax17/Portfolio/deployments` → **vacío**. `.../environments` → vacío (sin environments).
- Los checks en PR #13 son check-runs de Netlify con conclusión `neutral` (`Header rules`, `Pages changed`, `Redirect rules` sobre `portfolio-891l` y `portfolio-e24m`): son reglas de preview, **no** recursos Deployment.
- `frontend/netlify.toml` (PR #13) define build/publicación, no la vinculación GitHub↔Netlify ni la rama de producción. Existen dos sitios Netlify en los checks.
- Sin `.github/workflows` en el repo.

## Hipótesis a distinguir en D01 (no afirmar ninguna sin evidencia)
1. La integración Netlify↔GitHub instalada solo publica check-runs/previews y no crea objetos Deployment (causa frecuente).
2. El sitio de producción no está vinculado a este repo/a la rama esperada, o su rama de producción no es `main`/`develop`.
3. Sitio creado manualmente (drag & drop/CLI) sin conexión Git, por lo que no hay evento que registrar.

## Verificaciones D01 (solo lectura primero)
- UI de Netlify: sitio(s) `portfolio-891l`/`portfolio-e24m`, repo y rama de producción, deploy log del commit `dd8c87b`/`859c0e3`, nombre del contexto.
- GitHub: app instalaciones/permisos (Checks vs Deployments), `gh api .../check-runs` por commit para ver qué publica Netlify.
- Notificaciones y si PR #14 (`develop→main`) disparó el despliegue actual.

## Alternativas (decidir con evidencia; no implementar en M00)
- **A. GitHub Actions (recomendada si H1):** workflow mínimo que, tras el merge a la rama de producción, consulta el deploy de Netlify (API/CLI con token solo en secrets) y crea/actualiza el Deployment de GitHub (`POST /repos/{}/deployments` + status con `environment_url`). No reconstruye el sitio.
- **B. Netlify → GitHub vía su app:** solo si el panel ofrece ese toggle y no obliga a reinstalar apps de terceros.
- Descartado: crear deployments «a mano» sin deploy real, duplicar el build en Actions, ramas permanentes nuevas, invitar/bot externos innecesarios.

## Alcance y exclusiones
Solo diagnóstico/tracking. No tocar `netlify.toml` salvo que la evidencia lo exija, no desplegar a producción, no fusionar a `main` desde aquí, no exponer tokens (usar secrets de Actions si se aprueba).

## Archivos afectados (si se aprueba)
`.github/workflows/*` nuevo (solo tracking), este documento; ningún secreto en git.

## Criterios de aceptación (cuando se implemente)
- [ ] Al fusionar a la rama de producción, GitHub Deployments muestra 1 deployment real con URL `portfolio-891l...` y SHA correcto, estado actualizado por el deploy real.
- [ ] Una PR no genera deployment de producción (solo Deploy Preview/check, como hoy).
- [ ] Sin builds duplicados de Netlify ni registros ficticios; rollback visible si el deploy falla.

## Pruebas / Riesgos / Git
Verificar con `gh api repos/Manchax17/Portfolio/deployments` y la UI de Netlify. Riesgo: token de Netlify con permisos excesivos → mínimo y rotado en secrets. Rama propuesta: `docs/github-deployments` (diagnóstico) y, si se aprueba, `feature/github-deployment-tracking`.

## Continuación
Empezar por las verificaciones de solo lectura de arriba; registrar hallazgos en `.local/FINDINGS.md`. No cerrar D01 sin que un despliegue real aparezca en GitHub.
