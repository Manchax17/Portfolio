# Motion Roadmap — orden, ramas y checkpoints

## Orden de ejecución
1. **M01** Motion Foundation — base de tokens, interruptor ambiental y política reduced-motion.
2. **M03** Hero Typewriter — primero consume M01 (riesgo bajo, valida tokens/cursor).
3. **M02** Sakura Ambient — consume M01; medir CPU/CLS tras montar.
4. **M04** Section Navigator — extracción de la lógica ya probada en `PortfolioPage.astro:33-91`.
5. **M05** Section Transitions — integra M01+M04.
6. **M06** Integrated Validation — matriz completa + Netlify Deploy Preview.
**D01** es independiente (trackear deployments en GitHub) y puede ir en paralelo; no implementarlo dentro de M01–M06.

**Estado (2026-12-19):** M01 ✔ (#16), M02+R1+R2 ✔ (#18/#19/#20), M03 ✔ (#17), M04+M04-R1+M04-R2 ✔ (#21), M05+M05-R1 implementados (PR #22 pendiente de revisión/fusión), M06 ejecutado sobre la candidata (veredicto: apto condicionado a fusionar #22). El roadmap de animación queda cerrado salvo pendientes manuales con dispositivo real y D01 (independiente, sin implementar).

## Estrategia Git (por módulo)
- Partir de `origin/develop` actualizado; una rama por módulo (`feature/motion-foundation`, `feature/hero-typewriter`, `feature/sakura-ambient`, `feature/section-navigator`, `feature/section-transitions`, `docs/motion-validation`, `docs/github-deployments`).
- Commits `type(scope): description`; PR hacia `develop`; el propietario fusiona. No tocar `main` ni desplegar producción manualmente.
- No mezclar módulos en una misma PR. Si un módulo se atasca, PR parcial con estado «en curso» y checkpoint en `.local/`.

## Protocolo de continuidad entre agentes
1. Leer `AGENTS.md`. 2. Leer este índice (`README.md` de esta carpeta). 3. Leer solo el módulo asignado y sus dependencias directas. 4. Leer el último handoff (`.local/HANDOFF.md`). 5. `git status -sb && git rev-parse --short HEAD`. 6. Continuar desde el último checkpoint verificable. 7. Actualizar estado antes de finalizar.
- **Checkpoint** (en `PROGRESS.md`/`HANDOFF.md`): módulo, rama+SHA, archivos, cambios, pruebas+resultados, pendientes, bloqueos, siguiente acción exacta, comandos para reproducir.
- Si se acerca el límite de tokens: parar, dejar checkpoint consistente y build en el mejor estado posible; no seguir implementando a ciegas.
- «Terminado» = criterios de aceptación verificados con evidencia; en caso contrario, «en curso».

## Prompts cortos por módulo (pegar al agente asignado)
- **M01:** «Ejecuta solo M01 según docs/01-ux-design/motion/M01_MOTION_FOUNDATION.md. Rama feature/motion-foundation desde origin/develop. No toques los libros. Cierra con checkpoint en .local/.»
- **M02:** «Ejecuta solo M02 según docs/01-ux-design/motion/M02_SAKURA_AMBIENT.md (requiere M01). Componente SakuraAmbient.astro, pointer-events:none, pausa oculto/reduced-motion. Mide CPU/CLS.»
- **M03:** «Ejecuta solo M03 según docs/01-ux-design/motion/M03_HERO_TYPEWRITER.md. Nombre completo en HTML, sin CLS, sin reinicios, fallback sin JS. No cambies foto ni tipografía.»
- **M04:** «Ejecuta solo M04 según docs/01-ux-design/motion/M04_SECTION_NAVIGATOR.md. Extrae la lógica de PortfolioPage.astro:33-91 a SectionNavigator.astro; no secuestres el scroll ni la scrollbar nativa.»
- **M05:** «Ejecuta solo M05 según docs/01-ux-design/motion/M05_SECTION_TRANSITIONS.md. Reveal por visibilidad con fallback total sin JS/reduced-motion; fuera de los libros.»
- **M06:** «Ejecuta solo M06 según docs/01-ux-design/motion/M06_INTEGRATED_VALIDATION.md. Matriz Chrome/Firefox, ES/EN, temas, teclado/táctil, sin JS, reduced-motion + Deploy Preview. Informe con evidencia.»
- **D01:** «Ejecuta solo el diagnóstico D01 de docs/deployment/GITHUB_DEPLOYMENTS.md. No generes deployments ficticios ni dupliques builds de Netlify.»

## Definición de terminado del roadmap
M01–M06 con criterios verificados y evidencia en Deploy Preview; D01 con tracking real funcionando (o decisión documentada de no hacerlo). Mientras tanto: el presente plan es el estado.
