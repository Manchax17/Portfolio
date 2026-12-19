# A02 — Mascota Virtual

**Estado:** Implementado en `feature/a02-virtual-pet` (pendiente de revisión). **Módulo:** A02. **Objetivo:** Mascota estilo Tamagotchi original: dispositivo retro, pantalla LCD pixel-art, cuidados, persistencia y descanso sin muerte.

**Entrega A02:** `VirtualPet.astro` (slot `pet` de DesktopAccessories) + `pet.ts` (lógica pura) + `pet-sprites.ts` (sprites SVG propios 12×11 por estado/acción). Dispositivo redondeado Pink Noir, pantalla LCD con retícula, sprite server-rendered inicial (visible sin JS), barras Hambre/Felicidad/Limpieza, nombre editable (defecto **Bit**) y edad en días. Botones A Alimentar (+25 hambre/+5 felicidad), B Jugar (+25 felicidad/−8 hambre/−6 limpieza), C Limpiar (+35 limpieza/+3 felicidad), todo clampeado 0–100. Reacciones: sprites eat/play/clean + animación breve por acción (sin animación con reduced-motion). Decay aprobado: hambre −1/6h, felicidad −1/12h, limpieza −1/24h por tiempo real entre `lastSeenAt` y ahora (idempotente: `lastSeenAt` avanza en cada guardado; recargar no doble-aplica). Ausencia ≥7 días ⇒ **descanso**: el desgaste se aplica hasta suelos seguros (hambre 10, felicidad 15, limpieza 10) y el estado es `sleeping`; cualquier acción despierta. **Sin muerte nunca.** Datos corruptos/incompatibles ⇒ mascota nueva segura (parseo validado). Cada acción despacha `window` `CustomEvent('petaction', {detail:{action,status,state}})` — interfaz lista para A03, sin Web Audio en este módulo. Recálculo al cargar y al volver la pestaña visible; sin intervalos continuos.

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
- [x] Primera visita: mascota creada con stats iniciales y nombre; persiste tras recarga. *(CDP: Bit 80/80/90 edad 0; persiste tras reload)*
- [x] Alimentar/Jugar/Limpiar cambian stats en la dirección esperada y se guardan. *(CDP con clics reales: feed 100/85, play felicidad 100 y limpieza 84, clean 100; eventos `petaction` feed/play/clean capturados para A03)*
- [x] Decay simulado (reloj manipulado en test): stats bajan con el tiempo; ausencia larga ⇒ descanso, nunca muerte ni reset. *(2d ⇒ 72/76/88 exacto; 30d ⇒ resting con suelos 10/20/60 y estado «Descansando»; feed despierta a 35)*
- [x] Edad = días desde creación; nombre editable persiste. *(renombre a «Mochi» persiste tras recarga; edad testeada en lógica pura: 0 y 3 días)*
- [x] Sin JS: dispositivo y sprite inicial visibles; botones inertes. *(sprite SVG server-rendered en el HTML)*

## Evidencia (A02)
- **Prueba automatizada versionada:** `frontend/scripts/check-pet-state.mjs` — 26 checks (creación, tasas exactas de decay por hora, idempotencia, clamps, descanso 7d exacto, suelos, despertar, corrupción `not-json`/versión errónea/NaN, round-trip) en verde con `node frontend/scripts/check-pet-state.mjs`. Decisión documentada: tras ausencia larga el desgaste se aplica hasta los suelos (no congela valores altos).
- CDP Chrome: acciones/renombre/decay/descanso/corrupción/teclado (Enter sobre botón focuseado, tras ajustar el evento sintético con `text:'\r'`), reduced-motion detiene la animación del sprite, móvil sin overflow, 0 errores de consola. Capturas locales: `33-a02-bit-light-desktop.png`, `34-a02-bit-en-dark.png`, `35-a02-bit-mobile.png`.
- Pendiente manual: revisión visual del propietario (expresividad del sprite), SR real, táctil real en dispositivo.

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
