# Foro — backend e inicio de sesión con Google

**Estado:** Implementado (pendiente de credenciales OAuth/SMTP del propietario y de despliegue). **Módulos:** identidad (F11) + comunidad (F12), según `docs/00-discovery/REQUIREMENTS.md` (FR-COMMUNITY-001..004) y ADR-0008 (+ propuesta ADR-0018).

## Qué hay implementado

Backend Spring Boot (`backend/`, monolito modular por funcionalidad):

- `identity/` — cuentas creadas al primer login OAuth2 con Google (`AppUser`: proveedor, subject, email, nombre, avatar, rol `MEMBER`/`MODERATOR`/`ADMIN`), servicio de usuario OAuth2 con upsert, seguridad con sesión de servidor (cookie `HttpOnly`, `SameSite=Lax`, CSRF por cookie), `GET /api/v1/me` y `GET /api/v1/csrf`.
- `community/` — comentarios con respuestas (un nivel), idioma por comentario (`es`/`en`, según la superficie donde se escribe) y voto arriba/abajo único por usuario: `GET /api/v1/community/comments` (público, paginado; filtros `?lang=es|en`, `?sort=recent|top|discussed`, `?q=text`), `POST /api/v1/community/comments`, `POST /api/v1/community/comments/{id}/replies`, `POST /api/v1/community/comments/{id}/votes` (`{"value": 1}` o `-1`; repetir retira el voto, el contrario lo cambia), `DELETE /api/v1/community/comments/{id}` (autor o personal; borrado lógico). Migraciones Flyway V1 (likes) y V2 (votos + idioma, migra los likes a +1).
- Flyway `V1` (identidad/comunidad), `V2` (votos+idioma), `V3` (perfiles) y `V4` (sesiones JDBC de Spring Session en PostgreSQL); JPA en modo `validate`. Sesiones: persistidas en BD, idle 30 min, absoluto 12 h, máx. 5 concurrentes, rotación anti-fijación tras login (detalle en `docs/architecture/SESSION_MANAGEMENT.md`).

Frontend (sección en portada `ForumSection` y página completa `/foro` · `/en/forum`, a ancho completo como el resto de componentes):

- Si la API responde, la vista previa de ejemplo se sustituye por los comentarios reales, aparece «Iniciar sesión con Google» (o tu nombre y «Cerrar sesión» si ya estás dentro), el formulario para publicar, y botones de voto/responder por comentario. La página completa enlaza desde portada con «Ver foro completo», filtra por idioma (Todos/Español/English, por defecto el de la ruta), orden (recientes/más votados/más comentados) y búsqueda, y el selector ES/EN de Configuración cruza entre `/foro` y `/en/forum` cuando estás en el foro.
- Si la API no responde (o sin JavaScript), se sigue viendo la vista previa estática etiquetada como ejemplo: el portafolio nunca depende del backend.
- URL de la API: variable pública `PUBLIC_FORUM_API_URL` en build; por defecto, mismo origen (producción tras el proxy inverso de ADR-0007) y `http://localhost:8080` cuando la web corre en el puerto 4321/4322.

## Lo único que requiere al propietario: credenciales de Google

1. Entra en [Google Cloud Console](https://console.cloud.google.com/apis/credentials) con tu cuenta.
2. Crea (o reutiliza) un proyecto y una pantalla de consentimiento OAuth (tipo «External»; scopes `profile` y `email`).
3. Crea credenciales **OAuth 2.0 Client ID** de tipo **Web application** y añade como URI de redirección autorizada:
   - Local: `http://localhost:8080/login/oauth2/code/google`
   - Producción (cuando despliegues): `https://<tu-dominio>/login/oauth2/code/google`
4. Pon en el entorno del backend (nunca en Git):
   - `GOOGLE_CLIENT_ID=…`
   - `GOOGLE_CLIENT_SECRET=…`
   - `SESSION_COOKIE_SECURE=true` en producción (HTTPS)
   - `FRONTEND_BASE_URL=https://<tu-dominio>` (a dónde volver tras el login)
   - `CORS_ALLOWED_ORIGINS` solo si en algún entorno sirves web y API en orígenes distintos.

Sin estos valores la API arranca igual (placeholders `not-configured`): la lectura pública funciona y el botón de login lleva a Google, que responderá `invalid_client` hasta que existan credenciales reales.

## Semilla de desarrollo (solo local, perfil `dev`)

Para probar filtros, votos e hilos sin depender de comentarios reales existe una semilla **de desarrollo**: `ForumSeedRunner` crea 4 usuarios demo (`@seed.local`, sin login posible), 9 comentarios (español e inglés, con respuestas) y 15 votos variados. Es idempotente (si ya existe, no duplica) y **solo corre con el perfil `dev`**: en producción ese perfil no se activa, así que la semilla nunca llegará a la base desplegada (no es una migración Flyway).

Activarla en local al arrancar el backend:

```bash
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
# o: ./mvnw spring-boot:run -Dspring-boot.run.arguments=--spring.profiles.active=dev
```

Quitarla de tu base local cuando quieras (borra solo datos semilla, en este orden):

```sql
DELETE FROM forum_comment_votes WHERE user_id IN (SELECT id FROM app_users WHERE provider = 'seed');
DELETE FROM forum_comments WHERE author_id IN (SELECT id FROM app_users WHERE provider = 'seed');
DELETE FROM app_users WHERE provider = 'seed';
```

## Ejecutar en local

```bash
# 1) PostgreSQL (si el puerto 5432 está libre en tu máquina)
docker compose up -d db

# 2) Backend
cd backend
GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… ./mvnw spring-boot:run   # http://localhost:8080

# 3) Frontend (otra terminal)
cd frontend
npm run build && npm run preview    # o npm run dev (puerto 4321 → API en 8080)
```

Si tu puerto 5432 ya está ocupado, levanta Postgres en otro puerto y ajusta `DB_URL`/`DB_USERNAME`/`DB_PASSWORD` por entorno.

## Correo + contraseña (segunda puerta de acceso)

Además de Google, existe cuenta por correo en `/perfil` (formulario de
login/registro/reseteo junto al botón de Google):

- Registro con email + nombre + contraseña (mín. 10 caracteres, BCrypt).
  Al registrar se envía un enlace de verificación por SMTP (válido 24 h,
  un solo uso, guardado hasheado). Sin verificar: puedes entrar y leer,
  pero publicar/votar devuelve 403.
- Reseteo por correo (enlace de 30 min, un solo uso, anti-enumeración).
- Misma cuenta si Google afirma un email ya verificado coincidente.
- SMTP por entorno (`MAIL_HOST/PORT/USERNAME/PASSWORD/FROM`); sin host,
  los enlaces van al log (útil en local). En despliegue, SES u otro relay
  real y `MAIL_FROM` de tu dominio (SPF/DKIM del proveedor).

## Pruebas

- Backend: `./mvnw test` — 9 tests (servicio de comentarios: anidación, likes, borrado por rol; upsert OAuth2; contexto completo con Flyway contra PostgreSQL efímero vía Testcontainers).
- Frontend: `node frontend/scripts/check-forum-section-browser.mjs <dist>` incluye el modo sin backend (vista previa) y el ancho completo; con el backend levantado, la sección muestra los comentarios reales y el botón de login.

## Fase posterior (no incluida)

Moderación/reportes (F13), notificaciones, búsqueda (FR-COMMUNITY-005..010), página independiente `/community` (FR-COMMUNITY-011) y despliegue (proxy mismo-origen, ADR-0007).
