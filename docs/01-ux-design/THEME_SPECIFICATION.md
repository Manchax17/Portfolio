# Especificación de temas

**Estado:** propuesta de arquitectura de temas y valores preliminares. Los
tokens definitivos se implementan en F03; los valores aquí son orientativos y
deben validarse con contraste real y revisión visual. Dirección confirmada en
ADR-0014.

## 1. Objetivos

- Un mismo producto en tema claro, oscuro y modo sistema.
- Tokens semánticos compartidos entre portada, libros, comunidad y contacto.
- Contraste WCAG 2.2 AA en ambos temas, incluidos estados y foco.
- Sin flash de tema incorrecto al cargar (FOUC) y persistencia de preferencia.
- Estética pastel/violeta sin neón, glow excesivo ni glassmorphism.

## 2. Modos y precedencia

| Prioridad | Fuente | Resultado |
| --- | --- | --- |
| 1 | Elección manual del usuario (claro/oscuro) persistida | Tema forzado |
| 2 | Preferencia del sistema `prefers-color-scheme` | Claro u oscuro |
| 3 | Fallback | Claro |

- Opción «Sistema» restablece el seguimiento automático.
- La persistencia usa almacenamiento local no sensible (p. ej. `localStorage`)
  solo con la preferencia; nunca datos personales ni email.
- Estrategia sin flash: script mínimo temprano en `<head>` o mecanismo
  equivalente a validar en F03; el HTML debe ser legible si el script falla.
- El tema aplica a `/` y a rutas de comunidad; no se cambia por ruta.

## 3. Tokens semánticos (propuesta preliminar)

Los nombres son propuesta; los valores son muestras de los mockups redondeadas
y sujetas a F03. No se crean archivos de tokens en F01.

### 3.1. Superficie y texto

| Token | Tema claro (propuesta) | Tema oscuro (propuesta) | Uso |
| --- | --- | --- | --- |
| `color.bg.canvas` | `#FDF4F7` | `#1B1620` | Fondo principal |
| `color.bg.surface` | `#FCEBF4` | `#261C2C` | Tarjetas, páginas, paneles |
| `color.bg.surface-elevated` | `#FFF8FB` | `#302234` | Diálogo, libro, hover elevado |
| `color.bg.subtle` | `#F3E5EE` | `#221B27` | Separadores, campos, hover suave |
| `color.text.primary` | `#2E2433` | `#F7EDF3` | Texto principal |
| `color.text.secondary` | `#63506A` | `#C9B4C4` | Metadatos, ayudas |
| `color.text.muted` | `#7A647F` | `#A78FA2` | Texto terciario (validar AA) |
| `color.text.on-accent` | `#FFFFFF` | `#2A1B2A` | Texto sobre botón primario |

### 3.2. Acento, borde y estado

| Token | Tema claro (propuesta) | Tema oscuro (propuesta) | Notas |
| --- | --- | --- | --- |
| `color.accent.primary` | `#B8326B` | `#F08AB8` | CTA, enlace, foco principal |
| `color.accent.hover` | `#A52A5F` | `#F6A6CA` | Validar contraste |
| `color.accent.soft` | `#F7D4E2` | `#543A52` | Fondos suaves/ilustración |
| `color.accent.bright` | `#E85090` | `#EDC0D2` | Decorativo/UI grande; no texto normal blanco sobre `#E85090` |
| `color.border.subtle` | `#E6D4DC` | `#4F3A4D` | Separadores decorativos; no único indicador de control |
| `color.border.strong` | `#BCA3B1` | `#7E637B` | Bordes interactivos; validar ≥3:1 |
| `color.focus.ring` | `#A52A5F` | `#F6A6CA` | Foco visible con offset/contraste |
| `color.state.success` | `#1F6B4A` | `#7BD8A8` | Con icono/texto |
| `color.state.warning` | `#7A4E00` | `#F2C46D` | Con icono/texto |
| `color.state.error` | `#A32035` | `#FF9AA8` | Con icono/texto |
| `color.state.info` | `#245B8A` | `#9CC8F0` | Con icono/texto |

Todos los pares de estado se validarán en F03; no se asume que estos valores
sean definitivos.

### 3.3. Escala y forma

- Tipografía: familias pendientes Q-032; roles display/body/mono.
- Tamaños fluidos: `12, 14, 16, 18, 20, 24, 32, 40, 56, 72, 96 px` preliminar.
- Espaciado base 4 px: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`.
- Radios: `6 / 12 / 18–24 px` (libro).
- Sombras: sutiles con tinte malva en claro; en oscuro elevación por tono y
  borde, no glow.
- Motion: tokens en [MOTION_DESIGN.md](../00-discovery/MOTION_DESIGN.md).

## 4. Contraste preliminar

Cálculos aritméticos de la propuesta (no auditoría de componentes):

| Par | Ratio | Evaluación |
| --- | --- | --- |
| `#2E2433` / `#FDF4F7` | 13.74:1 | AA/AAA texto normal |
| `#63506A` / `#FDF4F7` | 6.74:1 | AA |
| `#FFFFFF` / `#B8326B` | 5.67:1 | AA |
| `#A52A5F` / `#FDF4F7` | 6.28:1 | AA |
| `#F7EDF3` / `#1B1620` | 15.53:1 | AA/AAA |
| `#C9B4C4` / `#261C2C` | 8.41:1 | AA |
| `#F08AB8` / `#261C2C` | 7.03:1 | AA |
| `#2A1B2A` / `#F08AB8` | 7.01:1 | AA |
| `#FFFFFF` / `#E85090` | 3.51:1 | No apto texto normal |
| `#4F3A4D` / `#1B1620` | ~1.73:1 | Solo separador decorativo |

En F03 se comprobarán todos los estados reales (hover, active, disabled,
placeholder, bordes de input, foco, texto sobre atmósfera) y se ajustarán los
tokens que no cumplan. Un color nunca es el único indicador de estado.

## 5. Coherencia claro ↔ oscuro

Reglas de paridad:

- Misma jerarquía, layout y componentes; no hay secciones exclusivas de un tema.
- El acento rosa mantiene rol; en oscuro es más claro para contrastar sobre
  violeta.
- Superficies elevadas se diferencian por luminosidad/tono y borde cuando hace
  falta, sin halos.
- Ilustraciones/atmósferas: variantes o tratamiento por tokens; no duplicar
  componentes ni lógica.
- Capturas de proyectos: si son claras/oscuras, se muestran sobre superficie
  adecuada; no se recolorean capturas reales.
- El tema del foro y de la portada usan los mismos tokens base; las variantes
  específicas se justifican y documentan.

## 6. Estados y accesibilidad

| Estado | Requisito de tema |
| --- | --- |
| Default | Contraste texto/fondo AA |
| Hover | Cambio perceptible además de color si es interactivo |
| Focus | Anillo visible con contraste ≥3:1 respecto a fondo adyacente; no depender de sombra tenue |
| Active/pressed | Feedback visible |
| Disabled | Contraste suficiente para leerse o claramente identificado; no confundir con disponible |
| Error | Color + icono/texto + `aria-invalid` |
| Seleccionado | Fondo/indicador + semántica (`aria-selected`/`aria-current`) |
| Carga | Skeleton con contraste bajo pero perceptible; sin animación con reduced motion |

## 7. Tema y componentes

- Los componentes consumen tokens semánticos; prohibido hex directo en
  componentes.
- Claro/oscuro comparten nombres de token; solo cambian valores.
- El selector de tema tiene nombre accesible, estado visible y funciona por
  teclado.
- Cambio de tema sin recarga; opcional transición breve de color salvo
  `prefers-reduced-motion`.

## 8. Validación futura (F03/F18)

- [ ] Auditoría de contraste automatizada + manual en ambos temas.
- [ ] Revisión visual del propietario de portada y foro.
- [ ] Verificación de FOUC y persistencia (sistema/claro/oscuro).
- [ ] Verificación de foco, selección, disabled y errores.
- [ ] Revisión de ilustraciones/atmósfera en ambos temas y móvil.
- [ ] Coherencia con estética prohibida (sin neón/glow/glassmorphism).

## 9. Pendientes

- Familias tipográficas y licencias (Q-032).
- Valores definitivos de tokens y nombres finales (Q-011, F03).
- Tema de gráficos/SVG del generador GitHub (F15) derivado de tokens.
- Contraste sobre imágenes/atmósfera y posible uso de velos.

## 10. Referencias

- [VISUAL_DIRECTION.md](VISUAL_DIRECTION.md)
- [MOCKUP_INVENTORY.md](MOCKUP_INVENTORY.md)
- [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md)
- [ADR-0014](../adr/0014-confirmed-visual-direction.md)
