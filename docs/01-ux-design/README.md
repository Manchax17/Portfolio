# Fase 01 — Dirección visual y especificación UX/UI

**Estado:** documentación completada para revisión del propietario. No autoriza
iniciar F02, implementar componentes ni instalar dependencias.
**Fecha:** 2026-12-15.
**Rama de trabajo:** `docs/phase-00-discovery`.
**Entradas:** visión confirmada por el propietario, ADR-0013, ADR-0014,
ADR-0015, requisitos F00-R1 y los cuatro mockups originales de `mockups/`.

## 1. Propósito

Consolidar la dirección visual y la especificación de experiencia para que F02
pueda prototipar con hipótesis claras y para que F03 pueda implementar tokens y
componentes sin reabrir decisiones ya tomadas.

Esta fase es **documental**. No incluye:

- componentes visuales definitivos, animaciones ni código de producto;
- instalación de dependencias, fuentes o librerías;
- pruebas con usuarios, mediciones de rendimiento o auditorías ejecutadas;
- modificación de los mockups originales;
- cambios en Netlify, `Manchax17/Manchax17`, backend o base de datos;
- commits, push o pull requests.

## 2. Decisiones del propietario ya cerradas

| Decisión | Evidencia |
| --- | --- |
| Página única inmersiva con orden Hero → Sobre mí/Desktop Experience → Project Book → Technology Book → Comunidad → footer/contacto | ADR-0013, `REQUIREMENTS.md` |
| Desktop Experience acotada dentro de «Sobre mí»; no es un shell global ni un SO simulado | ADR-0013, `DESKTOP_EXPERIENCE.md` |
| Project Book exclusivo de proyectos y Technology Book por categorías | ADR-0013, `FR-BOOK-*` |
| Engineering Laboratory retirado; F14 cancelada y `FR-LAB-001…003` retirados | ADR-0013 |
| Comunidad propia `/community`, lectura pública, participación autenticada, misma API/datos que portada | ADR-0013, `COMMUNITY_UX.md` |
| Contacto en footer; email destino nunca expuesto en cliente; `mailto:` y ofuscación prohibidos | ADR-0015 |
| Dirección visual pastel rosa/lavanda/malva/marfil en claro y violeta oscuro en oscuro | ADR-0014, `VISUAL_DIRECTION.md` |
| Identidad: Diego Alejandro Contreras / Manchax17, GitHub y LinkedIn confirmados; sin otras redes ni email público | `PROJECT_VISION.md` |
| Sin datos profesionales, usuarios, métricas o capturas inventadas | `FR-CONTENT-005`, `FR-BOOK-008` |

## 3. Qué es decisión, qué es observación y qué es propuesta

Para evitar convertir detalles accidentales de una imagen generada en requisitos:

- **Decisión del propietario:** prevalece siempre. Está registrada en ADR o en
  los requisitos.
- **Elemento observado en mockup:** se documenta como referencia visual, no como
  requisito automático. Puede cambiar en F03.
- **Interpretación técnica del agente:** propuesta sujeta a revisión; se marca
  como tal.
- **Pendiente:** requiere decisión del propietario, PoC o validación. Está en
  `OPEN_QUESTIONS.md` y en `DESIGN_VALIDATION_PLAN.md`.

Los textos, usuarios, contadores, tecnologías, institución y capturas visibles
en los mockups son **ilustrativos**. No se publican como reales sin aprobación
(Q-037).

## 4. Documentos de esta fase

| Documento | Contenido |
| --- | --- |
| [VISUAL_DIRECTION.md](VISUAL_DIRECTION.md) | Dirección pastel, paleta, tipografía, tokens preliminares y anti-patrones |
| [MOCKUP_INVENTORY.md](MOCKUP_INVENTORY.md) | Análisis individual de los cuatro mockups y hallazgos compartidos |
| [INFORMATION_ARCHITECTURE.md](INFORMATION_ARCHITECTURE.md) | Rutas, anclas, navegación y arquitectura de información |
| [VIEW_SPECIFICATIONS.md](VIEW_SPECIFICATIONS.md) | Inventario y especificación de páginas, secciones, diálogos y estados |
| [COMPONENT_INVENTORY.md](COMPONENT_INVENTORY.md) | Componentes, variantes, estados y requisitos de accesibilidad |
| [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md) | Monitor, secuencia A→D, terminal narrativa y alternativas |
| [INTERACTION_STORYBOARDS.md](INTERACTION_STORYBOARDS.md) | Storyboards y estados de las interacciones principales |
| [RESPONSIVE_STRATEGY.md](RESPONSIVE_STRATEGY.md) | Breakpoints, transformaciones y estrategia móvil/tablet |
| [THEME_SPECIFICATION.md](THEME_SPECIFICATION.md) | Tokens semánticos, temas claro/oscuro, contraste y persistencia |
| [COMMUNITY_UX.md](COMMUNITY_UX.md) | Experiencia de portada y foro, vistas, estados y datos reales |
| [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md) | Requisitos WCAG 2.2 AA y plan de verificación |
| [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md) | Assets observados, faltantes, licencias y formatos |
| [DESIGN_VALIDATION_PLAN.md](DESIGN_VALIDATION_PLAN.md) | Validación documental actual y plan futuro con usuarios |
| [PHASE_02_HANDOFF.md](PHASE_02_HANDOFF.md) | PoCs, hipótesis, alternativas y criterios de éxito para F02 |

## 5. Resumen de la dirección

- **Producto:** página única editorial e inmersiva, con navegación convencional
  siempre disponible y alternativas estáticas completas.
- **Estética:** pastel claro y violeta profundo oscuro; rosa como acento, no como
  ruido; tipografía limpia con detalles monoespaciados; atmósfera de paisaje
  suave y trazos técnicos discretos.
- **Estructura:** Hero → Sobre mí/Desktop Experience → Project Book →
  Technology Book → Comunidad → footer/contacto.
- **Interacción:** scroll nativo, revelación progresiva, libros navegables y
  estado profundo; ninguna información esencial depende de animación, tipeo,
  hover o metáfora.
- **Comunidad:** `/community` independiente, lectura pública y misma API/datos
  que la sección de portada; sin datos inventados.
- **Contacto:** footer compacto, email destino protegido y proveedor pendiente
  (Q-014).

## 6. Lectura recomendada

1. `VISUAL_DIRECTION.md` y `MOCKUP_INVENTORY.md` para entender la referencia.
2. `INFORMATION_ARCHITECTURE.md` y `VIEW_SPECIFICATIONS.md` para la estructura.
3. `DESKTOP_EXPERIENCE.md` e `INTERACTION_STORYBOARDS.md` para la narrativa.
4. `THEME_SPECIFICATION.md`, `RESPONSIVE_STRATEGY.md` y
   `ACCESSIBILITY_SPECIFICATION.md` para las restricciones transversales.
5. `COMMUNITY_UX.md`, `ASSET_REQUIREMENTS.md` y
   `DESIGN_VALIDATION_PLAN.md` para pendientes y validación.
6. `PHASE_02_HANDOFF.md` antes de autorizar cualquier PoC.

## 7. Límites y salida de F01

F01 se considera documentalmente completa cuando:

- todos los documentos anteriores existen y enlazan los mockups originales;
- las decisiones confirmadas y las pendientes están separadas;
- no hay referencias activas al Engineering Laboratory;
- los requisitos, ADRs y roadmap son coherentes con esta especificación;
- no se ha modificado código, dependencias, mockups ni infraestructura;
- el propietario revisa y autoriza el paso a F02.

**No se ejecutaron pruebas de usabilidad, auditorías ni mediciones.** Cualquier
afirmación de rendimiento o accesibilidad en estos documentos es una hipótesis
o un criterio de aceptación, no un resultado verificado.

## Actualización F02-A (2026-12-17)

F02-A materializó la dirección Pink Noire en un prototipo ejecutable aislado
(`frontend/src/experiments/visual-foundation/`, rama
`feature/f02a-visual-foundation`, sin integrar). Informe completo:
[F02A_VISUAL_FOUNDATION_REPORT.md](F02A_VISUAL_FOUNDATION_REPORT.md);
evidencia reproducible en `evidence/f02a/` (capturas reales + `audit.json`).
**F02 no está completa**: solo se autoriza F02-A; el Design System definitivo
sigue siendo F03 y los tokens del prototipo son preliminares.

## Actualización F02-B (2026-12-17)

F02-B materializó la secuencia Hero → Monitor → Escritorio → Trayectoria →
Salida (P-01/P-02/P-05) en `/experiments/immersive-experience`, reutilizando
la base F02-A sin romperla. Informe:
[F02B_IMMERSIVE_EXPERIENCE_REPORT.md](F02B_IMMERSIVE_EXPERIENCE_REPORT.md);
evidencia en `evidence/f02b/` (capturas + `recorrido-f02b.mp4`).
**F02-C/D no están autorizadas** y el Design System definitivo sigue en F03.

## Actualización F02-C (2026-12-17)

Project/Technology Book experimentales en `/experiments/interactive-books`
(motor compartido P-04, contenido provisional etiquetado). Informe:
[F02C_INTERACTIVE_BOOKS_REPORT.md](F02C_INTERACTIVE_BOOKS_REPORT.md);
evidencia en `evidence/f02c/`. Consolidación Git: PR #5–#8 apiladas hacia
`develop` (ver informe F02-C). **F02-D/F03/P-06 no autorizadas.**
