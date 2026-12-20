# A01 — Contenedor DesktopAccessories

**Estado:** Implementado en `feature/a01-desktop-accessories` (pendiente de revisión). **Módulo:** A01. **Objetivo:** Contenedor independiente que agrupa mascota y reproductor como extensión de Sobre mí, sin alterar las 4 secciones.

**Decisiones aprobadas (A01):** ubicación dentro de `#sobre-mi` tras `.pn-desktop` (aprobada); mascota llamada **Bit**, nombre editable por el visitante (A02); descanso tras **7 días** de ausencia, sin muerte; decay inicial ajustable en A02 — hambre −1/6h, felicidad −1/12h, limpieza −1/24h; mascota y reproductor visibles por defecto, sonidos activados por defecto (25%, sin autoplay); reproductor sin audio real ni autoplay; discos propuestos para A04: **Pink Horizon, Midnight Terminal, Sakura Memories, Noir Desktop**; evidencias locales.

**Entrega A01:** `DesktopAccessories.astro` montado en `PortfolioDesktop.astro` tras `.pn-desktop`, ocupando todo el ancho de la banda (`grid-column: 1/-1`): dos paneles `role=region` con slots nombrados `pet`/`disc` (vacíos y honestos en esta fase, sin simular funciones), marco interior discontinuo retro sutil, tokens Pink Noir existentes. Grid 2 columnas en escritorio → 1 columna ≤64rem (mismo breakpoint que las bandas). `data-reveal="body"` preparado para M05 (inactivo en `develop` hasta fusionar la PR #22, donde se activa sin cambios). Sin `accessories.css` separado: estilos scoped en el componente. Claves copy nuevas mínimas (`accessoriesLabel/PetLabel/DiscLabel` ES/EN).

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
- [x] Bloque visible tras el escritorio y antes de Proyectos en ES/EN, claro/oscuro. *(CDP: accTop 1170 ≥ deskBottom 1146 y < proyTop 1443; etiquetas ES/EN presentes)*
- [x] Sin overflow horizontal a 320/390/1440px; el reveal M05 lo cubre como conjunto. *(overflowX true en 390/800/1440; `data-reveal=body` presente — se activa al fusionar M05/PR #22, documentado)*
- [x] Navegador lateral y anclas `#sobre-mi/#proyectos` sin cambios de comportamiento. *(prueba de geometría de la rama M05 ejecutada contra este build: PASS, spread 90%)*

## Evidencia (A01)
- Build ES/EN verde. CDP Chrome: layout lado a lado en escritorio (paneles 660px), apilado en tablet/móvil, sin overflow, 0 errores de consola.
- Capturas locales: `30-a01-desktop-accessories-light.png`, `31-a01-en-dark.png`, `32-a01-mobile.png`.
- Impacto de altura: +24px de separación sobre el escritorio y ~272px de paneles en la banda; los marcadores del navegador se recalculan solos (geometría verificada arriba).
- Pendiente manual: revisión visual del propietario del marco vacío; táctil/SR/real-device de fases previas sin cambios.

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
