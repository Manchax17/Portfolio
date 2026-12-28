# Informe — Endurecimiento de autenticación, identidad y sesiones (2026-12-28)

**Rama:** `feature/authentication-security-hardening` · **Base:** `develop` (`8330107`, con #60, #61 y #62 fusionadas)
**Estado:** IMPLEMENTED AND PR CREATED (pendiente de revisión/fusión del propietario; sin autorización de fusión autónoma en este encargo)

## 1. Arquitectura inicial (verificada)

Google OAuth2 + correo/contraseña (PR #62) sobre cuentas `AppUser` con
`provider/provider_subject` embebidos; sesiones JDBC (PR #60); revocación
admin (PR #61). La inspección encontró defectos reales, abajo.

## 2. Problemas descubiertos

1. **URLs de correo rotas:** verificación salía como
   `/perfil?verify=1?token=…` y reseteo como `/perfil?reset=1&token=…?token=…`
   (doble `?`/`&token=`): el frontend nunca recibía el token en `verify`,
   y el token de reset quedaba contaminado.
2. **Linking Google inseguro:** si el email local no estaba verificado, el
   flujo creaba una **segunda cuenta con el mismo email** (violaba el
   único `uq_app_users_email`) en vez de enlazar o rechazar; no se leía el
   claim `email_verified` de Google.
3. **Reseteo sin revocación:** cambiar la contraseña no mataba las
   sesiones existentes.
4. **Cookie de logout desalineada:** se borraba `JSESSIONID` cuando la
   cookie real de Spring Session JDBC es `SESSION`.
5. **Sin rate limiting** en login/registro/reset/verify.
6. **Sin auditoría** de eventos de seguridad.
7. **Frontend con `window.prompt()`** para la nueva contraseña (inaccesible).

## 3. Mejoras implementadas

- **Identidad normalizada (V6):** tabla `user_identities` con unicidad
  `(provider, provider_subject)`; backfill desde las columnas actuales
  (sin pérdida de datos: cada usuario conserva su identidad actual).
  `IdentityService` es el único punto de resolución para ambas puertas.
- **Linking seguro:** enlace solo con doble verificación (claim de Google
  `email_verified=true` **y** cuenta local verificada); en cualquier otro
  caso con email existente → **409**, jamás duplicado ni fusión.
- **URLs correctas:** `withToken()` con separador consciente;
  verificación `/perfil?verify=<token>`, reseteo
  `/perfil?reset=1&token=<token>`, probadas extrayendo el enlace del
  correo capturado y ejecutándolo.
- **Reset → revocación total** de sesiones del usuario (reutiliza
  `SessionRevocationService` de la PR #61) y tokens invalidados.
- **Rate limiting** en proceso por operación/clave (429 al exceder;
  login 10, registro 5, reset-request 3, reset 5, verify 10 por 15 min).
- **Auditoría estructurada** sin secretos: login ok/fallo, registro,
  verificación, reset solicitado/completado, revocación, rate-limit.
- **Frontend:** formulario de nueva contraseña accesible (sin `prompt`),
  con confirmación y estados; la página consume `?verify=`/`?reset=`.
- **Logout** borra `SESSION` (y `JSESSIONID` por compatibilidad).

## 4. Archivos creados

`IdentityService.java`, `UserIdentity.java`, `UserIdentityRepository.java`,
`RateLimiter.java`, `SecurityAuditLogger.java`,
`V6__user_identities.sql`, `AuthHardeningHttpTest.java`,
`docs/architecture/AUTHENTICATION.md`, este informe.

## 5. Archivos modificados

`EmailAuthService.java` (URLs con `withToken`, identidad al registrar),
`EmailAuthController.java` (URLs base correctas, rate-limit + auditoría +
revocación tras reset), `ForumOAuth2UserService.java` (delega en
`IdentityService`, mapea el 409 a error OAuth seguro), `SecurityConfig.java`
(borrado de cookie `SESSION`), `ForumOAuth2UserServiceTest.java`,
`ProfilePage.astro` (formulario de reseteo), docs de sesiones/seguridad/plan
de pruebas y plan de despliegue.

## 6. Migraciones

`V6__user_identities.sql` (aditiva: crea la tabla y rellena desde
`app_users`). Sin cambios destructivos.

## 7. Tests ejecutados

```bash
cd backend && ./mvnw test
```

## 8. Resultados reales

**45 tests, 0 fallos, BUILD SUCCESS** — incluyendo `AuthHardeningHttpTest`
(5): formato de enlaces de verificación/reset ejecutando el token del
correo capturado, reuso de token rechazado, revocación de sesiones tras
reset + login con la clave nueva, linking Google solo con doble
verificación (incl. 409 sin verificar), 429 tras ráfaga de logins, y el
gate de publicación por verificación. Frontend: build de 6 páginas OK y
sin `window.prompt` en el dist.

Declarado no ejecutado: callback OAuth E2E contra un Google simulado con
rotación de id en el redirect real; entrega SMTP real (los tests usan un
buzón falso que captura los mensajes del servicio).

## 9. Hallazgos de seguridad

| Severidad | Hallazgo | Estado |
|---|---|---|
| Alta | Linking por email sin verificar el claim de Google ni el estado local (riesgo de toma de cuenta y duplicados) | Corregido: doble verificación o 409 |
| Alta | URLs de verificación/reset malformadas (doble `?`) | Corregido y probado con el enlace real del correo |
| Media | Reset sin revocación de sesiones previas | Corregido (revocación total tras reset) |
| Media | Logout borraba `JSESSIONID` en vez de `SESSION` | Corregido |
| Media | Sin rate limiting en operaciones sensibles | Corregido (en proceso; distribuido = fase posterior) |
| Baja | `window.prompt` para la nueva contraseña | Corregido (formulario accesible) |

## 10. Riesgos restantes

- Rate limiter en memoria: por instancia; con varias réplicas debe ir a
  BD/Redis.
- SMTP real sin probar contra un relay (parametrizado por `MAIL_*`).
- E2E OAuth completo y reinicio de JVM: pendientes declarados.
- Auditoría solo en log (sin almacén ni alertas).

## 11. Commits

`feat(auth)` identidad/URLs/revocación · `test(auth)` suite de hardening ·
`docs(auth)` arquitectura e informe (ver historial de la rama).

## 12. Pull Request

- Contra `develop` desde `feature/authentication-security-hardening`
  (URL y número en el informe de entrega al propietario).

## 13. Revisión

Revisión independiente sobre el diff: sin críticos/altos tras las
correcciones aplicadas durante el desarrollo (URLs, linking 409,
persistencia de contexto al entrar con correo ya fusionada en #62).
Escaneo de secretos: limpio.

## 14. Estado de fusión

**Sin fusionar.** El encargo no incluía autorización de fusión autónoma;
queda lista para revisión del propietario. Sin despliegue.

## 15. Despliegue

Flyway aplica V6 al arrancar (aditiva). Variables sin cambios respecto a
#60/#62 (`MAIL_*` opcionales; sin SMTP los enlaces van al log).

## 16. Variables de entorno

Ninguna nueva. `MAIL_*` ya existían desde la PR #62.

## 17. Rollback

Revertir el merge: las columnas/tablas nuevas quedan inofensivas; V6 es
aditiva y no se borra nada. Las identidades creadas por V6 no se usan si
se revierte el código.

## 18. Próximos pasos

1. Revisar/fusionar esta PR.
2. E2E OAuth con Google simulado (rotación en callback real).
3. Rate limiter distribuido si se escala a varias instancias.
4. Entrega SMTP real en despliegue (SES u homelab) con SPF/DKIM.
