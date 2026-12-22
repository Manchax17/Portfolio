# DTE00 — Pink Noir Desktop OS: arquitectura y migración al escritorio unificado

**Estado:** Planificación (solo documentación). **Módulo:** DTE00. Decisión registrada en [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md). Sustituye la organización de **dos instancias** de W00–W09 por **una única instancia** de escritorio; ADR-0016 (nodo único portable) sigue vigente.

## 1. Arquitectura actual (verificada)

- Dos instancias de `VirtualDesktop` con managers independientes: **professional** (`vf-wm-professional`, apps editor/terminal/explorer/viewer + accesos de archivo) dentro de `PortfolioDesktop` en `#sobre-mi`, y **accessories** (`vf-wm-accessories`, Bit/Disc Player) en `DesktopAccessories`, una tras otra.
- Cada instancia tiene su superficie, su fila de iconos de apps y su taskbar; registrar apps exige elegir instancia (`createProfessionalApps`/`createAccessoryApps`).
- Perspectivas por instancia (`vf-desktop-perspective-<instance>`, W09): virtual por defecto en primera visita; convencional SSR sin JS en ambos casos.
- VFS único compartido por terminal/explorador/visor; audio compartido (A03 + `desktop.*`/`terminal.*`/`codec.*` en curso); aplicaciones singleton por `querySelector` (Bit, Disc Player, terminal, explorador, visor).
- El Codec es **independiente** del escritorio (Hero, perspectiva propia separada de la ilustración en C05): no se toca en esta evolución.

## 2. Arquitectura objetivo: Pink Noir Desktop OS (una instancia)

```
#sobre-mi
└─ VirtualDesktop (única instancia, id 'unified')
   ├─ Superficie (wallpaper Pink Noir Light/Dark, iconos de apps/archivos/carpetas)
   ├─ Ventanas (único WindowManager: abrir/cerrar/min/max/arrastrar/redimensionar/z/foco)
   ├─ Taskbar inferior: menú de aplicaciones · ancladas · abiertas/minimizadas (indicadores)
   │                      · volumen (audio.ts) · expandir/fullscreen · reloj · configuración
   └─ Área convencional (host SSR de las mismas vistas cuando no hay escritorio)
Aplicaciones: Terminal · Explorador · Documentos (Markdown) · Bit · Disc Player · Configuración
(Fastfetch = comando de la Terminal, no app separada.)
```

Principios: un solo `WindowManager`, un solo `ApplicationRegistry` (`createUnifiedApps`), una superficie, una taskbar, un menú de aplicaciones, el mismo VFS y la misma infraestructura de audio. Nada se reimplementa: cada app conserva componente, sesión y estado; lo que cambia es el contenedor y el registro (las vistas se renderizan una vez y se trasladan —ADR-0016— entre el host convencional y su ventana).

## 3. Estrategia de migración (DTE01)

1. **Registro único**: `createUnifiedApps()` reúne las 7 entradas (editor/terminal/explorer/viewer de W05–W06 + pet/disc de A02/A04 + settings). La app de Configuración reutiliza el contenido de `PortfolioSettings` como ventana (sin duplicar el panel global del header, que sigue existiendo como acceso rápido).
2. **Manager único**: nuevo estado `vf-wm-unified`. Migración de geometrías al primer arranque: se siembran las ventanas conocidas desde `vf-wm-professional` (editor/terminal/explorer/viewer) y `vf-wm-accessories` (pet/disc), con z-order = profesionales primero y accesorios después; claves viejas se conservan (no se borran) hasta validar la migración en A06/M06.
3. **Preferencias de perspectiva**: `vf-desktop-perspective-unified` hereda el valor guardado (gana professional si existe; si no, accessories; si ninguno, virtual por defecto W09). Las demás preferencias funcionales (`vf-pet`, `vf-disc-player`, `vf-sound-*`) **no se tocan**.
4. ** hosts convencionales**: los paneles actuales de `#sobre-mi` (monitor con editor/terminal/explorer/viewer + paneles de accesorios) pasan a ser el host convencional de la instancia única; el bloque de accesorios deja de ser una segunda superficie separada.
5. **Distribución inicial**: primera visita con Editor/Terminal abiertos y el resto cerrados (misma política W09), Bit y Disc Player disponibles desde iconos/tarea (su estado inicial por defecto se decide en DTE01: propuesta, Bit abierto y Disc cerrado —Bit es la mascota ambiental—; a confirmar en la revisión de DTE01).

## 4. Shell y organización visual (DTE02/DTE03)

- Se elimina la doble fila actual (iconos arriba + taskbar abajo redundante) por el modelo clásico: **superficie** con wallpaper e iconos de archivos/carpetas/accesos (seleccionables, doble clic/Enter/botón táctil como en W06) y **taskbar inferior única** con menú de aplicaciones, ancladas, indicadores por ventana/grupo, volumen conectado a `audio.ts`, control de expandir/fullscreen, reloj real y acceso a configuración.
- Se distingue explícitamente **aplicación ≠ ventana ≠ documento ≠ acceso directo**: los accesos de `about.md`/`trayectoria.md`/`technologies.md` abren/enfocan la app de Documentos (DTE05) con ese documento; **no** crean iconos propios en la taskbar ni resaltan todos a la vez (la taskbar refleja la app Documentos activa, no cada documento).
- **Wallpapers**: dos recursos independientes originales (Light: paisaje de montañas/sakura/lago pastel; Dark: mismo entorno nocturno ciruela/violeta/rosa), sin UI incrustada (nunca las capturas mockup como fondo). Declaración y entrega como en C02: rutas exactas del propietario, sin recorrer directorios; recomendación 2560×1440 WebP sRGB ≤300KB por tema, misma composición para alternar por tema. Hasta su entrega, DTE02 desarrolla la shell con un fondo CSS provisional claramente no definitivo.

## 5. Espacio de documentos Markdown (DTE05)

El Editor (W05) y el Visor evolucionan a **una sola app de Documentos** con pestañas: múltiples documentos abiertos, cambio de activo, cierre individual, Preview/Source por pestaña (recordado en la sesión), navegación por archivos (árbol/breadcrumbs del VFS) y apertura desde explorador/iconos sin duplicar la app. Los documentos oficiales siguen **protegidos** (solo lectura): la escritura es W10, sobre copias locales.

## 6. Modos de presentación (cuatro estados)

1. **Integrado** (defecto con JS, primera visita): escritorio unificado en `#sobre-mi`.
2. **Convencional** (preferencia persistida): las mismas vistas en página, sin superficie/taskbar, como hoy; fallback SSR sin JS.
3. **Expandido**: el contenedor del escritorio ocupa el viewport con CSS (transitorio; no se persiste ni se reentra solo al recargar).
4. **Pantalla completa real** (Fullscreen API, DTE04): transitorio y solo por gesto explícito.

Expandido/fullscreen conservan estado completo (ventanas, pestañas, terminal, explorador, Bit, Disc Player —incl. su reproducción—) sin reconstruir el escritorio; al salir se recalcan límites del gestor. Detalle del contrato Fullscreen: [DTE04_FULLSCREEN.md](DTE04_FULLSCREEN.md).

## 7. Bandeja del sistema (DTE03)

Reloj real del dispositivo (`Intl.DateTimeFormat` ES/EN, actualización por minuto —sin temporizadores de segundos innecesarios—) con calendario desplegable del mes actual; control de volumen enlazado a las preferencias de `audio.ts` (misma fuente que Configuración); acceso a configuración; control de expandir/fullscreen. Prohibido: batería/Wi-Fi/CPU/RAM/conectividad ficticios como si fueran reales —`fastfetch` sigue etiquetado como entorno virtual—.

## 8. Riesgos y decisiones pendientes

| Riesgo / decisión | Mitigación / siguiente paso |
|---|---|
| Migración de geometrías guardadas incompatible | Siembra validada con clamps W02; claves viejas conservadas hasta A06/M06; fallback a distribución por defecto. |
| Coste de layout al mostrar todo junto (seguimiento W05/W06) | Unificar reduce superficies duplicadas; aun así, A06/M06 debe medir INP/presupuestos con el escritorio único. |
| Wallpapers no entregados | Rutas exactas solicitadas al propietario (como en C02); DTE02 no se cierra sin fondos aprobados o degradado CSS aceptado. |
| Configuración como app vs panel global | DTE01 decide si la ventana reutiliza el panel tal cual o un subconjunto; en cualquier caso, una sola fuente de preferencias (settings.ts). |
| Interacción en móvil (superficie + taskbar) | DTE02: ventanas a pantalla del área en contenedores estrechos (patrón W02) y taskbar compacta; validación 320/390. |
| Codec | Fuera del escritorio unificado (Hero independiente aprobado): no se mueve ni se redibuja en DTE. |

## 9. Criterios de aceptación de DTE00
- [x] Arquitectura actual y objetivo documentadas con migración de persistencias sin pérdida de datos funcionales.
- [x] Compatibilidad ADR-0016 explícita (nodo único, sin clonación) + ADR-0017 que sustituye la decisión de dos instancias.
- [x] Contrato Fullscreen (DTE04) especificado antes de implementarlo en su módulo.
- [x] Roadmap DTE01–DTE06 + posteriores (W10, A07, A05/W08, A06/M06) actualizado; checkpoints privados al día.

## Definición de terminado
Documentación revisable por el propietario, sin cambios de código en esta rama. DTE01 no empieza hasta aprobar este plan.
