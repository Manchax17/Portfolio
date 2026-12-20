# Accessories — Plan modular de accesorios de escritorio (A00)

> Índice de continuidad de la nueva fase. Un agente con pocos tokens lee esto, el módulo asignado y `.local/HANDOFF.md`. La fase visual anterior (motion, M00–M06) está aprobada/planificada en `docs/01-ux-design/motion/`; esta fase es independiente y no la modifica.

## Ubicación propuesta (decisión a confirmar por el propietario)
**Recomendada: dentro de la sección Sobre mí (`#sobre-mi`), tras el escritorio interactivo** (`.pn-desktop`), como extensión suya. Así las cuatro secciones navegables (01 Portada, 02 Sobre mí, 03 Proyectos, 04 Tecnologías) quedan intactas: el navegador lateral, sus marcadores proporcionales y la numeración editorial no cambian. La alternativa —un bloque hermano entre `PortfolioDesktop` y `Books`— crearía una franja sin sección propia y obligaría a decidir su semántica; se descarta salvo petición expresa.

## Componentes
| ID | Doc | Estado |
|---|---|---|
| A00 | [Documentación y diseño](A00_DOCUMENTATION.md) | Este documento |
| A01 | [Contenedor DesktopAccessories](A01_CONTAINER.md) | Implementado (pendiente revisión) |
| A02 | [Mascota Virtual](A02_VIRTUAL_PET.md) | Implementado (pendiente revisión) |
| A03 | [Motor de Audio 8 Bits](A03_AUDIO_8BIT.md) | Implementado; pendiente revisión del propietario y escucha real (dep. A02) |
| A04 | [Reproductor de Discos](A04_DISC_PLAYER.md) | Planificado (dep. A01) |
| A05 | [Integración de Preferencias](A05_PREFERENCES.md) | Planificado (dep. A02+A04) |
| A06 | [Validación Integral](A06_INTEGRATED_VALIDATION.md) | Planificado (dep. A01–A05) |

## Grafo y orden recomendado
```
A00 → A01 ─→ A02 → A03 ─┐
          └→ A04 ───────┴→ A05 → A06
```
Orden: **A01 → A02 → A03 → A04 → A05 → A06**. A04 es independiente de A02/A03 y puede ir antes si se prefiere.

## Arquitectura propuesta
- `DesktopAccessories.astro` (contenedor, layout responsive, `data-reveal="body"` de M05) dentro de `#sobre-mi`.
- `VirtualPet.astro` + `pet.ts` (estado `vf-pet`, decay por timestamps, sprites SVG propios) y `audio.ts` (motor compartido y adaptador de Bit, activado por defecto).
- `DiscPlayer.astro` (disco CSS/SVG, controles, progreso simulado; sin audio jamás).
- Preferencias en el panel existente: A03 adelanta audio global y sonidos de Bit activados, volumen inicial 25%, persistencia y reset; los valores guardados prevalecen y no hay reproducción sin interacción válida. A05 mantiene la visibilidad de mascota/reproductor (por defecto visibles), sin duplicar controles de audio.
- Sin dependencias, sin servicios externos, sin backend; JS solo para interacción/estado (nada por frame).

## Decisiones aprobadas (2026-12-19)
Ubicación dentro de `#sobre-mi` tras el escritorio ✔ · Mascota **Bit**, nombre editable ✔ · Descanso a los **7 días**, sin muerte ✔ · Decay inicial A02: hambre −1/6h, felicidad −1/12h, limpieza −1/24h ✔ · Mascota y reproductor visibles por defecto, sonidos activados por defecto (25%) ✔ · Discos A04: Pink Horizon, Midnight Terminal, Sakura Memories, Noir Desktop ✔ · Evidencias locales ✔ · Reproductor sin audio real ni autoplay ✔.

## Exclusiones vigentes
Sin tocar libros, escritorio interactivo, Sakura, typewriter, navegador (salvo su coexistencia) ni el diseño aprobado; sin M05-rework, foro, backend ni D01; sin implementar nada durante A00.
