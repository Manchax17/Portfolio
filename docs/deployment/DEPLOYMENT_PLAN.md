# Plan de despliegue — portafolio + foro

**Estado:** Plan documentado (sin desplegar). **Fecha:** 2026-12-27.
**Rama de trabajo:** `develop` (toda funcionalidad nueva nace en ramas cortas `feature/*` desde `develop` y vuelve por PR; `main` se reserva para el corte de publicación).

## Objetivo

Publicar el sitio completo: frontend estático (Astro) + backend Spring Boot del foro, servidos bajo **el mismo origen** (ADR-0007): la página en `https://<dominio>` y la API en `https://<dominio>/api/*`, para que las cookies de sesión sean first-party y no haga falta CORS en producción.

## Topología propuesta

```text
Navegador
   │
   ▼  https://<dominio>
┌──────────────────────────────┐
│ Proxy inverso (del hosting)  │
│  · /        → frontend/dist  │
│  · /api/*   → backend :8080  │
│  · /oauth2/*, /login/*, /logout → backend :8080
└──────┬───────────────┬───────┘
       ▼               ▼
   Astro estático   Spring Boot (foro)
                         │
                         ▼
                    PostgreSQL
```

En el build de producción **no** se define `PUBLIC_FORUM_API_URL` (API mismo-origen = base vacía). En local se sigue usando `http://localhost:18080` contra el backend de desarrollo.

## Variables de entorno (secreto solo en el servidor, nunca en Git)

| Variable | Valor de ejemplo | Notas |
| --- | --- | --- |
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | `jdbc:postgresql://<host>:5432/portfolio` | Base creada por el proveedor; Flyway aplica V1–V3 al arrancar. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | (los de tu cliente OAuth) | Los mismos que usas en local. |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` / `MAIL_FROM` | (relay SMTP, p. ej. SES) | Verificación y reset por correo; sin host, los enlaces van al log. |
| `FRONTEND_BASE_URL` | `https://<dominio>` | A dónde vuelve el navegador tras login/logout. |
| `SESSION_COOKIE_SECURE` | `true` | Obligatorio con HTTPS. |
| `SESSION_TIMEOUT` | `30m` (def.) | Idle de sesión (Spring Session JDBC). |
| `SESSION_ABSOLUTE_TIMEOUT` | `12h` (def.) | Tope absoluto desde el login. |
| `CORS_ALLOWED_ORIGINS` | (vacío/no definir) | Mismo origen en producción: el valor por defecto solo importa en local. |
| `SPRING_PROFILES_ACTIVE` | **no definir** (o `prod`) | Nunca `dev`: la semilla bilingüe solo corre con el perfil `dev`. |

## Google Cloud (una sola vez, del lado del propietario)

1. OAuth consent screen en modo «External» (o publicada a producción si quieres abrir el foro a cualquier Gmail; en *Testing* solo entran los *test users*).
2. Cliente OAuth 2.0 «Web application» con URI de redirección autorizada:
   `https://<dominio>/login/oauth2/code/google`
   (las de `http://localhost:8080/...` y `http://localhost:18080/...` se pueden quedar para local).
3. Scopes `profile` y `email` (ya configurados en el backend).

## Orden de despliegue

1. Crear la base PostgreSQL del proveedor y anotar sus credenciales como secrets del servicio backend.
2. Desplegar el backend (jar de `develop`) con las variables de arriba; comprobar `GET /actuator/health` y que Flyway deja la base en V4 (V4 crea el esquema de sesiones JDBC).
3. Compilar el frontend en modo producción (`npm run build`, sin `PUBLIC_FORUM_API_URL`) y publicarlo en `frontend/dist/`.
4. Configurar el proxy mismo-origen en el hosting (las rutas `/api`, `/oauth2`, `/login`, `/logout` hacia el backend).
5. Smoke test público: home ES/EN, `/foro`, `/en/forum`, `/perfil`, login con Google, publicar un comentario, votar, cerrar sesión.
6. Sustituir el placeholder del README por la URL pública real.

## Corte de publicación

Cuando el despliegue esté verificado, promover `develop` → `main` (PR o fast-forward, según la política que elijas en el hosting) y desplegar desde `main`. Hasta entonces, `main` permanece intacta como histórica (su HEAD es el merge de #14).

## Alternativa homelab

El mismo despliegue cabe en tu servidor doméstico: Docker Compose con los
tres servicios (frontend estático tras un reverse proxy tipo Caddy/Traefik
con TLS automático, backend Spring Boot y PostgreSQL) y las mismas
variables. Ventajas: coste cero y control total; costes: tu IP/residencial,
energía 24/7, exposición pública de tu red y copias de seguridad manuales.
La configuración de la aplicación **no cambia** entre AWS y homelab: solo
cambian proxy, certificados y dónde viven los secrets.

## Fuera de alcance de este plan

- Moderación/reportes, notificaciones y búsqueda avanzada (FR-COMMUNITY-005..010): fases posteriores.
- Dominio personalizado, TLS y backups: dependen del proveedor elegido (se documentarán al desplegar de verdad).
