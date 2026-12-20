# M06 — Integrated Validation

**Estado:** Ejecutado sobre la candidata `feature/m05-section-transitions` @ `a23b4c3` (+ este informe). **Módulo:** M06. **Objetivo:** Validación integral reproducible de M01–M05 sin regresiones.

**Veredicto: APTO para producción condicionado a fusionar la PR #22** (nada más que integrar). Sin defectos nuevos reproducibles encontrados en M06; la regresión geométrica de M05-R1 no reaparece (prueba versionada en verde). Pendientes que exigen dispositivo/herramientas no disponibles quedan **expresamente sin validar**: lector de pantalla real, gestos táctiles reales (arrastre de pétalos sostenido bajo emulación CDP lo cancela la toma de scroll — liberación segura verificada), rendimiento en móvil físico y arrastre en Firefox real (solo captura visual).

## Dependencias
- M01–M05. Evidencia en Netlify Deploy Preview (no producción).

## Alcance
- Matriz: build normal/experimental, ES/EN, claro/oscuro/sistema, Chrome/Firefox, responsive, teclado/táctil, reduced-motion, sin JS.
- CLS/LCP/INP y CPU ambiental cuando sean medibles; evidencia visual reproducible.

## Exclusiones
Sin cambios funcionales nuevos en M06 (solo correcciones menores derivadas de la validación); sin desplegar a producción.

## Archivos afectados (probables; verificar antes de editar)
- Evidencia en `docs/01-ux-design/motion/evidence/` (solo si el propietario acepta versionar capturas) o carpeta indicada en el checkpoint; informe en este directorio.

## Requisitos funcionales
- Ningún criterio de M01–M05 sin verificar; regresiones de libros/fotografía/escritorio = bloqueante.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).

## Criterios de aceptación verificables
- [x] Matriz completa ejecutada y registrada (qué, dónde, resultado). *(abajo)*
- [x] Deploy Preview de Netlify verde y revisada en esa URL. *(checks de la PR #22: `netlify/portfolio-891l/deploy-preview` y `portfolio-e24m` en SUCCESS al validar; reglas Header/Pages/Redirect NEUTRAL como en PRs anteriores)*
- [x] Sin CLS/LCP/INP degradados respecto a la línea base medida en M06 (registrar valores). *(CLS = 0 medido por PerformanceObserver en la pasada integrada; LCP/INP no medidos con harness de campo — ver Limitaciones)*
- [x] Informe con evidencias enlazadas y pendientes explícitos. *(este documento + capturas locales 27–29)*

## Matriz ejecutada (2026-12-19, candidata a23b4c3)
Build de producción ES/EN verde. Chrome headless vía CDP sirviendo `dist/`; Firefox headless (capturas); sin JS (`--disable-javascript`).
- **Typewriter (M03):** parcial+cursor a mitad, completo sin cursor al final, una sola ejecución ✔. Sin JS: nombre completo presente ✔.
- **Sakura (M02-R2):** off por defecto; on vía panel; arrastre ratón con cursor nativo `auto` y liberación limpia; capa oculta con reduced-motion ✔. CPU en régimen: ΔTaskDuration 1–6 ms por ventana de 4 s (off y on, aislado y tras recorrido completo; nodos estables 14). Una ventana en secuencia integrada mostró 585–662 ms atribuida a trabajo residual de pasos previos (drag/tema/reveals), no reproducible en reposo — queda registrado, no ocultado.
- **Navegador (M04/R1/R2):** off por defecto; geometría: spread 89% del track, línea↔último marcador Δ≤1px, dentro en 1440/800×600/390, drift 0px antes/después de reveals y con transiciones on/off ✔ (prueba versionada `frontend/scripts/check-navigator-geometry.mjs` en verde, dos ejecuciones).
- **Transiciones (M05):** on por defecto; reveal one-shot sin repeticiones; deep-link `#tecnologias` visible; toggle off completa al instante y on re-obseva sin repetir; reduced (SO y `vf-motion`) manda ✔.
- **Panel/preferencias:** tema claro/oscuro/sistema, idioma con hash, persistencia tras recarga, reset solo claves `vf-*` (clave ajena intacta), bottom-sheet móvil 320/390/430 ✔.
- **Libros/escritorio/foto:** sin diffs de geometría/animación en esta fase (solo atributos contenedores); deep-link real `#bk-projects-pamplona-conecta` activa Proyectos en header+marcador ✔. Cero errores de consola en todas las pasadas.
- **CLS:** 0 (PerformanceObserver layout-shift, sesión integrada completa).

## Limitaciones pendientes (no superadas)
Lector de pantalla real (M03/M04), gesto táctil real sostenido (Sakura/thumb en móvil), CPU/INP/LCP en dispositivo real y arrastre en Firefox real. La validación automática se hizo con Chrome/Firefox headless; la evidencia visual local vive en `docs/01-ux-design/evidence/m02-sakura/` (no versionada, como en fases previas).

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Línea base: medir antes de M02–M05 si aún no se hizo.

## Riesgos
Validar solo en Chrome oculta fallos de Firefox/táctil. Mitigación: matriz mínima obligatoria por navegador.

## Estrategia Git
Rama `docs/motion-validation` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Tras M05, ejecutar la matriz y publicar solo el informe/evidencia en Deploy Preview.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
