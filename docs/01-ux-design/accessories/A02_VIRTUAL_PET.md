# A02 — Mascota Virtual

**Estado:** Planificado (sin implementar). **Módulo:** A02. **Objetivo:** Mascota estilo Tamagotchi original: dispositivo retro, pantalla LCD pixel-art, cuidados, persistencia y descanso sin muerte.

## Dependencias
- A01 (contenedor). Audio llega en A03 (la mascota emite eventos, no sonido directo).

## Alcance
- Dispositivo retro de diseño original (carcasa pastel Pink Noir, botones físicos).
- Sprite pixel-art como mapas de celdas → SVG inline (estados: normal, hambrienta, feliz, sucia, dormida) con parpadeo/rebote CSS discretos.
- Stats 0–100: hambre, felicidad, limpieza; decaen con el tiempo real transcurrido (sellos `createdAt`/`lastSeenAt`).
- Acciones: Alimentar, Jugar, Limpiar con efectos distintos en stats y animación.
- Edad en días desde creación y nombre (editable in-page, por defecto el que apruebe el propietario).
- Ausencia prolongada (umbral a fijar, p. ej. ≥7 días): estado **descanso** — stats congeladas en suelos seguros, **nunca muere** ni se borra el progreso.

## Exclusiones
No copiar personajes/sprites de Tamagotchi reales; sin sonidos en A02 (van en A03); sin backend ni cuentas; sin castigos irreversibles.

## Archivos afectados (probables; verificar antes de editar)
- Nuevos `VirtualPet.astro` + `pet.ts` (estado/decay/persistencia) + sprites como datos en `pet-sprites.ts` o en el frontmatter.
- Clave `vf-pet` en localStorage (estado completo versionado `v:1`).
- `copy.ts`: claves ES/EN de acciones/estados/nombre.

## Requisitos funcionales
- Al cargar: aplicar decay = f(tiempo desde `lastSeenAt`), clampear 0–100, guardar `lastSeenAt`.
- Botones ≥44px, `aria-labels` ES/EN, vivo `aria-live=polite` solo para cambios de estado anunciables (sin spam).
- Animación de estado vía clases; reduced-motion: sin rebote/parpadeo, sprite estático del estado actual.

## Requisitos no funcionales
- Solo `transform`/`opacity` (+ audio si aplica); `prefers-reduced-motion` respetado (M01); sin JS el contenido es completo; presupuestos y WCAG 2.2 AA de `AGENTS.md`; Pink Noir claro/oscuro/sistema.
- Sin intervalos por frame: recalcular al cargar, al volver la pestaña visible y tras cada acción; tick opcional ≥30s solo si la pestaña está visible.

## Criterios de aceptación verificables
- [ ] Primera visita: mascota creada con stats iniciales y nombre; persiste tras recarga.
- [ ] Alimentar/Jugar/Limpiar cambian stats en la dirección esperada y se guardan.
- [ ] Decay simulado (reloj manipulado en test): stats bajan con el tiempo; ausencia larga ⇒ descanso, nunca muerte ni reset.
- [ ] Edad = días desde creación; nombre editable persiste.
- [ ] Sin JS: dispositivo y sprite inicial visibles; botones inertes.

## Pruebas
Build (`cd frontend && npm run build`), ES/EN, claro/oscuro/sistema, teclado, sin JS y reduced-motion; registrar comando/resultados en checkpoint. Evidencia visual en `docs/01-ux-design/evidence/a0x-*/` (local, convención existente). Sin suite frontend: validación CDP cuando aplique.
- Manipular `lastSeenAt` en localStorage para probar decay/descanso sin esperar días reales.

## Riesgos
Pixel-art que parezca copia de una IP existente → siluetas/diseño propios documentados. Nombres de mascota inventados sin aprobación → placeholder hasta OK del propietario.

## Estrategia Git
Rama `feature/a02-virtual-pet` desde `develop` actualizado (con PR #22 integrada si aún está abierta: apilar o esperar su fusión); PR hacia `develop`; no fusionar sin revisión del propietario; no tocar `main`.

## Instrucciones para continuar
1. Leer `AGENTS.md`, `docs/01-ux-design/accessories/README.md` y `.local/HANDOFF.md`.
2. Leer solo este archivo y sus dependencias.
3. Verificar rama/SHA/árbol y continuar desde `.local/PROGRESS.md`.
4. Crear estado/persistencia y una sola sprite (normal) con las 3 acciones; resto de sprites en iteración siguiente del mismo módulo.
5. Actualizar docs del módulo + checkpoints privados antes de finalizar; guardar checkpoint si falta contexto.

## Definición de terminado
Todos los criterios marcados con evidencia (comando/captura/check), build verde y checkpoint actualizado. Sin evidencia, el estado sigue «en curso».
