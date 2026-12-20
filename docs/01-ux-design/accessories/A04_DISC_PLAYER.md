# A04 — Reproductor de Discos

**Estado:** Implementado en esta sesión (pendiente revisión visual/funcional del propietario). **Módulo:** A04. **Objetivo:** Reproductor visual iridiscente sin música real: discos intercambiables, controles, progreso simulado interactivo y persistencia segura, reutilizable en el futuro escritorio virtual.

## Dependencias
- A01 (contenedor, slot `disc` de `DesktopAccessories.astro`). Consume A03 (`audio.ts`, categoría `disc`) solo para blips de control de 8 bits; sin esa integración el reproductor funciona en silencio.

## Alcance implementado
- `DiscPlayer.astro` autocontenido + `disc-player.ts` (estado puro separado de la vista: catálogo, navegación, búsqueda, tick simulado, parseo seguro, persistencia). La vista solo enlaza estado y DOM, para reutilizar la misma lógica en presentaciones futuras (W07) sin duplicar el reproductor ni perder estado al cambiar de perspectiva.
- Catálogo aprobado (4 discos, diseños CSS originales, sin carátulas reales): **Pink Horizon**, **Midnight Terminal**, **Sakura Memories**, **Noir Desktop**. Disco iridiscente con `conic-gradient` + surcos `repeating-radial-gradient` + etiqueta central; giro solo en estado visual `playing`; claro/oscuro vía variables `--vf-*` y `--disc-a/b/c` por disco.
- Controles compactos ≥44px coherentes con Bit: anterior, play/pausa visual (`aria-pressed`, etiqueta accesible alterna Reproducir/Pausar), siguiente; selección directa por chips con nombre de disco; ecualizador decorativo solo en `playing`.
- Barra de progreso interactiva (`input[type=range]` accesible por teclado) con tiempo transcurrido y duración simulada `m:ss` por disco; el intervalo de 250ms solo avanza en `playing` y con la pestaña visible; al llegar al final avanza solo al siguiente disco (con vuelta al primero), sin sonido de fin iniciado por temporizador.
- Indicación visual discreta de reproductor demostrativo: insignia «Demo visual» / «Visual demo» junto al título y en la etiqueta del disco, además del nombre accesible del grupo; sin mensajes instructivos.
- Tamaño por contenedor (`container-type: inline-size` + `@container`), no solo por viewport: el disco usa `cqw` y la disposición pasa a columna en contenedores estrechos, preparado para ventanas.
- Audio: efectos originales `disc.play|pause|next|prev|select|seek` vía `audio.ts` (categoría `disc`, clave `vf-sound-disc`, activada por defecto, toggle «Sonidos del reproductor» en Configuración, incluida en reset). Solo suenan tras interacción válida del usuario, respetando volumen global, categorías y límite de voces; el avance automático por fin de disco no emite sonido. Sin MP3 ni archivos externos.

## Persistencia (decisión de esta sesión; sustituye «no persistir» del plan inicial)
- Clave `vf-disc-player`: se guardan selección y posición simulada (al pausar, seleccionar, buscar, cada ~1s al avanzar y al ocultar la pestaña).
- Al cargar se restauran selección y posición, **siempre en pausa**: nunca hay autoplay visual ni sonoro.
- Datos corruptos (JSON inválido, versión distinta, índices/posiciones fuera de rango o no numéricos) caen de forma segura a valores por defecto acotados; `playing` no se serializa.

## Exclusiones
No reproducir música real ni sintetizar canciones; sin autoplay al cargar; sin archivos de audio ni servicios externos; no es un buscador de música. No se implementan aquí el gestor de ventanas, la terminal, Codec ni la configuración definitiva (W00–W08, C00–C05, A05/W08).

## Archivos afectados
- Nuevos: `frontend/src/components/portfolio/DiscPlayer.astro`, `frontend/src/components/portfolio/disc-player.ts`, `frontend/scripts/check-disc-player.mjs`.
- `audio.ts`: categoría `disc`, clave/storage/defaults genéricos por categoría, catálogo `disc.*` y adaptador `discplayercontrol`.
- `copy.ts`: claves ES/EN del reproductor; `PortfolioSettings.astro` + `settings.ts`: toggle de sonidos del reproductor.
- `motion.ts`: `vf-sound-disc` en `PREFERENCE_KEYS` (reset).
- `PortfolioDesktop.astro`: `DiscPlayer` en el slot `disc` de `DesktopAccessories`.

## Requisitos funcionales
- Intervalo de progreso solo mientras `playing` y pestaña visible (250ms); pausa congela tiempo y giro; visibilidad oculta detiene el temporizador y persiste.
- Reduced-motion: sin giro ni ecualizador animado; el estado playing se representa por `aria-pressed`/progreso textual.
- Botones ≥44px; foco visible; navegación por teclado nativa (botones y slider).

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ blips de control); `prefers-reduced-motion` respetado (M01); sin JS el reproductor renderiza completo en pausa; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema; cero red.

## Criterios de aceptación verificables
- [x] Play visual gira el disco y mueve ecualizador/progreso; pausa lo congela todo. *(CDP Chrome: `animationName=disc-spin`, progreso avanza y se persiste; pausa congela el valor.)*
- [x] Anterior/siguiente y selección directa cambian diseño y reinician progreso simulado. *(CDP: títulos, chips `aria-pressed` y seek en 0.)*
- [x] Al terminar un disco simulado, avanza solo al siguiente **sin sonido** iniciado por el temporizador. *(Script puro `tickDiscPlayer` + adaptador de audio que ignora `end`/sin gesto.)*
- [x] Persistencia de selección y posición; recuperación segura ante datos corruptos; sin autoplay al recargar. *(CDP + script puro.)*
- [x] Integración con `audio.ts`: blip tras interacción válida; categoría `disc` apagada silencia los controles sin afectar la simulación. *(CDP con osciladores instrumentados.)*
- [x] Reduced-motion: sin giro/ecualizador, controles funcionales. *(CDP con media emulada.)*
- [x] Sin JS: discos y controles visibles; estado inicial `paused` declarado en el rótulo accesible. *(Render estático en build ES/EN.)*
- [x] Regresión de Bit y del motor de audio; geometría del navegador lateral. *(Scripts existentes: pet 26 checks, audio-engine, audio-browser con geometría exit 0.)* Pendiente: escucha real y revisión visual del propietario.

## Pruebas
- `node frontend/scripts/check-disc-player.mjs` — 36 checks de lógica pura (catálogo, navegación con vuelta, seek con clamp, fin de disco, formato, persistencia y corrupción).
- `node frontend/scripts/check-pet-state.mjs`, `check-audio-engine.mjs`, `check-audio-browser.mjs` — regresión A02/A03 (incluye geometría del navegador lateral, exit 0).
- CDP Chrome ad hoc sobre el build (sin commitear): play/pause, next/prev/chips, seek, persistencia tras recarga, corrupción, gating de categoría `disc`, reduced-motion, teclado (Space), regresión de Bit (feed), móvil 390px, ES/EN y cero errores de consola. Nota: Enter vía CDP no activó el botón en headless (Space sí); la activación por teclado es nativa del `<button>`.
- Distinción: las pruebas anteriores son técnicas (automatizadas); la escucha de los blips y la revisión visual quedan como validación humana del propietario.

## Riesgos
Que parezca un reproductor real y genere expectativa de audio → insignia «Demo visual» y rótulos accesibles explícitos. Imitar carátulas reales → diseños abstractos propios.

## Estrategia Git
Rama `feature/a04-disc-player` desde `develop` actualizado (PRs #25/#26/#27 fusionadas, Release v0.1.0 publicada); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Siguiente fase: W00 (arquitectura del escritorio virtual) según `ACCESSORIES_ROADMAP.md`; no reimplementar DiscPlayer.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso». La revisión visual/auditiva del propietario cierra la aceptación humana.
