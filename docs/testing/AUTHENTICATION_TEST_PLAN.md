# Plan de pruebas de autenticación y sesiones

**Estado:** ejecutado en esta rama (ver matriz). Sin credenciales reales de
Google: los tests usan usuarios OAuth2 simulados y MockMvc.

## Casos requeridos → evidencia

| # | Caso | Test | Resultado |
|---|---|---|---|
| 1 | Login Google crea cuenta y reutiliza la existente | `ForumOAuth2UserServiceTest` (creación MEMBER + handle; segundo login conserva perfil editable) | ✅ Ejecutado |
| 2 | Sesión autenticada accede a rutas protegidas | `MeProfileEndpointTest`, `CommentVoteEndpointTest` | ✅ Ejecutado |
| 3 | El id de sesión rota tras autenticarse (anti-fijación) | `migrateSession` explícito en `SecurityConfig` + `OAuth2LoginFlowHttpTest` (pipeline JDBC real con usuario OAuth simulado). El callback E2E contra un Google simulado queda **pendiente** | ⚠️ Parcial ( pipeline sí, callback E2E no ) |
| 4 | Sin sesión → 401 en rutas protegidas | `SessionManagementHttpTest.unauthenticatedCannotAccessMe` | ✅ Ejecutado |
| 5 | Cuenta desconocida en sesión → 401 | `SessionManagementHttpTest.authenticatedMockSessionAccessesMeButUnknownSubjectIsUnauthorized` | ✅ Ejecutado |
| 6 | CSRF inválido/ausente → 403 en escritura | `SessionManagementHttpTest.stateChangingWithoutCsrfIsForbidden`, `updateProfileRequiresAuthAndCsrf` | ✅ Ejecutado |
| 7 | Logout invalida la sesión y redirige | `SessionManagementHttpTest.logoutRedirectsAndSetsDeletionCookie` | ✅ Ejecutado |
| 8 | Sesión expirada (idle) no se devuelve como viva | `JdbcSessionRepositoryTest.savedSessionIsReadableFromDatabaseAndExpires` (fila con EXPIRY_TIME en el pasado) | ✅ Ejecutado |
| 9 | Timeout absoluto 12 h invalida sesión activa | `SessionManagementHttpTest.oldAuthenticatedSessionIsInvalidatedByAbsoluteFilter` | ✅ Ejecutado |
| 10 | Sesión revocada (fila borrada) no se reutiliza | `JdbcSessionRepositoryTest.deletedSessionCannotBeReused` | ✅ Ejecutado |
| 11 | Persistencia JDBC entre usos del repositorio | `JdbcSessionRepositoryTest.sessionAttributesRoundTripThroughPostgresBytes` | ✅ Ejecutado |
| 12 | Autorización por rol (autor vs. personal al borrar) | `CommentServiceTest` (deleteByStrangerIsForbidden / moderatorCanDelete) | ✅ Ejecutado (nivel servicio) |
| 12b | Ruta admin solo ADMIN; revocación total | `SessionRevocationHttpTest` (admin revoca 2 sesiones, MEMBER 403, auto-revocación 400, anónimo 401) | ✅ Ejecutado |
| 14 | URLs de verificación/reset bien formadas (un solo `?`) y token de un uso | `AuthHardeningHttpTest` (extrae el enlace del correo capturado y lo ejecuta; reutilización → 400) | ✅ Ejecutado |
| 15 | Reset revoca sesiones previas y la clave nueva entra | `AuthHardeningHttpTest.resetLinkFormatRevokesSessionsAndNewPasswordWorks` | ✅ Ejecutado |
| 16 | Linking Google solo con doble verificación (409 si no) | `AuthHardeningHttpTest.googleLinkingRequiresBothVerifiedClaims` | ✅ Ejecutado |
| 17 | Rate limiting login → 429 tras ráfaga | `AuthHardeningHttpTest.rateLimitReturns429AfterBurst` | ✅ Ejecutado |
| 13 | Persistencia tras reinicio del backend | Mismo mecanismo que #11 (la fila vive en PostgreSQL); **sin** test de reinicio de proceso JVM | ⚠️ Cubierto por diseño + #11, sin E2E de reinicio |

## Ejecución (evidencia de esta rama)

```bash
cd backend && ./mvnw test
# Tests run: 45, Failures: 0, Errors: 0 — BUILD SUCCESS
```

Clases recientes: `SessionManagementHttpTest` (6), `JdbcSessionRepositoryTest` (3), `SessionRevocationHttpTest` (4), `OAuth2LoginFlowHttpTest` (1), `EmailAuthFlowHttpTest` (2), `AuthHardeningHttpTest` (5).
Preexistentes relevantes: `CommentVoteEndpointTest`, `MeProfileEndpointTest`,
`ForumOAuth2UserServiceTest`, `ProfileServiceTest`, `CommentServiceTest`.

## Pendiente (no marcar como verde sin ejecutar)

- Test E2E del flujo OAuth completo con rotación de id de sesión (mock del
  endpoint de token/perfil de Google o WireMock).
- Test de reinicio de proceso JVM reutilizando la cookie anterior.
- Verificación manual en navegador tras cada cambio de `SecurityConfig`
  (login real con Google ya probado en sesiones anteriores de esta serie).
