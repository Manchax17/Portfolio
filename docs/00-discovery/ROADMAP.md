# Roadmap

## 1. Enfoque

El roadmap es incremental y orientado a entregables verificables. Las fases son
un marco de planificación, no una promesa de fechas. Pueden solaparse cuando no
haya dependencias técnicas o de contenido.

Principios:

- Entregas verticales pequeñas antes que capas horizontales completas.
- La primera integración frontend/backend no se retrasa hasta el final.
- El contenido profesional puede avanzar en paralelo con el diseño.
- Cada fase tiene criterios de salida verificables.
- No se avanza sin revisión y autorización del propietario.
- Las decisiones pendientes se resuelven en la fase indicada o antes.
- **Revisión F00-R1:** el Engineering Laboratory (F14) está retirado; la
  numeración del resto de fases se conserva y sus criterios se alinean con la
  visión de página única inmersiva, contacto en footer y comunidad.

## 2. Fases activas

| Fase | Nombre | Objetivo | Entregables | Criterios de salida | Dependencias |
| --- | --- | --- | --- | --- | --- |
| **F00** | Discovery, Requirements & Architecture (revisada F00-R1) | Entender el estado real, actualizar visión/requisitos/arquitectura tras la revisión del propietario | Docs de descubrimiento actualizados, requisitos, arquitectura, ADRs 0001–0015, roadmap, riesgos, F01 documentada | Documentación revisada y aprobada; sin código de negocio; contradicciones eliminadas | — |
| **F01** | Dirección visual y especificación UX/UI | Consolidar la dirección visual confirmada y especificar experiencia, vistas, componentes, arquitectura de información, temas, accesibilidad, assets y handoff a F02 | `docs/01-ux-design/` completo, análisis de mockups, tokens preliminares, storyboards, plan de validación, PoCs F02 definidos | Documentación F01 revisada; pendientes clasificados; mockups originales preservados; sin validar usabilidad real todavía | F00 |
| **F02** | Pruebas de concepto: F02-A y F02-B (P-01/P-02/P-05) ejecutadas 2026-12-17, pendientes de revisión visual; F02-C/D y P-06 no autorizados | Validar con PoCs las hipótesis de Desktop Experience/scroll, libros, ambiente, tema y canal de contacto; medir rendimiento y accesibilidad | PoCs aislados (P-01…P-08), mediciones, comparativa de alternativas, propuesta de decisiones técnicas y presupuesto real | Cada PoC con hipótesis, alternativas y criterio de éxito verificados; sin dependencias nuevas sin autorización; decisiones registradas o propuestas | F00, F01 |
| **F03** | Design System y Motion Design System | Centralizar tokens y componentes base coherentes con la dirección pastel confirmada | Tokens definitivos (color, tipo, espacio, elevación, motion), temas claro/oscuro, componentes base accesibles compartidos portafolio/foro, documentación | Tokens implementados y contrastados AA en ambos temas; reduced motion verificado; sin estética prohibida; componentes reutilizables | F01, F02 |
| **F04** | Consolidación del monorepo e infraestructura local | Entorno reproducible y calidad automatizada | JDK/Node fijados, Docker Compose, `.env.example`, lint/format/typecheck, tests base, CI, PostgreSQL fijado, secretos separados | Clon limpio levanta stack; CI verde; backend compila con dependencias autorizadas; sin secretos en cliente/repo | F00 |
| **F05** | Hero y Desktop Experience | Implementar Hero, navegación por anclas y la sección Sobre mí con el monitor/experiencia inmersiva | Hero, nav/rail, escena de escritorio acotada, alternativa estática móvil/teclado/reduced motion, deep links | Trayectoria accesible sin animación; scroll nativo; secuencia reversible/interrumpible; teclado y móvil; e2e y a11y | F03, F04 |
| **F06** | Narrativa continua y transiciones | Implementar la continuidad de la página única y la secuencia A→D Hero→Desktop→Books | Transiciones ligadas a scroll nativo, skip links, estados reducidos, rendimiento medido, contenido legible sin animación | Sin secuestro de scroll; secciones/anclas completas; long tasks <50 ms; reduced motion; auditoría a11y | F03, F05 |
| **F07** | Interactive Book Engine | Implementar Project Book y Technology Book con motor/principios compartidos | Project Book, índice/lista, Technology Book por categorías, navegación teclado/touch, deep links, fallback móvil/estático | Libro operable sin ratón; sin 3D con reduced motion; fichas completas; sin porcentajes; enlaces a proyectos reales | F03, F05, F09 parcial |
| **F08** | Engineering Ambient | Implementar la capa ambiental pastel opcional | 1–3 variantes sutiles clara/oscura, tiers, pausa, toggle, reduced motion, carga diferida | Sin CLS; sin interacción; sin neón/glow prohibido; presupuesto de rendimiento; auditoría | F02, F03 |
| **F09** | Contenido profesional | Fuente de contenido validada y aprobada | Esquema, datos reales aprobados (identidad, perfil, trayectoria, proyectos, tecnologías, capturas reales), assets, SEO | Build falla con contenido inválido; contenido aprobado y sin placeholders/datos de mockup; capturas reales o ausencia documentada | F00, F01 |
| **F10** | Backend y persistencia (slice + contacto) | Base backend, primera integración fullstack y canal de contacto | Módulos shared/platform/portfolio, health, OpenAPI, `/api/v1/projects`, snapshot de contenido, Flyway base, Testcontainers, cliente con fallback; contacto según proveedor aprobado (Q-014) | API probada; frontend funciona con backend caído; contrato validado; email destino nunca expuesto en cliente; contacto antispam/accesible | F04, F09, decisión Q-014 |
| **F11** | Autenticación y autorización | Identidad de comunidad | OAuth2/OIDC, usuarios, roles, sesiones, `/login`/`/register`, `/me`, export/delete | Login/logout, sesión revocable, roles, lectura pública, pruebas de seguridad | F10, decisión Q-006 |
| **F12** | Comunidad | Foro técnico y sección de comunidad en portada | `/community`, `/community/t/[slug]`, categorías, tags, posts, comentarios, reacciones, búsqueda, vínculos, sección de portada con datos reales y fallback | CRUD autorizado, sanitización, rate limiting, e2e, lectura pública, enlace único a datos/comentarios, coherencia visual con portada | F11 |
| **F13** | Moderación y administración | Operación de comunidad | Reportes, cola, acciones, admin, notificaciones in-app, auditoría | Flujo de moderación auditado; pruebas de abuso; privacidad; rutas de moderación definidas | F12 |
| **F15** | SVG Generator | Recursos para GitHub desde contenido/tokens compartidos | Generador, variantes claro/oscuro coherentes con la dirección visual, recursos priorizados, tests de determinismo | SVG válidos, sin recursos externos, derivados de fuente central; README de perfil solo con aprobación del propietario | F09, F03 |
| **F16** | Automatización GitHub | Publicación reproducible en perfil | Workflow, permisos mínimos, generación y publicación en `Manchax17/Manchax17` | Workflow seguro, determinista y con logs sin secretos; sin cambios hasta aprobación explícita | F15 |
| **F17** | Integración y despliegue | Producción operativa | Netlify, backend/PostgreSQL, proxy/TLS, secretos, backups, rollback, observabilidad, contacto operativo según Q-014 | Sitio y API desplegados; restore y rollback probados; auditoría de email no expuesto en producción; lanzamiento de portafolio independiente de comunidad | F04, F10–F13 |
| **F18** | Auditoría integral | Verificación final | Auditoría a11y, rendimiento, seguridad, contenido, privacidad, operación; correcciones | Checklist de release completo; sin críticos/altos; métricas cumplidas; sin `mailto:`/email destino expuesto | Todas |

> **Conflicto pendiente de decisión del propietario:** la tabla asigna F11–F13 como dependencias de F17 y el diagrama enlaza F13 con F17, mientras el criterio de F17 y la sección 3.1 indican que el lanzamiento del portafolio es independiente de comunidad. Se conservan ambas referencias hasta resolver la discrepancia.

### 2.1. Fase cancelada (referencia histórica)

| Fase | Nombre | Estado | Motivo |
| --- | --- | --- | --- |
| **F14** | Engineering Laboratory | **Cancelada (retirada del ámbito)** | Decisión del propietario en F00-R1 (ADR-0013): el Engineering Laboratory sale del producto y del roadmap activo. Los requisitos `FR-LAB-001`–`FR-LAB-003` quedan retirados; no se reutilizan IDs ni número de fase. |

> F14 no tiene dependencias activas ni forma parte del camino crítico. Las
> fases posteriores conservan su numeración original para mantener trazabilidad
> con los documentos previos.

## 3. Secuencia propuesta y paralelización

```mermaid
flowchart LR
    F00["F00 Discovery + F00-R1"] --> F01["F01 UX / Visual"]
    F00 --> F04["F04 Monorepo + CI"]
    F01 --> F02["F02 PoCs experiencia/contacto"]
    F01 --> F03["F03 Design + Motion System"]
    F02 --> F03
    F04 --> F05["F05 Hero + Desktop Experience"]
    F03 --> F05
    F05 --> F06["F06 Narrativa + transiciones"]
    F05 --> F07["F07 Interactive Book"]
    F00 --> F09["F09 Contenido"]
    F03 --> F09
    F09 --> F07
    F02 --> F08["F08 Engineering Ambient"]
    F03 --> F08
    F04 --> F10["F10 Backend + API + contacto"]
    F09 --> F10
    F10 --> F11["F11 Auth"]
    F11 --> F12["F12 Community"]
    F12 --> F13["F13 Moderación"]
    F09 --> F15["F15 SVG Generator"]
    F03 --> F15
    F15 --> F16["F16 GitHub Actions"]
    F10 --> F17["F17 Deploy"]
    F13 --> F17
    F17 --> F18["F18 Auditoría"]
```

### 3.1. Camino crítico

`F00 → F01/F02 → F03 → F05 → F06/F07 → F09 → F10 → F17 → F18`

- F04 puede ejecutarse en paralelo con F01/F02; es imprescindible antes de F05
  y F10.
- F01 deja la documentación UX/UI y el handoff F02; la validación con usuarios
  reales se planifica y ejecuta cuando existan prototipos de F02/F03.
- F02 valida las hipótesis de experiencia y contacto sin instalar dependencias
  sin autorización; sus resultados alimentan F03 y las decisiones técnicas.
- F09 (contenido) depende del propietario y puede iniciar en cuanto F00/F01 se
  aprueben; los datos reales y capturas auténticas son el mayor cuello de
  botella.
- F10 no espera a F06/F07/F08: se integra en cuanto F04 y el contenido mínimo
  estén listos, e incluye el contacto según Q-014.
- F08 (ambiente) es opcional para el MVP; si F02 no demuestra presupuesto, se
  pospone sin bloquear el resto.
- F11–F13 (comunidad) no bloquean el lanzamiento del portafolio público.
- F15/F16 (GitHub) pueden ejecutarse después de F09 en paralelo con comunidad.
- **F14 (Engineering Laboratory) está cancelada y retirada del roadmap activo.**

### 3.2. Entregas verticales

| Entrega | Fases | Valor |
| --- | --- | --- |
| **Fundación y validación** | F01–F04 | Dirección UX/UI, PoCs medidos, sistemas base y entorno reproducible |
| **Portfolio MVP** | F03, F05–F09, F10 slice/contacto, F17, F18 | Página única inmersiva, libros, contenido y contacto protegido |
| **Community** | F11–F13 | Foro con identidad, datos reales compartidos con portada y moderación |
| **GitHub Presence** | F15–F16 | Perfil actualizado por datos/tokens compartidos |
| **Ambient/Motion Plus** | F02, F08 | Capa ambiental pastel opcional y movimiento avanzado |

> No existe entrega activa de Engineering Laboratory. Cualquier referencia a
> «Engineering Lab» en documentación histórica se conserva solo como registro
> cancelado.

## 4. Ajustes propuestos a la secuencia de referencia

La secuencia original es válida. Se mantienen y añaden estos ajustes:

1. **F00-R1 + F01** consolidan la visión pastel, página única, retirada del
   laboratorio, contacto seguro y handoff F02 antes de prototipar.
2. **Adelantar F04 (consolidación técnica)** en paralelo con F01/F02 para
   resolver JDK 25, typecheck, CI y Compose antes de construir features.
3. **Solapar F09 (contenido)** con F03–F05 porque es estático y suele depender
   de tiempo del propietario, no de código.
4. **Integrar F10 (backend slice + contacto)** inmediatamente después de F04 y
   del contenido mínimo, sin esperar a F08/F11–F16.
5. **Mantener F08 condicional** a los resultados de F02; no bloquear el MVP por
   el ambiente.
6. **Dividir F15/F16** de F17 si el perfil de GitHub no es requisito del
   lanzamiento del portafolio.
7. **Mantener comunidad (F11–F13)** posterior al lanzamiento del portafolio
   público, sin retrasar por ello la primera integración fullstack (F10).

## 5. Definition of Ready (por fase)

Una fase está lista para empezar cuando:

- Sus requisitos están identificados con criterios de aceptación.
- Las decisiones bloqueantes de `OPEN_QUESTIONS.md` están resueltas o tienen
  una opción por defecto aprobada.
- Las dependencias de fases anteriores están cumplidas.
- El alcance y lo que queda fuera están claros.
- Los riesgos principales tienen mitigación.

## 6. Definition of Done (por fase)

Una fase está terminada cuando:

- Los entregables existen y están revisados.
- Los criterios de aceptación se verificaron con evidencia (pruebas, capturas,
  mediciones o revisión).
- CI está verde.
- Documentación, ADRs y trazabilidad actualizados.
- No se introdujeron secretos ni dependencias no autorizadas.
- El propietario revisó y autorizó avanzar.

## 7. Estado actual

| Fase | Estado |
| --- | --- |
| F00 | Documentación completada y revisada en F00-R1; pendiente de autorización del propietario |
| F01 | Documentación visual y UX/UI completada para revisión; sin validación de usabilidad real todavía |
| F02–F13, F15–F18 | No iniciadas; requieren autorización expresa |
| F14 | Cancelada (histórico); no se ejecuta |

## 8. Riesgos de calendario

- Disponibilidad del propietario para aportar contenido real, capturas
  auténticas, validar mockups y aprobar diseño.
- Curva de aprendizaje/tiempo con Spring Boot 4.2 y Astro 7.
- Costes/limitaciones del hosting y proveedor de contacto elegidos.
- Scope creep en la experiencia inmersiva, el monitor, los libros y el ambiente.
- Dependencia de un solo maintainer.

Ver [RISK_REGISTER.md](RISK_REGISTER.md).
