# A07 — Reproductor musical funcional (planificación)

**Estado:** Planificado (no implementar hasta después de C05). **Módulo:** A07. **Objetivo:** sustituir la simulación visual de A04 por reproducción real de audio con `HTMLAudioElement`, manteniendo el mismo componente, catálogo y contratos de estado.

## Principio rector
Solo pistas **originales, autorizadas o con licencia compatible**, aportadas/aprobadas expresamente por el propietario (rutas exactas; nunca descargas arbitrarias ni streaming externo). La etiqueta «DEMO VISUAL» se elimina solo cuando exista reproducción funcional verificada. Sin autoplay: todo `play()` nace de un gesto válido (el propio `HTMLAudioElement` lo exige además por política del navegador).

## Diseño propuesto
- `DiscPlayer.astro` incorpora un único `<audio>` (sin `AudioContext` nuevo ni música sintetizada) cuyo `src` cambia por disco; `disc-player.ts` evoluciona el estado a duración real (`loadedmetadata`), posición real (`timeupdate`, con el mismo tick visual de 250ms solo para la barra si hace falta) y errores de carga.
- **Controles**: play/pause reales (`audio.play()`/`pause()`, `aria-pressed` coherente con el elemento), anterior/siguiente y chips (cambian `src`, reinician a 0, conservan intención de reproducción), **seek** nativo (`currentTime`, clamp a duración real; sin seek antes de `loadedmetadata`), volumen sincronizado con las preferencias de A03 (`vf-sound-volume` 0–100 → `audio.volume` 0–1 con el mismo techo seguro, evento `soundchange`; si el audio global está desactivado, el reproductor se pausa/silencia según la categoría `disc`).
- **Estados**: `loading` (spinner/atenuación del disco), `ready`, `playing`, `paused`, `error` (mensaje accesible + reintento al cambiar de pista), `ended` → siguiente pista (conservando la política actual de avance) o fin según el contrato que se fije al implementar.
- **Ciclo de vida** (decisión a cerrar al implementar, propuesta): minimizar la ventana **sigue sonando** (comportamiento de app musical); cerrar la ventana **detiene y aparca** (pausa, conserva pista/posición); cambio de perspectiva no interrumpe (mismo nodo/elemento, ADR-0016); pestaña oculta: el audio continúa pero la UI deja de repintar (mismo gate visual de W07). Persistencia: pista + posición (nunca autoplay al recargar, como en A04).
- **Blips de control** de A04 se mantienen solo si no duplican feedback con el audio real (revisar: probablemente se retiran play/pause al sonar la pista y se conservan, discretos, los de navegación).

## Criterios de aceptación (futuros)
- [ ] Cada pista suena de verdad tras gesto válido, con duración/progreso/seek reales y botones ≥44px.
- [ ] Volumen global y categoría `disc` gobiernan el reproductor; sin autoplay al cargar/recargar ni tras restaurar.
- [ ] Minimizar/cerrar/perspectiva según la política fijada, sin duplicar elementos `<audio>` ni listeners.
- [ ] Errores de carga accesibles (sin pistas falsas), ES/EN, claro/oscuro, móvil y regresión de Bit/audio/escritorios.

## Dependencias
A04 (contrato actual), A03 (audio/preferencias), W02/W07 (ventanas y suspensión visual). Se implementa **después de C05**, en su propia rama/PR, cuando existan las pistas aprobadas.
