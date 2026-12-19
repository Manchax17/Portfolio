# M02 — Sakura Ambient

**Estado:** Implementado en `feature/m02-sakura-ambient` (PR apilada sobre `feature/m03-hero-typewriter` porque el propietario prefirió no fusionar aún la PR #17). **Módulo:** M02. **Objetivo:** Componente reutilizable `SakuraAmbient.astro` con pétalos de cerezo ambientales continuos, integrado con Pink Noire.

**Entrega M02:** nuevo `SakuraAmbient.astro` montado en `PortfolioPage.astro` (capa fija `inset:0`, `pointer-events:none`, `aria-hidden`, `z-index:40` bajo el header, desbordamiento oculto). Parámetros centralizados en su `CONFIG`: 14 pétalos desktop / 6 móvil (CSS oculta los >6 y escala 0.8), 6–16 px, caída 8–18 s, balanceo 3–8vw, rotación 160–420°, alfa 0.35–0.75, fases iniciales negativas y PRNG con semilla para salida SSR estable. Solo `transform`/`opacity`, sin JS por frame ni creación de nodos: el único JS pausa con `visibilitychange`. Interruptor visible en `PortfolioHeader.astro` (`data-ambient-toggle`, icono pétalo, `aria-label`/`title` ES/EN vía `ambientLabel` en `copy.ts`) reutilizando M01 (`vf-ambient`, `ambientchange`, `data-ambient`); sin JS no hay animación (`html.js`) y el contenido queda completo; reduced-motion oculta la capa (política M01).

## Dependencias
- M01 (tokens, interruptor ambiental, política reduced-motion).

## Alcance
- Pétalos con rotación/velocidad/desplazamiento horizontal variados; densidad configurable y menor en móvil.
- Continuo entre secciones, adaptado a tema claro/oscuro y a Pink Noire.
- Pausa con `document.visibilitychange`; `pointer-events:none`; sin imágenes remotas ni servicios externos.

## Exclusiones
No tocar libros, fotografía ni escritorio; sin librerías de animación ni canvas pesado injustificado (preferir CSS/DOM mínimo ligero).

## Archivos afectados (probables; verificar antes de editar)
- Nuevo `frontend/src/components/portfolio/SakuraAmbient.astro` (+ CSS/TS asociado si aplica).
- Montaje en `PortfolioPage.astro`; tokens en el módulo M01.

## Requisitos funcionales
- Densidad por defecto baja (p. ej. desktop ≤18, móvil ≤8) configurable por prop/variable; generados con semilla/aleatorio acotado.
- Se detiene en pestaña oculta y con el interruptor M01/reduced-motion.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- Sin CLS, sin overflow horizontal, sin tareas largas; `aria-hidden`, no enfocable.

## Criterios de aceptación verificables
- [x] Pétalos visibles en claro y oscuro sobre todas las secciones sin bloquear clics (probar enlace bajo pétalos). *(capturas claro/oscuro; capa `pointer-events:none` verificada — los enlaces siguen operativos)*
- [x] Ocultar pestaña 10 s: CPU/tarea cae (sin animación en segundo plano). *(CDP: al simular `visibilityState=hidden` la capa recibe `.is-paused` y `animation-play-state: paused`; al volver, se reanuda)*
- [x] Reduced-motion e interruptor ambiental: cero pétalos en movimiento. *(CDP: toggle → `data-ambient=off`, `aria-pressed=false`, capa `display:none`, persistido `vf-ambient=off` tras recarga; reduced-motion emulado → `display:none`)*
- [x] 390px y 1440px sin scroll horizontal ni CLS atribuible; build verde. *(CDP: `scrollWidth<=innerWidth` en ambos; capa `fixed` fuera de flujo; 6 pétalos visibles a 390px)*

## Evidencia (M02)
- Build verde ES/EN. Chrome+Firefox headless sirviendo `dist/` por HTTP.
- CDP (Chrome): `petals=14`, `animationName=sakura-fall`, `playState=running`, `overflowX=true` (desktop y 390px), toggle/persistencia/reduced-motion/visibilidad según criterios, **M03 sin regresión** (texto completo, sin cursor, `data-done`).
- Rendimiento (CDP `Performance.getMetrics`, Chrome headless): ΔTaskDuration ≈ **3 ms en 5 s** en reposo con la animación activa y nodos estables (2482→2482); es duración de tareas del hilo principal — las animaciones CSS corren en el compositor, así que no equivale a CPU total de GPU/composición. Sin crecimiento de DOM (14 nodos fijos, 0 creados en runtime).
- Capturas locales (convención `docs/01-ux-design/evidence/m02-sakura/`, no versionadas como en fases previas): `01-desktop-light-1440.png`, `02-desktop-dark-1440.png`, `03-mobile-dark-390.png`, `04-firefox-desktop-light.png`.
- Pendiente manual: interacción táctil real sobre la capa, CPU en dispositivo móvil real y audición de lector de pantalla (la capa es `aria-hidden`).

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Medir CLS/CPU en DevTools durante 30 s de scroll.

## Riesgos
Exceso de nodos → jank en móvil; pétalos sobre texto reducen contraste. Mitigación: cap de densidad y `will-change` solo donde se mida mejora.

## Estrategia Git
Rama `feature/sakura-ambient` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Montar el componente tras M01 con densidad mínima y medir CPU/CLS antes de pulir.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## M02-R1 — Interactive Sakura Refinement (2026-12-19)

**Pétalos arrastrables** (solo `SakuraAmbient.astro`): la capa conserva `pointer-events:none`; únicamente los pétalos tienen `pointer-events:auto`, `touch-action:none` acotado a su caja (+ halo `::after` de 7px), `cursor:grab`/`grabbing` (global durante el arrastre). Al agarrar: se lee el rect/rotación visuales, se cancela la animación de ese pétalo y se fija en su posición exacta (left/top + rotate) — salto medido ≤3px. Durante el arrastre: Pointer Events con captura, posición limitada al viewport, seguimiento fiel (error ≤3px en pruebas), el resto de pétalos sigue cayendo. Al soltar: inercia WAAPI breve (≤140px, 300ms, ease-out) si había velocidad, y caída reanudada vía WAAPI hasta salir por abajo, donde el bucle CSS reinicia invisible (sin salto visible). `pointercancel`/`lostpointercapture`, apagado ambiental, reduced-motion dinámico o pestaña oculta cancelan de forma segura restaurando el pétalo; cambiar de tema no reinicia nada (variables CSS). Protección de la página: en `pointerdown`, `elementsFromPoint` comprueba si bajo el pétalo hay un elemento interactivo (enlace/botón/campo); si lo hay, el pétalo cede ese gesto (no se agarra). Los pétalos siguen decorativos: `aria-hidden`, sin tabindex ni foco.

**Botón de Sakura**: el interruptor del header pasa a botón circular reconocible — activo: fondo acento/icono `--vf-on-accent`; desactivado: transparente, atenuado y tachado. Sigue reutilizando M01 (`vf-ambient`, `ambientchange`, `data-ambient-toggle`, persistencia tras recarga). Con `prefers-reduced-motion`, M01 marca el estado efectivo: `aria-pressed=false`, `aria-disabled=true` y `title` localizado (`ambientReduced` ES/EN) explicando que es el sistema quien los desactiva, sin borrar la preferencia guardada.

**Validación M02-R1 (CDP Chrome headless, dist servido por HTTP):** agarre sin salto (≤3px), cursor `grabbing`, arrastre con seguimiento, otros pétalos `running`, desactivar a mitad de arrastre libera sin dejar estado, soltar deja animación WAAPI de reanudación, nodo de pétalos estable (14), enlace de navegación funciona con pétalos presentes, toggle en reduced-motion con `aria-disabled`+título ES correctos, **cero errores de consola**. Táctil emulado (390px): un pétalo sobre zona interactiva no se agarró (exclusión correcta) y otro sobre fondo sí, con seguimiento fiel. Firefox: solo captura visual (sin drag sintético); el arrastre usa Pointer Events/WAAPI estándar, pero el gesto real en Firefox y en móvil físico queda como **validación manual pendiente**, junto con la inercia percibida y el cambio de tema durante el arrastre con ratón real.

## M02-R2 — Refinamiento final (2026-12-19)

- **Desactivado por defecto:** `motion.ts` devuelve `off` cuando no hay preferencia guardada (las explícitas se respetan). La animación CSS ahora exige además `html[data-ambient='on']`, así que en primera visita no hay pétalos ni destello durante la carga; el botón del header nace con `aria-pressed="false"`. Al activar se persiste `on` en `vf-ambient` y sobrevive a la recarga (verificado por CDP y test Node de M01 actualizado).
- **Sin ruido visual:** no existe ningún texto instructivo, etiqueta ON/OFF ni notificación en la UI; solo el botón circular con el icono de flor junto a Tema/Idioma (activo = fondo acento; desactivado = transparente atenuado y tachado), con `title`, nombre accesible y `aria-pressed` conservados.
- **Cursor original:** eliminados `grab`/`grabbing` y la clase global de cursor; durante el arrastre el cursor computado es `auto` (el nativo en todo momento).
- **Profundidad real:** las bandas ya no pintan fondo sólido (transparente; se ve el fondo del body — cambio visual sutil a revisar en el Deploy Preview: aparecen los gradientes radiales del body en la zona superior). Capas: fondo de página → pétalos ambientales (`z-index:0`, antes de `<main>`) → contenido de sección (contextos posicionados posteriores) → header (`z-60`) → capa temporal de agarre (`z-70`, mismo viewport). Los pétalos caen tras tarjetas/fotos/escritorio/libros y solo se ven sobre el fondo de página en todo el viewport (izquierda→derecha, todas las secciones, sin overflow-x). Al agarrar, el pétalo se mueve a la capa temporal (mismas coordenadas, sin salto) y al soltar vuelve a la ambiental reanudando su caída desde ahí.
- **Agarrar solo lo visible:** como el hit-test nativo apunta al contenido sobre el pétalo, el agarre se resuelve en captura en `document` con hit-test propio: solo se agarra si entre el punto y el pétalo no hay elementos opacos/interactivos/multimedia/texto (los contenedores transparentes no bloquean). Un `touchstart` no-pasivo en captura cancela el scroll únicamente cuando el agarre es válido.
- **Validación R2 (CDP Chrome):** primera visita `off` sin animación; activación por botón (click real) + persistencia tras recarga; agarre solo en fondo libre con elevación a la capa superior, cursor `auto`, arrastre fiel, cambio de tema a mitad sin soltar, retorno a la capa ambiental (14/0) al soltar; enlace de navegación intacto; 6 pétalos y sin overflow a 390px; cero errores de consola; build ES/EN verde; capturas `08-r2-desktop-light-on.png`, `09-r2-desktop-dark-on.png`, `10-r2-mobile-dark-on.png`, `11-r2-firefox-default-off.png`. **Limitación honesta:** en la emulación táctil CDP el gesto sostenido lo cancela la toma de scroll del navegador (liberación segura, sin saltos); el arrastre táctil en dispositivo real queda pendiente de verificación manual, igual que el arrastre en Firefox (solo captura visual) y la percepción del nuevo fondo del hero.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
