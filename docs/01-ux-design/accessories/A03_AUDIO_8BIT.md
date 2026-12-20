# A03 — Motor de Audio 8 Bits

**Estado:** Implementado; pendiente de revisión del propietario y escucha real. **Módulo:** A03. **Objetivo:** Motor de audio compartido de 8 bits (Web Audio API) para mascota, escritorio virtual, terminal y Codec.

## Dependencias
- A02 (`petaction` es el primer consumidor). Sin dependencia de A04.

## Alcance
- **Motor compartido, no exclusivo de la mascota:** registro centralizado de efectos, `AudioContext` único reutilizable creado/reanudado solo tras gesto explícito del usuario.
- Volumen global inicial del 25% y **categorías independientes** (p. ej. `pet`, futuras `desktop`, `terminal`, `codec`); Bit es el primer consumidor. Efectos originales para alimentar, jugar, limpiar, despertar, confirmar nombre y cancelar edición cuando corresponda.
- Gestión segura de reproducción simultánea: límite de voces, protección frente a interacciones rápidas y liberación de recursos.
- Efectos originales sintetizados (ondas sinusoidal, cuadrada y triangular, y ruido + envolventes), sin archivos ni samples externos.
- Audio global y sonidos de Bit activados por defecto; las preferencias guardadas prevalecen. Sin reproducción al cargar: solo tras interacción válida. Sin sonido durante restauración, decay o cambios automáticos; evitar duplicados de una misma interacción.
- Adelantar de A05 al panel existente los controles de audio global, volumen 0–100 y sonidos de mascota, con persistencia y restablecimiento. Desactivar audio detiene efectos activos y evita nuevas reproducciones o sonidos acumulados.
- Consumidores futuros comprometidos: escritorio virtual, gestor de ventanas, explorador de archivos, terminal y Codec; deberán registrar sus efectos e integrarlos desde interacciones válidas.

## Exclusiones
No música de terceros ni ringtones conocidos; sin autoplay bajo ninguna circunstancia; sin APIs de audio alternativas.

## Archivos afectados (probables; verificar antes de editar)
- `frontend/src/components/portfolio/audio.ts`: motor y adaptador de mascota.
- `VirtualPet.astro` emite a la API en acciones (A02 deja los hooks).
- El panel existente integra las preferencias de audio en A03; A05 conserva los controles de visibilidad.

## Requisitos funcionales
- Control de volumen global y notas cortas; la sonoridad debe evaluarse mediante escucha real.
- `AudioContext` suspendido en `visibilitychange` hidden si suena algo (no debe sonar tras ocultar).
- Fallo de Audio API ⇒ silencio, sin errores en consola.

## Implementación observada y validación pendiente

En `audio.ts`, `MASTER_CEILING` es 0.6 y la ganancia maestra se calcula como volumen / 100 × 0.6; `MAX_VOICES` limita a 8 las voces globales, no por categoría. Estos valores describen el código actual, no límites numéricos exigidos por el alcance aprobado. La inspección no verifica la sonoridad ni la aceptación: se registran pruebas técnicas abajo y queda pendiente la escucha real, incluyendo el volumen inicial del 25%.

## Contrato para consumidores futuros

El módulo `frontend/src/components/portfolio/audio.ts` exporta:

- `SoundCategory`: `pet | disc | desktop | terminal | codec` (`disc` añadida en A04 para blips de control del reproductor visual; sin música). `SoundNote`: `freq` en Hz, `at` y `dur` en segundos (desplazamiento y duración), `type` (`OscillatorType | 'noise'`) y `gain?` relativo. `SoundEffect`: `id`, `category`, `notes`; `SoundPreferences`: `enabled`, `volume` (0–100), `categories` parcial.
- `registerSound(effect: SoundEffect): void` registra o reemplaza por ID; `getRegisteredSoundIds(): string[]` enumera IDs. El catálogo inicial contiene `pet.feed`, `pet.play`, `pet.clean`, `pet.wake`, `pet.confirm` y `pet.cancel`.
- `playSound(id: string): boolean` requiere el despacho en curso de una interacción confiable capturada por `initAudioEngine()`; si existe `navigator.userActivation`, también exige `isActive`. Devuelve `true` al programar sincrónicamente; `false` no excluye que un contexto suspendido se reanude y reproduzca el efecto de ese gesto. La continuación debe ocurrir dentro de un segundo, con activación aún vigente si está disponible; se invalida ante otro gesto confiable, otra solicitud autorizada, cambios de preferencias o parada de voces. Si la reanudación falla, el contexto no existe, el ID no está registrado o las preferencias lo impiden, no se reproduce. No usarla para carga, restauración ni eventos automáticos.
- `initAudioEngine(): void` instala una sola vez el adaptador de Bit y el manejo de visibilidad; captura en `window` los gestos confiables `keydown`, `keyup`, `mousedown`, `pointerdown`, `pointerup`, `touchend` y `click`. Escucha `petaction` (`action`, `wasResting`) y `petrename` (`result`) durante ese despacho. `soundchange` se emite en `window` con las preferencias en `detail` cuando se aplican.
- `getSoundPreferences()`, `applySoundPreferences(partial, persist = false)` y `resetSoundPreferences()` devuelven preferencias; aplicar fusiona las entradas de `categories` con las existentes y solo persiste si se solicita. `isCategoryEnabled(prefs, category)` e `isEffectivelyEnabled(prefs?)` consultan el estado; `stopAllVoices()` detiene todas las voces.

`SOUND_STORAGE_KEYS` identifica `vf-sound-enabled`, `vf-sound-volume`, `vf-sound-pet` y `vf-sound-disc`; `DEFAULT_SOUND_PREFERENCES` establece global, Bit y reproductor activados y volumen 25. Los valores guardados prevalecen; si el almacenamiento falla se conserva la elección conocida en memoria, sin garantizar persistencia. Reset elimina esas claves y recupera defaults. Las categorías sin valor explícito se consideran activas; `pet` y `disc` tienen clave persistida y control visible en Configuración. Nuevas categorías distintas del tipo existente requieren ampliar `SoundCategory`; no hay límites de voces por categoría. El gestor de ventanas, explorador, terminal y Codec no están implementados por este contrato.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Sin trabajo en background: todo es one-shot tras gesto.

## Criterios de aceptación verificables
- [ ] Con sonido activado: cada acción suena distinto (verificable por instrumentación del contexto en test).
- [x] Sin preferencias guardadas: audio global y Bit activados, volumen 25%; sin autoplay inicial y primera interacción confiable reproducida (Chrome/Firefox).
- [x] Audio global desactivado persiste tras recarga; reset recupera defaults y apagar audio detiene efectos activos (Chrome/Firefox).
- [ ] Ocultar pestaña durante un sonido: no continúa al volver.
- [ ] Sin errores de consola si Web Audio no existe/bloquea.

## Pruebas
Resultados técnicos comunicados por el agente responsable de validación (no reejecutados en esta edición documental):

- `node frontend/scripts/check-audio-engine.mjs`: 68 checks con Web Audio simulado.
- `node frontend/scripts/check-pet-state.mjs`: 26 checks.
- `node frontend/scripts/check-audio-browser.mjs`: Chrome, 21 checks de audio/panel más 9 de geometría del navegador lateral.
- `node frontend/scripts/check-audio-firefox.mjs`: Firefox, 21 checks; reejecución comunicada con salida 0.
- `cd frontend && npm run build`: build de producción correcto, 2 rutas ES/EN.

Estas pruebas instrumentan comportamiento técnico; no equivalen a escucha real ni prueban consumidores futuros o controles específicos de sus categorías. Calidad sonora y sonoridad siguen pendientes de revisión manual.

## Riesgos
Permisos del navegador (AudioContext bloqueado sin interacción válida) → crear/reanudar tras interacción. Posible molestia sonora con audio activado por defecto → escucha real y evaluación de sonoridad pendientes.

## Estrategia Git
Rama `feature/a03-shared-audio-engine` desde `develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Completar y validar los efectos y preferencias de A03 sin alterar la lógica de Bit.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
