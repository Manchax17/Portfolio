# A05 — Integración de Preferencias

**Estado:** Planificado; preferencias de audio adelantadas a A03 (y sonidos del reproductor en A04). **Módulo:** A05/W08. **Objetivo:** Controles de visibilidad para mascota y reproductor con persistencia y reset integrados, controles rápidos locales y cambio de perspectiva consolidados sobre la misma infraestructura.

## Dependencias
- A02 y A04 (objetos a mostrar/ocultar, ya implementados); W00/W07 (perspectiva virtual de escritorios) para su fase W08; infraestructura de preferencias de M04-R1. A03 integra por adelantado audio global, volumen y sonidos de mascota; A04 añadió la categoría `disc` y su toggle siguiendo el mismo patrón.

## Alcance
- Categoría «Accesorios» en `PortfolioSettings.astro`: switches Mascota visible / Reproductor visible.
- Claves previstas: `vf-pet-visible`, `vf-disc-visible` (visibles por defecto).
- Ocultar ambos ⇒ el bloque DesktopAccessories no ocupa espacio (sin hueco vacío).
- Integrar las claves de visibilidad en `PREFERENCE_KEYS` (reset vuelve a defaults sin tocar claves ajenas). No duplicar los controles de audio adelantados a A03/A04.
- Fase W08: controles rápidos discretos en el Hero (Sakura, Codec, Audio, Animaciones), control de perspectiva junto a cada escritorio y controles contextuales de accesorios, todos sobre la misma infraestructura de estado que `PortfolioSettings.astro` (cambio local ⇄ panel, persistencia y reset), con iconos, nombres accesibles y tooltips. Defaults objetivo aprobados en `ACCESSORIES_ROADMAP.md` §Datos predeterminados (aplicación progresiva; guardadas prevalecen; sin autoplay).

## Exclusiones
No crear otro almacén de preferencias ni duplicar controles; no tocar el comportamiento R2 de Sakura/transiciones/navegador.

## Archivos afectados (probables; verificar antes de editar)
- `PortfolioSettings.astro` (categoría + switches), `settings.ts` (sync/reset si aplica).
- `motion.ts`: ampliar `PREFERENCE_KEYS`.
- `DesktopAccessories.astro` + CSS: `html[data-acc-pet='off']` / `[data-acc-disc='off']` (pre-paint en `Layout.astro` para evitar destellos) o clase equivalente vía settings.

## Requisitos funcionales
- Aplicación inmediata sin recargar; conservar las preferencias de audio de A03 (global y Bit activados, volumen inicial 25%, sin autoplay y con prioridad de valores guardados).
- Sin JS: bloque visible por defecto (sin datasets), controles del panel inertes como el resto.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Persistencia tras recarga ES/EN, claro/oscuro.

## Criterios de aceptación verificables
- [ ] Apagar mascota/reproductor oculta solo ese sub-bloque; ambos off ⇒ sin hueco.
- [ ] Los controles de audio adelantados a A03 no se duplican y conservan su comportamiento.
- [ ] Reset vuelve a defaults y conserva claves ajenas de prueba.
- [ ] Sin destello al recargar con preferencias guardadas (dataset pre-paint).

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Existen scripts acotados en `frontend/scripts/` para audio, estado de mascota y geometría; no constituyen una suite integral de frontend ni validan por sí solos A05. Validación CDP cuando aplique.
- CDP: matriz de persistencia on/off × recarga para las claves de visibilidad.

## Riesgos
Dispersión de claves en varios módulos → `PREFERENCE_KEYS` como lista única desde A05.

## Estrategia Git
Rama `feature/a05-accessories-preferences` desde `develop` actualizado (con PR #22 integrada si aún está abierta: apilar o esperar su fusión); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Añadir switches y datasets pre-paint; verificar reset con clave ajena de prueba.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
