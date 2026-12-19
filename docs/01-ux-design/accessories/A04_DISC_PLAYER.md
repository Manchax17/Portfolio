# A04 — Reproductor de Discos

**Estado:** Planificado (sin implementar). **Módulo:** A04. **Objetivo:** Reproductor visual iridiscente sin audio real: discos intercambiables, controles y progreso simulado accesibles.

## Dependencias
- A01 (contenedor). Independiente de A02/A03.

## Alcance
- Disco CSS (conic-gradient iridiscente + surcos radial-gradient + etiqueta central) girando solo en estado visual `playing`.
- 3 diseños de disco configurables (datos en el componente; nombres provisionales hasta aprobación).
- Controles: anterior, siguiente, play/pausa **visual** (`aria-pressed`), ecualizador decorativo animado solo en playing.
- Barra de progreso simulada con tiempos `m:ss` falsos por disco; al llegar al final ⇒ siguiente disco (sin autoplay de *audio*, inexistente).
- Región rotulada como visual: nombre accesible ES/EN tipo «Reproductor visual (sin sonido)» y `role=progressbar` con valores simulados.

## Exclusiones
No reproducir música real ni simularla engañosamente; sin autoplay al cargar; sin archivos de audio ni servicios externos; no persistir posición de reproducción en esta fase.

## Archivos afectados (probables; verificar antes de editar)
- Nuevos `DiscPlayer.astro` (+ lógica en su `<script>` o `disc-player.ts`).
- Dentro de `DesktopAccessories.astro` (A01).
- `copy.ts`: claves ES/EN de controles y del rótulo visual.

## Requisitos funcionales
- Intervalo de progreso solo mientras `playing` y pestaña visible (250ms); pausa congela tiempo y giro.
- Reduced-motion: sin giro ni ecualizador animado; el estado playing se representa solo por `aria-pressed`/progreso textual.
- Botones ≥44px en móvil; foco visible.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Cero red: todo CSS/SVG local; disco con `transform: rotate` únicamente.

## Criterios de aceptación verificables
- [ ] Play visual gira el disco y mueve ecualizador/progreso; pausa lo congela todo.
- [ ] Anterior/siguiente cambian diseño y reinician progreso simulado.
- [ ] Al terminar un disco simulado, avanza solo al siguiente **sin sonido**.
- [ ] Reduced-motion: sin giro/ecualizador, controles funcionales.
- [ ] Sin JS: discos y controles visibles; estado inicial `paused` declarado en el rótulo accesible.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Sin suite frontend: validación CDP cuando aplique.
- CDP: comprobar `aria-pressed`, progreso y rotación computada antes/después de play.

## Riesgos
Que parezca un reproductor real y genere expectativa de audio → rótulo accesible y copy «visual» explícitos. Imitar carátulas reales → diseños abstractos propios.

## Estrategia Git
Rama `feature/a04-disc-player` desde `develop` actualizado (con PR #22 integrada si aún está abierta: apilar o esperar su fusión); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Maquetar un disco con giro/progreso y los 3 diseños; controles completos en la misma pasada.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
