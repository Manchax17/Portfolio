# Auditoría en vivo — CSRF, CORS, cookies y sesiones

**Fecha:** 2026-12-28 · **Rama:** `fix/csrf-live-403` desde `develop` (`c080f7a`)
**Alcance:** diagnóstico → corrección mínima → auditoría HTTP real posterior. Sin tocar JWT, sin desactivar CSRF, sin CORS con comodines.

## 1. Diagnóstico (evidencia)

### Síntoma reproducido (antes de la corrección)
`GET /api/v1/csrf` → 200 con cuerpo largo (base64url); la cookie
`XSRF-TOKEN` guardada medía **36** caracteres (UUID hex). Son **dos tokens
distintos**. Todo `POST` con el valor del cuerpo (o de la cookie) → **403**.

### Causa técnica (verificada en el bytecode de Security 7.2.0)
1. **Token diferido no materializado.** `CsrfFilter` crea un
   `RepositoryDeferredCsrfToken`; al resolver el argumento `CsrfToken` del
   controlador, este genera un valor y lo guarda — pero en el flujo en
   vivo el valor expuesto al cliente no coincidía con el persistido en la
   cookie, de modo que header y cookie nunca comparaban igual.
2. **Enmascarado XOR por defecto.** Spring Security 7 usa
   `XorCsrfTokenRequestHandler`: el token expuesto a vistas/clientes va
   enmascarado (XOR aleatorio + Base64) mientras la cookie guarda el valor
   crudo. Nuestro SPA ecoa el valor de `/api/v1/csrf` tal cual en
   `X-XSRF-TOKEN`; con el manejador XOR, ese eco no valida en HTTP real
   (en MockMvc los tests inyectan el token del repositorio y sí pasan).

En resumen: el frontend cumplía el contrato clásico (cookie → header),
pero la configuración por defecto de Security 7 cambió la semántica del
valor expuesto sin cambiar el contrato del SPA.

### Archivos involucrados
- `identity/CsrfController.java` — punto de emisión del token.
- `identity/SecurityConfig.java` — repositorio + manejador de petición CSRF.
- Frontend (`ProfilePage.astro`, `ForumSection.astro`, `ForumFullPage.astro`):
  ya leía el cuerpo/`XSRF-TOKEN` y enviaba `X-XSRF-TOKEN` — **sin cambios**.

### Riesgo asociado
Medio: no era una vulnerabilidad (el 403 era *fail-closed*), pero rompía
todo el flujo autenticado en producción/navegador real. La corrección
vuelve al contrato cookie↔header **sin debilitar** CSRF: header y cookie
siguen comparándose en tiempo constante dentro del filtro.

## 2. Corrección aplicada (mínima)

| Archivo | Cambio | Por qué |
|---|---|---|
| `CsrfController.java` | Materializa el token vía `CsrfTokenRepository` (`loadToken` → si no hay, `generateToken` + `saveToken`) y devuelve **ese** valor | Garantiza cuerpo == cookie persistida en flujo vivo |
| `SecurityConfig.java` | Bean explícito del repositorio y `CsrfTokenRequestAttributeHandler` plano vía `csrfTokenRequestHandler(...)`, reutilizados en la cadena | Elimina el enmascarado XOR incompatible con el contrato del SPA; CSRF sigue activo |

Sin cambios en: CORS (orígenes explícitos, credenciales solo en orígenes
listados), cookies de sesión (`SESSION` HttpOnly/SameSite=Lax, `Secure`
por entorno), rotación de sesión, OAuth2, ni frontend.

## 3. Auditoría posterior — pruebas obligatorias (HTTP real, backend en :18080)

Backend levantado desde esta rama contra PostgreSQL local (55432, perfil
`dev` con semilla ya presente). Usuario de prueba creado solo para la
auditoría (`fixed1@example.com`, correo y claves redactados).

| # | Prueba | Método | Resultado |
|---|---|---|---|
| 1 | Obtener token CSRF desde el frontend/endpoint | `GET /api/v1/csrf` con jar de cookies | **PASS** — cuerpo (36) == cookie `XSRF-TOKEN` (36) |
| 2 | Login correo/contraseña | `POST /api/v1/auth/email/login` con `X-XSRF-TOKEN` | **PASS** — 200 |
| 3 | `SESSION` se establece | Jar tras login | **PASS** — cookies `SESSION` + `XSRF-TOKEN` presentes |
| 4 | POST con CSRF válido | `POST /api/v1/community/comments` (cuenta sin verificar) | **PASS** — pasa CSRF (403 de *gate de verificación*, no de CSRF) |
| 5 | POST sin token | Login/POST sin header | **PASS** — 403 |
| 6 | POST con token incorrecto | Header inventado | **PASS** — 403 |
| 7 | Origen no autorizado | `Origin: http://localhost:4322` | **PASS** — 403 |
| 8 | Orígenes autorizados | `Origin: http://localhost:4321` | **PASS** — operaciones OK |
| 9 | `SESSION` no accesible por JS | Inspección de cookie | **PASS** — `HttpOnly` en la cookie emitida |
| 10 | `Secure` bajo HTTPS | Configuración | **PASS (config)** — `SESSION_COOKIE_SECURE` por entorno; en local HTTP va `false` por diseño, en producción debe ser `true` (verificado por configuración, no por TLS real en esta máquina) |
| 11 | Logout invalida la sesión | `POST /logout` (formulario, como el frontend) | **PASS** — 302 a `/#comunidad`; `/me` posterior → 401 |
| 12 | Revocación administrativa | Suite HTTP (`SessionRevocationHttpTest`, PR #61) | **PASS** |
| 13 | Roles MEMBER/MODERATOR/ADMIN | Suite HTTP (cadena + servicio) | **PASS** (ADMIN en `/api/v1/admin/**`; resto según servicio) |
| 14 | Google OAuth2 sigue funcionando | Flujo configurado sin cambios; suite OAuth simulada | **PASS (simulado)** — login real interactivo no ejecutado en esta auditoría |
| 15 | CSRF tras login con Google | Mismo mecanismo cookie/header ya verificado con correo | **PASS por construcción** (mismo filtro); **BLOCKED** como prueba interactiva (requiere navegador + cuenta del propietario) |

### Cookies observadas (valores redactados)
- `SESSION`: HttpOnly, SameSite=Lax, Path=/ (Secure según entorno).
- `XSRF-TOKEN`: legible por JS a propósito (contrato SPA), Path=/.

### Pruebas adicionales
- Reset de contraseña: `reset-request` anónimo OK (200, anti-enumeración);
  el token quedó persistido (1 vigente en la base efímera de la auditoría
  previa) y el correo intentó enviarse (fallo SMTP local esperado sin
  relay). El tramo completo token→reset→revocación está cubierto por la
  suite automatizada (45/45 antes de esta corrección; ver §4).
- Logs: eventos `security-audit` sin contraseñas, tokens, cookies ni ids
  de sesión. Sin fugas detectadas en el log de la auditoría.
- Sesión de otro usuario: las cookies son opacas y ligadas a la fila JDBC;
  sin evidencia de reutilización cruzada en las pruebas.

## 4. Validación automatizada

- `./mvnw test` → **45/45 en verde** con la corrección aplicada
  (incluye la suite completa de identidad/sesiones/perfiles/votos).
- Frontend: build de producción OK (6 páginas); el bundle no contiene
  `window.prompt`; el formulario de reseteo está presente en ES y EN.

## 5. Problemas restantes / riesgos

- **[BLOCKED]** Login real con Google (navegador + cuenta del propietario)
  y entrega SMTP real contra un relay: no ejecutados en esta auditoría;
  bloquean declarar «listo para producción» en sentido absoluto.
- **[LOW]** El *gate* de verificación devuelve 403 igual que un fallo
  CSRF: al depurar en logs conviene distinguir por el cuerpo/`audit`.
- **[LOW]** Rate limiter en proceso (por instancia): con varias réplicas
  debe pasar a BD/Redis (ya documentado).
- **[INFO]** En local, `Secure=false` es correcto solo porque es HTTP;
  al desplegar con HTTPS es obligatorio `SESSION_COOKIE_SECURE=true`.

## 6. Evaluación final

**Preparación para producción: CONDICIONADA.** El flujo HTTP real de
CSRF/sesión quedó corregido y evidenciado (registro → login → sesión →
POST válido → rechazos correctos → logout). No se declara listo sin
reservas hasta completar las dos pruebas bloqueadas (Google real en
navegador y correo SMTP real) en el entorno de despliegue elegido.
