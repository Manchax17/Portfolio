# Estrategia de pruebas y calidad

## 1. Principios

- Las pruebas protegen comportamiento y reglas de negocio, no implementación.
- Pirámide equilibrada: muchas unitarias, integración con infraestructura real
  cuando aporta valor, pocas e2e en rutas críticas.
- Sin mocks de la base de datos en integración: PostgreSQL real vía
  Testcontainers.
- Los criterios de aceptación de cada requisito deben ser verificables.
- La cobertura es una señal, no un objetivo ciego.
- La accesibilidad y el rendimiento se prueban en CI, no solo a mano.
- Datos de prueba ficticios; nunca datos reales de usuarios.

## 2. Estado actual

| Prueba | Estado |
| --- | --- |
| Backend JUnit/Spring Boot Test | Archivos generados; no ejecutados |
| Testcontainers PostgreSQL | Configurado con `postgres:latest`; no ejecutado |
| Frontend unit/e2e | No existe |
| Typecheck | No disponible (faltan dependencias) |
| Lint/formato | No configurado |
| Accesibilidad automatizada | No configurada |
| Lighthouse CI | No configurado |
| Seguridad/escaneo | No configurado |
| CI | No existe |

## 3. Backend

### 3.1. Pruebas unitarias

- Dominio y servicios de aplicación con JUnit 5.
- Sin Spring contexto cuando no aporte.
- Casos límite, validaciones, reglas de autorización/moderación.
- Value objects y cálculos.
- Rápidas y deterministas.

### 3.2. Pruebas de integración

- `@SpringBootTest` con Testcontainers PostgreSQL de versión fijada.
- Repositorios JPA, migraciones Flyway, transacciones y restricciones.
- `MockMvc`/`WebTestClient` para controladores, validación y errores.
- Seguridad: acceso permitido/denegado por rol y recurso (IDOR).
- Pruebas de migración desde esquema vacío.
- Limpieza/aislamiento entre tests; sin compartir estado mutable.

### 3.3. Pruebas de arquitectura

- ArchUnit (cuando se instale) para límites de módulos y dependencias.
- Reglas: dominio no depende de Spring/infraestructura; módulos no acceden a
  repositorios ajenos; `shared` sin dependencias de negocio.

### 3.4. Contratos

- OpenAPI generado y validado.
- Pruebas de esquema de respuestas/errores.
- Compatibilidad cliente/servidor cuando exista cliente generado.
- Sin Pact inicialmente salvo necesidad; contrato OpenAPI suficiente.

### 3.5. Pruebas de seguridad backend

- XSS/SQLi/CSRF en endpoints de comunidad.
- Rate limiting.
- Sesiones revocadas/expiradas.
- Acceso no autorizado a admin/moderación.
- Cabeceras y configuración de Actuator.

## 4. Frontend

### 4.1. Unitarias y de componentes

- Vitest (+ Testing Library si se añade framework de islas) cuando se instale.
- Lógica de tema, cliente API, validación, utilidades de movimiento y estado.
- Componentes de UI con estados y accesibilidad básica.
- Reloj/animaciones controladas para evitar flakiness.

### 4.2. E2E

- Playwright (a instalar en F04/F05).
- Flujos críticos:
  - Portada → sección/ancla → Project Book → proyecto/evidencias → enlace.
  - Portada → Sobre mí → trayectoria estática → contacto en footer.
  - Navegación por teclado y skip links en página única y foro.
  - Desktop Experience: secuencia A→D reversible/interrumpible, acceso directo,
    terminal narrativa limitada y alternativa estática.
  - Project Book y Technology Book: índice/lista, página siguiente/anterior,
    teclado, touch, indicador y deep link.
  - Móvil: navegación apilada sin scroll horizontal; libros a una página.
  - Tema: sistema/claro/oscuro y persistencia, coherencia portada↔foro.
  - Reduced motion: sin tipeo/parallax/3D; contenido completo.
  - Backend caído → contenido estático y comunidad con fallback honesto.
  - Contacto: apertura/cierre, foco, validación, carga/éxito/error y ausencia de
    email destino/`mailto:` en HTML/JS/JSON/red.
  - Comunidad: lectura pública, filtros/búsqueda, detalle, participación →
    login/registro; estados loading/empty/error.
  - 404.
- Navegadores: Chromium, Firefox, WebKit en CI (al menos Chromium en cada PR;
  matriz completa programada).

### 4.3. Accesibilidad

- axe-core en Playwright/componentes.
- Auditoría manual con teclado, lector de pantalla y zoom 200 %.
- Checklist WCAG 2.2 AA.
- Estados de foco, contraste, semántica y movimiento reducido.
- Alternativa directa de trayectoria sin monitor/tipeo; libros con lista/índice
  y anuncio de página; contacto/diálogos con foco y retorno correctos.
- Controles icon-only del header con nombre accesible o rediseño pendiente
  (Q-039).
- No considerar axe suficiente por sí solo.

### 4.4. Rendimiento

- Lighthouse CI en rutas clave con presupuestos.
- `size-limit` para bundles.
- Traces de Playwright/Chrome para scroll/animaciones.
- Medición en dispositivo de gama media.
- Ver [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md).

### 4.5. Visual

- Capturas de componentes/estados clave (si se adopta herramienta).
- Revisión manual de temas y responsive.
- No usar snapshots masivos frágiles.

## 5. Contenido y SVG

- Pruebas de esquema: contenido válido pasa; inválido falla con mensaje claro.
- Referencias cruzadas proyecto-tecnología.
- Detección de placeholders prohibidos y de datos ilustrativos de mockups no
  aprobados (Q-037).
- Generador SVG: snapshots claro/oscuro, validación XML, sin recursos externos,
  tamaño y determinismo.
- Enlaces verificables (comprobación manual o link checker programado).

## 6. Seguridad y cadena de suministro

- `npm audit` / escaneo de dependencias frontend.
- OWASP Dependency-Check o Trivy para backend/imágenes.
- Escaneo de secretos.
- Dependabot/Renovate (a decidir).
- Revisión de licencias de dependencias/fuentes.
- Análisis estático (Spotless/Checkstyle/ESLint) en CI.
- ZAP baseline en staging en F18.

### 6.1. Privacidad del contacto

- Prueba automatizada/manual sobre artefactos publicados: HTML, JS, CSS, JSON,
  metadatos, assets, source maps y repositorio sin email destino ni `mailto:`.
- Revisión de tráfico de red del formulario: endpoint opaco; ninguna carga útil
  pública contiene el email destino.
- Verificación de variables de entorno públicas y del build de Netlify.
- Pruebas de validación, honeypot/rate limiting (según proveedor), errores
  accesibles y comportamiento con foro/backend de comunidad apagado.
- La prueba se repite en F10, F17 y F18.

## 7. Calidad de código

| Área | Herramienta propuesta | Estado |
| --- | --- | --- |
| Formato Java | Spotless (Google Java Format o palantir) | Pendiente |
| Estilo Java | Checkstyle o reglas Spotless | Pendiente |
| Arquitectura Java | ArchUnit | Pendiente |
| Formato frontend | Prettier | Pendiente |
| Lint frontend | ESLint | Pendiente |
| Typecheck | `astro check` + TypeScript | Pendiente |
| Editor | `.editorconfig` | Pendiente |
| Commits | Convención `type(scope): description` | Observada |

Toda herramienta nueva requiere autorización e instalación en F04.

## 8. Matriz de gates CI

| Gate | Cuándo | Bloqueante |
| --- | --- | --- |
| Build frontend | Cada PR | Sí |
| Typecheck frontend | Cada PR (tras F04) | Sí |
| Lint/format frontend | Cada PR (tras F04) | Sí |
| Unit tests frontend | Cada PR (tras F04) | Sí |
| Build backend | Cada PR (tras F04) | Sí |
| Unit/integration tests backend | Cada PR (tras F04) | Sí |
| ArchUnit | Cada PR (tras F04) | Sí |
| Content schema | Cada PR que cambie contenido | Sí |
| E2E críticos | Cada PR o nightly | Sí para rutas críticas |
| axe | Cada PR | Sí (sin críticos) |
| Lighthouse CI | Cada PR | Sí (presupuestos) |
| Escaneo dependencias/secretos | Cada PR/nightly | Sí (críticos/altos) |
| Migraciones Testcontainers | Cada PR backend | Sí |
| Deploy preview | PR frontend | No bloqueante |

## 9. Cobertura

- Dominio y servicios backend: ≥80 % de líneas/ramas como referencia.
- Rutas críticas (auth, autorización, moderación, creación de contenido):
  100 % de casos de aceptación cubiertos.
- Frontend: cubrir lógica y flujos críticos; no perseguir porcentaje global
  artificial.
- No escribir tests sin aserciones significativas ni excluir código para inflar
  métricas.

## 10. Datos y entornos de prueba

- Fixtures y factories con datos ficticios.
- Testcontainers para PostgreSQL; sin H2 sustituyendo comportamiento real.
- Sin copiar datos de producción a staging/local.
- Semillas reproducibles.
- Limpieza de datos entre pruebas.
- Pruebas de restauración con backups de prueba.

## 11. Pruebas manuales

Checklist antes de release:

- [ ] Navegación completa por teclado y foco visible.
- [ ] Lector de pantalla (NVDA/VoiceOver) en flujos clave.
- [ ] Zoom 200 % y texto ampliado.
- [ ] Contraste en ambos temas.
- [ ] `prefers-reduced-motion` en Desktop Experience, narrativa, libros y
      ambiente.
- [ ] Móvil real (iOS/Android) y desktop.
- [ ] Navegadores: Chrome, Firefox, Safari, Edge.
- [ ] Backend apagado → contenido disponible; comunidad con fallback.
- [ ] Sin JS del Desktop Experience → trayectoria y contenido disponibles.
- [ ] Formularios de contacto con errores accesibles y email destino ausente de
      artefactos/red.
- [ ] Enlaces externos confirmados (GitHub/LinkedIn) y CV si existe.

## 12. Fases

| Fase | Pruebas |
| --- | --- |
| F00/F01 | Estrategia, trazabilidad, especificación de estados y plan de validación |
| F04 | CI base, lint/typecheck, unitarias mínimas, Compose |
| F05–F08 | E2E, axe, Lighthouse CI, visuales de componentes |
| F09 | Esquema de contenido, validación y ausencia de datos de mockup no aprobados |
| F10 | Testcontainers, OpenAPI, contrato, fallback, contacto y privacidad |
| F11–F13 | Seguridad, autorización, moderación, abuso |
| F14 | **Cancelada** (Engineering Laboratory retirado; sin pruebas activas) |
| F15–F16 | Determinismo SVG y workflow |
| F17 | Smoke tests de despliegue, restore y auditoría de email no expuesto |
| F18 | Auditoría integral, ZAP, rendimiento y accesibilidad |

## 13. Decisiones pendientes

- Herramientas exactas de lint/formato Java y frontend.
- Framework de tests de componentes (si se añade framework de islas).
- Herramienta de pruebas visuales.
- Proveedor de cobertura/CI (GitHub Actions).
- Umbral definitivo de cobertura.
- Frecuencia de nightly/matriz de navegadores.
- ZAP u otra herramienta DAST.
- Herramienta exacta para auditar email destino en artefactos/red y pruebas del
  proveedor de contacto elegido (Q-014).
