# ADR-0015 — Contacto en footer con email destino no expuesto

- **Estado:** Accepted (requisito confirmado por el propietario); proveedor de
  implementación pendiente (Q-014)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0007, ADR-0013, FR-CONTACT-001…003, NFR-SEC-008, Q-014

## Contexto

La visión inicial proponía una ruta `/contact` y un formulario o enlaces
`mailto:` como opción del MVP. El propietario ha confirmado:

- El contacto se integra en el footer de la página única y del foro, sin una
  sección extensa independiente.
- El footer incluye identidad, enlaces de navegación, GitHub, LinkedIn, acceso
  a contacto por email y enlaces legales cuando aplique, además de un formulario
  compacto, diálogo o equivalente.
- **Requisito obligatorio de privacidad:** el email destino nunca debe
  exponerse en HTML, JavaScript, JSON público, `mailto:`, metadatos, assets,
  variables de entorno públicas ni código fuente publicado. La ofuscación con
  Base64, CSS o JavaScript no es suficiente.
- El proveedor debe evaluarse entre Netlify Forms y un endpoint propio en
  Spring Boot, con antispam, honeypot, rate limiting, validación, privacidad,
  accesibilidad, estados de carga/confirmación/error y disponibilidad
  independiente del foro.

## Decisión

1. Integrar el acceso y el canal de contacto en el footer.
2. Tratar la dirección de email destino como secreto de servidor/proveedor:
   nunca en el cliente, repositorio, artefactos estáticos, JSON público,
   metadatos ni variables `PUBLIC_*`.
3. Prohibir `mailto:` y cualquier enlace que revele la dirección.
4. No elegir el proveedor en esta ADR: Netlify Forms y endpoint propio Spring
   Boot son las alternativas a evaluar y comparar en F02/F03/F10, con decisión
   del propietario en Q-014.
5. Cualquier implementación debe cumplir validación, accesibilidad, estados de
   carga/éxito/error, antispam y disponibilidad independiente del foro, además
   de no bloquear el contenido profesional si falla.

## Consecuencias

### Positivas

- Reduce la exposición de la dirección a scraping y spam.
- Mantiene una experiencia de contacto compacta y coherente con el producto.
- Permite comparar proveedor gestionado frente a backend propio sin comprometer
  la arquitectura.

### Negativas / costes

- Sin proveedor decidido no se puede cerrar la implementación de contacto.
- Un endpoint propio requiere JDK/dependencias y controles antispam/rate
  limiting; Netlify Forms añade dependencia del proveedor y debe verificarse
  privacidad y accesibilidad.
- Hay que auditar el HTML/JS/JSON/red publicados para garantizar la ausencia de
  la dirección.

### Neutrales

- La dirección podrá configurarse como secreto de entorno/notificación según
  el proveedor elegido; su rotación será posible sin tocar el cliente.

## Alternativas consideradas

- **`mailto:` o enlace directo:** inadmisible; expone la dirección.
- **Ofuscación Base64/JS/CSS:** insuficiente; la dirección sigue presente en el
  cliente y es extraíble.
- **Sección `/contact` extensa:** descartada; el propietario prefiere contacto
  integrado en footer.

## Referencias

- [REQUIREMENTS.md](../00-discovery/REQUIREMENTS.md) sección 3.12
- [SECURITY_AND_PRIVACY.md](../00-discovery/SECURITY_AND_PRIVACY.md)
- [OPEN_QUESTIONS.md](../00-discovery/OPEN_QUESTIONS.md) Q-014
- [VIEW_SPECIFICATIONS.md](../01-ux-design/VIEW_SPECIFICATIONS.md)
- [PHASE_02_HANDOFF.md](../01-ux-design/PHASE_02_HANDOFF.md)
