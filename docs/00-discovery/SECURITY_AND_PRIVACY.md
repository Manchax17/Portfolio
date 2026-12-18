# Seguridad y privacidad

> Documento de modelado de amenazas y controles previstos. **Fase 00 no
> implementa autenticación, foro, infraestructura ni controles en ejecución.**
> Las decisiones pendientes están en [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## 1. Principios

1. **Seguridad por diseño.** Controles integrados en arquitectura y requisitos.
2. **Defensa en profundidad.** Validación en varias capas.
3. **Mínimo privilegio.** Roles, tokens y permisos acotados.
4. **No confiar en el cliente.** Toda autorización se verifica en servidor.
5. **UGC no confiable.** Sanitización y encoding por defecto.
6. **Privacidad y minimización.** Solo datos necesarios, retención definida.
7. **Secretos fuera del repositorio.** Gestión por entorno/gestor.
8. **Trazabilidad.** Auditoría de acciones sensibles.
9. **Dependencias vigiladas.** Escaneo y actualización controlada.
10. **Fallo seguro.** Ante error, no exponer detalles ni datos.

## 2. Activos

- Contenido profesional y reputación del propietario.
- Cuentas de usuario, sesiones y tokens.
- Contenido del foro (posts, comentarios, reportes).
- Base de datos PostgreSQL y backups.
- Secretos: DB, OAuth2 client secret, tokens de despliegue, token de GitHub.
- **Dirección de email destino del contacto** y credenciales/configuración del
  proveedor o endpoint de contacto (ADR-0015).
- Repositorio y pipeline CI/CD.
- Repositorio de perfil y SVG publicados.
- Logs y datos de auditoría.

## 3. Actores

| Actor | Confianza | Capacidades |
| --- | --- | --- |
| Visitante | Baja | Leer contenido público |
| Miembro | Media (autenticado) | Crear/editar su contenido, reportar |
| Moderador | Alta acotada | Ocultar/restaurar, revisar reportes |
| Administrador | Alta | Gestionar usuarios/roles/configuración |
| Atacante externo | Ninguna | XSS, CSRF, fuerza bruta, spam, DDoS |
| Bot automatizado | Ninguna | Registro masivo, scraping, spam |
| Proveedor/terceros | Variable | OAuth2, hosting, CDN |
| CI/CD | Alta | Build, deploy, generación SVG |

## 4. Límites de confianza

1. Navegador ↔ Netlify/CDN (HTTPS).
2. Navegador ↔ proxy/backend `/api` (HTTPS, cookies, CSRF).
3. Backend ↔ PostgreSQL (red privada, credenciales).
4. Backend ↔ proveedor OAuth2/OIDC (HTTPS, state/nonce).
5. Backend ↔ GitHub API (solo si se consultan estadísticas).
6. CI/CD ↔ GitHub/Netlify/hosting (secretos, permisos mínimos).
7. CI/CD ↔ repositorio de perfil (escritura limitada).

## 5. Modelo de amenazas (resumen)

| ID | Amenaza | Vector | Impacto | Controles |
| --- | --- | --- | --- | --- |
| T-01 | XSS almacenado/reflejado | Markdown/HTML de usuario, parámetros | Robo de sesión, contenido malicioso | Sanitización allowlist, encoding, CSP, sin `innerHTML` no confiable |
| T-02 | CSRF | Formularios/API mutante con cookie | Acciones no deseadas | CSRF tokens, SameSite, verificación de Origin |
| T-03 | SQL injection | Entradas en consultas | Lectura/escritura DB | JPA/consultas parametrizadas, validación, allowlist de orden |
| T-04 | IDOR/BOLA | IDs de posts/comentarios/usuarios | Acceso/modificación no autorizada | Autorización por recurso en servidor, pruebas |
| T-05 | Escalada de privilegios | Manipulación de rol/endpoint admin | Control administrativo | Roles en servidor, endpoints admin protegidos, auditoría |
| T-06 | Secuestro de sesión | Cookies inseguras, XSS, fijación | Suplantación | HttpOnly/Secure/SameSite, rotación, revocación, CSP |
| T-07 | Fuerza bruta/credential stuffing | Login, OAuth callback | Acceso a cuentas | Rate limiting, bloqueo progresivo, OAuth2, monitoreo |
| T-08 | Spam/bots | Registro, posts, comentarios | Contenido basura, coste | Rate limiting, límites cuentas nuevas, detección duplicados, moderación |
| T-09 | DDoS/abuso de recursos | Tráfico masivo, búsquedas costosas | Indisponibilidad | Límites de tamaño, rate limiting, CDN, timeouts, límites de hosting |
| T-10 | SSRF | URLs externas procesadas por servidor | Acceso a red interna | Evitar fetch de URLs de usuario; allowlist si es imprescindible |
| T-11 | Cadena de suministro | Dependencias/actions comprometidas | Ejecución maliciosa | Versiones fijadas, lockfiles, escaneo, actions por SHA, revisión |
| T-12 | Fuga de secretos | Repo, logs, variables | Acceso a servicios | `.gitignore`, secret scanning, gestor de secretos, rotación |
| T-13 | Clickjacking | Iframe del sitio | Interacción engañosa | `frame-ancestors`, `X-Frame-Options` |
| T-14 | Open redirect | Parámetros `next`/`redirect` | Phishing | Allowlist de destinos relativos |
| T-15 | Exposición de backups | Backup accesible | Fuga de datos | Cifrado, acceso restringido, no en Git |
| T-16 | Borrado/privacidad incompletos | Eliminación de cuenta | Incumplimiento/daño | Export/delete, anonimización, retención, backups |
| T-17 | Logs con PII/secretos | Logging excesivo | Fuga | Redacción, niveles, retención |
| T-18 | Contenido malicioso en SVG | Generador con datos no escapados | XSS en GitHub | Escapado, sin JS/recursos externos, validación |
| T-19 | CSRF/SSRF vía OAuth callback | Parámetros manipulados | Cuenta equivocada | state/nonce/PKCE, redirect URI exacta |
| T-20 | Denegación por migración/backup | Error operativo | Pérdida de datos | Backups, restore probado, expand-contract |
| T-21 | Exposición del email destino | HTML/JS/JSON, `mailto:`, metadatos, assets, variables públicas, código publicado | Spam, phishing, pérdida de privacidad | Endpoint opaco de proveedor/backend, secreto server-side, sin ofuscación cliente, auditoría de artefactos/red/repo (ADR-0015) |
| T-22 | Abuso del formulario de contacto | Bots, spam, envíos masivos, payloads maliciosos | Coste, spam al propietario, indisponibilidad | Honeypot, rate limiting, validación server-side, límites de tamaño, sanitización, estados seguros y proveedor con controles |

## 6. Controles por capa

### 6.1. Frontend

- HTML semántico, sin `dangerouslySetInnerHTML` ni inserción de HTML no
  confiable.
- CSP estricta (sin `unsafe-inline`/`unsafe-eval` si es posible).
- Cabeceras de seguridad en Netlify.
- Sin tokens en `localStorage`/`sessionStorage`; cookies gestionadas por el
  navegador.
- Formularios con CSRF cuando existan.
- Validación de cliente como UX, nunca como control de seguridad.
- Dependencias mínimas y auditadas.
- Enlaces externos con `rel="noopener noreferrer"`.
- **Contacto:** la dirección destino nunca se incluye en HTML, JS, JSON,
  metadatos, assets, variables públicas ni código fuente publicado. Prohibidos
  `mailto:` y cualquier ofuscación Base64/CSS/JS. Solo un endpoint opaco de
  proveedor o backend.

### 6.2. Backend / API

- Spring Security activo por defecto; rutas públicas explícitas.
- Validación con Bean Validation; límites de tamaño y tipo.
- Errores genéricos al cliente; detalles solo en logs.
- Autorización en capa de aplicación/servicio.
- Consultas parametrizadas; sin concatenación SQL.
- Serialización JSON controlada (no exponer entidades JPA directamente).
- Rate limiting en auth, escritura y búsqueda.
- Timeouts y límites de conexión a DB.
- Cabeceras de seguridad también en API.
- Actuator limitado; no exponer `/env`, `/heapdump`, etc. públicamente.

### 6.3. Autenticación y sesión (F11)

- OAuth2/OIDC con `state`, `nonce` y PKCE según proveedor.
- Redirect URI exacta y registrada.
- Cuenta vinculada por `(provider, subject)`; email verificado según proveedor.
- Sesión de servidor con ID aleatorio; cookie `HttpOnly`, `Secure`,
  `SameSite=Lax` (o `Strict` si la UX lo permite).
- Rotación de ID de sesión tras login.
- Expiración por inactividad y absoluta; logout revoca sesión.
- Suspensión/eliminación revoca sesiones.
- Sin JWT en almacenamiento web.

### 6.4. Base de datos

- Credenciales por entorno; usuario de aplicación con privilegios mínimos.
- Sin acceso público a PostgreSQL.
- Backups cifrados.
- Restricciones de integridad y validaciones.
- Migraciones revisadas; sin `ddl-auto=update` en producción.
- Auditoría append-only desde la aplicación.

### 6.5. Infraestructura y CI/CD

- HTTPS obligatorio; HSTS.
- Firewall/security groups; solo puertos necesarios.
- Secretos en gestor/entorno; rotación.
- Imágenes Docker mínimas, usuario no root, sin secretos en capas.
- Actions pineadas por SHA; permisos mínimos.
- Protección de rama principal; revisión obligatoria.
- Escaneo de dependencias, secretos e imágenes.
- Logs sin secretos; acceso restringido.
- Alertas de salud y facturación.

## 7. Cabeceras de seguridad propuestas

- `Content-Security-Policy`: `default-src 'self'`; ajustar para estilos/scripts
  de Astro; sin dominios innecesarios; `frame-ancestors 'none'`.
- `Strict-Transport-Security`: `max-age=31536000; includeSubDomains` (tras
  validar).
- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy`: deshabilitar cámara, micrófono, geolocalización.
- `Cross-Origin-Opener-Policy` / `Cross-Origin-Resource-Policy` evaluar.
- Sin `X-Powered-By` ni versiones expuestas.

## 8. Protección de contenido generado por usuarios

- Markdown con allowlist (encabezados, listas, código, enlaces, énfasis,
  blockquotes, tablas si se aprueba).
- Prohibido HTML crudo, `script`, `iframe`, `style`, eventos inline,
  `javascript:` y `data:`.
- Sanitización en servidor y render seguro; no confiar en el cliente.
- Enlaces externos con `rel="noopener noreferrer nofollow ugc"` cuando aplique.
- Límites de longitud y número de enlaces.
- Moderación y reportes.

## 9. Antispam y abuso

- Rate limiting por IP y usuario en login, posts, comentarios, reportes,
  búsqueda.
- Límites para cuentas nuevas; periodo de confianza.
- Detección de duplicados por hash normalizado.
- Bloqueo de contenido repetido o enlaces sospechosos.
- Cola de moderación.
- Sin CAPTCHA inicial; añadir solo si hay abuso, evaluando accesibilidad y
  privacidad.
- No usar servicios BaaS de moderación sin autorización.

## 10. Gestión de secretos

- `.env` ignorado; `.env.example` sin valores reales.
- Secretos en GitHub Environments, Netlify y proveedor de hosting.
- La dirección destino del contacto se configura únicamente como secreto del
  servidor/proveedor; nunca como variable `PUBLIC_*`, valor embebido en build,
  JSON de contenido, asset, metadato o comentario de código.
- Rotación documentada; revocación inmediata ante sospecha. La rotación del
  email destino no debe requerir cambios en el cliente.
- Escaneo de secretos en CI (gitleaks/TruffleHog o similar, a decidir).
- Nunca imprimir secretos en logs ni en errores.

## 10.1. Contacto seguro en footer (ADR-0015)

- El footer incluye un formulario compacto/diálogo equivalente, sin sección
  extensa `/contact`.
- El proveedor se decide en Q-014 entre Netlify Forms y endpoint propio Spring
  Boot. Ninguna alternativa puede exponer la dirección destino.
- Validación de campos en servidor/proveedor, límites de longitud, honeypot,
  rate limiting y controles antispam.
- Mensajes de carga/confirmación/error accesibles; errores sin detalles internos
  ni datos sensibles.
- Aviso de privacidad, minimización de datos y retención definida antes de
  producción.
- El contacto es independiente de la disponibilidad del foro. Si falla, el
  contenido profesional y la navegación siguen operativos.
- En F10/F17/F18 se auditan HTML, JS, JSON, red, repositorio, assets y variables
  públicas para verificar ausencia del email destino y de `mailto:`.

## 11. Privacidad

### 11.1. Datos tratados (previstos)

- Identidad: proveedor OAuth, subject, email (si se comparte), username,
  display name, avatar, bio.
- Contenido: posts, comentarios, reacciones, reportes.
- Contacto: nombre/identificador de contacto, email del remitente, mensaje y
  metadatos técnicos mínimos según proveedor. El email **destino** no es
  contenido público.
- Técnicos: sesión, IP hash, user agent, timestamps.
- Sin datos sensibles (salud, financieros, etc.) solicitados.

### 11.2. Derechos y controles

- Acceso y exportación de datos.
- Rectificación de perfil.
- Eliminación de cuenta con anonimización/borrado según política.
- Información sobre cookies y tratamiento.
- Base legal y textos legales a definir con el propietario.
- Sin venta de datos ni publicidad de terceros.

### 11.3. Cookies

- Esenciales: sesión y CSRF.
- Preferencias: tema/ambiente en `localStorage` (no cookies).
- Analítica solo si se aprueba y con consentimiento si aplica.
- Sin cookies de terceros en el MVP.

## 12. Respuesta a incidentes

1. Detectar y clasificar (alerta, reporte, auditoría).
2. Contener (revocar sesiones/tokens, aislar servicio).
3. Erradicar y corregir.
4. Recuperar desde backup si es necesario.
5. Documentar línea temporal y lecciones.
6. Notificar si corresponde legalmente.
7. Rotar secretos afectados.

Responsable inicial: propietario del proyecto. Runbook detallado en F17.

## 13. Pruebas de seguridad

- Revisión de dependencias (`npm audit`, OWASP Dependency-Check/Trivy).
- Escaneo de secretos.
- Pruebas de autorización (IDOR, roles).
- Pruebas de XSS/SQLi/CSRF en endpoints de comunidad.
- Escaneo de cabeceras (securityheaders.com o similar).
- ZAP baseline/DAST en staging (F18).
- Revisión manual del modelo de amenazas.
- Pruebas de rate limiting.

## 14. Fases

| Fase | Controles |
| --- | --- |
| F00 | Modelo de amenazas, requisitos, política de no secretos |
| F04 | CI seguro, escaneo de dependencias/secretos, `.env.example` |
| F10 | Seguridad base de API, Actuator limitado, validación, contacto seguro según Q-014 |
| F11 | OAuth2/OIDC, sesiones, CSRF, roles |
| F12 | Sanitización UGC, rate limiting, autorización |
| F13 | Moderación, auditoría, privacidad |
| F17 | TLS, cabeceras, backups, secretos, runbook, auditoría de email no expuesto |
| F18 | Auditoría integral, pruebas de penetración básicas y verificación final de contacto |

## 15. Decisiones pendientes

- Proveedor OAuth2/OIDC.
- Sesiones: Spring Session JDBC vs tabla propia.
- CSP exacta compatible con Astro y estilos.
- Herramienta de rate limiting (memoria/DB/Redis futuro).
- Sanitizador Markdown y allowlist.
- Política de retención legal.
- Analítica y consentimiento.
- Herramientas de escaneo y alertas.
- Necesidad de CAPTCHA.
- Gestión de incidentes y contacto de seguridad.
- Proveedor de contacto (Netlify Forms vs endpoint propio Spring Boot, Q-014).
- Retención y textos de privacidad específicos para mensajes de contacto.
