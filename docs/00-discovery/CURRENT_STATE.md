# Estado actual del monorepo

**Fecha de inspección:** 2026-12-15.
**Rama inspeccionada:** `base` (commit `4b57508`), antes de crear
`docs/phase-00-discovery`.
**Alcance:** inspección no destructiva y comprobaciones que no requieren instalar
dependencias, descargar imágenes ni levantar servicios.

> Este documento describe **hechos verificados**. Lo que no se pudo comprobar se
> marca como «no verificado» o «bloqueado». Una compilación correcta del
> frontend no demuestra que el backend funcione, ni que la integración exista.

## 0. Actualización documental F00-R1/F01

La revisión posterior a la inspección inicial mantiene intactos los hechos
técnicos anteriores y añade únicamente documentación:

- Rama de trabajo `docs/phase-00-discovery`; sin commits, push ni pull requests.
- Requisitos, visión, arquitectura, roadmap, riesgos y preguntas abiertas
  actualizados según la visión del propietario (página única inmersiva, Desktop
  Experience acotada, Project/Technology Book, comunidad `/community`, contacto
  en footer con email protegido).
- Engineering Laboratory retirado del producto: `FR-LAB-001…003` retirados y F14
  cancelada históricamente (ADR-0013).
- Dirección visual pastel confirmada por el propietario (ADR-0014) y requisito de
  privacidad del contacto confirmado (ADR-0015); proveedor de contacto pendiente.
- Se incorporaron los cuatro originales proporcionados por el propietario en
  `mockups/` (`Light_Frontpage.png`, `Night_Frontpage.png`, `Light_Forum.png`,
  `Night_Forum.png`), sin modificarlos, y su análisis en
  [MOCKUP_INVENTORY.md](../01-ux-design/MOCKUP_INVENTORY.md).
- Se creó la especificación documental F01 en `docs/01-ux-design/`.
- **No se modificó código, dependencias, configuración de build, Netlify ni
  `Manchax17/Manchax17`; no se ejecutaron nuevas compilaciones, pruebas,
  mediciones de rendimiento ni pruebas con usuarios durante esta revisión.**

## 1. Resumen del estado

| Área | Estado | Evidencia |
| --- | --- | --- |
| Repositorio Git | Único, limpio antes de esta fase, sin submódulos ni repos anidados | `git rev-parse`, `git status`, `find` |
| Backend | Inicializado; no compilado en esta fase | `pom.xml`, `./mvnw -v`, compilación offline fallida por caché incompleta |
| Frontend | Inicializado y compilable | `npm run build` exitoso, 1 página estática |
| Documentación | Solo plantillas de Astro y `HELP.md`; sin documentación raíz previa | listado de archivos |
| CI/CD | No existe | ausencia de `.github/workflows` |
| Docker | No hay Dockerfiles ni Compose | ausencia de archivos |
| Base de datos | Sin configuración, entidades ni migraciones | `application.properties`, `src/` |
| Seguridad | Starter OAuth2 presente; sin configuración | `pom.xml`, ausencia de `SecurityConfig` |
| Secretos | No se encontraron `.env` ni credenciales versionadas | búsqueda de `.env*`, revisión de configuración |

## 2. Repositorio y Git

### 2.1. Identidad y remotos

- Raíz: `/home/manchax/Estudio/INDEPENDIENTE/JAVA/SPRINGBOOT/portfolio`.
- Remoto `origin`: `https://github.com/Manchax17/Portfolio.git` (HTTPS, sin
  credenciales embebidas).
- No hay repositorios Git anidados.
- No hay submódulos.

### 2.2. Ramas y commits observados

```text
* base   4b57508 [origin/base] fix(add frontend): add astro frontend installation)
  main   3cf7140 [origin/main: ahead 1] refactor: reorganize portfolio into fullstack monorepo
```

- `develop` **no existe**, ni local ni remota.
- `docs/phase-00-discovery` **no existía**; fue creada desde `base` con
  autorización del propietario para esta fase.
- `main` tiene un commit local (`3cf7140`) no publicado en `origin/main`.
- `origin` solo expone `main` y `base`.
- Historial: `917900e first commit`, `3cf7140 refactor: reorganize portfolio into
  fullstack monorepo`, `4b57508 fix(add frontend): add astro frontend
  installation)`.
- Árbol de trabajo limpio antes de crear la documentación.

### 2.3. Archivos versionados

26 archivos antes de esta fase:

```text
.gitignore
backend/.gitattributes
backend/.gitignore
backend/.mvn/wrapper/maven-wrapper.properties
backend/mvnw
backend/mvnw.cmd
backend/pom.xml
backend/src/main/java/dev/manchax17/portfolio/PortfolioApiApplication.java
backend/src/main/resources/application.properties
backend/src/test/java/dev/manchax17/portfolio/PortfolioApiApplicationTests.java
backend/src/test/java/dev/manchax17/portfolio/TestPortfolioApiApplication.java
backend/src/test/java/dev/manchax17/portfolio/TestcontainersConfiguration.java
frontend/.gitignore
frontend/AGENTS.md
frontend/README.md
frontend/astro.config.mjs
frontend/package-lock.json
frontend/package.json
frontend/public/favicon.ico
frontend/public/favicon.svg
frontend/src/assets/astro.svg
frontend/src/assets/background.svg
frontend/src/components/Welcome.astro
frontend/src/layouts/Layout.astro
frontend/src/pages/index.astro
frontend/tsconfig.json
```

No se versionan `frontend/node_modules`, `frontend/.astro`, `frontend/dist`,
`backend/target`, `backend/HELP.md` ni `frontend/.vscode` (este último está
ignorado por el `.gitignore` raíz).

## 3. Backend

### 3.1. Identidad Maven

| Campo | Valor |
| --- | --- |
| Parent | `org.springframework.boot:spring-boot-starter-parent:4.2.0` |
| Group ID | `dev.manchax17` |
| Artifact ID | `portfolio-api` |
| Version | `0.0.1-SNAPSHOT` |
| Java | `25` (`<java.version>`) |
| Packaging | `jar` (implícito) |
| Maven Wrapper | 3.10.2, `distributionType=only-script` |

Metadatos vacíos en el POM: `<name/>`, `<description/>`, `<url/>`, `<licenses>`,
`<developers>` y `<scm>`. No impiden compilar, pero están pendientes de completar
para una publicación o despliegue profesional.

### 3.2. Dependencias declaradas

**Compilación / runtime**

- `spring-boot-starter-actuator`
- `spring-boot-starter-data-jpa`
- `spring-boot-starter-flyway`
- `spring-boot-starter-security-oauth2-client`
- `spring-boot-starter-validation`
- `spring-boot-starter-webmvc`
- `org.flywaydb:flyway-database-postgresql`
- `org.postgresql:postgresql` (runtime)

**Pruebas**

- `spring-boot-starter-actuator-test`
- `spring-boot-starter-data-jpa-test`
- `spring-boot-starter-flyway-test`
- `spring-boot-starter-security-oauth2-client-test`
- `spring-boot-starter-validation-test`
- `spring-boot-starter-webmvc-test`
- `spring-boot-testcontainers`
- `org.testcontainers:testcontainers-junit-jupiter`
- `org.testcontainers:testcontainers-postgresql`

**Build**

- `spring-boot-maven-plugin`

Observaciones:

- Las versiones de las dependencias gestionadas se resuelven mediante el BOM del
  parent. En la caché local se observó Flyway `12.11.0` y Testcontainers `2.0.5`.
- No hay `springdoc-openapi`, Lombok, MapStruct, JaCoCo, Spotless, Checkstyle,
  Enforcer, Maven Toolchains ni perfiles Maven.
- No hay dependencia explícita de `spring-boot-starter-test` genérica; Spring
  Boot 4 generó starters de prueba por módulo. Es coherente con el Initializr,
  pero debe validarse al ejecutar las pruebas.
- No hay configuración de CORS, seguridad, datasource, Flyway ni actuator más
  allá del nombre de la aplicación.

### 3.3. Código y configuración existentes

```text
src/main/java/dev/manchax17/portfolio/PortfolioApiApplication.java
src/main/resources/application.properties
src/test/java/dev/manchax17/portfolio/PortfolioApiApplicationTests.java
src/test/java/dev/manchax17/portfolio/TestcontainersConfiguration.java
src/test/java/dev/manchax17/portfolio/TestPortfolioApiApplication.java
```

- `PortfolioApiApplication`: clase `@SpringBootApplication` con `main`.
- `application.properties`: únicamente `spring.application.name=portfolio-api`.
- `PortfolioApiApplicationTests`: `@SpringBootTest` con
  `@Import(TestcontainersConfiguration.class)` y `contextLoads()`.
- `TestcontainersConfiguration`: bean `PostgreSQLContainer` con imagen
  `postgres:latest` y `@ServiceConnection`.
- `TestPortfolioApiApplication`: entrada para ejecutar la app con Testcontainers.
- No hay controladores, servicios, repositorios, entidades, DTOs, migraciones,
  manejadores de excepciones ni configuración de seguridad.

### 3.4. Wrapper y caché

- `backend/mvnw` y `backend/mvnw.cmd` versionados.
- `.mvn/wrapper/maven-wrapper.properties`:
  `distributionUrl=.../apache-maven-3.10.2-bin.zip`, `wrapperVersion=3.3.4`,
  `distributionType=only-script`.
- No se versiona `maven-wrapper.jar` (coherente con `only-script`).
- `./mvnw -v` funciona: Apache Maven 3.10.2, Java 27.0.1.1, SO Linux
  `6.18.65-1-cachyos-lts`, `amd64`.
- `~/.m2/repository` existe (~75 MB) y el parent 4.2.0 está cacheado, pero los
  starters de Spring Boot 4.2.0 y Flyway/Testcontainers no están completos.

## 4. Frontend

### 4.1. `package.json`

```json
{
  "name": "frontend",
  "type": "module",
  "version": "0.0.1",
  "engines": { "node": ">=22.23.4" },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "astro": "astro"
  },
  "dependencies": { "astro": "^7.5.1" }
}
```

- No hay `devDependencies`.
- No hay scripts de lint, formato, typecheck, test ni e2e.
- El nombre `frontend` es genérico; un nombre de paquete más descriptivo queda
  pendiente.

### 4.2. Lockfile y versión instalada

- `package-lock.json` con `lockfileVersion: 3`.
- 284 paquetes en el árbol resuelto.
- `node_modules/astro` instalado: **7.5.1**.
- `npm ls --depth=0` muestra únicamente `astro@7.5.1`.
- **TypeScript no está instalado** como dependencia directa ni transitiva
  visible. `@astrojs/check` tampoco.
- Astro 7.5.1 declara `engines.node >=22.23.4`; el entorno tiene Node 22.23.5,
  por lo que cumple.

### 4.3. Configuración Astro

```js
// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({});
```

- Sin integraciones, sin adaptador, sin `site`, sin `base`, sin `output`
  explícito.
- Salida por defecto: **estática** (confirmado por el build: `output: "static"`).
- No hay configuración de imagen, prefetch, i18n, sitemap ni redirects.

### 4.4. TypeScript

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

- `node_modules/astro/tsconfigs/strict.json` existe.
- `.astro/types.d.ts` generado contiene `/// <reference types="astro/client" />`.
- La configuración es estricta, pero **no hay comprobador de tipos instalado**:
  `astro check` requeriría `@astrojs/check` y `typescript`, que no están
  presentes. El build de Astro no realiza un typecheck completo de TypeScript.

### 4.5. Plantilla y código fuente

- `src/pages/index.astro` importa `Welcome` y `Layout`.
- `src/layouts/Layout.astro` tiene `<html lang="en">`, título `Astro Basics` y
  estilos mínimos.
- `src/components/Welcome.astro` es la pantalla de bienvenida de Astro con
  enlaces a documentación y Discord.
- `src/assets/astro.svg` y `src/assets/background.svg` son recursos de plantilla.
- `public/favicon.ico` y `public/favicon.svg` son recursos de plantilla.
- `frontend/README.md` dice explícitamente **«Astro Starter Kit: Basics»** y
  documenta la plantilla `basics`.
- `frontend/AGENTS.md` es una guía genérica de Astro, no una guía del proyecto.
- `frontend/.vscode/` contiene recomendaciones y launch config de Astro; está
  ignorado por el `.gitignore` raíz y no se versiona.

> **Discrepancia:** el contexto del proyecto indicaba plantilla «minimal». El
> contenido real corresponde a **Basics** (página de bienvenida, assets y
> README). No se regeneró ni se modificó el proyecto.

### 4.6. Build verificado

```text
npm run build
→ output: "static"
→ 1 page(s) built
→ frontend/dist/
→ Completed in 672ms
```

El build fue exitoso. Genera `dist/` (ignorado por Git) y actualiza `.astro/`
(ignorado). No se ejecutó `astro check`, no se ejecutaron pruebas y no se midió
rendimiento.

## 5. Archivos `.gitignore` y reglas de exclusión

### 5.1. Raíz (`.gitignore`)

Ignora:

- `.env`, `.env.*`, con excepción de `!.env.example`.
- `**/target/`.
- `**/node_modules/`, `**/dist/`, `**/.astro/`.
- `.idea/`, `.vscode/`.
- `*.log`.
- `.DS_Store`, `Thumbs.db`.

### 5.2. Backend (`backend/.gitignore`)

- `HELP.md`, `target/`, `maven-wrapper.jar`.
- Configuración de STS, IntelliJ, NetBeans y VS Code.
- Excepciones para `src/main/**/target/` y `src/test/**/target/`.

### 5.3. Frontend (`frontend/.gitignore`)

- `dist/`, `.astro/`, `node_modules/`.
- Logs de npm/yarn/pnpm.
- `.env`, `.env.production`.
- `.DS_Store`, `.idea/`.

### 5.4. Evaluación

- La cobertura efectiva es buena porque el `.gitignore` raíz complementa al del
  frontend (por ejemplo, `.env.local` cae en `.env.*`).
- `frontend/.vscode` está ignorado globalmente; si se quiere compartir la
  configuración de editor, habrá que crear reglas de excepción explícitas.
- `backend/HELP.md` está ignorado y no se versiona; es documentación generada por
  Initializr, no documentación del proyecto.
- No hay `.gitattributes` raíz; solo `backend/.gitattributes` para los finales de
  línea de `mvnw`/`mvnw.cmd`.

## 6. Entorno local verificado

| Herramienta | Versión / estado |
| --- | --- |
| Java | OpenJDK 27.0.1.1 (Arch Linux), `javac` 27.0.1.1 |
| Maven global | No instalado (`mvn: command not found`) |
| Maven Wrapper | 3.10.2, funcional |
| Node.js | 22.23.5 |
| npm | 12.2.3 |
| Docker | 29.10.1; daemon operativo |
| Docker Compose | 5.8.1 |
| PostgreSQL client | 18.7 |
| PostgreSQL server local | No responde (`pg_isready`: no response) |
| Red a Maven Central | HTTP 200 |
| SO | Linux 6.18.65-1-cachyos-lts, `amd64` |
| Locale / TZ | `en_US` / `America/Bogota` |

## 7. Comprobaciones ejecutadas y resultados reales

| Comprobación | Resultado |
| --- | --- |
| `git rev-parse --show-toplevel` | Raíz correcta |
| `git status --short` | Limpio antes de la fase |
| `git branch -a`, `git remote -v` | `base`, `main`; `origin` Portfolio.git; sin `develop` |
| `find . -name .git` (anidados) | Ninguno |
| `java -version`, `javac -version` | JDK 27.0.1.1 |
| `./mvnw -v` | Maven 3.10.2 sobre JDK 27 |
| `./mvnw -o -B -DskipTests compile` | **Fallo esperado por modo offline**: starters 4.2.0, Flyway 12.11.0 y Testcontainers 2.0.5 no están en la caché local |
| `node -v`, `npm -v` | 22.23.5 / 12.2.3 |
| `npm ls --depth=0` | `astro@7.5.1` |
| `./node_modules/.bin/astro --version` | 7.5.1 |
| `npm run build` | **Éxito**, salida estática, 1 página |
| `docker info` | Daemon 29.10.1 operativo |
| `docker compose version` | 5.8.1 |
| `psql --version` | 18.7 |
| `pg_isready` | Sin respuesta |
| `curl -I https://repo.maven.apache.org/maven2/` | HTTP 200 |
| `astro check` | **No ejecutado**: faltan dependencias |
| `./mvnw test` | **No ejecutado**: requiere descargas, Docker e imagen PostgreSQL |
| `spring-boot:run` | **No ejecutado**: requiere datasource/configuración |
| Lighthouse / Playwright / audits | **No ejecutados** |

### 7.1. Interpretación del fallo de compilación backend

El fallo de `./mvnw -o ... compile` **no es un error de código**. Es la
consecuencia esperada de forzar modo offline con una caché incompleta. Para
verificar el backend hace falta:

1. Autorización para descargar dependencias de Maven Central.
2. JDK 25 (recomendado) o decisión explícita de usar JDK 27.
3. Para pruebas de integración: Docker operativo y descarga de la imagen
   PostgreSQL.
4. Configuración de datasource o uso de Testcontainers.

## 8. Discrepancias y hallazgos

| ID | Hallazgo | Impacto | Acción propuesta |
| --- | --- | --- | --- |
| D-001 | No existe `develop`; la rama actual era `base` | Proceso de integración indefinido | Decidir modelo de ramas en Fase 01/04 |
| D-002 | `main` está 1 commit por delante de `origin/main` | Divergencia local/remota | Revisar y publicar cuando se autorice |
| D-003 | Plantilla Astro real = Basics, no Minimal | Expectativa vs realidad | Aceptar y documentar; no regenerar |
| D-004 | Java declarado 25; JDK local 27 | Reproducibilidad y soporte | Instalar/fijar JDK 25 LTS |
| D-005 | TypeScript configurado pero no instalado | No hay typecheck real | Añadir `typescript` + `@astrojs/check` en Fase 04 con autorización |
| D-006 | `postgres:latest` en Testcontainers | Pruebas no reproducibles | Fijar versión (p. ej. `postgres:18.x`) |
| D-007 | Metadatos del POM vacíos | Calidad de artefacto | Completar en Fase 04/10 |
| D-008 | Sin CI, lint, formato ni tests de frontend | Calidad no automatizada | Definir y añadir en Fase 04 |
| D-009 | Sin configuración de datasource/Flyway/seguridad | Backend no arrancable tal cual | Diseñar en Fase 10/11 |
| D-010 | `frontend/README.md` y `AGENTS.md` son plantillas | Documentación engañosa | Sustituir por documentación del proyecto en Fase 01/04 |
| D-011 | Sin `README.md` ni `AGENTS.md` raíz antes de Fase 00 | Falta de contexto operativo | Creados en esta fase |
| D-012 | Sin licencia | Falta definición legal | Decidir en Fase 01 |

## 9. Configuraciones pendientes

### Backend

- `spring.datasource.*` o variables de entorno equivalentes.
- Perfiles `local`, `test`, `prod`.
- Flyway: ubicación de migraciones, baseline, validación y estrategia de naming.
- JPA: `ddl-auto=validate` (recomendado), `open-in-view=false`, dialecto.
- Spring Security: cadena de filtros, OAuth2, sesiones, CSRF, CORS.
- Actuator: exposición mínima de endpoints, health checks, métricas.
- Manejo global de errores y formato de errores de API.
- OpenAPI/springdoc (decisión pendiente).
- Logging estructurado y correlación.
- Dockerfile y Compose.
- Metadatos del POM y licencia.

### Frontend

- `site` y URL canónica.
- Typecheck (`@astrojs/check` + `typescript`).
- Lint/formato.
- Tests unitarios, e2e y accesibilidad.
- Esquema de contenido y validación en build.
- Configuración por entorno (API URL).
- Sitemap, robots, Open Graph, RSS (si aplica).
- Design tokens y tema claro/oscuro.
- i18n (decisión pendiente).
- Analítica respetuosa con la privacidad (decisión pendiente).

### Raíz

- Estrategia de ramas e integración.
- CI/CD.
- Docker Compose para desarrollo local.
- `.editorconfig`, `.nvmrc`/`.node-version`, `.sdkmanrc` o toolchains.
- Licencia.
- Documentación de contribución.

## 10. Configuración sensible

- No se encontraron archivos `.env` ni `.env.*` en el repositorio.
- `backend/src/main/resources/application.properties` solo contiene
  `spring.application.name=portfolio-api`; no hay credenciales.
- El remoto Git es HTTPS y no incluye token en la URL.
- No hay workflows de GitHub Actions ni secretos configurados en el repositorio.
- No se han expuesto valores sensibles durante la inspección.

## 11. Recursos reutilizables

- `backend/mvnw`, `backend/mvnw.cmd`, `.mvn/wrapper` y `.gitattributes`.
- Configuración de Testcontainers para PostgreSQL.
- Estructura de pruebas de contexto de Spring Boot.
- `frontend/package-lock.json` para instalaciones reproducibles.
- `frontend/tsconfig.json` estricto.
- Assets de plantilla de Astro (favicons, `astro.svg`, `background.svg`): son
  placeholders, no identidad visual definitiva.
- Reglas de `.gitignore` de raíz y subproyectos.

## 12. Implicaciones para F01/F02 y fases siguientes

1. F01 queda documentada en `docs/01-ux-design/` para revisión del propietario;
   no equivale a validación de usabilidad real ni a componentes implementados.
2. El frontend puede evolucionar y compilarse hoy; el backend necesita
   autorización para descargar dependencias y una decisión sobre JDK.
3. Antes de implementar features, la Fase 04 debe consolidar tooling,
   reproducibilidad, CI y Docker Compose.
4. El contenido profesional (Fase 09) puede avanzar en paralelo con el diseño,
   porque es estático y no depende del backend.
5. La primera integración frontend/backend debe ser un slice delgado y
   verificable, no un foro completo; incluye contacto según Q-014.
6. Las discrepancias D-001 a D-006 deben resolverse o aceptarse explícitamente
   antes de declarar el entorno «listo para desarrollo».
7. F02 debe validar mediante PoCs las hipótesis de Desktop Experience, libros,
   ambiente, tema y contacto definidas en
   [PHASE_02_HANDOFF.md](../01-ux-design/PHASE_02_HANDOFF.md), sin instalar
   dependencias nuevas sin autorización.

## Actualización F02-A (2026-12-17)

Hechos verificados en esta sesión (sin commits, push ni PR):

- **Git:** `origin/develop` = `3b69940` (referencia de integración propuesta
  por el propietario). La rama local `main` (3cf7140) está 4 commits por
  detrás de `origin/main`; `base`/`origin/base` = `4b57508`. Existen PR
  #1–#4 fusionados (origin/main y origin/develop divergen). **F00, F00-R1 y
  F01 no están integradas**: `AGENTS.md`, `README.md`, `docs/` y `mockups/`
  siguen sin versionar en el worktree documental
  (`docs/phase-00-discovery`). Estrategia segura aplicada: worktree
  independiente `portfolio-f02a` en `feature/f02a-visual-foundation` desde
  `origin/develop`, sin tocar el worktree documental ni `main`.
- **Prototipo F02-A:** superficie aislada y no indexada en
  `frontend/src/experiments/visual-foundation/` + layout y ruta catch-all con
  puerta `PUBLIC_ENABLE_EXPERIMENTS=true`. Build normal: 1 página, 0 rutas
  experimentales. Build experimental: 5 páginas. Sin dependencias nuevas
  (`node_modules` reutilizado por symlink; lockfiles idénticos).
- **Medición base P-07 (laboratorio local, Chrome 156 vía CDP):** ver informe
  F02-A §12. Sin scroll horizontal en 360/390/768/1024/1440/1920; CLS 0;
  0 long tasks; LCP sin throttle ~44 ms (H1) y ~428–440 ms con red/CPU
  throttled a 390 px. Contraste AA en pares principales de ambos temas.
  **No** se ejecutaron Lighthouse, pruebas con usuarios ni typecheck
  (`@astrojs/check`/`typescript` no instalados); no se declaran superadas.
- **Pendiente:** revisión visual del propietario (punto de parada de F02-A);
  estrategia de commit/PR para integrar primero F00/F01 y después el
  experimento; revisión independiente (sin mecanismo autorizado disponible).

## Actualización F02-B (2026-12-17)

- **Conservación:** F02-A sigue sin versionar e intacta en `portfolio-f02a`.
  Se creó el worktree `portfolio-f02b` (rama
  `feature/f02b-immersive-experience` desde 3b69940) copiando —no moviendo—
  el experimento F02-A; nada commiteado/pusheado. Propuesta de consolidación
  en el informe F02-B §2.
- **F02-B ejecutada:** ruta aislada `/experiments/immersive-experience[/en]`
  (misma puerta `PUBLIC_ENABLE_EXPERIMENTS`); P-01 con CSS scroll-driven
  (fallback lineal y reduced-motion), P-02 terminal+editor acotados, P-05
  ambiente CSS. Build normal sin rutas experimentales; F02-A intacta.
- **Medición (Chrome 156/CDP, laboratorio local):** CLS 0 y 0 long tasks en
  los 6 anchos y durante el scroll; LCP 132 ms; CSS +1,6 KB gzip vs F02-A.
  Sin Lighthouse, INP, Firefox/Safari ni dispositivo físico: no declarados.
- **Pendiente:** revisión visual/funcional del propietario; estrategia de
  commits/PR autorizada; revisión independiente vía PR.

## Actualización F02-B-R1 (2026-12-17)

Refinamiento visual/interacción sobre F02-B en el mismo worktree/rama (sin
commits): escritorio tiling con wallpaper continuo, explorador compacto,
ventana activa, héroe que desaparece por completo al final de la transición,
monitor inicial completo y navegación activa por sección. Evidencia separada
en `evidence/f02b-r1/` (la de F02-B no se modificó). Informe:
`F02B_R1_REFINEMENT_REPORT.md`. P-01/P-02 completas en alcance experimental;
P-05 parcialmente completa. F02-C/D siguen sin autorizar.

## Actualización F02-C + consolidación Git (2026-12-17)

- **GitHub:** PR #5 (docs F00/F01/F02 → develop), #6 (F02-A → develop),
  #7 (F02-B+R1, apilada sobre #6), #8 (F02-C, apilada sobre #7). Sin fusionar
  ninguna; `mockups/` y binarios de evidencia fuera de Git (solo audit.json).
- **F02-C ejecutada:** `/experiments/interactive-books[/en]` con Project Book
  (4 spreads provisionales) y Technology Book (8 categorías), motor compartido
  con flip CSS, teclado, swipe, índice, hash y fallback sin JS/reduced-motion.
  Contenido provisional identificado; datos reales en F09.
- **Medición:** overflow 0 y CLS 0 en 6 anchos; 0 long tasks; CSS +768 B gzip
  vs F02-B-R1. LCP no medido en esta página (headless sin entradas LCP).
- Pendiente: revisión independiente de las PR y revisión visual del propietario.
