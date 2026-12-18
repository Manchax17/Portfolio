# ADR-0014 — Dirección visual pastel rosa, lavanda, malva y violeta oscuro

- **Estado:** Accepted (decisión del propietario, F01)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0010, ADR-0013, Q-009, `docs/01-ux-design/VISUAL_DIRECTION.md`

## Actualización F02-A (2026-12-17) — nombre y refinamiento

El propietario confirmó el nombre de la dirección: **Pink Noire**, refinada
hacia una estética **pastel, editorial y profesional**. Los mockups
seleccionados siguen siendo la referencia visual principal. Se mantienen las
prohibiciones: sin neón intenso, sin exceso de glow, sin glassmorphism
indiscriminado ni ruido visual. F02-A la materializó en un prototipo ejecutable
aislado (`/experiments/visual-foundation`, ver
`01-ux-design/F02A_VISUAL_FOUNDATION_REPORT.md`); los tokens siguen siendo
**preliminares** (no son el Design System de F03) hasta la revisión visual del
propietario y F03.

## Contexto

En Fase 00 la identidad visual se dejó abierta y «Pink Noire» se registró como
hipótesis exploratoria. El propietario ha seleccionado mockups de portada y
foro en tema claro y oscuro, y ha confirmado la dirección visual:

- Rosa pastel, lavanda, malva y blanco marfil en tema claro.
- Fondos oscuros con matiz violeta, rosa pastel luminoso y superficies
  diferenciadas en tema oscuro.
- Contraste controlado, tipografía limpia y detalles técnicos monoespaciados.
- Evitar estética genérica de IA, neón intenso, exceso de glow, gradientes,
  partículas o glassmorphism.
- Luz y oscuridad deben sentirse como el mismo producto, coherente entre
  portafolio y foro.

## Decisión

1. Adoptar la dirección visual descrita como decisión del propietario.
2. Usar el tema claro como editorial limpio, ligero y pastel, con texto oscuro
   y sombras sutiles; el tema oscuro con fondos violetas profundos, superficies
   diferenciadas, rosa pastel como acento y luz ambiental moderada.
3. Mantener una misma familia de tokens semánticos y componentes para portada,
   libros, experiencia de escritorio, comunidad y footer.
4. Los colores, tipografías, espaciados, radios, sombras y tokens de movimiento
   concretos son una propuesta preliminar en F01 y se validan e implementan en
   F03; no se instalan fuentes ni dependencias en F01.
5. Prohibir explícitamente como dirección visual: neón intenso, glow excesivo,
   gradientes/partículas decorativas sin propósito, glassmorphism, exceso de
   tarjetas y motivos genéricos de IA.

## Consecuencias

### Positivas

- Resuelve la ambigüedad visual (Q-009) y alinea portafolio y foro.
- Da criterios verificables para revisar tokens, componentes y assets.
- Permite que los PoCs de F02 usen una paleta y atmósfera realistas.

### Negativas / costes

- Hay que validar contraste AA de todos los pares semánticos en F03.
- Los recursos ilustrativos de los mockups (escena, fondos, iconos) requieren
  origen, licencia u obtención aprobada; no se asumen como assets listos.
- La riqueza escénica debe equilibrarse con el presupuesto de rendimiento.

### Neutrales

- Las fuentes concretas, el sistema de estilos y la implementación de tokens
  siguen pendientes de F03 (Q-011, Q-032).
- El detalle de los mockups es ilustrativo; las decisiones explícitas del
  propietario prevalecen sobre elementos accidentales.

## Alternativas consideradas

- **Mantener «Pink Noire» como dirección base:** sustituida por la dirección
  pastel confirmada.
- **Tema oscuro con neón/alta saturación:** descartado por el propietario por
  genérico y agresivo.
- **Dos identidades distintas para portafolio y foro:** descartado; deben
  compartir lenguaje y tokens.

## Referencias

- `mockups/Light_Frontpage.png`, `mockups/Night_Frontpage.png`,
  `mockups/Light_Forum.png`, `mockups/Night_Forum.png`
- [VISUAL_DIRECTION.md](../01-ux-design/VISUAL_DIRECTION.md)
- [THEME_SPECIFICATION.md](../01-ux-design/THEME_SPECIFICATION.md)
