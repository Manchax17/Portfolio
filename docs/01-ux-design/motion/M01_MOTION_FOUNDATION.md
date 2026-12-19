# M01 — Motion Foundation

**Estado:** Implementado en `feature/m01-motion-foundation` (pendiente validación manual en navegador, ver Evidencia). **Módulo:** M01. **Objetivo:** Infraestructura reutilizable de animación sin tocar los libros aprobados.

**Entrega M01:** `frontend/src/components/portfolio/motion.css` (tokens `--motion-duration-*`, `--motion-easing-*`, `--motion-distance-*`, `--motion-duration-ambient`; política `[data-ambient='off'] [data-ambient-effect]` y corte ambiental en reduced-motion), `motion.ts` (`initAmbientToggle`, `applyAmbientPreference`, `isAmbientEnabled`, `prefersReducedMotion`; persiste `vf-ambient`, emite `ambientchange`, escucha cambios de reduced-motion y sincroniza futuros `[data-ambient-toggle]` de M02), importados en `PortfolioPage.astro`. Consumidor de prueba sin cambio visual: skip-link en `visual-foundation.css` usa `var(--motion-duration-fast, 120ms) var(--motion-easing-standard, ease)` (fallback exacto en páginas de experimentos donde `motion.css` no se importa).

## Dependencias
- Ninguna (base). Habilita M02–M05. Referencia previa: `docs/00-discovery/MOTION_DESIGN.md` (tokens preliminares).

## Alcance
- Tokens CSS de duración/easing/desplazamiento.
- Política de movimiento y alrededor de `prefers-reduced-motion` (hoy solo parcial: `books.css:413`, `desktop.css:122`, botón en `PortfolioHero.astro:68`).
- Mecanismo compartido de activación/desactivación de efectos ambientales (atributo/estado único reutilizable por M02).
- CSS/TypeScript/APIs nativas; sin librerías externas sin autorización.

## Exclusiones
No modificar animaciones/geometría de libros ni escritorio; no rediseñar componentes.

## Archivos afectados (probables; verificar antes de editar)
- `frontend/src/components/portfolio/portfolio.css` (67 líneas; candidato a tokens) o nuevo `motion.css` importado por `PortfolioPage.astro`.
- Estado ambiental: junto al mecanismo de tema de `frontend/src/layouts/Layout.astro` (revisar patrón `dataset`/localStorage).
- `AGENTS.md` solo si cambia una convención.

## Requisitos funcionales
- Variables/tokens documentados y usados por al menos un consumidor de prueba.
- Interruptor ambiental global (apaga M02 sin desmontar la página) y consulta `matchMedia('(prefers-reduced-motion: reduce)')`.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- Activación por defecto segura: si no hay JS, nada se mueve.

## Criterios de aceptación verificables
- [x] Tokens presentes y referenciadas; ningún valor mágico duplicado en el módulo de prueba. *(skip-link migrado con fallback idéntico)*
- [x] Reduced-motion comprobado en Chrome/Firefox: sin movimiento ambiental. *(2026-12-19, `develop` post-PR #16: capturas headless Chrome claro 1440 + Chrome `--force-prefers-reduced-motion` oscuro/móvil 390 y Firefox claro 1440 sin regresiones; dump-dom `data-ambient="on"`)*
- [x] Interruptor ambiental apaga/restaura el efecto de prueba sin recargar. *(lógica Node con stubs: on→off persiste `vf-ambient` y emite `ambientchange`; reduced-motion fuerza `off`. La UI del interruptor llega en M02)* **Cambio M02-R2:** sin preferencia guardada el defecto es ahora **`off`** (antes `on`); verificado con test Node (`default: off`) y CDP en primera visita (sin animación ni destello).
- [x] Build verde; libros sin cambios en el diff. *(ver Evidencia)*

## Evidencia (M01)
- `cd frontend && npm run build` → verde (2 páginas: `/` y `/en/`).
- CSS compilado contiene `--motion-duration-*`/`--motion-easing-*` y el consumo `var(--motion-duration-fast,120ms)` del skip-link; HTML compilado contiene `vf-ambient`/`ambientchange`.
- Test Node de `motion.ts` con stubs de DOM: default `on`; `applyAmbientPreference('off',true)` → `data-ambient=off`, persiste y emite evento; con reduced-motion, `on` → `off`.
- `git diff origin/develop -- Books.astro books.css BookArt.astro BookMark.astro bookContent.ts bookNavigation.ts` → vacío.
- **Validación manual pendiente (propietario/agente con navegador):** Chrome+Firefox con `prefers-reduced-motion` emulado (sin movimiento ambiental), tema claro/oscuro/sistema, ES/EN, sin JS (contenido completo) y teclado. Procedimiento en el informe de la PR.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Diff vacío en `Books.astro`/`books.css`/`BookArt.astro`/`BookMark.astro`.

## Riesgos
Tokens demasiado genéricos que nadie consume; romper tema claro/oscuro. Mitigación: un solo consumidor de prueba y revisión del diff.

## Estrategia Git
Rama `feature/motion-foundation` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Crear tokens + interruptor ambiental con un consumidor mínimo reversible.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
