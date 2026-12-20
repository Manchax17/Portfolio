# ADR-0016 — Virtual Desktop: perspectivas por traslado de nodo único

- **Estado:** Accepted (la funcionalidad Virtual Desktop y sus dos perspectivas están aprobadas por el propietario; estrategia registrada en W00 y aceptada para implementar desde W01)
- **Fecha:** 2026-12-20
- **Relacionados:** W00_VIRTUAL_DESKTOP_ARCHITECTURE.md, A02 (VirtualPet), A04 (DiscPlayer), A03 (audio.ts), ADR-0005 (contenido estático como fuente de verdad)

## Contexto
Cada escritorio virtual (profesional y de accesorios) debe poder presentarse como (a) aplicaciones dentro de un escritorio interactivo o (b) componentes convencionales en la página, sin crear una segunda mascota Bit, sin reiniciar su estado, sin perder el estado del Disc Player y sin duplicar listeners, temporizadores ni el `AudioContext`.

El estado real condiciona la elección: `VirtualPet.astro` y `DiscPlayer.astro` enlazan **una sola vez** el primer `[data-pet]`/`[data-disc-player]` del DOM, guardan estado y temporizadores en clausura y no exponen montaje/desmontaje. Astro renderiza el HTML en servidor y ejecuta el script de cada componente una vez por página: re-renderizar un componente daría un segundo nodo que el script existente ni siquiera enlazaría (y, si se refactorizase para ello, duplicaría estado en memoria, temporizadores y rutas de eventos de audio).

## Decisión
**Híbrido de nodo único portable.** Cada vista de aplicación se renderiza una sola vez (SSR) en su anfitrión convencional —lo que garantiza contenido completo sin JS— y el cambio de perspectiva **traslada ese mismo nodo DOM** entre el anfitrión convencional y el área de contenido de su `DesktopWindow` (`appendChild`, sin clonar ni re-ejecutar scripts). El gestor de ventanas posee el chrome y el estado de ventanas; las aplicaciones conservan su estado funcional en sus módulos puros (`pet.ts`, `disc-player.ts`) y solo exponen ganchos opcionales de vista oculta/mostrada (p. ej. suspender el tick del Disc Player con la ventana cerrada). Antes de mover se registra el foco dentro de la vista y se restaura después.

## Consecuencias
### Positivas
- Una Bit y un Disc Player por página, con listeners/temporizadores/`AudioContext` únicos por construcción.
- Sin JS manda la perspectiva convencional SSR; con JS, el traslado no emite eventos de aplicación → cero sonidos involuntarios.
- Coste mínimo: no exige refactorizar Bit ni Disc Player en W07 (solo el gancho de suspensión del tick).
- El estado en memoria se conserva íntegro entre perspectivas; tras recargar mandan solo las persistencias existentes (`vf-pet`, `vf-disc-player`, preferencias).

### Negativas / costes
- Mover un nodo con el foco dentro lo pierde temporalmente: exige la disciplina de registro/restauración de foco en `perspective.ts`.
- Las vistas cerradas permanecen montadas (ocultas/aparcadas): hay que suspender trabajo en segundo plano por vista (tick del reproductor).
- El tamaño de la vista debe seguir siendo adaptable por contenedor (ya cierto en Disc Player vía `@container`; en Bit por diseño fluido), porque la ventana no es el panel A01.

### Neutrales
- La disposición de ventanas no se persiste tras recargar en el alcance inicial (todas cerradas al cargar; sin autoplay).
- Si una aplicación futura necesita montaje/desmontaje real, podrá adoptar el patrón de factoría con `destroy()` sin cambiar el contrato del gestor.

## Alternativas consideradas
- **Doble renderizado (una vista por perspectiva):** rechazada. Duplica nodos `[data-pet]`/`[data-disc-player]` que los scripts singleton no enlazan y, aun refactorizados, arriesga doble estado, doble temporizador y doble `AudioContext` si un adaptador se registra dos veces.
- **Montaje/desmontaje controlado con estado compartido independiente:** viable pero invasiva hoy — exigiría convertir ambas aplicaciones en factorías `mount(root)/destroy()` con teardown de listeners y temporizadores que hoy no existen. Queda como evolución posible si el traslado de nodos limita alguna aplicación futura; no se justifica ese coste en W01–W07.
- **Híbrido nodo portable + ganchos de ciclo de vista (elegida):** traslado del nodo único como mecanismo principal y ganchos mínimos solo donde el trabajo en segundo plano lo requiere.
