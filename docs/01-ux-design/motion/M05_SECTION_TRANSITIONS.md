# M05 — Section Transitions

**Estado:** Planificado (sin implementar). **Módulo:** M05. **Objetivo:** Transiciones suaves de aparición entre secciones con continuidad ambiental.

## Dependencias
- M01 y M04. Se apoya en M02 si está activo (sin depender de él).

## Alcance
- Aparición progresiva con desplazamientos pequeños al entrar en viewport (`IntersectionObserver` con fallback).
- Integración con tokens M01 y con el estado de sección de M04.

## Exclusiones
Sin scroll hijacking; sin ocultar contenido permanentemente (sin JS/reduced-motion: todo visible); no modificar el motor de libros.

## Archivos afectados (probables; verificar antes de editar)
- Clase/utilidad de reveal en el CSS de M01 o `portfolio.css`; aplicación selectiva en bandas de `PortfolioPage`/`PortfolioBand` (nunca dentro de los libros).

## Requisitos funcionales
- Elementos ocultos solo si hay JS y no reduced-motion, y con timeout de seguridad que los revele si `IntersectionObserver` falla.

## Requisitos no funcionales
- Registra solo `transform`/`opacity` salvo justificación; respeta `prefers-reduced-motion`; sin JS el contenido es completo; presupuestos y accesibilidad vigentes (ver `AGENTS.md`).
- Solo `transform`/`opacity`; una vez por elemento (sin repetir al volver).

## Criterios de aceptación verificables
- [ ] Sin JS / reduced-motion / IO deshabilitado: contenido 100% visible.
- [ ] Scroll arriba/abajo rápido no deja huecos ni elementos invisibles.
- [ ] Libros intactos visualmente (diff y captura); build verde.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y `prefers-reduced-motion`; registrar comando y resultado en el checkpoint. Sin suite frontend automatizada hoy (solo backend/Testcontainers, fuera de alcance).
- Recargar con hash de sección media (`#tecnologias`) y verificar visibilidad inmediata.

## Riesgos
Contenido invisible si el observer falla. Mitigación: clase aplicada por JS tras montar + fallback por timeout.

## Estrategia Git
Rama `feature/section-transitions` desde `origin/develop` actualizado; PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/motion/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde el último checkpoint de `.local/PROGRESS.md`.
4. Aplicar reveal solo a bandas fuera de los libros, con fallback total activado.
5. Actualizar `.local/PROGRESS.md` y `HANDOFF.md` antes de finalizar; si falta poco contexto, guardar checkpoint antes de seguir.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso», no «terminado».
