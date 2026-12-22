# ADR-0017 — Escritorio virtual unificado (una sola instancia)

- **Estado:** Accepted (decisión del propietario, 2026-12-21)
- **Fecha:** 2026-12-21
- **Relacionados:** ADR-0016 (perspectivas por traslado de nodo — sigue vigente), W00, W09, DTE00_PINK_NOIR_DESKTOP_OS.md

## Contexto
W00–W09 implementaron dos escritorios virtuales independientes (profesional y de accesorios) con managers, superficies y taskbars propias. La revisión humana detectó fricción de UX (doble fila de iconos + taskbar redundante, convencional con todo abierto a la vez) y el propietario aprobó evolucionar hacia **Pink Noir Desktop OS**: una única instancia con superficie, iconos, ventanas y una sola barra de tareas, inspirada en escritorios Linux modernos (KDE Plasma) manteniendo la identidad Pink Noir.

## Decisión
Sustituir las dos instancias por **una única instancia de `VirtualDesktop`** en `#sobre-mi` que integra todas las aplicaciones existentes (Terminal, Explorador, Documentos/Markdown, Bit, Disc Player, Configuración), con un solo WindowManager, un solo registro de aplicaciones, una superficie con wallpaper y una barra de tareas con menú, ancladas, indicadores, volumen, expandir/fullscreen, reloj y configuración. Las aplicaciones no se reimplementan: conservan componente, sesión y estado; solo cambian registro, contenedor y persistencia de geometría (`vf-wm-unified`, sembrada desde las claves anteriores sin borrarlas).

ADR-0016 sigue vigente en su totalidad (traslado del nodo único, sin clonación ni duplicación de listeners/temporizadores/`AudioContext`); esta ADR sustituye únicamente la parte de W00 que fijaba dos instancias independientes.

## Consecuencias
### Positivas
- Experiencia de escritorio coherente (como un entorno real) y navegación única.
- Un solo estado de ventanas que cerrar/reabrir por completo; sin superficies redundantes.
- Base natural para bandeja del sistema, fullscreen y workspace documental con pestañas (DTE03–DTE05).

### Negativas / costes
- Migración de geometrías/preferencias persistidas (mitigada con siembra validada y conservación de claves viejas hasta A06/M06).
- La primera visita muestra más superficie en juego; la distribución inicial debe ser sobria (propuesta DTE00).
- El diseño compacto en móvil exige cuidado (taskbar + ventanas a pantalla del área).

### Neutrales
- El Codec queda fuera del escritorio unificado (Hero independiente, aprobado).
- `fastfetch` sigue siendo un comando de la Terminal, no una app separada.

## Alternativas consideradas
- **Mantener dos instancias** (estado W09): rechazada por decisión del propietario tras revisión visual.
- **Vista convencional como única experiencia**: rechazada; el escritorio integrado es el objetivo, la convencional queda como alternativa/fallback.
