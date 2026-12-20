# W00 — Arquitectura del escritorio virtual

**Estado:** Arquitectura definida (solo documentación); **módulo:** W00, sin implementar W01+. Decisión de perspectivas en [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md) (Proposed, pendiente de revisión del propietario). Continuación de A04 ([PR #28](https://github.com/Manchax17/Portfolio/pull/28) hacia `develop`; esta rama se apila sobre ella hasta su fusión).

## Objetivo
Sistema reutilizable de escritorios virtuales con dos instancias independientes (profesional y accesorios), aplicaciones registrables sin tocar el gestor de ventanas, y dos perspectivas de presentación sobre una **única fuente de verdad por aplicación**.

## 1. Inspección focalizada (estado real verificado en W00)

| Componente | Responsabilidad / ciclo de vida | Timers · listeners · eventos | Persistencia | Reuso en Virtual Desktop |
|---|---|---|---|---|
| `PortfolioDesktop.astro` | Escritorio actual: monitor con editor/terminal simulados por botones; script inline que alterna `hidden` entre artículos. | Captura `pointerdown/focusin`, `hashchange`; sin temporizadores. | Ninguna. | **No** como gestor. Su contenido (archivos de `copy.ts: immersive.files`) sí es la semilla del FS virtual (W03) y del visor (W05). Sustituido progresivamente en W06. |
| `DesktopAccessories.astro` | Contenedor A01 con slots `pet`/`disc`, `data-reveal`. | Ninguno (presentacional). | Ninguna. | **Directo**: es el anfitrión de la perspectiva convencional de la instancia 02. |
| `VirtualPet.astro` + `pet.ts` | SSR completo; script único que hace `querySelector('[data-pet]')` (singleton), enlaza estado puro (`pet.ts`: decay por timestamps, acciones, parseo seguro). | `setTimeout` de reacción (950ms); `visibilitychange` recarga estado; emite `petaction`/`petrename`. | `vf-pet` (nombre, edad por `createdAt`, estadísticas). | **Directo con adaptación mínima**: su nodo DOM es la vista portable; no admite un segundo montaje (el script solo enlaza el primer `[data-pet]`). |
| `DiscPlayer.astro` + `disc-player.ts` | SSR en pausa; script único `querySelector('[data-disc-player]')`, estado puro separado (catálogo, tick, seek, persistencia segura). | `setInterval` 250ms solo en `playing` y pestaña visible; `visibilitychange` para/persiste; emite `discplayercontrol`. | `vf-disc-player` (selección+posición; nunca `playing`). | **Directo con adaptación mínima**: nodo portable; el tick debe suspenderse cuando la ventana está minimizada/cerrada (W07, ver §6). |
| `audio.ts` (A03) | Motor compartido singleton (guarda `initialized`), un `AudioContext` perezoso, registro de efectos, voces acotadas, gestos confiables. | Listeners de gesto en captura; adaptadores `petaction`/`discplayercontrol`/`petrename`; eventos `soundchange`. | `vf-sound-*` vía `get/apply/resetSoundPreferences`. | **Directo**: categoría `desktop`/`terminal` ya previstas en el tipo; W02/W04 registran efectos (`desktop.*`, `terminal.*`) sin tocar el núcleo. |
| `settings.ts` + `PortfolioSettings.astro` | Panel central: tema, movimiento, navegador, transiciones y audio; sincroniza controles y restablece preferencias. | Listeners por control; emite `navchange`/`soundchange`. | Claves `vf-*` propias; reset acotado (`PREFERENCE_KEYS`). | **Directo, ampliable**: base del futuro *PreferencesStore* (§5); perspectiva y controles rápidos se integran ahí en W08 sin almacén nuevo. |
| `PortfolioPage.astro` | Composición de la página; inicializa ambiente/transiciones. | Scripts de sección. | Ninguna. | **Directo**: montará las instancias; sin JS manda la perspectiva convencional (SSR). |

Consecuencia estructural: Bit y Disc Player asumen **un único montaje por página**. Toda estrategia de perspectivas debe respetar ese hecho (ver ADR-0016).

## 2. Arquitectura objetivo

Dos instancias del mismo componente base, con estado de ventanas independiente y servicios compartidos:

- **Instancia 01 — profesional** (`#sobre-mi`): iconos, ventanas, explorador, terminal Bash simulada, visor Markdown, FS virtual y barra de tareas.
- **Instancia 02 — accesorios** (tras la 01): Bit y Disc Player como ventanas, reutilizando sus vistas y estado actuales.

```
PortfolioPage
├─ VirtualDesktop (instancia profesional) ── WindowManager[01]
│     ├─ DesktopIcon(s) · Taskbar/Dock
│     └─ DesktopWindow(s) ──host──▶ vistas de aplicaciones profesionales
├─ VirtualDesktop (instancia accesorios) ── WindowManager[02]
│     └─ DesktopWindow(s) ──host──▶ [data-pet] / [data-disc-player] (nodos existentes)
├─ ApplicationRegistry (compartido) · VirtualFileSystem (compartido)
├─ CommandRegistry (compartido) · PreferencesStore (settings.ts ampliado)
└─ AudioEngine (audio.ts, único AudioContext) · SakuraAmbient · SectionNavigator
```

Regla de dependencias: el *WindowManager* no conoce las aplicaciones (solo IDs, título, icono y nodo anfitrión); las aplicaciones no conocen al gestor (solo ganchos opcionales de ciclo de vista, §6); VFS/CommandRegistry son lógica pura sin DOM, como `pet.ts`/`disc-player.ts`; toda preferencia pasa por *PreferencesStore*.

### Contratos (nombres adaptados a las convenciones `.astro` + `.ts` puro del repo)

| Pieza | Contrato mínimo |
|---|---|
| `VirtualDesktop.astro` | Props: `instanceId`, `lang`, registro de aplicaciones, perspectiva inicial. Renderiza escritorio (papelera/fondo), iconos, área de ventanas, taskbar y anfitriones convencionales. Sin JS: solo se ve la perspectiva convencional. |
| `DesktopWindow.astro` | Chrome accesible: barra de título (nombre + minimizar/maximizar/cerrar como `<button>` ≥44px), región de contenido anfitriona, foco gestionado. No contiene lógica de aplicación. |
| `DesktopIcon.astro` | Botón con nombre accesible e icono; doble acción unificada (clic/apertura, teclado nativo). Abre o enfoca la ventana (nunca duplica). |
| `Taskbar`/`Dock` (dentro de `VirtualDesktop`) | Lista de aplicaciones abiertas/minimizadas por instancia; activar = enfocar/restaurar; indicador de estado. |
| `WindowManager` (`window-manager.ts`, puro) | Estado por instancia: ventanas `{appId, status: open\|minimized\|closed, bounds, prevBounds, z, focused}` y operaciones de §3. Sin DOM; la vista aplica el estado. |
| `ApplicationRegistry` (`application-registry.ts`) | Registro `{id, title, icon, scope: 'professional'\|'accessory', singleton: true, host: () => elemento anfitrión, hooks?}`. Alta de una app = una entrada + su vista SSR; el gestor no cambia. |
| `VirtualFileSystem` (`virtual-fs.ts`, puro) | Árbol tipado `{name, type:'dir'\|'file', children?, contentRef?}`; resolver rutas (`resolve(cwd, input)`), listar, leer. Solo lectura para el visitante. |
| `CommandRegistry` (`commands.ts`, puro) | Mapa `nombre → handler(ctx)` con `ctx={fs, cwd, args, print}`; parser mínimo (sin pipes/redirecciones en W04). |
| `ApplicationState` | Los estados funcionales existentes (`pet.ts`, `disc-player.ts`) y los futuros (terminal, explorador) viven fuera de las vistas; las vistas solo enlazan. |
| `PreferencesStore` | Evolución de `settings.ts`: `get/apply/reset` por clave `vf-*` + eventos (`soundchange`, `navchange`, futuro `perspectivechange`). Única fuente para panel, controles rápidos y controles locales. |
| AudioEngine | `audio.ts` sin cambios de núcleo: W02 registra `desktop.*`, W04 `terminal.*`, C00 `codec.*`. |

Estructura de archivos propuesta (W01 la confirma; no crearla en W00):

```
frontend/src/components/portfolio/virtual-desktop/
  VirtualDesktop.astro  DesktopWindow.astro  DesktopIcon.astro
  window-manager.ts  application-registry.ts  virtual-fs.ts
  commands.ts  perspective.ts  virtual-desktop.css (si aplica)
frontend/src/components/portfolio/PortfolioDesktop.astro   (convencional 01, se integra en W06)
frontend/src/components/portfolio/DesktopAccessories.astro (convencional 02, se integra en W07)
```

## 3. Gestor de ventanas (contrato para W02)

Operaciones: `open` (si existe → enfocar/restaurar; **nunca duplicar** una app singleton), `close` (oculta y aparca la vista, §6), `minimize`, `toggleMaximize`, `restore` (vuelve a `prevBounds`), `focus-next/previous`, `move/resize`. Invariantes: toda ventana dentro de los límites del contenedor (margen mínimo, tamaño mínimo legible), `z` creciente al enfocar, foco siempre en una ventana visible o en la taskbar, y estado por instancia (abrir algo en 02 no afecta a 01).

Accesibilidad y entrada: botones nativos para chrome; arrastre con Pointer Events + `setPointerCapture` (ratón y táctil); movimiento preciso por teclado cuando la barra de título tiene el foco (flechas con modificador, documentado en W02; sin trampas de foco); objetivos ≥44px; en contenedores estrechos las ventanas se abren maximizadas y el arrastre se desactiva. Sonidos: eventos `desktopaction` emitidos durante la interacción y traducidos por el adaptador existente solo con gesto confiable (categoría `desktop`), igual que `petaction`.

## 4. Sistema de archivos, aplicaciones y terminal (contratos para W03–W05)

Estructura inicial (solo lectura, sin acceso al sistema real del visitante ni ejecución de comandos reales):

```
/home/manchax17/
├─ about.md            (de copy.ts → immersive.files.about)
├─ trayectoria.md      (de copy.ts → immersive.files.trayectoria)
├─ technologies.md     (de copy.ts → immersive.files.technologies)
└─ projects/           (de los datos reales de proyectos del portafolio, bookContent.ts)
```

- **Explorador**: lista directorios del VFS, navegación por rutas, abre archivos en el visor y carpetas en sí mismo.
- **Visor Markdown**: renderiza el contenido referenciado (sin HTML arbitrario; texto escapado + formato mínimo definido en W05) con el mismo contenido que la perspectiva convencional.
- **Terminal**: `help, ls, cd, pwd, cat, tree, clear, whoami, echo, fastfetch` vía *CommandRegistry*; `cd` inválido y `cat` sobre directorio devuelven error simulado legible. `fastfetch`: presentación personalizada con datos profesionales reales existentes (Diego Alejandro Contreras, @Manchax17, rol) y datos del entorno virtual claramente etiquetados como virtuales (p. ej. `OS: Pink Noir OS (virtual)`, `Shell: bash (simulada)`).
- **Bit y Disc Player** son aplicaciones accesorias registradas igual que las profesionales: sin reimplementarlas; W07 solo las aloja.

## 5. Preferencias y controles (contrato para A05/W08)

Defaults aprobados (aplicación progresiva; guardadas y accesibilidad del sistema prevalecen; sin autoplay): escritorios virtuales activados, Codec activado, Sakura y animaciones activadas, Bit/Disc Player visibles, audio activado al 25%, navegador lateral desactivado. Perspectiva por instancia como preferencia nueva (`vf-*-perspective`, nombre/claves finales en W08) con evento `perspectivechange`; controles rápidos en el Hero y control de perspectiva junto a cada escritorio leen/escriben el mismo *PreferencesStore* que `PortfolioSettings.astro` (sincronía inmediata local ⇄ global, persistencia y reset incluidos, `PREFERENCE_KEYS`). Nada de esto se implementa en W00–W07 salvo lo imprescindible para probar perspectivas en su módulo.

## 6. Cambio de perspectivas y ciclo de vida de las aplicaciones

Decisión: **híbrido de nodo único portable** (detalle y alternativas en ADR-0016).

- Las vistas de aplicación se renderizan una sola vez en SSR dentro de su anfitrión **convencional** (sin JS todo el contenido sigue visible, como hoy).
- Con JS, cambiar de perspectiva **traslada el mismo nodo DOM** (`appendChild`) entre el anfitrión convencional y el área de contenido de su ventana. Nunca se clona, re-renderiza ni re-ejecuta el script de la aplicación: listeners, temporizadores, clausura de estado y único `AudioContext` quedan intactos; al mover un nodo no se emiten eventos de aplicación, así que no hay sonidos involuntarios.
- Foco: antes de mover se registra el elemento enfocado dentro de la vista (referencia/`data-focus-key`); tras el traslado se restaura si el cambio se disparó con teclado o si el foco ya estaba dentro; el control de perspectiva conserva el foco cuando está fuera de la vista.
- Ganchos de vista opcionales por aplicación (`onViewHidden/onViewShown`): Bit no los necesita (decay por timestamps); Disc Player suspende su tick cuando su vista está oculta (minimizada/cerrada/aparcada) y lo reanuda al mostrarse si seguía en `playing` — adaptación mínima en W07, sin cambiar su estado persistido.
- Minimizar: ventana oculta en taskbar, vista montada y oculta (no se aparca). Cerrar: la ventana desaparece y la vista se aparca en un anfitrión oculto del escritorio (sigue montada, sin listeners duplicados). Reabrir: se restaura la misma vista. Ocultar por perspectiva convencional: la vista vuelve a su anfitrión convencional en el estado en que quedó (Bit conserva nombre/edad/stats; Disc Player, selección/posición/`playing` visual).
- **Persistencia tras recargar ≠ conservación entre perspectivas.** Tras recargar solo mandan los datos guardados (`vf-pet`, `vf-disc-player`, preferencias `vf-*`); la disposición de ventanas **no** se persiste en el alcance inicial (W02 lo revalúa; por defecto todas cerradas, sin autoplay). Durante la sesión, el cambio de perspectiva conserva el estado en memoria aunque aún no se hubiera guardado.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Doble montaje accidental (2 Bit / 2 temporizadores) | Singleton por `querySelector` actual + registro con `singleton:true`; `open` enfoca en vez de crear; prueba CDP con conteo de nodos `[data-pet]`/`[data-disc-player]` en A06. |
| Foco perdido al mover nodos | Registro/restauración de foco (§6); validación con teclado en W07/A06. |
| Sonidos al cambiar de perspectiva | Mover nodos no emite eventos; adaptadores de audio exigen gesto confiable en curso. |
| Tick del Disc Player avanzando con la ventana cerrada | Gancho de suspensión por vista oculta (W07) + chequeo `visibilityState` existente. |
| Coste de CPU con dos escritorios | Vistas montadas una sola vez; sin bucles por frame; presupuestos de `AGENTS.md` en A06/M06. |
| Sin JS / lector de pantalla | SSR convencional por defecto; virtual solo con JS; chrome con botones nativos y regiones etiquetadas. |

## 8. Criterios de aceptación de W00
- [x] Inspección focalizada documentada con veredicto de reutilización por componente.
- [x] Contratos de las 11 piezas, gestor, VFS/terminal y preferencias escritos.
- [x] Decisión de perspectivas registrada como ADR-0016 con alternativas.
- [x] Documentación modular W01–W08 creada y roadmap/prompt de W01 actualizados.
- [x] Corrección «Codec dentro de la pantalla derecha del Hero» aplicada donde era contradictoria.
- [ ] Revisión arquitectónica del propietario (cierra W00).

## 9. Plan de pruebas (por módulo futuro; W00 es solo docs)
Build ES/EN; CDP: unicidad de nodos y temporizadores tras varios cambios de perspectiva, conservación de estado de Bit/Disc Player, foco por teclado, ventanas dentro del contenedor (1440/390), categorías de audio nuevas con gating, reduced-motion, sin JS (convencional visible), regresión A02/A03/A04 + geometría M04. Escucha real y lectura con lector de pantalla quedan como validación humana en A06/M06.

## Definición de terminado
Este documento + ADR-0016 + módulos W01–W08 aceptables por el propietario, sin código funcional nuevo ni cambios de apariencia en esta rama.
