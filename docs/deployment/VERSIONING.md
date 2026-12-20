# Versionado y releases

El proyecto usa versionado semántico `MAJOR.MINOR.PATCH`: antes de 1.0, una versión menor puede incorporar cambios incompatibles y una revisión corrige errores. Los objetivos futuros no son releases publicadas.

| Versión | Hito | Estado |
| --- | --- | --- |
| [v0.1.0](https://github.com/Manchax17/Portfolio/releases/tag/v0.1.0) | Pink Noir Foundation | Publicada |
| v0.2.0 | Motion & Personalization | Objetivo |
| v0.3.0 | Interactive Accessories | Objetivo |
| v0.4.0 | Virtual Desktop | Objetivo |
| v0.5.0 | Codec Communication | Objetivo |
| v0.6.0 | Community | Objetivo |
| v1.0.0 | Official Portfolio | Objetivo |

Los objetivos se relacionan con el [roadmap de accesorios y extensiones](../01-ux-design/accessories/ACCESSORIES_ROADMAP.md) y con las fases previstas de [backend/PostgreSQL y foro](../00-discovery/ROADMAP.md); no indican implementación ni despliegue verificados.

El tag anotado `v0.1.0` apunta al commit `dd8c87be056e0461fed08c4809f079b9858b7e0f`. Sitio público: https://portfolio-891l.netlify.app. **No está verificado que ese SHA sea el desplegado en Netlify.**

## Trabajo futuro

Coordinar con [D01](GITHUB_DEPLOYMENTS.md) la automatización de releases, el CHANGELOG, la trazabilidad entre release, commit y despliegue real de Netlify, y el rollback. No hay workflows de publicación automática implementados como parte de esta decisión.
