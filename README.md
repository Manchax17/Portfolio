# Portfolio — Monorepo fullstack

Portafolio profesional fullstack de **Diego Alejandro Contreras (Manchax17)**.
El producto previsto combina una página única pública e inmersiva —Hero,
Sobre mí mediante una Desktop Experience acotada, Project Book, Technology
Book, comunidad destacada y contacto en footer— con un foro técnico propio
construido sobre Spring Boot y recursos SVG automatizados para GitHub.

> **Estado actual: F00-R1 y F01 documentales completadas para revisión.**
> El repositorio contiene los proyectos inicializados, la documentación de
> descubrimiento revisada, la especificación UX/UI y los mockups originales del
> propietario. No hay funcionalidades de negocio, componentes visuales
> definitivos, autenticación, foro, migraciones ni infraestructura de producción
> implementados. La documentación describe el estado real y las decisiones
> pendientes; no debe interpretarse como funcionalidad existente. El Engineering
> Laboratory fue retirado del producto (ADR-0013).

## Stack

| Capa | Tecnología | Versión declarada |
| --- | --- | --- |
| Backend | Java | 25 |
| Backend | Spring Boot | 4.2.0 |
| Backend | Maven Wrapper | 3.10.2 |
| Backend | PostgreSQL | Driver gestionado por Spring Boot; versión de servidor pendiente |
| Backend | Flyway | Gestionado por Spring Boot (12.11.0 en el BOM verificado) |
| Frontend | Astro | ^7.5.1 (instalado 7.5.1) |
| Frontend | TypeScript | Configuración `strict`; dependencia directa pendiente |
| Frontend | Node.js | >=22.23.4 |
| Frontend | npm | >=9.6.5 |

## Estructura del repositorio

```text
portfolio/
├── backend/                  # API Spring Boot (portfolio-api)
│   ├── .mvn/wrapper/         # Maven Wrapper (solo script)
│   ├── src/main/java/        # Código Java
│   ├── src/main/resources/   # Configuración
│   ├── src/test/java/        # Pruebas y Testcontainers
│   ├── mvnw / mvnw.cmd
│   └── pom.xml
├── frontend/                 # Sitio Astro
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   └── pages/
│   ├── astro.config.mjs
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
├── docs/
│   ├── 00-discovery/         # Documentación de Fase 00 (revisión F00-R1)
│   ├── 01-ux-design/         # Especificación visual y UX/UI de F01
│   └── adr/                  # Architecture Decision Records
├── mockups/                  # Originales del propietario; no modificarlos
├── .gitignore
├── AGENTS.md
└── README.md
```

## Requisitos de entorno

Verificados en la máquina de desarrollo:

- JDK 27 instalado; el proyecto declara Java 25. Se recomienda instalar y fijar
  JDK 25 LTS antes de compilar o ejecutar el backend.
- Maven no está instalado globalmente; se usa `backend/mvnw`.
- Node.js 22.23.5 y npm 12.2.3.
- Docker 29.10.1 y Docker Compose 5.8.1 disponibles para Testcontainers.
- Cliente PostgreSQL 18.7; no hay servidor PostgreSQL local respondiendo.

## Comandos conocidos

### Frontend

```bash
cd frontend
npm ci          # instalación reproducible desde package-lock.json
npm run dev     # servidor de desarrollo en http://localhost:4321
npm run build   # build estático en frontend/dist/
npm run preview # previsualización del build
```

El build estático fue verificado correctamente durante la Fase 00.

### Backend

```bash
cd backend
./mvnw -v                    # verifica Maven Wrapper y JDK
./mvnw test                  # requiere descargar dependencias y una imagen de PostgreSQL
./mvnw spring-boot:run       # requiere configuración de datasource
```

La compilación del backend **no fue verificada** en Fase 00: las dependencias de
Spring Boot 4.2.0 no están en la caché local de Maven y su descarga requiere
autorización. Consulta `docs/00-discovery/CURRENT_STATE.md`.

## Documentación

- [Índice de Fase 00](docs/00-discovery/README.md)
- [Especificación F01 — UX/UI](docs/01-ux-design/README.md)
- [Estado actual](docs/00-discovery/CURRENT_STATE.md)
- [Visión del producto](docs/00-discovery/PROJECT_VISION.md)
- [Requisitos](docs/00-discovery/REQUIREMENTS.md)
- [Alcance del MVP](docs/00-discovery/MVP_SCOPE.md)
- [Arquitectura](docs/00-discovery/ARCHITECTURE.md)
- [Roadmap](docs/00-discovery/ROADMAP.md)
- [Registro de riesgos](docs/00-discovery/RISK_REGISTER.md)
- [Preguntas abiertas](docs/00-discovery/OPEN_QUESTIONS.md)
- [Decisiones de arquitectura](docs/adr/README.md)
- [Inventario de mockups](docs/01-ux-design/MOCKUP_INVENTORY.md)

## Convenciones

- Documentación explicativa en español.
- Nombres técnicos, identificadores, código y contratos en inglés.
- Commits siguiendo el estilo observado: `type(scope): description`.
- No se instalan dependencias adicionales sin justificación y autorización.
- No se inventan datos profesionales, métricas, usuarios ni resultados; los
  datos visibles en mockups son ilustrativos hasta aprobación.
- Los mockups originales no se modifican.
- El email destino del contacto nunca se expone en cliente ni en código
  publicado; no se usa `mailto:` (ADR-0015).

## Licencia

Pendiente de decisión. No se ha añadido un archivo `LICENSE`.
