# A06 — Validación Integral

**Estado:** Planificado (sin implementar). **Módulo:** A06/M06. **Objetivo:** Validación completa de accesorios e integraciones (A01–A05, W00–W08, C00–C05) y cierre de pruebas pendientes, sin funcionalidades nuevas.

## Dependencias
- A01–A05, W00–W08 y C00–C05 integrados.

## Alcance
- Matriz: ES/EN, claro/oscuro/sistema, Chrome/Firefox, desktop/móvil (320/390/1440), teclado, reduced-motion, sin JS, persistencia/reset, no-regresión (typewriter, Sakura, navegador, transiciones, libros, escritorio).
- Rendimiento: nodos acotados, CPU en reposo con mascota+disco activos, CLS atribuible = 0 esperado.
- Evidencia visual local por convención; informe en este directorio; Deploy Preview de Netlify revisado en la PR.

## Exclusiones
Sin cambios funcionales salvo correcciones menores derivadas de la validación (con su regresión); no desplegar a producción.

## Archivos afectados (probables; verificar antes de editar)
- Este documento (informe) + evidencia local.
- Solo correcciones puntuales si aparecen defectos reproducibles.

## Requisitos funcionales
- Ningún criterio de A01–A05 sin verificar; pendientes con dispositivo real explícitos, no maquillados.
- **Pendientes registrados (verificar en esta fase):** (1) posible regresión de rendimiento W05/W06 en laboratorio (tareas largas/layout al entrar a virtual, sin causalidad demostrada; medir INP p75 y presupuestos completos de `PERFORMANCE_BUDGET.md`); (2) fallo intermitente de timing en `check-w05-lifecycle-browser.mjs` observado en la sesión W07 (2 fallos en un pase, 38/38 al re-ejecutar): reproducir, estabilizar el script u documentar la causa antes de cerrar W05.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.

## Criterios de aceptación verificables
- [ ] Matriz ejecutada y registrada con resultados por módulo.
- [ ] Sin regresiones en módulos M01–M05 (reutilizar scripts CDP existentes donde aplique).
- [ ] Informe con veredicto (apto / apto condicionado) y limitaciones.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Sin suite frontend: validación CDP cuando aplique.
- Reutilizar `frontend/scripts/check-navigator-geometry.mjs` y los escenarios CDP de fases previas.

## Riesgos
Validar solo en Chrome oculta fallos táctiles/Firefox → matriz mínima por navegador obligatoria.

## Estrategia Git
Rama `docs/a06-accessories-validation` desde `develop` actualizado (con PR #22 integrada si aún está abierta: apilar o esperar su fusión); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Ejecutar la matriz completa sobre la candidata integrada y publicar el informe.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
