# ADR-0007 — API same-origin mediante reverse proxy

- **Estado:** Proposed
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0008, ARCHITECTURE, DEPLOYMENT_STRATEGY, SECURITY_AND_PRIVACY

## Contexto

El frontend se sirve como sitio estático en Netlify y el backend
(Spring Boot + PostgreSQL) en infraestructura independiente. La comunidad
requiere cookies de sesión, CSRF y CORS seguro. Servir la API en otro dominio
complica las cookies y amplía la configuración de seguridad.

## Decisión

Exponer la API bajo el mismo origen que el sitio, en la ruta `/api/*`, mediante
un reverse proxy:

- En producción: proxy desde Netlify (redirects/proxy) o, si sus límites no lo
  permiten, un subdominio `api.` con CORS restringido y cookies
  `SameSite=None; Secure` (solo si es imprescindible).
- En desarrollo: proxy del servidor de Astro/Vite hacia el backend local.
- Sin CORS abierto (`*`) con credenciales.
- El backend sigue siendo independiente y desplegable por separado.

La decisión definitiva entre proxy en Netlify y subdominio se valida en F17
según límites reales de la plataforma.

## Consecuencias

### Positivas

- Cookies first-party y CSRF más simples.
- Sin CORS en el caso same-origin.
- URLs limpias (`https://dominio/api/v1/...`).
- CSP más estricta.

### Negativas / costes

- Dependencia de las capacidades de proxy de Netlify (timeouts, tamaño,
  headers).
- Un punto más en la cadena de request.
- Si se usa subdominio, vuelve la complejidad de CORS/cookies.

### Neutrales

- Los endpoints mantienen `/api/v1` independientemente del host.

## Alternativas consideradas

- **Subdominios con CORS:** viable, pero más configuración y riesgo de errores
  de cookies.
- **Dominios distintos:** descartado por cookies de terceros y complejidad.
- **Servir el frontend desde Spring Boot:** acopla despliegues y pierde las
  ventajas de Netlify.

## Referencias

- `ARCHITECTURE.md`, `DEPLOYMENT_STRATEGY.md`, `SECURITY_AND_PRIVACY.md`
