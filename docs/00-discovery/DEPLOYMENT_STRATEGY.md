# Estrategia de despliegue e infraestructura

> **Fase 00 no crea infraestructura, Dockerfiles, Compose, workflows ni
> configuraciones de Netlify.** Este documento planifica F04 (entorno local) y
> F17 (despliegue).

## 1. Objetivos

- Frontend estático en Netlify con despliegues reproducibles y previews.
- Backend Spring Boot y PostgreSQL en infraestructura independiente.
- Mismo origen para API y sitio (propuesta) para simplificar cookies, CSRF y CSP.
- Costes controlados y sin asumir gratuidad permanente.
- Operación observable, con backups, restauración y rollback documentados.
- Secretos fuera del repositorio.

## 2. Topología propuesta

```mermaid
flowchart TB
    user["Navegador"]
    domain["Dominio público (pendiente)"]
    netlify["Netlify CDN"]
    proxy["Proxy same-origin /api/*"]
    api["Spring Boot (contenedor)"]
    pg[("PostgreSQL")]
    secrets["Secretos / variables de entorno"]
    obs["Health checks, logs, métricas"]
    backup["Backups cifrados"]

    user --> domain
    domain --> netlify
    netlify -->|"HTML/CSS/JS estáticos"| user
    netlify -->|"/api/*"| proxy
    proxy --> api
    api --> pg
    secrets --> api
    secrets --> pg
    api --> obs
    pg --> backup
```

### 2.1. Frontend en Netlify

- Build: `npm ci && npm run build` en `frontend/` (o workspace raíz cuando
  exista).
- Directorio de publicación: `frontend/dist`.
- Variables de entorno públicas limitadas (por ejemplo `PUBLIC_API_BASE_URL` si
  se usa subdominio; vacío si same-origin). **Ninguna variable pública puede
  contener la dirección de email destino** ni secretos de contacto.
- Rutas previstas: `/` página única, `/community`, `/community/t/[slug]`,
  `/login`, `/register` cuando se entregue comunidad; redirects coherentes.
- Previews por pull request.
- Cabeceras de seguridad (`CSP`, `HSTS`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`) configuradas en `netlify.toml` o
  `_headers` (F17).
- Redirects/fallback para rutas estáticas y proxy `/api/*` si se aprueba.
- Cache: assets con hash `immutable`; HTML con cache corta/revalidación.

**A validar en F17:** límites y comportamiento del proxy de Netlify para `/api/*`
(timeouts, tamaño de respuesta, streaming, headers de cliente). Si no es
adecuado, usar subdominio `api.` con CORS restringido o un reverse proxy propio.

### 2.1.1. Contacto (Q-014, ADR-0015)

- Alternativa A: **Netlify Forms** con endpoint opaco, antispam/honeypot y
  notificación al email destino configurado en el proveedor.
- Alternativa B: **endpoint propio Spring Boot** (`POST /api/v1/contact`) con
  validación, honeypot/rate limiting y reenvío server-side; requiere proveedor
  de correo/configuración aprobada y secreto del email destino.
- La elección se hace en Q-014 antes de F10/F17. Ninguna alternativa puede
  exponer el email destino en HTML/JS/JSON, metadatos, assets, variables
  públicas, `mailto:` ni código publicado.
- El canal de contacto se despliega y prueba de forma independiente del foro.

### 2.2. Backend y PostgreSQL

Opciones a comparar en F17 (ninguna decidida):

| Proveedor | Ventajas | Riesgos/costes | Encaje |
| --- | --- | --- | --- |
| **Oracle Cloud** | Recursos gratuitos atractivos si están disponibles | Cuotas/capacidad no garantizadas; complejidad de red/almacenamiento; posible hibernación | Candidato si el tier disponible cubre el stack |
| **AWS** | Madurez, servicios gestionados (ECS/App Runner/RDS), observabilidad | Coste y complejidad; free tier limitado en el tiempo | Candidato para aprendizaje/producción |
| **Railway** | DX simple, Postgres y deploy desde repo | Coste recurrente; límites de uso; dependencia de plataforma | Candidato para MVP rápido |
| **Render** | DX simple, Postgres gestionado, HTTPS | Coste; suspensión/cuotas en plan gratuito | Candidato para MVP |
| **Fly.io** | Contenedores ligeros, regiones | Volúmenes/DB y facturación a evaluar | Alternativa |
| **VPS propio** | Control y coste predecible | Mantenimiento, seguridad, backups manuales | Solo si hay capacidad operativa |

Criterios de decisión:

1. Coste mensual real y previsibilidad.
2. Disponibilidad de PostgreSQL gestionado con backups.
3. Facilidad de despliegue de contenedores y TLS.
4. Región/latencia para la audiencia.
5. Límites de CPU/RAM suficientes para Spring Boot + PostgreSQL.
6. Observabilidad y logs.
7. Esfuerzo operativo para un maintainer.

No se asume que los planes gratuitos sean permanentes ni suficientes.

### 2.3. Reverse proxy y TLS

- Terminación TLS en el proveedor o en Caddy/Nginx.
- Proxy `/api/*` hacia el backend; conservar `Host`, `X-Forwarded-For`,
  `X-Forwarded-Proto`.
- Timeouts y límites de tamaño de request.
- Cabeceras de seguridad añadidas también en el backend como defensa en
  profundidad.
- HTTPS obligatorio; HSTS tras verificar subdominios.
- Sin WebSockets en el MVP; no se requiere configuración especial.

## 3. Entornos

| Entorno | Frontend | Backend/DB | Datos | Propósito |
| --- | --- | --- | --- | --- |
| Local | Astro dev (`localhost:4321`) | Docker Compose | PostgreSQL local | Desarrollo y pruebas |
| Preview | Netlify preview por PR | Backend staging o mock | Datos no productivos | Revisión de cambios |
| Staging | Netlify/staging | Instancia separada | Datos de prueba | Validación pre-release |
| Producción | Netlify producción | Instancia productiva | Datos reales | Público |

- Configuración por entorno mediante variables; sin valores productivos en
  repositorio.
- Staging no debe usar la base de datos de producción.

## 4. Entorno local (F04)

Propuesta de `docker-compose.yml` (no creado en Fase 00):

| Servicio | Imagen/construcción | Puertos | Notas |
| --- | --- | --- | --- |
| `postgres` | `postgres:<versión fijada>` | 5432 (interno/opcional) | Volumen persistente, healthcheck |
| `backend` | Build multi-stage del `backend` | 8080 | Depende de postgres; healthcheck |
| `frontend` | Node 22 + Astro dev | 4321 | Proxy `/api` al backend |
| Opcional | Adminer/pgAdmin | Solo local | Evaluar; no imprescindible |

- Red interna de Docker.
- `postgres` con versión fijada y volumen nombrado.
- `.env.example` con variables necesarias, sin secretos reales.
- Scripts raíz para `up`, `down`, `logs`, `test`.
- No usar `postgres:latest`.
- No requiere Maven global: el contenedor o el host usan `./mvnw`.

## 5. CI/CD con GitHub Actions (F04/F17)

### 5.1. Pipeline de frontend

1. Checkout.
2. Configurar Node fijado.
3. `npm ci`.
4. Lint/format/typecheck (`astro check` cuando esté instalado).
5. Tests unitarios y de componentes (cuando existan).
6. Build (`npm run build`).
7. Pruebas e2e/axe/Lighthouse CI según fase.
8. Deploy preview/producción en Netlify si los gates pasan.

### 5.2. Pipeline de backend

1. Checkout.
2. Configurar JDK 25.
3. `./mvnw verify` (compilación, tests unitarios, integración con
   Testcontainers).
4. Análisis estático/format check.
5. Escaneo de dependencias/secretos.
6. Construir imagen Docker (multi-stage, usuario no root, sin secretos).
7. Publicar imagen en registry.
8. Desplegar en el proveedor elegido y ejecutar migraciones Flyway.
9. Smoke test de health/API.

### 5.3. Reglas

- `permissions: contents: read` por defecto.
- Acciones pineadas por SHA.
- Secretos por GitHub Environments con protección de rama.
- No desplegar desde forks ni PR no confiables.
- Gates obligatorios antes de merge/deploy.
- Concurrency para cancelar ejecuciones obsoletas.
- Rollback documentado.

## 6. Gestión de secretos

- Nunca en Git ni en logs.
- GitHub Actions Secrets/Environments para CI/CD.
- Variables de entorno del proveedor o gestor de secretos para runtime.
- Secretos mínimos: base de datos, OAuth2 client secret, token de despliegue,
  token de GitHub para SVG (si aplica), backups, email destino y credenciales
  del canal de contacto (según Q-014).
- Rotación documentada y periódica; la rotación del email destino no exige
  cambios en el cliente.
- `.env` ignorado; `.env.example` sin valores reales.

## 7. Observabilidad

- Actuator: `/health` con liveness/readiness, métricas básicas.
- Exposición mínima de endpoints; no público sin control.
- Logs a stdout en formato estructurado (JSON o key-value) con nivel por
  entorno; sin secretos, PII innecesaria ni email destino/remitente completo.
- Health checks del proveedor y monitor externo (uptime).
- Alertas mínimas: caída, errores 5xx, uso de disco, fallos de backup.
- Opcional futuro: Sentry (frontend/backend) con scrubbing de PII; Prometheus/
  Grafana solo si hay necesidad operativa.
- Correlación de requests con request ID.

## 8. Backups y restauración

- Backups automáticos diarios de PostgreSQL (proveedor o `pg_dump` programado).
- Retención inicial 7–30 días; ajustar a coste/necesidad.
- Cifrado en tránsito y reposo; acceso restringido.
- **Prueba de restauración** documentada antes del lanzamiento y periódicamente.
- RPO/RTO preliminares: RPO ≤24 h, RTO ≤4 h (revisar según proveedor).
- Los backups no se guardan en Git ni en el mismo volumen que la base.

## 9. Rollback

- **Frontend:** rollback instantáneo a un deploy anterior en Netlify.
- **Backend:** imágenes inmutables; volver a la imagen anterior.
- **Base de datos:** migraciones expand-contract compatibles hacia atrás; backup
  previo a cambios destructivos; nunca editar migraciones aplicadas.
- **Configuración:** cambios de variables versionados/documentados.
- **Procedimiento:** runbook con pasos, verificación y comunicación.

## 10. Control de costes

- Presupuesto mensual máximo pendiente de definir.
- Alertas de facturación en el proveedor.
- Evitar recursos ociosos y planes que expiran.
- Revisar límites de Netlify, GitHub Actions y del hosting.
- No asumir «gratis para siempre».

## 11. Fases

| Fase | Entregable |
| --- | --- |
| F04 | Docker Compose local, `.env.example`, scripts, CI básico |
| F10 | Imagen backend, health checks, configuración de DB, contacto según Q-014 |
| F17 | Netlify + backend/PostgreSQL en producción, proxy/TLS, backups, rollback, observabilidad, contacto operativo y auditoría de email no expuesto |
| F18 | Auditoría de seguridad/rendimiento del despliegue |

### 11.1. Secuencia de lanzamiento

1. **Portafolio público MVP:** página única estática, contenido validado,
   contacto operativo y backend slice; puede lanzarse sin comunidad.
2. **Comunidad:** F11–F13 despliega autenticación, `/community`, datos reales y
   moderación sin requerir un rediseño del portafolio.
3. La sección de comunidad de portada pasa de fallback a datos reales cuando el
   backend esté disponible; si falla, el portafolio no se degrada.
4. Ningún despliegue modifica `Manchax17/Manchax17` sin autorización explícita
   (F15/F16).

## 12. Criterios de aceptación

- [ ] Un clon limpio levanta el stack local con instrucciones documentadas.
- [ ] CI construye, prueba y publica sin secretos expuestos.
- [ ] Frontend y API funcionan bajo HTTPS con same-origin o CORS restringido.
- [ ] Cabeceras de seguridad verificadas.
- [ ] Backups automáticos y restauración probada.
- [ ] Rollback de frontend y backend documentado y probado.
- [ ] Health checks y alertas mínimas operativas.
- [ ] Costes y límites de cada servicio documentados.
- [ ] Sin `latest` en imágenes de producción (PostgreSQL, Node, JDK fijados).
- [ ] Contacto operativo según Q-014, con antispam, accesibilidad y estados.
- [ ] Auditoría de HTML/JS/JSON/red/repo/assets/variables públicas sin email
      destino ni `mailto:`.
- [ ] Lanzamiento del portafolio independiente de la comunidad; contacto
      independiente del foro.

## 13. Decisiones pendientes

- Proveedor de backend/PostgreSQL.
- Dominio(s) y certificados.
- Proxy same-origin en Netlify vs subdominio con CORS.
- Necesidad de staging separado desde el inicio.
- Presupuesto mensual y límites.
- Herramienta de backups y retención final.
- Sentry/analítica y consentimiento.
- Estrategia de imagen Docker base (Eclipse Temurin 25, etc.).
- Proveedor e implementación de contacto (Q-014).
- Dominio/rutas finales de comunidad y detalle extenso de proyecto.
