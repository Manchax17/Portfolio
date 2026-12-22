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
| A03 | [Motor de Audio 8 Bits](A03_AUDIO_8BIT.md) | Integrado (PR #26); escucha real confirmada por el propietario |
| A04 | [Reproductor de Discos](A04_DISC_PLAYER.md) | Implementado; pendiente revisión del propietario (dep. A01) |
| W00 | [Arquitectura del escritorio virtual](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md) + [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md) | Documentado; pendiente revisión del propietario |
| W01–W04 | Virtual Desktop (componente, gestor, VFS y terminal) | Integrados hasta W04; ver módulos `W0N_*.md` |
| W05 | [Explorador, visor y fastfetch](W05_APPS.md) | Candidato en curso; revisión visual y funcional pendiente |
| W05–W07 | Explorador/visor/fastfetch, escritorio profesional, escritorio de accesorios | Integrados (ver módulos `W0N_*.md`) |
| W09 | [Correcciones de experiencia](W09_DESKTOP_EXPERIENCE_CORRECTIONS.md) | Implementado en esta rama; pendiente revisión visual |
| W10 | [Workspace escribible](W10_WRITABLE_WORKSPACE.md) | Planificado (tras C05); no implementar todavía |
| A07 | [Reproductor funcional](A07_FUNCTIONAL_DISC_PLAYER.md) | Planificado (tras C05); no implementar todavía |
| W08 | Preferencias y perspectivas | Planificado (A05/W08); ver [roadmap](ACCESSORIES_ROADMAP.md) |
| C00 | [Arquitectura Pink Noir Codec](C00_CODEC_ARCHITECTURE.md) | Planificado; pendiente revisión y retratos aprobados del propietario |
| C01–C05 | Codec Communication (interfaz→retratos→diálogos→audio→Hero) | Comprometidos, sin iniciar; módulos `C0N_*.md` creados |
| A05 | [Integración de Preferencias](A05_PREFERENCES.md) | Planificado; ahora A05/W08 con perspectivas (dep. A02+A04+W) |
| A06 | [Validación Integral](A06_INTEGRATED_VALIDATION.md) | Planificado; ahora A06/M06 (dep. A01–A05+W+C) |

## Grafo y orden recomendado
```
A00 → A01 ─→ A02 → A03 ─┐
          └→ A04 ───────┴→ A05 → A06
```
Orden vigente: **A01 → … → W00–W07 (Virtual Desktop) → C00/C01 (Codec) → W09 (correcciones, antes de C02) → C02/C03 (Codec; C04/C05 pendientes) → DTE00–DTE06 (Pink Noir Desktop OS unificado) → W10 + A07 (planificados) → A05/W08 (preferencias) → A06/M06 (validación integral)**. Detalle, perspectivas, defaults y despliegue futuro en [ACCESSORIES_ROADMAP.md](ACCESSORIES_ROADMAP.md). La evolución DTE se planifica en [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md) + [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md).

## Arquitectura propuesta
- `DesktopAccessories.astro` (contenedor, layout responsive, `data-reveal="body"` de M05) dentro de `#sobre-mi`.
- `VirtualPet.astro` + `pet.ts` (estado `vf-pet`, decay por timestamps, sprites SVG propios) y `audio.ts` (motor compartido y adaptador de Bit, activado por defecto).
- `DiscPlayer.astro` + `disc-player.ts` (disco CSS iridiscente, controles, progreso simulado interactivo y persistencia segura de selección/posición, siempre con arranque en pausa; sin música jamás, solo blips de control vía `audio.ts` categoría `disc`). Estado separado de la vista para reutilizarlo en W07.
- Preferencias en el panel existente: audio global, Bit y reproductor activados por defecto, volumen inicial 25%, persistencia y reset; los valores guardados prevalecen y no hay reproducción sin interacción válida. A05/W08 consolida visibilidad de mascota/reproductor (por defecto visibles), controles rápidos locales y cambio de perspectiva sobre la misma infraestructura, sin duplicar controles de audio. Defaults completos y controles rápidos aprobados: ver roadmap §Datos predeterminados.
- Sin dependencias, sin servicios externos, sin backend; JS solo para interacción/estado (nada por frame).

## Decisiones aprobadas (2026-12-19)
Ubicación dentro de `#sobre-mi` tras el escritorio ✔ · Mascota **Bit**, nombre editable ✔ · Descanso a los **7 días**, sin muerte ✔ · Decay inicial A02: hambre −1/6h, felicidad −1/12h, limpieza −1/24h ✔ · Mascota y reproductor visibles por defecto, sonidos activados por defecto (25%) ✔ · Discos A04: Pink Horizon, Midnight Terminal, Sakura Memories, Noir Desktop ✔ · Evidencias locales ✔ · Reproductor sin audio real ni autoplay ✔.

## Exclusiones vigentes
Sin tocar libros, escritorio interactivo, Sakura, typewriter, navegador (salvo su coexistencia) ni el diseño aprobado; sin M05-rework, foro, backend ni D01; sin implementar nada durante A00.
