# Arquitectura

**Estado:** propuesta para revisión. Las decisiones confirmadas están en
`docs/adr/`; las propuestas requieren autorización antes de implementarse.

> **Revisión F00-R1/F01:** arquitectura alineada con la página única inmersiva,
> Desktop Experience acotada dentro de «Sobre mí», Project Book y Technology
> Book, comunidad independiente `/community` y contacto en footer con email
> destino protegido (ADR-0013, ADR-0014, ADR-0015). El Engineering Laboratory
> queda fuera del producto y del roadmap activo.

## 1. Principios arquitectónicos

1. **Contenido primero y estático.** El portafolio profesional se genera en
   build; no depende del backend para funcionar.
2. **Monolito modular.** Un backend Spring Boot organizado por funcionalidades,
   con límites explícitos. Sin microservicios.
3. **Simplicidad deliberada.** Una base de datos PostgreSQL, un backend, un
   frontend estático. Sin CQRS, event sourcing, Redis ni brokers sin necesidad
   demostrable.
4. **Progressive enhancement.** HTML semántico y CSS como base; islas
   interactivas solo donde aportan valor.
5. **Seguridad y accesibilidad transversales.** No son fases finales.
6. **Contratos explícitos.** OpenAPI para la API; esquema para el contenido.
7. **Reproducibilidad.** Versiones fijadas, migraciones versionadas, build
   determinista.
8. **Degradación controlada.** Backend caído o JS del shell desactivado no
   ocultan el contenido esencial.

## 2. Contexto del sistema

```mermaid
flowchart LR
    visitor["Visitante / Recruiter / Ingeniero"]
    member["Miembro de la comunidad"]
    owner["Propietario del proyecto"]

    system["Portfolio (sitio + API + comunidad)"]
    github["GitHub (repositorios y perfil)"]
    oauth["Proveedor OAuth2/OIDC"]
    netlify["Netlify (hosting estático)"]
    hosting["Hosting backend + PostgreSQL"]
    ci["GitHub Actions"]

    visitor -->|"HTTPS"| system
    member -->|"HTTPS"| system
    owner -->|"HTTPS / Git"| system
    owner -->|"Git push"| github
    system -->|"OAuth2/OIDC (futuro)"| oauth
    system -->|"Publica frontend"| netlify
    system -->|"API + DB"| hosting
    ci -->|"Build, test, deploy"| netlify
    ci -->|"Build, test, deploy"| hosting
    ci -->|"Genera SVG y actualiza perfil (futuro)"| github
    system -->|"Enlaces y evidencias"| github
```

**Límites:**

- El sitio público y la comunidad comparten dominio lógico, pero el contenido
  profesional no depende de la disponibilidad del backend.
- El repositorio `Manchax17/Manchax17` es un consumidor externo de los SVG
  generados; no se modifica en Fase 00.
- El propietario es el único actor administrativo inicial.

## 3. Contenedores

```mermaid
flowchart TB
    subgraph browser["Navegador"]
        staticPages["Página única Astro estática + HTML semántico + /community"]
        islands["Islas interactivas (Desktop Experience, libros, ambiente, contacto, foro)"]
        apiClient["Cliente API tipado con fallback"]
    end

    subgraph netlify["Netlify"]
        cdn["CDN / Static Hosting"]
        proxy["Proxy same-origin /api (propuesto)"]
    end

    subgraph backend["Monolito modular Spring Boot"]
        web["Spring Web MVC + Validación"]
        sec["Spring Security (OAuth2 Client / sesiones)"]
        modules["Módulos: portfolio, identity, community, moderation, audit"]
        jpa["Spring Data JPA"]
        flyway["Flyway"]
        actuator["Actuator (health, métricas)"]
    end

    db[("PostgreSQL")]
    content["Fuente de contenido versionada (JSON/YAML + esquema)"]
    svg["Generador SVG (Node/TS)"]
    actions["GitHub Actions"]
    profile["Repositorio de perfil (futuro)"]

    staticPages --> cdn
    islands --> cdn
    apiClient --> proxy
    proxy -->|"HTTPS"| web
    web --> sec
    sec --> modules
    modules --> jpa
    jpa --> db
    flyway --> db
    actuator --> db
    content -->|"Build"| staticPages
    content -->|"Build"| svg
    actions -->|"Valida y genera"| svg
    svg -->|"Publica (futuro)"| profile
    actions -->|"Despliega"| netlify
    actions -->|"Despliega"| backend
```

## 4. Arquitectura frontend

### 4.1. Enfoque

- **Astro con salida estática** (sin adaptador SSR en el MVP).
- **TypeScript estricto** cuando el tooling esté instalado.
- **Página única `/` como experiencia continua** con secciones ancladas y acceso
  directo; `/community` y las vistas de comunidad son vistas independientes.
- **Islas selectivas**: la Desktop Experience acotada dentro de «Sobre mí», los
  libros interactivos, el ambiente, el formulario/diálogo de contacto y la UI
  del foro son componentes interactivos; el contenido profesional y la
  navegación son HTML estático.
- **Vanilla TypeScript/CSS primero.** React, Svelte u otro framework solo se
  añade si un PoC demuestra que reduce complejidad o mejora accesibilidad y
  rendimiento de forma medible.
- **MPA estática** con transiciones progresivas; no una SPA que bloquee el
  contenido.

### 4.2. Capas propuestas

```text
frontend/src/
├── pages/            # `/`, `/community`, `/community/t/[slug]`, `/login`, `/register` (propuestas)
├── layouts/          # Layout base, SEO, skip links
├── components/
│   ├── desktop/      # Desktop Experience acotada (monitor, terminal narrativa, editor)
│   ├── book/         # Project Book y Technology Book
│   ├── ambient/      # Capa ambiental pastel
│   ├── content/      # Secciones editoriales y fichas
│   ├── community/    # UI de comunidad (F12)
│   ├── contact/      # Footer/diálogo de contacto (F10, según Q-014)
│   └── ui/           # Componentes de design system
├── features/         # Lógica de dominio de UI por funcionalidad
├── lib/              # Cliente API, tema, movimiento, a11y, utilidades
├── styles/           # Tokens, temas, base, utilidades
└── content/          # Adaptador de contenido (o acceso a /content raíz)
```

> La ubicación exacta de la fuente de contenido (`content/` raíz vs
> `frontend/src/content`) es una decisión pendiente de F04/F09. Debe haber una
> sola fuente de verdad; si Astro no puede importar fuera de su raíz, se usará
> un paso de sincronización reproducible, no copias manuales.

### 4.3. Gestión de estado

- Estado de UI local y efímero cuando sea posible.
- Persistencia no sensible en `localStorage`: tema, preferencia de ambiente y
  estado de navegación de libros cuando aplique.
- Sin estado global complejo ni store externo en el MVP.
- Deep links como fuente de verdad para secciones, páginas de libro y estados
  relevantes; no se persiste información sensible ni el email destino.

### 4.4. SEO y contenido

- HTML estático rastreable para todo el contenido profesional.
- Metadatos, Open Graph, canonical, sitemap y `robots.txt` (pendientes).
- Contenido en español inicialmente; i18n preparado pero no implementado.
- Datos estructurados JSON-LD evaluados en F09.

### 4.5. Rendimiento

- JS de islas cargado bajo demanda.
- CSS crítico y tokens; evitar CSS no usado.
- Imágenes optimizadas y dimensionadas; SVG para diagramas.
- Fuentes con `font-display: swap`, subconjuntos y precarga limitada.
- Ambiente inicializado tras LCP.
- Presupuestos en [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md).

## 5. Arquitectura backend

### 5.1. Monolito modular por funcionalidad

Paquete base: `dev.manchax17.portfolio`.

```text
backend/src/main/java/dev/manchax17/portfolio/
├── PortfolioApiApplication.java
├── shared/           # Kernel: errores, paginación, reloj, IDs, configuración común
├── platform/         # Salud, metadatos, OpenAPI, observabilidad
├── portfolio/        # API de lectura del contenido profesional (proyección)
├── contact/          # Endpoint de contacto (F10, solo si Q-014 elige backend propio)
├── identity/         # Usuarios, autenticación, roles, sesiones (F11)
├── community/        # Categorías, tags, posts, comentarios, reacciones, búsqueda (F12)
├── moderation/       # Reportes, cola de moderación, acciones, admin (F13)
├── notification/     # Notificaciones in-app (F13, opcional)
└── audit/            # Auditoría de acciones sensibles (F13)
```

Cada módulo puede tener capas internas:

```text
<module>/
├── api/              # Controladores REST, DTOs de entrada/salida
├── application/      # Casos de uso, transacciones, orquestación
├── domain/           # Entidades, value objects, reglas, puertos
└── infrastructure/   # Adaptadores JPA, repositorios, integraciones
```

### 5.2. Reglas de dependencia

- Las dependencias apuntan hacia dentro: `api → application → domain`.
- `infrastructure` implementa puertos del dominio/aplicación.
- Un módulo no accede a repositorios JPA de otro; usa servicios públicos de
  aplicación o eventos de dominio.
- `shared` no depende de módulos de negocio.
- Límites verificables con pruebas de arquitectura (ArchUnit) cuando se
  incorpore tooling.
- Sin llamadas directas entre controladores.

### 5.3. Arquitectura por capas vs hexagonal

- Se adopta **monolito modular con capas internas limpias**.
- Hexagonal completo (puertos/adaptadores para todo) se considera excesivo para
  módulos CRUD simples.
- Se permite un estilo hexagonal pragmático en módulos con lógica compleja
  (por ejemplo, moderación o identidad) si aporta testabilidad.
- No se impone una única plantilla rígida para todos los módulos.

### 5.4. Módulos del MVP y posteriores

| Módulo | Fase | Responsabilidad | Persistencia |
| --- | --- | --- | --- |
| `shared` | F04/F10 | Errores, paginación, configuración común | No |
| `platform` | F10 | Health, metadatos, OpenAPI, observabilidad | Mínima/operativa |
| `portfolio` | F10 | Lectura de proyectos desde snapshot validado | No (contenido de build) |
| `contact` | F10 | Recepción/reenvío de contacto si se elige endpoint propio; email destino en secreto de servidor | Configuración operativa mínima; sin contenido profesional |
| `identity` | F11 | Usuarios, OAuth2/OIDC, roles, sesiones | Sí |
| `community` | F12 | Posts, comentarios, tags, reacciones, búsqueda | Sí |
| `moderation` | F13 | Reportes, moderación, administración | Sí |
| `notification` | F13 | Notificaciones | Sí |
| `audit` | F13 | Registro de auditoría | Sí |

`portfolio` en el MVP no usa JPA para contenido: lee un snapshot validado del
contenido de build (incluido en la imagen del backend) para ofrecer
`GET /api/v1/projects` sin duplicar manualmente datos. PostgreSQL/Flyway se
introducen en F10 para la base operativa y se amplían con identidad y comunidad.

## 6. Integración frontend/backend

### 6.1. Estrategia de origen

| Opción | Ventajas | Costes | Estado |
| --- | --- | --- | --- |
| **Same-origin con reverse proxy** (`/api/*`) | Cookies first-party, CSRF simple, sin CORS, CSP más estricta, URLs limpias | Proxy adicional; límites de proxy de Netlify a validar; timeouts | **Propuesta recomendada** |
| Subdominios (`app.` / `api.`) con CORS | Despliegue independiente sencillo | Cookies entre sitios, CORS con credenciales, más superficie de error | Alternativa |
| Dominios distintos | Aislamiento total | Cookies de terceros, CORS, complejidad; peor UX | Descartada |

La decisión final se registra en F04/F17. En desarrollo local se usará proxy de
Vite/Astro o URL configurable con CORS restringido, nunca `*` con credenciales.

### 6.2. Cliente API y fallback

- Cliente tipado (tipos generados desde OpenAPI cuando exista).
- Timeout con `AbortController`, reintentos limitados solo para GET idempotente.
- Estados: loading, success, empty, error, offline.
- Contenido profesional siempre renderizado desde build; la API no es requisito
  para la ruta crítica.
- Errores de API no muestran detalles internos.
- Sin tokens en `localStorage`; sesión por cookie cuando exista.

### 6.3. Flujo de build y fallback

```mermaid
sequenceDiagram
    participant Owner as Propietario
    participant CI as CI/Build
    participant Content as Fuente de contenido
    participant Astro as Astro build
    participant CDN as Netlify
    participant User as Usuario
    participant API as Backend

    Owner->>CI: push / merge
    CI->>Content: valida esquema
    Content-->>CI: contenido válido
    CI->>Astro: build estático
    Astro->>Content: lee datos
    Astro->>CDN: publica HTML/CSS/JS
    User->>CDN: solicita página
    CDN-->>User: HTML con contenido
    User->>API: fetch /api/v1/projects (mejora opcional)
    alt API disponible
        API-->>User: 200 JSON
    else API caída o timeout
        API--xUser: error/timeout
        Note over User: mantiene el contenido estático; muestra estado discreto
    end
```

## 7. Persistencia

- **Motor:** PostgreSQL.
- **Acceso:** Spring Data JPA para el dominio; SQL explícito cuando aporte
  claridad (consultas de búsqueda/reportes).
- **Migraciones:** Flyway, versionadas (`V<versión>__<descripción>.sql`).
- **Estrategia JPA:** `ddl-auto=validate` en entornos reales; sin generación
  automática de esquema.
- **Transacciones:** en servicios de aplicación, no en controladores.
- **Integridad:** claves foráneas, restricciones `NOT NULL`, `UNIQUE`, `CHECK`
  y borrado lógico donde aplique.
- **Concurrencia:** bloqueo optimista (`@Version`) en entidades editables.
- **Contenido profesional:** no vive en la base de datos; es estático.
- **Backups/restauración:** ver [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md).

Detalle conceptual en [DATA_MODEL.md](DATA_MODEL.md). **No se crean tablas ni
migraciones en Fase 00.**

## 8. API

- **Estilo:** REST/JSON.
- **Versionado:** prefijo `/api/v1`.
- **Contrato:** OpenAPI 3.x generado y versionado (decisión de herramienta
  pendiente para F10).
- **Errores:** formato uniforme (`type`, `title`, `status`, `detail`, `instance`,
  `code`, `errors[]`), compatible con Problem Details.
- **Validación:** Bean Validation en DTOs de entrada.
- **Paginación:** parámetros `page`/`size` o cursor según volumen; respuesta con
  metadatos. Decisión por endpoint.
- **Filtrado/orden:** parámetros validados y allowlist.
- **Autenticación:** OAuth2/OIDC + sesión de servidor; Bearer para API si se
  justifica.
- **Autorización:** por rol y por recurso; comprobación en servicio.
- **Rate limiting:** en endpoints de autenticación, escritura y búsqueda;
  implementación a evaluar (en memoria para instancia única; sin Redis salvo
  necesidad).
- **Idempotencia:** evaluar en acciones críticas.
- **CORS:** solo si se elige subdominios; allowlist explícita.

Endpoints propuestos del MVP:

| Método | Ruta | Descripción | Auth |
| --- | --- | --- | --- |
| GET | `/actuator/health` | Salud del servicio (exposición mínima) | Público si se limita |
| GET | `/api/v1/projects` | Proyección de solo lectura de proyectos | Público |
| GET | `/api/v1/projects/{slug}` | Detalle de proyecto | Público |
| GET | `/api/v1/meta` | Versión/estado público del servicio | Público |
| POST | `/api/v1/contact` | Contacto protegido (solo si Q-014 elige backend propio; antispam/CSRF según aplique) | Público con rate limit |
| GET | `/v3/api-docs` | OpenAPI (entorno no productivo o protegido) | Restringido |

Los endpoints de identidad/comunidad se diseñan en F11/F12; no se implementan
ahora. Si Q-014 elige Netlify Forms, no existe `contact` en backend y el
frontend usa un endpoint opaco del proveedor, siempre sin exponer el email
destino en cliente.

## 9. Arquitectura de seguridad

- Spring Security en todas las rutas; política explícita.
- OAuth2/OIDC para identidad de comunidad (proveedor pendiente).
- Sesiones de servidor con cookies `HttpOnly`, `Secure`, `SameSite=Lax/Strict`.
- CSRF activo para navegador; tokens en formularios/API mutante.
- Validación de entrada y encoding de salida; UGC sanitizado.
- Cabeceras: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `frame-ancestors`.
- Secretos por entorno/gestor; nunca en Git.
- Rate limiting y controles antispam.
- Email de contacto únicamente en secreto de servidor/proveedor; nunca en
  HTML/JS/JSON, metadatos, assets, variables públicas ni código publicado.
  `mailto:` y ofuscación cliente están prohibidos (ADR-0015).
- Auditoría de acciones administrativas.
- Escaneo de dependencias y secretos en CI.

Detalle en [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md).

## 10. Generación SVG para GitHub

```mermaid
flowchart LR
    content["Contenido profesional + tokens"]
    schema["Esquema / validación"]
    generator["Generador SVG Node/TS"]
    themes["Variantes claro/oscuro"]
    tests["Pruebas de salida determinista"]
    action["GitHub Actions"]
    profile["Manchax17/Manchax17 (futuro)"]

    content --> schema
    schema --> generator
    generator --> themes
    themes --> tests
    tests --> action
    action -->|"Commit/PR con permisos mínimos"| profile
```

- Misma fuente de datos y tokens que el sitio.
- Salida determinista, sin timestamps volátiles.
- SVG estáticos con animaciones compatibles y fallback.
- Publicación mediante GitHub Actions con permisos mínimos.
- No se ejecuta ni modifica el repositorio de perfil en Fase 00.

Detalle en [GITHUB_INTEGRATION.md](GITHUB_INTEGRATION.md).

## 11. Topología de despliegue

```mermaid
flowchart TB
    user["Usuario"]
    dns["DNS / Dominio"]
    netlify["Netlify CDN (frontend estático)"]
    proxy["Reverse proxy / ruta /api"]
    backend["Contenedor Spring Boot"]
    db[("PostgreSQL gestionado o contenedor con volumen")]
    secrets["Gestor de secretos / variables de entorno"]
    obs["Logs, métricas, health checks"]
    backup["Backups"]

    user --> dns
    dns --> netlify
    netlify -->|"Estático"| user
    netlify -->|"/api (proxy same-origin)"| proxy
    proxy --> backend
    backend --> db
    secrets --> backend
    secrets --> db
    backend --> obs
    db --> backup
```

- Frontend: Netlify.
- Backend + PostgreSQL: proveedor independiente por decidir (Oracle Cloud, AWS,
  Railway, Render u otro).
- Reverse proxy con TLS y proxy `/api`.
- Sin infraestructura creada en Fase 00.

Detalle y comparativa en [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md).

## 12. Flujos relevantes

### 12.1. Publicación de contenido

1. El propietario edita la fuente de contenido.
2. CI valida esquema y reglas (sin datos inventados/placeholders).
3. Astro genera páginas estáticas; el generador SVG puede ejecutarse.
4. Se publica en Netlify si pasan los gates.
5. El backend puede empaquetar un snapshot validado para `/api/v1/projects`.

### 12.2. Lectura de proyectos vía API

1. El navegador ya dispone del contenido estático.
2. Opcionalmente, el cliente llama a `/api/v1/projects`.
3. Si responde, se usa para una mejora no crítica (por ejemplo, metadatos
   dinámicos).
4. Si falla, se mantiene el contenido estático y se muestra un estado discreto.

### 12.3. Publicación en el foro (F12, futuro)

```mermaid
sequenceDiagram
    participant U as Usuario autenticado
    participant F as Frontend
    participant API as Backend /api/v1
    participant DB as PostgreSQL

    U->>F: Redacta post
    F->>API: POST /community/posts (cookie + CSRF)
    API->>API: Valida sesión, rol, CSRF y entrada
    API->>API: Sanea contenido y aplica rate limit
    API->>DB: Inserta post (transacción)
    DB-->>API: OK
    API-->>F: 201 Created
    F-->>U: Confirmación accesible
```

### 12.4. Eliminación de cuenta (F11/F13, futuro)

1. El usuario solicita eliminación autenticado.
2. Se confirma la acción y se aplica periodo de gracia si se decide.
3. Se anonimiza el contenido público o se elimina según política.
4. Se revocan sesiones y tokens.
5. Se registra la acción en auditoría sin datos personales innecesarios.

## 13. Alternativas descartadas

| Alternativa | Motivo de descarte |
| --- | --- |
| Microservicios para portafolio/foro | Complejidad operativa y de red desproporcionada |
| CQRS/event sourcing | No hay requisitos de escala/auditoría que lo justifiquen |
| Redis/brokers | Sin necesidad demostrada; una instancia y PostgreSQL bastan |
| Backend BaaS/Giscus | El foro debe ser backend propio |
| SPA React/Next | Astro estático + islas cubre el caso con menos JS |
| CMS headless | Contenido versionado y validado en build es suficiente |
| SSR obligatorio | El contenido es estático; SSR añade coste operativo |
| Base de datos para contenido profesional | Duplicaría una fuente estática y aumentaría fragilidad |
| Monolito por capas globales | Dificulta límites; se prefiere package-by-feature |

## 14. Decisiones y ADRs

- Confirmadas: [ADR-0001](../adr/0001-monorepo-fullstack.md),
  [ADR-0002](../adr/0002-astro-frontend.md),
  [ADR-0003](../adr/0003-spring-boot-backend.md),
  [ADR-0004](../adr/0004-postgresql-flyway.md),
  [ADR-0005](../adr/0005-static-content-source-of-truth.md),
  [ADR-0006](../adr/0006-modular-monolith.md).
- Propuestas: [ADR-0007](../adr/0007-same-origin-reverse-proxy.md),
  [ADR-0008](../adr/0008-oauth2-server-sessions.md),
  [ADR-0009](../adr/0009-java-25-toolchain.md),
  [ADR-0010](../adr/0010-no-additional-frontend-dependencies.md),
  [ADR-0011](../adr/0011-branch-strategy.md),
  [ADR-0012](../adr/0012-backend-read-api-snapshot.md).
- Revisión F00-R1/F01: [ADR-0013](../adr/0013-immersive-portfolio-remove-lab.md),
  [ADR-0014](../adr/0014-confirmed-visual-direction.md),
  [ADR-0015](../adr/0015-contact-footer-protected-email.md).

## 15. Decisiones pendientes

- Herramienta OpenAPI para Spring Boot 4.2.
- Estrategia exacta de contenido compartido (`content/` raíz vs sincronización).
- Framework de islas (ninguno/React/Svelte) tras PoC.
- Estilo (CSS puro vs Tailwind) tras PoC.
- Proveedor de hosting backend y versión de PostgreSQL.
- Proveedor OAuth2/OIDC.
- Proveedor de contacto (Netlify Forms vs endpoint propio Spring Boot, Q-014);
  el requisito de email protegido ya está decidido (ADR-0015).
- Estrategia de rate limiting (memoria vs DB vs Redis futuro), también para
  contacto.
- Proxy same-origin en Netlify vs subdominios.
- Necesidad real de WebGL/3D para Desktop Experience/libros/ambiente (F02).
- Rutas finales de detalle extenso de proyecto y de cuenta/moderación de
  comunidad (F01+).
