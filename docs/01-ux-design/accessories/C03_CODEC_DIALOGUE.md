# C03 — Diálogo y animación facial del Codec

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** C03. **Objetivo:** sesión pura, conversación original ES/EN y promoción de los controles C01, sin audio todavía (C04).

## Dependencias
- C00, C01, C02 (retratos y `codec-assets.ts`).

## Implementado
- **`codec-session.ts`** (puro, determinista): estados `idle → connecting → writing → awaiting → ended`; eventos `startCall`, `connectionEstablished`, `tickWriting`, `completeLine`, `advance`, `replayLine`, `endCall` con no-ops seguros ante acciones repetidas/inválidas (sin llamadas paralelas ni estados inconsistentes con clics rápidos). Devuelve eventos semánticos (`call-started`, `connected`, `writing-unknown`, `writing-manchax17`, `advanced`, `ended`) que la vista traduce a `codecaction` para C04 —sin reproducir sonido todavía—.
- **`codec-dialogues.ts`**: conversación original de bienvenida (6 líneas alternas UNKNOWN/MANCHAX17) construida desde `copy.ts` y los títulos reales de `bookContent.ts` (ES/EN, ids estables `welcome`/`welcome-NN`, registro extensible para futuras conversaciones sin tocar la sesión). Sin experiencia ni métricas inventadas; sin texto del videojuego de referencia (solo la dinámica pregunta/respuesta inventada para este portafolio).
- **Runtime en `CodecCommunication.astro`**: **un solo** planificador de 90ms gobierna conexión (900ms), escritura (2 caracteres/tick) y fotogramas. Al escribir, solo el interlocutor activo alterna `talk-01/02` (el otro queda en idle/blink/smile según `selectPortraitFrame`); al completar, la boca se detiene. Suspensión total fuera de viewport o con la pestaña oculta (IntersectionObserver + visibilitychange): nada avanza a escondidas y se reanuda en el mismo carácter. Con `prefers-reduced-motion`, la línea aparece completa al conectar/avanzar y los retratos quedan en idle, con todos los controles funcionales.
- **Controles e interfaz**: habilitados por estado según la máquina (Llamar en idle/ended, Avanzar en writing/awaiting, Repetir en writing/awaiting/ended, Finalizar en estados activos), foco visible nativo, interlocutor activo con borde acentuado y etiqueta de estado (Conectando…/Fin de la transmisión/nombre del hablante). La caja de diálogo muestra el texto tipeado (aria-hidden) y anuncia la línea completa una sola vez al terminarla (`aria-live=polite` en span sr-only) —sin anuncios carácter a carácter—. Bug corregido por captura: el span sr-only creado por JS no recibía el CSS scoped de Astro (texto duplicado visible) → `:global()`.

## Criterios de aceptación verificables
- [x] Conversación completa de principio a fin con avance/completado/repetición/final/reinicio seguros. *(check-codec-dialogue + CDP.)*
- [x] Boca animada solo en el interlocutor activo; el otro nunca habla a la vez. *(CDP.)*
- [x] Suspensión fuera de viewport/pestaña oculta y reanudación sin pérdida; clics rápidos sin estados corruptos.
- [x] Reduced-motion: líneas completas inmediatas y retratos estáticos en idle. *(Puro + CDP emulada.)*
- [x] ES/EN con contenido desde las fuentes reales; móvil sin overflow; 0 errores de consola.

## Pruebas
Build (`cd frontend && npm run build`), checks puros (`frontend/scripts/check-*.mjs`), validación CDP y regresión de fases previas. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.
- C03: `node frontend/scripts/check-codec-dialogue.mjs` (transiciones, eventos inválidos, escritura/completado/avance/repetición/fin/reinicio, hablante activo, eventos C04, contenido ES/EN real, acuerdo con frames) + `node frontend/scripts/check-c03-codec-browser.mjs <dist> [evidenceDir]` — 15 checks (conversación completa, talk solo en activo, clics rápidos, suspensión/reanudación, reduced-motion, EN, móvil, 0 errores). Los checks de C01/C02 se actualizaron al nuevo gating de controles. Regresiones puras y build ES/EN en verde. Capturas locales no versionadas en `docs/01-ux-design/evidence/c03-codec-dialogue/`.

## Estrategia Git
Rama `feature/c03-codec-dialogue` desde `develop` actualizado (con PR #40 integrada); PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
