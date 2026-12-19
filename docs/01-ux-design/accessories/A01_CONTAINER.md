# A01 — Contenedor DesktopAccessories

**Estado:** Planificado (sin implementar). **Módulo:** A01. **Objetivo:** Contenedor independiente que agrupa mascota y reproductor como extensión de Sobre mí, sin alterar las 4 secciones.

## Dependencias
- A00. Decisión de ubicación aprobada (ver README).

## Alcance
- `DesktopAccessories.astro`: fila horizontal escritorio / columna móvil, tokens existentes.
- Marcado `data-reveal="body"` como conjunto (patrón M05) y anclas estables.
- Slots/props para Pet (A02) y DiscPlayer (A04); sin lógica de negocio propia.

## Exclusiones
No implementar mascota ni discos en A01; no tocar libros ni el escritorio interactivo; no añadir sección navegable nueva.

## Archivos afectados (probables; verificar antes de editar)
- Nuevo `frontend/src/components/portfolio/DesktopAccessories.astro` (+ `accessories.css`).
- Montaje en `PortfolioDesktop.astro` dentro de `#sobre-mi`, tras `.pn-desktop`.
- `copy.ts` solo si el contenedor necesita textos propios (mínimos).

## Requisitos funcionales
- Desktop: mascota y reproductor lado a lado sin desbordar la columna de contenido.
- Móvil: apilados verticalmente.
- Sin JS: estructura visible y contenido completo de fallback (los hijos llegan en A02/A04; en A01 basta el esqueleto con huecos).

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Sin CLS: altura del bloque definida por contenido con min-height estable por breakpoint.

## Criterios de aceptación verificables
- [ ] Bloque visible tras el escritorio y antes de Proyectos en ES/EN, claro/oscuro.
- [ ] Sin overflow horizontal a 320/390/1440px; el reveal M05 lo cubre como conjunto.
- [ ] Navegador lateral y anclas `#sobre-mi/#proyectos` sin cambios de comportamiento.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Sin suite frontend: validación CDP cuando aplique.

## Riesgos
Riesgo: alargar demasiado `#sobre-mi` y desplazar libros; mitigación: layout compacto medido con captura antes/después.

## Estrategia Git
Rama `feature/a01-desktop-accessories` desde `develop` actualizado (con PR #22 integrada si aún está abierta: apilar o esperar su fusión); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Montar el contenedor vacío con layout responsive y medir su altura/impacto en la banda.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
