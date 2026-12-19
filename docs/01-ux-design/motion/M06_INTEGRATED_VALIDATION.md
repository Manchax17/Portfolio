# M06 — Integrated Validation

**Estado:** Planificado (sin implementar). **Módulo:** M06. **Objetivo:** Validación integral reproducible de M01–M05 sin regresiones.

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
- [ ] Matriz completa ejecutada y registrada (qué, dónde, resultado).
- [ ] Deploy Preview de Netlify verde y revisada en esa URL.
- [ ] Sin CLS/LCP/INP degradados respecto a la línea base medida en M06 (registrar valores).
- [ ] Informe con evidencias enlazadas y pendientes explícitos.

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
