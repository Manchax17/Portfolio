# Evaluación tecnológica

## 1. Inventario verificado

| Componente | Declarado / observado | Evidencia | Estado |
| --- | --- | --- | --- |
| Java | 25 (POM) | `backend/pom.xml` | Declarado |
| JDK local | 27.0.1.1 | `java -version` | Discrepancia |
| Spring Boot | 4.2.0 | Parent del POM | Declarado, no compilado |
| Maven Wrapper | 3.10.2 | `.mvn/wrapper/maven-wrapper.properties`, `./mvnw -v` | Verificado |
| Maven global | No instalado | `mvn -v` | No requerido |
| PostgreSQL driver | Gestionado por BOM | `pom.xml` | Declarado |
| Flyway | 12.11.0 (BOM) | Salida de compilación offline | Declarado |
| Testcontainers | 2.0.5 (BOM) | Salida de compilación offline | Declarado |
| Docker | 29.10.1 | `docker info` | Verificado |
| Docker Compose | 5.8.1 | `docker compose version` | Verificado |
| Cliente PostgreSQL | 18.7 | `psql --version` | Verificado (sin servidor) |
| Node.js | >=22.23.4; local 22.23.5 | `package.json`, `node -v` | Verificado |
| npm | >=9.6.5 (Astro); local 12.2.3 | `node_modules/astro/package.json`, `npm -v` | Verificado |
| Astro | ^7.5.1; instalado 7.5.1 | `package.json`, lockfile, CLI | Verificado |
| TypeScript | Configurado, **no instalado** | `tsconfig.json`, `node_modules` | Pendiente |
| Vite | ^8.4.2 (transitivo de Astro 7.5.1) | `astro/package.json` | Transitivo |
| Netlify | Plataforma prevista | Contexto del proyecto | No configurado |
| PostgreSQL servidor | Sin versión fijada | `postgres:latest` en test | Pendiente |

## 2. Compatibilidad

### 2.1. Java y Spring Boot

- El POM declara Java 25 y Spring Boot 4.2.0.
- La máquina tiene JDK 27. `./mvnw -v` funciona, pero **no se compiló** el
  proyecto ni se ejecutó Spring Boot sobre JDK 27.
- La compilación con `--release 25` sobre JDK 27 es posible en principio, pero
  el runtime y el soporte oficial de Spring Boot 4.2 sobre JDK 27 no se han
  verificado aquí.
- **Recomendación:** instalar JDK 25 LTS y fijarlo como toolchain/entorno
  reproducible. Registrar la decisión en ADR-0009.
- No usar JDK 17: no cumple el nivel declarado.

### 2.2. Node, Astro y TypeScript

- Node 22.23.5 cumple `>=22.23.4`.
- npm 12.2.3 cumple el requisito de Astro.
- El build estático de Astro 7.5.1 funciona (1 página, 672 ms).
- `tsconfig.json` extiende `astro/tsconfigs/strict`, pero **no hay compilador
  TypeScript ni `@astrojs/check` instalados**. El build de Astro no sustituye un
  typecheck completo.
- **Recomendación:** en F04, añadir `typescript` y `@astrojs/check` como
  `devDependencies` con autorización, y un script `check`.
- Astro 7.5.1 usa Vite 8 y Rolldown; es una combinación reciente. El build
  funcionó, pero la compatibilidad de integraciones futuras debe validarse
  antes de instalarlas.

### 2.3. PostgreSQL, Flyway y Testcontainers

- El POM incluye JPA, Flyway, driver PostgreSQL y Testcontainers.
- `TestcontainersConfiguration` usa `postgres:latest`; **no es reproducible**.
- Flyway 12.11.0 y Testcontainers 2.0.5 deben verificarse contra la versión de
  PostgreSQL elegida.
- **Recomendación:** fijar una versión mayor/menor concreta (por ejemplo
  `postgres:18.x`) y alinear desarrollo, test y producción. Evitar `latest`.
- No hay servidor PostgreSQL local; Testcontainers requiere Docker y descargar
  la imagen. No se ejecutó.

### 2.4. Navegadores y dispositivos

- Objetivo: últimas dos versiones estables de Chrome, Firefox, Safari y Edge.
- Móvil: iOS Safari y Chrome Android recientes.
- Fallbacks para APIs modernas (View Transitions, WebGL, etc.).
- Sin soporte para navegadores antiguos sin definir.

## 3. Stack confirmado vs pendiente

### Confirmado (heredado del repositorio)

- Monorepo único con `backend/` y `frontend/`.
- Java 25 + Spring Boot 4.2.0 + Maven Wrapper.
- Astro + TypeScript (configuración) + npm + Node >=22.23.4.
- PostgreSQL como motor previsto; Flyway y JPA ya declarados.
- Spring Security OAuth2 Client, Validation y Actuator declarados.
- Salida estática de Astro (por defecto y verificada).
- Netlify como plataforma prevista del frontend (contexto).

### Propuesto (requiere autorización)

- Monolito modular por funcionalidad (ADR-0006).
- Contenido profesional como fuente estática versionada (ADR-0005).
- Same-origin con reverse proxy para API (ADR-0007).
- OAuth2/OIDC + sesiones de servidor (ADR-0008).
- JDK 25 fijado (ADR-0009).
- No añadir frameworks/animación/estilos hasta PoC (ADR-0010).
- Estrategia de ramas (ADR-0011).

## 4. Evaluación de alternativas

### 4.1. Framework frontend

| Opción | Pros | Contras | Veredicto |
| --- | --- | --- | --- |
| **Astro** | Contenido estático, islas, poco JS, SEO, Markdown/MDX, flexible | Menos orientado a apps altamente interactivas; islas requieren diseño | **Adoptado** |
| Next.js | Ecosistema React, SSR/ISR | Más JS, acoplamiento a React, más complejidad operativa | Descartado para contenido |
| SvelteKit | Buen rendimiento, DX | Reemplazaría Astro sin necesidad; otro framework | Descartado |
| Remix | Datos y formularios | Enfoque app; sobredimensionado | Descartado |
| HTML/CSS + JS vanilla | Mínimo coste | Sin componentes/gestión de contenido integrada | Insuficiente |

### 4.2. Framework de islas

| Opción | Cuándo tendría sentido | Coste |
| --- | --- | --- |
| **Vanilla TS / Web Components** | Shell, ventanas, libro con estado acotado | Más código manual; sin ecosistema |
| React | Islas complejas con mucho estado compartido | Peso, hidratación, dependencias |
| Svelte | Islas compactas con reactividad | Dependencia y curva |
| Preact | Islas ligeras compatibles React | Ecosistema menor |
| Solid | Rendimiento fino | Ecosistema y familiaridad |

**Decisión:** empezar con vanilla TS/CSS. Añadir un framework solo si un PoC
demuestra que reduce complejidad o mejora accesibilidad/rendimiento de forma
medible. No instalar nada en Fase 00.

### 4.3. Estilos

| Opción | Pros | Contras | Veredicto |
| --- | --- | --- | --- |
| **CSS con custom properties + capas** | Nativo, tokens, sin build extra, control total | Requiere disciplina y arquitectura | **Base propuesta** |
| Tailwind | Velocidad, utilidades | Dependencia, HTML verboso, tokens propios | Evaluar en F01/F03 si aporta |
| CSS Modules | Encapsulación | Ya soportado por Astro; compatible con tokens | Complemento posible |
| Sass | Anidación/utilidades | Ya no es imprescindible; añade build | No necesario inicialmente |
| CSS-in-JS | Colocalización | Runtime/peso; mal encaje con Astro estático | Descartado |

**Decisión:** design tokens con CSS custom properties; no instalar Tailwind sin
justificación y autorización.

### 4.4. Movimiento y 3D

| Herramienta | Evaluación | Decisión Fase 00 |
| --- | --- | --- |
| CSS transitions/animations | Base ligera y accesible | Usar |
| Web Animations API | Orquestación/cancelación sin dependencia | Evaluar/usable |
| View Transition API | Transiciones de página progresivas | Evaluar como enhancement |
| GSAP | Potente, pero peso/licencia/complejidad | Solo si PoC lo justifica |
| Three.js | 3D real; alto coste GPU y accesibilidad | Solo escena justificada y lazy |
| Lottie | Assets vectoriales; peso/control | No necesario inicialmente |

**Decisión:** no instalar GSAP, Three.js ni Lottie. Ver
[MOTION_DESIGN.md](MOTION_DESIGN.md).

### 4.5. Backend

| Opción | Pros | Contras | Veredicto |
| --- | --- | --- | --- |
| **Spring Boot 4.2 + Java 25** | Stack adoptado, maduro, seguridad, JPA, Actuator, Testcontainers | Consumo de memoria; complejidad si se sobredimensiona | **Adoptado** |
| Quarkus | Arranque/consumo | Cambio de stack sin necesidad | Descartado |
| Micronaut | Ligero | Ecosistema menor | Descartado |
| Node/NestJS | Un solo lenguaje | El backend es una demostración Java; ya adoptado | Descartado |
| Go | Eficiencia | Cambio total; menor encaje con JPA/Flyway | Descartado |

### 4.6. Arquitectura backend

| Opción | Evaluación |
| --- | --- |
| **Monolito modular** | Límites claros, un despliegue, suficiente para el dominio |
| Capas tradicional | Simple, pero difumina límites entre features |
| Hexagonal completo | Testabilidad alta, pero Ceremonia excesiva para CRUD |
| Microservicios | Descartado: coste operativo sin necesidad |
| CQRS/event sourcing | Descartado: sin requisitos que lo justifiquen |

**Decisión:** monolito modular por funcionalidad con capas internas limpias y
hexagonal pragmático donde aporte valor (ADR-0006).

### 4.7. Base de datos y migraciones

| Opción | Evaluación |
| --- | --- |
| **PostgreSQL + Flyway** | Ya adoptado; relacional, robusto, migraciones SQL claras |
| MySQL/MariaDB | Alternativa válida; cambiar sin motivo no aporta |
| H2 en producción | No apto |
| MongoDB | El dominio comunidad/roles se beneficia de relaciones |
| Liquibase | Válido; Flyway ya está declarado y es suficiente |

**Decisión:** PostgreSQL + Flyway. Versión pendiente de fijar.

### 4.8. Autenticación

| Opción | Pros | Contras | Veredicto |
| --- | --- | --- | --- |
| **OAuth2/OIDC + sesión servidor** | Spring Security ya incluido; sin contraseñas propias; cookies seguras | Dependencia del proveedor; configuración | **Propuesta** |
| Usuario/contraseña propio | Control total | Gestión de contraseñas, recuperación, riesgo | Evitar inicialmente |
| Auth0/Clerk/Keycloak | Externaliza identidad | Coste/complejidad/vendor lock-in | Evaluar solo si escala |
| JWT en localStorage | Simple | Riesgo XSS; no revocable fácilmente | Descartado |

Proveedor concreto (GitHub, Google u otro) pendiente en F11.

### 4.9. API

| Opción | Evaluación |
| --- | --- |
| **REST + OpenAPI** | Adecuado, cacheable, documentado, sencillo |
| GraphQL | Sobredimensionado para el dominio |
| gRPC | No encaja con navegador/portafolio |
| tRPC | Acoplamiento TS; backend Java |

**Decisión:** REST versionado `/api/v1` + OpenAPI. Herramienta pendiente.

### 4.10. Hosting

| Opción | Pros | Contras | Estado |
| --- | --- | --- | --- |
| **Netlify (frontend)** | CDN, previews, integración Git, plan gratuito inicial | Límites/costes a validar; proxy API a verificar | Previsto |
| Oracle Cloud | Recursos gratuitos atractivos si están disponibles | Cuotas/capacidad no garantizadas; configuración | Candidato |
| AWS | Servicios gestionados, madurez | Coste y complejidad; free tier limitado | Candidato |
| Railway | DX simple, Postgres fácil | Coste recurrente; límites | Candidato |
| Render | DX simple, Postgres gestionado | Coste; suspensión/cuotas gratuitas | Candidato |
| Fly.io | Contenedores ligeros | Volumen/DB y costes a evaluar | Alternativa |

No se asume que ningún servicio sea gratuito de forma permanente. Ver
[DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md).

### 4.11. Tooling de monorepo y calidad

| Necesidad | Opciones | Propuesta |
| --- | --- | --- |
| Orquestación local | Docker Compose + scripts npm/Make | Docker Compose + scripts raíz |
| Monorepo JS | npm workspaces / Nx / Turborepo | No necesario inicialmente; frontend único |
| Lint/format Java | Spotless + Checkstyle / Prettier Java | Evaluar en F04 |
| Lint/format frontend | ESLint + Prettier + `astro check` | Añadir en F04 con autorización |
| Tests frontend | Vitest + Playwright + axe | Añadir en F04/F05 |
| Tests backend | JUnit 5 + Spring Boot Test + Testcontainers + ArchUnit | Ya hay base; ampliar |
| E2E | Playwright | F04/F05 |
| Performance | Lighthouse CI | F04/F18 |
| Seguridad | Dependabot/Trivy/npm audit + secret scanning | F04/F18 |
| CI/CD | GitHub Actions | F04/F17 |

## 5. Criterios de selección

Toda nueva dependencia debe justificar:

1. **Necesidad:** problema concreto que resuelve.
2. **Alternativa nativa:** por qué no basta HTML/CSS/JS/Java estándar.
3. **Coste:** peso, superficie de ataque, mantenimiento, licencia.
4. **Compatibilidad:** versiones, navegadores, JDK/Node.
5. **Accesibilidad y rendimiento:** impacto medible.
6. **Reversibilidad:** facilidad para retirarla.
7. **Autorización:** aprobación explícita del propietario.

## 6. Riesgos tecnológicos

| Riesgo | Mitigación |
| --- | --- |
| JDK 27 vs Java 25 | Fijar JDK 25; verificar compilación |
| Spring Boot 4.2 reciente | Probar en F04/F10; seguir matriz oficial |
| Astro 7/Vite 8 recientes | Validar integraciones antes de instalar |
| `postgres:latest` | Fijar versión y digest |
| Sin TypeScript instalado | Añadir typecheck en F04 |
| Dependencias sin auditar | Escaneo en CI |
| Sobredimensionar arquitectura | Monolito modular, sin Redis/microservicios |
| Añadir frameworks por moda | Gate de autorización y PoC |
| Licencias de fuentes/iconos | Revisar licencias antes de usar |

## 7. Recomendaciones para F04

1. Fijar JDK 25 y Node 22.x con archivos de versión.
2. Añadir `typescript` + `@astrojs/check` y ESLint/Prettier (con autorización).
3. Añadir Spotless/Checkstyle y ArchUnit al backend (con autorización).
4. Crear Docker Compose con PostgreSQL de versión fijada.
5. Añadir CI con gates de build, test, lint, typecheck y seguridad.
6. Verificar la primera compilación del backend con dependencias descargadas.
7. Decidir y documentar la estrategia de proxy/CORS y de ramas.

## 8. Dependencias que NO se instalan en Fase 00

React, Svelte, Vue, Solid, Preact, Tailwind, Sass, GSAP, Three.js, Lottie,
Framer Motion, Redux, Zustand, TanStack Query, Vitest, Playwright, Lighthouse
CI, `@astrojs/check`, TypeScript (como dependencia), springdoc, Lombok,
MapStruct, ArchUnit, Spotless, Checkstyle, Testcontainers adicionales, Redis
clients, OAuth2 providers específicos, Sentry, analítica.

Ninguna de ellas está justificada todavía para la Fase 00. Su incorporación
requiere propuesta, PoC cuando aplique y autorización.
