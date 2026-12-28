# ADR-0020 — Cuenta por correo + contraseña junto a Google (misma identidad)

- **Estado:** Accepted (implementado en la rama `feature/email-auth`)
- **Fecha:** 2026-12-28
- **Relacionados:** ADR-0008, ADR-0018, ADR-0019

## Contexto

El propietario quiere poder iniciar sesión también «simplemente con el
correo», con verificación y recuperación por SMTP, manteniendo Google.
La decisión ADR-0008 evitaba contraseñas propias; este ADR la matiza sin
cambiar la arquitectura de sesiones.

## Decisión

- **Segunda vía de acceso:** registro/login con correo + contraseña.
  Contraseñas solo como hash **BCrypt** (mínimo 10 caracteres). Sin JWT.
- **Verificación por correo obligatoria para publicar:** las cuentas de
  correo nacen no verificadas; pueden leer y entrar, pero
  comentar/votar/borrar devuelve 403 hasta verificar el enlace (tokens
  aleatorios de un uso, guardados hasheados SHA-256, 24 h).
- **Recuperación:** enlace por correo (30 min, un solo uso); la petición
  es segura ante enumeración (siempre 200).
- **Misma cuenta, dos puertas:** si Google afirma un email ya verificado
  que coincide con una cuenta de correo verificada, se entra en esa
  cuenta (no se duplica). Nunca al revés sin verificación.
- **SMTP por entorno:** `MAIL_*` (host/puerto/usuario/clave/STARTTLS);
  sin host configurado el envío se registra en log (desarrollo/tests con
  un buzón falso que captura los mensajes).
- **Sesión idéntica:** el login por correo rota el id (anti-fijación) y
  usa la misma cookie/sesión JDBC que Google.

## Consecuencias

### Positivas

- Acceso sin depender de Google; listo para desplegar con SMTP real.
- La superficie de riesgo queda acotada: hash BCrypt, tokens hasheados
  de un uso, respuestas anti-enumeración y gate de publicación.

### Negativas / costes

- Superficie nueva a mantener (reseteos, abuso de registro, entregabilidad
  del correo según el proveedor SMTP elegido en despliegue).
- Requiere un proveedor SMTP real en producción (p. ej. SES); en local
  los enlaces solo se ven en el log/buzones de prueba.

## Alternativas consideradas

- **Código por correo sin contraseña (OTP):** menos superficie, pero el
  propietario pidió contraseña con verificación/reset completos.
- **Blue/Green de identidad separada:** duplicaría cuentas por persona.

## Referencias

- `docs/architecture/SESSION_MANAGEMENT.md`
- `docs/security/SECURITY_CONTROLS.md`
- `docs/01-ux-design/accessories/FORUM_BACKEND.md`
