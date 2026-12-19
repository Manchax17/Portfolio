# M04 — Section Navigator

**Estado:** Planificado (sin implementar). **Módulo:** M04. **Objetivo:** Extraer la navegación lateral actual a un componente global `SectionNavigator.astro` arrastrable y sincronizado con el scroll nativo.

## Dependencias
- Ninguna bloqueante; consume M01 para el indicador. Debe coexistir con la lógica existente de `PortfolioPage.astro`.

## Alcance
- Línea vertical continua con marcadores por sección e indicador de progreso arrastrable (Pointer Events ratón/táctil).
- Clic, teclado y enlaces profundos; sincronización bidireccional con scroll nativo sin secuestrarlo.
- Integración con navegación superior, hashes de libros (`#bk-projects-*`, `#bk-technologies-*`) y cambio de idioma.
- Fallback accesible sin JS y presentación móvil simplificada; extensible a «Comunidad».

## Exclusiones
No sustituir la scrollbar nativa; no modificar el motor de libros; no duplicar innecesariamente la numeración editorial (hoy `.rail` en `PortfolioBand.astro:17` muestra `number / label` por banda: 01 inicio, 02 sobre-mi, …).

## Archivos afectados (probables; verificar antes de editar)
- Nuevo `frontend/src/components/portfolio/SectionNavigator.astro`.
- Extraer de `PortfolioPage.astro:33-91` (`markSection`, `resolveHashSection` —incl. `#trayectoria→#sobre-mi`—, `syncLanguage`, listener `bookchange`, rAF pasivo).
- Reducir/retirar `.rail` y pseudoelementos de `PortfolioBand.astro:47-79` según decisión de numeración (pendiente, ver README).

## Requisitos funcionales
- Sin JS: enlaces `#seccion` funcionales como hoy.
- El arrastre usa `setPointerCapture`, es cancelable (Esc) y no impide el scroll táctil fuera del control.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- Objetivo táctil ≥44px en móvil; foco visible; `aria-current=location` como hoy.

## Criterios de aceptación verificables
- [ ] Clic/teclado/hash profundo (`#proyectos`, `#bk-projects-1`, `#trayectoria`) marcan la sección correcta en ES y EN.
- [ ] Arrastrar hace scroll suave y el scroll manual mueve el indicador (bidireccional, sin bucles).
- [ ] Sin JS y en móvil: navegación mínima usable; barra nativa intacta.
- [ ] Cambio de idioma conserva hash/sección (reutiliza `syncLanguage`); build verde.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Probar hashes de libros al girar páginas y cambiar idioma a mitad de lectura.

## Riesgos
Conflicto con el rAF/`bookchange` existente y doble numeración con `.rail`. Mitigación: mover, no reescribir, la lógica de `PortfolioPage` y decidir la numeración antes del CSS.

## Estrategia Git
Rama `feature/section-navigator` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Mover verbatim la lógica de `PortfolioPage.astro:33-91` al nuevo componente y verificar hashes antes de tocar CSS.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
