# A05 — Integración de Preferencias

**Estado:** Planificado (sin implementar). **Módulo:** A05. **Objetivo:** Interruptores en el panel de configuración para mascota, reproductor y sonidos, con persistencia y reset integrados.

## Dependencias
- A02 y A04 (objetos a mostrar/ocultar); infra de preferencias de M04-R1 (panel) y claves `vf-*`. A03 define la clave que aquí se expone.

## Alcance
- Categoría «Accesorios» en `PortfolioSettings.astro`: switches Mascota visible / Reproductor visible / Sonidos de mascota.
- Claves: `vf-pet-visible`, `vf-disc-visible` (default `on` — decisión a confirmar), `vf-pet-sound` (default `off`, de A03).
- Ocultar ambos ⇒ el bloque DesktopAccessories no ocupa espacio (sin hueco vacío).
- Añadir las 3 claves a `PREFERENCE_KEYS` (reset las borra y vuelve a defaults; nada ajeno se toca).

## Exclusiones
No crear otro almacén de preferencias ni duplicar controles; no tocar el comportamiento R2 de Sakura/transiciones/navegador.

## Archivos afectados (probables; verificar antes de editar)
- `PortfolioSettings.astro` (categoría + switches), `settings.ts` (sync/reset si aplica).
- `motion.ts`: ampliar `PREFERENCE_KEYS`.
- `DesktopAccessories.astro` + CSS: `html[data-acc-pet='off']` / `[data-acc-disc='off']` (pre-paint en `Layout.astro` para evitar destellos) o clase equivalente vía settings.

## Requisitos funcionales
- Aplicación inmediata sin recargar; estado efectivo con reduced-motion explicado en el switch de sonido (patrón M04-R1).
- Sin JS: bloque visible por defecto (sin datasets), controles del panel inertes como el resto.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Persistencia tras recarga ES/EN, claro/oscuro.

## Criterios de aceptación verificables
- [ ] Apagar mascota/reproductor oculta solo ese sub-bloque; ambos off ⇒ sin hueco.
- [ ] Sonidos off por defecto; on ⇒ A03 suena tras acciones.
- [ ] Reset vuelve a defaults y conserva claves ajenas de prueba.
- [ ] Sin destello al recargar con preferencias guardadas (dataset pre-paint).

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Sin suite frontend: validación CDP cuando aplique.
- CDP: matriz de persistencia on/off × recarga para las 3 claves.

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
