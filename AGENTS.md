# AGENTS.md — Instrucciones operativas del monorepo

Este archivo contiene instrucciones persistentes para agentes de IA y
colaboradores que trabajen en el repositorio. Las instrucciones específicas de
un subproyecto pueden ampliarlas, pero no contradecirlas.

## Contexto

- Monorepo fullstack: `backend/` (Java + Spring Boot) y `frontend/` (Astro +
  TypeScript).
- Un único repositorio Git en la raíz. No crear repositorios Git anidados.
- La documentación de producto y arquitectura vive en `docs/`.
- La Fase 00 (revisión F00-R1) y la especificación F01 están documentadas, pero
  el producto no tiene funcionalidades de negocio implementadas.
- La dirección visual pastel y la página única inmersiva están confirmadas; el
  Engineering Laboratory está retirado del producto (F14 cancelada).
- El contenido profesional es estático y no debe depender de que el backend esté
  operativo.
- Los mockups originales de `mockups/` pertenecen al propietario y no deben
  modificarse; sus datos son ilustrativos hasta aprobación.
- El contacto se integra en footer y el email destino nunca debe exponerse en
  cliente ni código publicado (ADR-0015).

## Fuentes de verdad

Antes de cambiar código o configuración, consulta:

1. `docs/00-discovery/CURRENT_STATE.md` — estado real verificado.
2. `docs/00-discovery/REQUIREMENTS.md` — requisitos y criterios de aceptación.
3. `docs/00-discovery/ARCHITECTURE.md` — límites y diagramas.
4. `docs/adr/` — decisiones aceptadas y propuestas.
5. `docs/00-discovery/OPEN_QUESTIONS.md` — decisiones que no deben cerrarse
   unilateralmente.

Si la documentación y el código discrepan, **el código y los comandos
verificados prevalecen**; actualiza la documentación en el mismo cambio.

## Comandos verificados

### Frontend

```bash
cd frontend
npm ci
npm run dev
npm run build
npm run preview
./node_modules/.bin/astro --version
```

- `npm run build` genera salida estática en `frontend/dist/`.
- No ejecutes `astro add` ni instales integraciones sin autorización.
- `astro check` no está disponible todavía: faltan `@astrojs/check` y
  `typescript` como dependencias de desarrollo.

### Backend

```bash
cd backend
./mvnw -v
./mvnw test
./mvnw spring-boot:run
```

- Usa siempre `./mvnw`, no un Maven global.
- La primera compilación descarga dependencias de Spring Boot 4.2.0. Solicita
  autorización antes de ejecutarla si la caché local no está completa.
- Las pruebas de integración usan Testcontainers y requieren Docker operativo y
  la imagen `postgres:latest`. La versión de la imagen está pendiente de fijar.
- No ejecutes pruebas que requieran servicios externos sin avisar.

## Restricciones

- **No regenerar** los proyectos Astro ni Spring Boot.
- **No modificar dependencias** ni instalar paquetes sin justificación y
  autorización explícita.
- **No añadir** React, Svelte, Vue, Solid, Tailwind, GSAP, Three.js ni librerías
  equivalentes durante la Fase 00.
- **No implementar** funcionalidades de negocio, autenticación, foro,
  migraciones, componentes visuales definitivos ni infraestructura de producción
  sin una fase autorizada.
- **No crear** bases de datos, migraciones Flyway ni entidades JPA en Fase 00.
- **No exponer** secretos, tokens, credenciales ni valores de `.env`.
- **No hacer** commits, push, pull requests ni despliegues salvo petición
  explícita.
- **No inventar** experiencia, certificaciones, métricas, resultados ni
  conocimientos.
- **No avanzar** a la siguiente fase sin revisión y autorización del propietario.

## Convenciones

- Documentación explicativa en español; código, identificadores, nombres de
  archivos técnicos y contratos en inglés.
- Java: paquete base `dev.manchax17.portfolio`; organización por funcionalidad
  (modular monolith), no por capa global.
- Frontend: Astro + TypeScript; priorizar HTML estático, CSS y progressive
  enhancement antes de añadir islas interactivas.
- Commits: `type(scope): description` (estilo observado en el historial).
- Ramas: `feature/<scope>`, `fix/<scope>`, `docs/<scope>`. La rama de integración
  está pendiente de definición; no asumas que `develop` existe.
- Formato: preserva el estilo del archivo que edites. Java y Astro usan tabs en
  el código generado; JSON usa 2 espacios. La configuración de formateo
  automatizado está pendiente.
- No mezcles cambios de documentación con cambios de código no relacionados.

## Criterios de calidad

Todo cambio debe aspirar a:

- Compilar y pasar las pruebas existentes.
- Mantener accesibilidad WCAG 2.2 AA y navegación por teclado.
- Respetar `prefers-reduced-motion`.
- No degradar los presupuestos de rendimiento documentados.
- No introducir secretos ni dependencias innecesarias.
- Actualizar documentación y ADRs cuando cambie una decisión.
- Incluir criterios de aceptación verificables en los requisitos.

## Entorno local observado

- JDK 27.0.1.1 instalado; el proyecto declara Java 25. No se verificó el runtime
  sobre JDK 27. Instala JDK 25 LTS para reproducibilidad.
- Maven Wrapper 3.10.2; Maven global no instalado.
- Node.js 22.23.5; npm 12.2.3.
- Docker 29.10.1; Docker Compose 5.8.1.
- Cliente PostgreSQL 18.7; servidor local no disponible.

## Documentación

- Índice: `docs/00-discovery/README.md`.
- Estado real: `docs/00-discovery/CURRENT_STATE.md`.
- Requisitos: `docs/00-discovery/REQUIREMENTS.md`.
- Arquitectura: `docs/00-discovery/ARCHITECTURE.md`.
- ADRs: `docs/adr/README.md`.
- Plan modular de motion (M00–M06) y continuidad entre agentes: `docs/01-ux-design/motion/README.md`; tracking de despliegues: `docs/deployment/GITHUB_DEPLOYMENTS.md`. Leer solo el módulo asignado + `.local/HANDOFF.md` (privado, no versionado).
- Fase de accesorios de escritorio (A00–A06, solo planificación hasta autorización por módulo): `docs/01-ux-design/accessories/README.md`.
- Virtual Desktop (W00–W08) tras A04: arquitectura y decisión de perspectivas (nodo único portable) en `docs/01-ux-design/accessories/W00_VIRTUAL_DESKTOP_ARCHITECTURE.md` y `docs/adr/0016-virtual-desktop-single-node-perspectives.md`; módulos `W01`–`W08` en el mismo directorio. Codec (C00–C05) va **dentro de la pantalla derecha del Hero**, sin iniciar.
