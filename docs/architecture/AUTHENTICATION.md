# Arquitectura de autenticación — Informe de endurecimiento 2026-12-28

**Estado:** implementado en `feature/authentication-security-hardening` (PR contra `develop`).
**Relacionado:** ADR-0018, ADR-0019, ADR-0020, `SESSION_MANAGEMENT.md`.

## Proveedores y resolución de identidad

Una sola cuenta `AppUser` por persona; varias identidades pueden apuntar a
ella (`user_identities`, migración V6, unicidad `(provider, provider_subject)`):

| Proveedor | Subject | Resolución |
|---|---|---|
| Google (`google`) | `sub` de Google | Identidad Google → cuenta; si no existe, enlace solo si **ambas** verificaciones son ciertas (claim `email_verified=true` de Google **y** cuenta local verificada con ese email) |
| Correo (`password`) | `email:<correo>` | Cuenta creada al registrarse; no verificada hasta confirmar el enlace |

Reglas que cierran la toma de cuentas:

- Email coincidente pero **no enlazable con seguridad** (un lado sin
  verificar) → **409 Conflict**, nunca una cuenta duplicada ni una fusión.
- Ningún login sobrescribe los campos editables del perfil (nombre,
  handle, bio, avatar): el proveedor solo refresca el email.
- Toda petición autenticada resuelve la **misma** cuenta vía
  `IdentityService`, venga de Google o del correo.

## Correo y contraseña

- Registro: email + nombre + contraseña (≥10 caracteres, **BCrypt**).
  Respuesta anti-enumeración: registrar un email existente devuelve el
  mismo 200 genérico sin crear nada.
- Verificación: enlace `/perfil?verify=<token>` (24 h, un solo uso,
  guardado hasheado SHA-256). Sin verificar se puede entrar y leer;
  publicar/votar/borrar devuelve **403** hasta verificar.
- Reseteo: enlace `/perfil?reset=1&token=<token>` (30 min, un solo uso).
  Al completarlo: contraseña nueva + **todas las sesiones revocadas** +
  tokens previos invalidados.
- Frontend: formulario accesible en `/perfil`·`/en/profile` (sin
  `window.prompt`), con estados de carga/éxito/error y consumo de los
  enlaces `?verify=`/`?reset=`.

## URLs de correo (corrección de la misión)

Antes: `/perfil?verify=1?token=…` y `/perfil?reset=1&token=…?token=…`
(doble separador: el segundo `?` rompía el parámetro). Ahora el servicio
construye con separador consciente (`withToken`: `?` o `&` según la base)
y la URL es exactamente `/perfil?verify=<token>` o
`/perfil?reset=1&token=<token>`. Cubierto por tests que extraen el enlace
del correo capturado y lo ejecutan.

## Sesiones y revocación

- Mismo almacén JDBC para ambas puertas; cookie **`SESSION`** de Spring
  Session (el logout borra `SESSION` y, por compatibilidad, `JSESSIONID`).
- Login por correo rota el id (`changeSessionId`) y persiste un contexto
  OAuth2-equivalente para que la cadena reconozca la sesión en la
  siguiente petición (verificado por test HTTP).
- Tras reset de contraseña: revocación total de sesiones del usuario.
- Revocación administrativa (`DELETE /api/v1/admin/users/{id}/sessions`,
  solo ADMIN, sin auto-revocación) reutilizada sin duplicar.

## Rate limiting y auditoría

- Limitador en proceso (ventana deslizante): login 10/15 min,
  registro 5/15 min, reset-request 3/15 min, reset 5/15 min,
  verify 10/15 min → **HTTP 429**. Limitación documentada: por instancia;
  con varias réplicas debe respaldarse en BD/Redis.
- Auditoría estructurada (`security-audit`): login ok/fallo, registro,
  verificación, reset solicitado/completado, revocaciones y límites.
  Nunca contraseñas, tokens, ids de sesión ni cookies; IP solo si
  `portfolio.audit.log-ip=true`.

## SMTP

Configuración por entorno (`MAIL_*`). Sin host, los enlaces se registran
en log (desarrollo); el indicador de salud de correo está desactivado
para que la ausencia de SMTP no marque la API como caída. En producción:
relay real (SES u otro) con SPF/DKIM y `MAIL_FROM` del dominio. Los tests
capturan el correo con un buzón falso (Mockito) — no se afirma entrega
SMTP real verificada.

## Implementado vs. diferido

- ✅ Implementado: identidad unificada con linking seguro, URLs correctas,
  reset con revocación, rate limiting, auditoría, formulario de reseteo
  accesible, cookie de logout alineada con Spring Session.
- ⏳ Diferido: E2E OAuth con Google simulado y rotación en el callback
  real; rate limiter distribuido; panel de moderación visual (F13).
