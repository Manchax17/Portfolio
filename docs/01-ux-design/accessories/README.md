# Accessories — Plan modular de accesorios de escritorio (A00)

> Índice de continuidad de la nueva fase. Un agente con pocos tokens lee esto, el módulo asignado y `.local/HANDOFF.md`. La fase visual anterior (motion, M00–M06) está aprobada/planificada en `docs/01-ux-design/motion/`; esta fase es independiente y no la modifica.

## Ubicación propuesta (decisión a confirmar por el propietario)
**Recomendada: dentro de la sección Sobre mí (`#sobre-mi`), tras el escritorio interactivo** (`.pn-desktop`), como extensión suya. Así las cuatro secciones navegables (01 Portada, 02 Sobre mí, 03 Proyectos, 04 Tecnologías) quedan intactas: el navegador lateral, sus marcadores proporcionales y la numeración editorial no cambian. La alternativa —un bloque hermano entre `PortfolioDesktop` y `Books`— crearía una franja sin sección propia y obligaría a decidir su semántica; se descarta salvo petición expresa.

## Componentes
| ID | Doc | Estado |
|---|---|---|
| A00 | [Documentación y diseño](A00_DOCUMENTATION.md) | Este documento |
| A01 | [Contenedor DesktopAccessories](A01_CONTAINER.md) | Planificado |
| A02 | [Mascota Virtual](A02_VIRTUAL_PET.md) | Planificado (dep. A01) |
| A03 | [Motor de Audio 8 Bits](A03_AUDIO_8BIT.md) | Planificado (dep. A02) |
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
- `VirtualPet.astro` + `pet.ts` (estado `vf-pet`, decay por timestamps, sprites SVG propios) y `pet-sound.ts` (Web Audio, off por defecto).
- `DiscPlayer.astro` (disco CSS/SVG, controles, progreso simulado; sin audio jamás).
- Preferencias en el panel existente (categoría Accesorios): claves `vf-pet-visible` / `vf-disc-visible` (default on, a confirmar) y `vf-pet-sound` (default off), incluidas en el reset vía `PREFERENCE_KEYS`.
- Sin dependencias, sin servicios externos, sin backend; JS solo para interacción/estado (nada por frame).

## Decisiones pendientes del propietario
1. Ubicación: ¿dentro de `#sobre-mi` tras el escritorio (recomendado) o franja entre secciones?
2. Nombre por defecto de la mascota y si es editable in-page (A02).
3. Umbral de «descanso» por ausencia (propuesta: ≥7 días) y valores de decaimiento.
4. Nombres/diseños de los 3 discos (propuestas genéricas hasta aprobación; nada de artistas reales).
5. Defaults de visibilidad (propuesta: ambos visibles, sonidos off).
6. ¿Se versiona la evidencia visual de esta fase o queda local como en fases previas?

## Exclusiones vigentes
Sin tocar libros, escritorio interactivo, Sakura, typewriter, navegador (salvo su coexistencia) ni el diseño aprobado; sin M05-rework, foro, backend ni D01; sin implementar nada durante A00.
