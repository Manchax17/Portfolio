# M03 — Hero Typewriter

**Estado:** Implementado en `feature/m03-hero-typewriter` (pendiente solo comprobación con lector de pantalla real). **Módulo:** M03. **Objetivo:** Escritura progresiva del nombre «Diego Alejandro Contreras» en el hero, conservando la composición aprobada.

**Entrega M03:** solo `PortfolioHero.astro`. El `<h1 data-typewriter aria-label="Diego Alejandro Contreras.">` conserva el nombre completo en el HTML; los dos spans visuales van `aria-hidden="true"` (una única lectura accesible vía `aria-label`). Script mínimo (70 ms/carácter, 260 ms entre líneas, una sola ejecución con guarda `data-done`, sin reinicio por tema/scroll) que reutiliza `prefersReducedMotion()` de M01, escucha cambios a reduced-motion para finalizar al instante, y retira el cursor `currentColor` al terminar. Sin JS o con reduced-motion el nombre completo ya viene renderizado. Durante la escritura, `.is-typing` reserva `min-height: 1.08em` en ambas líneas (sin CLS). Ojo: el CSS del cursor usa `:global(.tw-cursor)` porque el elemento se crea en runtime y no lleva el atributo de scope de Astro.

## Dependencias
- M01 (tokens/cursor). Independiente de M02/M04.

## Alcance
- Nombre completo en HTML semántico; reserva del espacio final (sin CLS); cursor discreto y temporal.
- Sin reinicio al cambiar tema ni al hacer scroll entre secciones; una sola ejecución al montar.
- Compatible ES/EN (el nombre no cambia) y todos los tamaños.

## Exclusiones
No cambiar fotografía, tipografía, tamaños, colores ni composición; no duplicar texto para lectores de pantalla.

## Archivos afectados (probables; verificar antes de editar)
- `frontend/src/components/portfolio/PortfolioHero.astro` (`<h1>` líneas 21 y CSS 54–62: dos `span`, `nameFirst`/`nameLast`) y, si aplica, script mínimo junto a ese componente.

## Requisitos funcionales
- Sin JS o con reduced-motion: nombre completo visible de inmediato (progressive enhancement).
- Lectores de pantalla leen el nombre completo una vez: texto final en el DOM accesible, efecto solo visual (`aria-hidden` en el texto animado si se duplica).

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- No alterar el layout: el `h1` ocupa desde el inicio el alto final.

## Criterios de aceptación verificables
- [x] Sin JS y con reduced-motion: nombre completo sin cursor ni escritura. *(Chrome headless `--force-prefers-reduced-motion` y `--disable-javascript`: DOM con nombre completo, sin `.tw-cursor`)*
- [x] Con JS: escribe una vez, cursor desaparece, cambio claro/oscuro y scroll no reinician. *(dump-dom a 600 ms: parcial+cursor; a 5000 ms: completo, sin cursor, `data-done`; capturas claro/oscuro; sin listeners de tema/scroll y con guarda de una ejecución)*
- [ ] Lector de pantalla/foco por teclado anuncia el nombre una sola vez. *(estructura verificada en DOM: `aria-label` completo + spans `aria-hidden`; pendiente audición con lector real)*
- [x] Sin CLS en el hero (1440/390px) y build verde. *(capturas durante la escritura: la línea `@Manchax17` y los botones no se desplazan en desktop ni móvil; `npm run build` verde ES/EN; Firefox: escritura y reserva correctas)*

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Inspeccionar el DOM del `<h1>` antes/durante/después.

## Riesgos
La segunda línea (`nameLast`, 1.23em/acento) puede saltar si no se reserva espacio. Mitigación: reservar ambas líneas desde el primer paint.

## Estrategia Git
Rama `feature/hero-typewriter` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Escribir `nameFirst`/`nameLast` en dos fases respetando los dos `span` actuales.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
