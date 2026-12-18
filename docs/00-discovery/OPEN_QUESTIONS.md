# Preguntas abiertas y decisiones pendientes

> Ninguna de estas decisiones se cierra unilateralmente. Las respuestas
> aprobadas deben reflejarse en un ADR o en la documentación correspondiente.

## 1. Estado de las preguntas

| ID | Pregunta | Opciones | Recomendación | Impacto | Fase | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| Q-001 | ¿Rama de integración y estrategia de ramas? | `develop` + features; trunk-based con ramas cortas; `main` + releases | `main` estable aprobada por el propietario; `develop` integración; features/fix/docs hacia `develop` con CI + revisión | Proceso, CI | F01/F04 | **Resuelta (decisión del propietario, F02-A; ADR-0011)**; integración de F00/F01 pendiente de estrategia segura |
| Q-002 | ¿Diferencia plantilla Astro Minimal vs Basics? | Aceptar Basics; adaptar contenido | Aceptar Basics; no regenerar | Documentación | F00 | Resuelta: se documenta Basics |
| Q-003 | ¿JDK de desarrollo y producción? | JDK 25 LTS; JDK 27 | JDK 25 LTS fijado | Build, runtime | F04 | Abierta (ADR-0009) |
| Q-004 | ¿Versión de PostgreSQL y política de actualización? | 18.x fijada; 17.x; otra | Fijar 18.x (o última estable soportada por Flyway) con digest | DB, tests | F04/F10 | Abierta |
| Q-005 | ¿Proveedor de backend/PostgreSQL? | Oracle Cloud, AWS, Railway, Render, Fly.io, VPS | Evaluar en F17 con costes reales; Railway/Render para MVP o Oracle si el tier cubre | Operación, coste | F17 | Abierta |
| Q-006 | ¿Proveedor OAuth2/OIDC? | GitHub, Google, ambos | GitHub para audiencia técnica; Google como alternativa | Auth, UX | F11 | Abierta |
| Q-007 | ¿Same-origin con proxy o subdominios con CORS? | Proxy `/api` en Netlify; `api.` subdominio; proxy propio | Same-origin con proxy si Netlify lo soporta; si no, subdominio con CORS restringido | Seguridad, cookies | F04/F17 | Abierta (ADR-0007) |
| Q-008 | ¿Dónde vive la fuente de contenido? | `content/` raíz; `frontend/src/content`; paquete compartido | `content/` raíz con adaptador de build si Astro lo requiere | Build, SVG, backend | F04/F09 | Abierta |
| Q-009 | ¿Identidad visual definitiva? | Pastel rosa/lavanda/malva/marfil + violeta oscuro (mockups seleccionados); otras | Dirección pastel confirmada por el propietario; tokens/fuentes a validar en F03 | UX, marca | F01/F03 | **Resuelta (dirección general, ADR-0014)**; tokens y validación visual pendientes |
| Q-010 | ¿Framework de islas? | Vanilla TS; React; Svelte; Preact; Solid | Vanilla TS primero; añadir solo con PoC | Peso, complejidad | F02/F04 | Abierta; F02-B valida interacciones con TS ligero inline (terminal/editor), sin framework |
| Q-011 | ¿Sistema de estilos? | CSS + tokens; Tailwind; CSS Modules | CSS + custom properties; Tailwind solo si se justifica | CSS, DX | F01/F03 | Abierta |
| Q-012 | ¿GSAP/Three.js/Lottie? | No usar; GSAP; Three.js; Lottie | No instalar; PoC solo si una escena lo exige | Peso, rendimiento | F02 | Abierta; F02-B resuelve P-01 con CSS scroll-driven sin dependencias (GSAP innecesario con la evidencia actual) |
| Q-013 | ¿Idiomas del sitio? | Español; inglés; ambos | Español e inglés desde el diseño (decisión del propietario, F02-A) | Contenido, SEO | F01/F09 | **Resuelta (ES+EN desde diseño)**; sistema i18n definitivo en F03/F09; prototipo preliminar validado en F02-A |
| Q-014 | ¿Proveedor e implementación del contacto en footer? | Netlify Forms; endpoint propio Spring Boot | Evaluar ambos con privacidad, antispam, accesibilidad, disponibilidad y coste. **Requisito confirmado:** email destino nunca expuesto; `mailto:`/ofuscación prohibidos (ADR-0015) | UX, spam, privacidad, operación | F02/F10 | **Parcialmente resuelta:** ubicación y privacidad confirmadas; proveedor abierto |
| Q-015 | ¿Analítica? | Sin analítica; RUM propio; proveedor privacy-friendly | Sin terceros en MVP; RUM propio/privacy-friendly solo con consentimiento | Privacidad, rendimiento | F17 | Abierta |
| Q-016 | ¿Licencia del repositorio? | MIT; Apache-2.0; propietaria; sin licencia | Decisión aplazada por el propietario (F02-A) | Legal | F01 | **Aplazada**: no crear `LICENSE` ni cambiar visibilidad sin autorización |
| Q-017 | ¿Retención de datos y textos legales? | Plazos propuestos en DATA_MODEL; otros | Revisar con criterio legal antes de F11 | Privacidad | F11/F13 | Abierta |
| Q-018 | ¿Categorías y normas del foro? | Propuesta inicial; otras | Definir en F12 con el propietario | Comunidad | F12 | Abierta |
| Q-019 | ¿Notificaciones in-app y email? | Solo in-app; incluir email | In-app en F13; email solo con proveedor/consentimiento | Alcance, coste | F13 | Abierta |
| Q-020 | ¿Búsqueda del foro? | `ILIKE`; full-text PostgreSQL; trigram | Empezar simple; full-text si el volumen lo exige | DB, rendimiento | F12 | Abierta |
| Q-021 | ¿Tooling de monorepo? | Scripts raíz + Compose; npm workspaces; Nx/Turborepo | Scripts raíz + Compose; sin orquestador pesado | DX | F04 | Abierta |
| Q-022 | ¿Herramientas de calidad? | Spotless/Checkstyle/ESLint/Prettier; otras | Spotless + Checkstyle + ESLint + Prettier + `astro check` | Calidad | F04 | Abierta |
| Q-023 | ¿Formato del CV? | PDF estático; HTML imprimible; ambos | PDF + página HTML; decidir en F09 | Contenido | F09 | Abierta |
| Q-024 | ¿Rama del repositorio de perfil? | `main`; `master` | Verificar en F16 antes de automatizar | GitHub | F16 | Abierta |
| Q-025 | ¿Publicación de SVG: commit directo o PR? | Commit directo; PR | PR o commit protegido según confianza del workflow | Seguridad, operación | F16 | Abierta |
| Q-026 | ¿Herramienta OpenAPI? | springdoc; otra compatible con Boot 4.2 | Evaluar compatibilidad en F10 | Contratos | F10 | Abierta |
| Q-027 | ¿Estrategia de sesiones? | Spring Session JDBC; tabla propia | Spring Session JDBC si encaja con Boot 4.2 | Auth, DB | F11 | Abierta |
| Q-028 | ¿Rate limiting? | En memoria; PostgreSQL; Redis futuro | En memoria para instancia única; revisar si escala | Seguridad | F12 | Abierta |
| Q-029 | ¿Markdown y sanitización? | Librería Java comúnmark; otra; render en cliente | Render en servidor con allowlist; evaluar librería en F12 | Seguridad | F12 | Abierta |
| Q-030 | ¿Necesidad de WebGL/3D? | Sin 3D; 3D puntual | Solo si F02 demuestra valor y presupuesto | Rendimiento | F02 | Abierta |
| Q-031 | ¿Dominio(s) y marca? | Dominio propio; subdominio Netlify | Definir en F17/F01 | SEO, despliegue | F17 | Abierta |
| Q-032 | ¿Estrategia de fuentes? | Sistema; self-hosted; trazados SVG | Self-hosted con subconjuntos o sistema; evaluar licencias | Rendimiento, legal | F01/F03 | Abierta |
| Q-033 | ¿Pruebas visuales/regresión? | Playwright screenshots; Chromatic; manual | Playwright screenshots acotados si aporta | Calidad | F04/F05 | Abierta |
| Q-034 | ¿Proveedor de email transaccional? | Resend; SES; otro | Solo si se aprueba email en F13 | Coste, privacidad | F13 | Abierta |
| Q-035 | ¿RUM y consentimiento? | `web-vitals` propio; proveedor; ninguno | Ninguno en MVP; evaluar en F17 | Privacidad, rendimiento | F17 | Abierta |
| Q-036 | ¿Detalle extenso de proyecto como ruta independiente o dentro del Project Book? | Ruta propia; vista dentro del libro; combinación | Evaluar tras PoC del libro y volumen de contenido; mantener enlaces directos | IA, SEO, UX | F02/F07/F09 | Abierta |
| Q-037 | ¿Qué datos ilustrativos de los mockups son reales y aprobados? | Validar institución, trayectoria, proyectos, stack, textos y resultados; omitir lo no confirmado | No publicar ningún dato de mockup sin aprobación del propietario | Contenido, ética | F09 | Abierta |
| Q-038 | ¿Rutas/vistas finales de cuenta y moderación de comunidad? | Perfil, recuperación, edición y moderación con rutas dedicadas; diálogos/paneles | Especificar en F11–F13 antes de implementar; no asumir rutas definitivas | Comunidad, UX, seguridad | F11–F13 | Abierta |
| Q-039 | ¿Acciones y controles exactos del header global? | CTA «Comunidad» en portada vs «Contacto» en foro; iconos cuadrados sin etiqueta; unificar patrones | Unificar navegación/CTA y nombre accesible de iconos en F03; decisiones explícitas del propietario prevalecen sobre mockups | UX, accesibilidad, consistencia | F01/F03/F12 | Abierta (inconsistencia observada en mockups) |

## 2. Decisiones ya tomadas para Fase 00 y revisión F00-R1/F01

- No regenerar backend ni frontend.
- No instalar dependencias adicionales.
- No implementar funcionalidades de negocio, componentes visuales,
  autenticación, foro, migraciones, bases de datos ni infraestructura.
- No modificar Netlify ni el repositorio de perfil.
- No hacer commits, push ni pull requests.
- Documentación explicativa en español; identificadores técnicos en inglés.
- Rama de trabajo `docs/phase-00-discovery` creada desde `base` con
  autorización del propietario.
- **F00-R1/F01:** página única inmersiva con orden Hero → Sobre mí/Desktop
  Experience → Project Book → Technology Book → Comunidad → footer/contacto
  (ADR-0013).
- **Engineering Laboratory retirado** del producto y del roadmap activo;
  `FR-LAB-001…003` retirados y F14 cancelada históricamente (ADR-0013).
- **Dirección visual pastel confirmada** a partir de los cuatro mockups
  seleccionados (ADR-0014); tokens/fuentes definitivos pendientes de F03.
- **Contacto en footer con email destino nunca expuesto en cliente** (ADR-0015);
  proveedor pendiente (Q-014).
- Identidad confirmada: Diego Alejandro Contreras / Manchax17, GitHub y
  LinkedIn documentados; sin otras redes ni email público.
- Los mockups son originales del propietario y no se modifican; sus datos son
  ilustrativos hasta validación (Q-037).

## 3. Clasificación de bloqueo para F01/F02

- **No bloquea F01 documental:** Q-003, Q-004, Q-005, Q-006, Q-007, Q-010,
  Q-012, Q-016, Q-017, Q-019–Q-035 y Q-038. Permanecen abiertas para sus fases.
- **No bloquea el cierre documental de F01, pero condiciona F02/F03:** Q-010,
  Q-011, Q-012, Q-030, Q-032, Q-033, Q-036 y Q-039; se investigan o deciden con
  PoCs/revisión, no unilateralmente.
- **Bloquea implementación de contacto en F10 (no F01/F02 documental):** Q-014
  proveedor. La privacidad ya es requisito cerrado.
- **Bloquea publicación de contenido real en F09:** Q-013 (idiomas si afecta al
  contenido), Q-023 (CV) y Q-037 (validación de datos de mockups).
- **Bloquea comunidad operativa en F11–F13:** Q-006, Q-018, Q-020, Q-027–Q-029,
  Q-038 y aspectos legales Q-017.

La clasificación no cambia el estado de las preguntas: solo evita confundir una
entrega documental con una decisión técnica o de contenido ya autorizada.

## 3. Cómo cerrar una pregunta

1. El propietario decide o aprueba una recomendación.
2. Se actualiza este documento (estado «Resuelta» y fecha).
3. Si es una decisión arquitectónica, se crea/actualiza un ADR.
4. Se refleja en requisitos, arquitectura y roadmap si aplica.
