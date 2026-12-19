# A03 — Motor de Audio 8 Bits

**Estado:** Planificado (sin implementar; alcance actualizado en M05-R1 → renumerado aquí como actualización A02-R1). **Módulo:** A03. **Objetivo:** Motor de audio compartido de 8 bits (Web Audio API) para mascota, escritorio virtual, terminal y Codec; desactivado por defecto.

## Dependencias
- A02 (`petaction` es el primer consumidor). Sin dependencia de A04.

## Alcance
- **Motor compartido, no exclusivo de la mascota:** registro centralizado de efectos (`registerSound(id, sequence)` + `playSound(id, category)`), `AudioContext` único reutilizable creado/reanudado solo tras gesto explícito del usuario.
- Volumen global (gain maestro ≤0.15) y **categorías independientes** (p. ej. `pet`, futuras `desktop`, `terminal`, `codec`) con activación por categoría; los efectos de mascota actuales (`feed|play|clean|happy|sleep`) son la primera categoría registrada vía `pet-sound.ts` como adaptador sobre el motor.
- Gestión segura de reproducción simultánea: límite de voces por categoría, corte/reinicio limpio de secuencias solapadas, nada de capas infinitas.
- Melodías 100% originales sintetizadas (osciladores cuadrada/triangular + envolventes), sin archivos ni samples.
- Respeta el interruptor de A05 (clave `vf-pet-sound`, defecto **off**): si está off, API no-op. Activación siempre explícita por interacción; jamás autoplay.
- Consumidores futuros previstos sin trabajo extra: escritorio virtual (aperturas/sonidos de ventana), terminal (teclas/errores) y Codec (blips de diálogo).

## Exclusiones
No música de terceros ni ringtones conocidos; sin autoplay bajo ninguna circunstancia; sin APIs de audio alternativas.

## Archivos afectados (probables; verificar antes de editar)
- Nuevo `frontend/src/components/portfolio/pet-sound.ts`.
- `VirtualPet.astro` emite a la API en acciones (A02 deja los hooks).
- La clave/preferencia se integra en el panel en A05; A03 solo la lee.

## Requisitos funcionales
- Volúmenes seguros (ganancia ≤0.15), notas cortas (<400ms por sonido).
- `AudioContext` suspendido en `visibilitychange` hidden si suena algo (no debe sonar tras ocultar).
- Fallo de Audio API ⇒ silencio, sin errores en consola.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Sin trabajo en background: todo es one-shot tras gesto.

## Criterios de aceptación verificables
- [ ] Con sonido activado: cada acción suena distinto (verificable por instrumentación del contexto en test).
- [ ] Por defecto (sin clave): ningún sonido aunque haya acciones.
- [ ] Ocultar pestaña durante un sonido: no continúa al volver.
- [ ] Sin errores de consola si Web Audio no existe/bloquea.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Sin suite frontend: validación CDP cuando aplique.
- Test CDP: stub/contador de `OscillatorNode.start` para probar emisión sin depender del oído.

## Riesgos
Cóctel de permisos del navegador (AudioContext bloqueado sin gesto) → crear solo en handler de click. Molestia sonora → off por defecto y volumen bajo.

## Estrategia Git
Rama `feature/a03-pet-audio` desde `develop` actualizado (con PR #22 integrada si aún está abierta: apilar o esperar su fusión); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Implementar las 5-event sequences con osciladores y hooks en las acciones de A02.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
