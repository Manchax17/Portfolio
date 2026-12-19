# M02 — Sakura Ambient

**Estado:** Planificado (sin implementar). **Módulo:** M02. **Objetivo:** Componente reutilizable `SakuraAmbient.astro` con pétalos de cerezo ambientales continuos, integrado con Pink Noire.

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
- [ ] Pétalos visibles en claro y oscuro sobre todas las secciones sin bloquear clics (probar enlace bajo pétalos).
- [ ] Ocultar pestaña 10 s: CPU/tarea cae (sin animación en segundo plano).
- [ ] Reduced-motion e interruptor ambiental: cero pétalos en movimiento.
- [ ] 390px y 1440px sin scroll horizontal ni CLS atribuible; build verde.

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

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
