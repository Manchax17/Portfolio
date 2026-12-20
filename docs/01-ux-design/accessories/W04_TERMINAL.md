# W04 — Terminal Bash simulada

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** W04. **Objetivo:** CommandRegistry + terminal: help, ls, cd, pwd, cat, tree, clear, whoami, echo, fastfetch (datos reales + entorno virtual etiquetado). Sin ejecutar comandos reales; sonido terminal.* solo tras interacción.

## Implementado
- `virtual-desktop/terminal-session.ts` (puro): parser con comillas simples/dobles y rechazos de sintaxis no soportada (`| > < & ;` `` ` `` `$(...)`, comillas sin cerrar); `CommandRegistry` declarativo y extensible (`registerCommand` sin tocar el intérprete); sesión por instancia (`cwd` de sesión, historial capado a 100 sin duplicados consecutivos, salida capada a 300 líneas, entrada capada a 500); `completeInput` (comandos y rutas del VFS); los 10 comandos sobre el VFS de W03 (`ls` con `/` en directorios, `cd` sin args→home y sin mutar cwd si falla, `cat` multi-archivo, `tree` recursivo, `whoami`→`manchax17`, `echo` literal sin expansiones, `clear` sin destruir sesión, `fastfetch` v1 con nombre/@alias/rol/stack reales + Pink Noir Web OS/shell/FS/tema/runtime etiquetados como virtuales, sin hardware inventado). Nada se persiste: tras recargar la sesión empieza nueva en home (los datos guardados son solo los de las apps).
- `virtual-desktop/Terminal.astro`: prompt `manchax17@pink-noir:<cwd>$` (home como `~`), salida como **texto** (nunca HTML), historial ↑/↓ con borrador, Tab, `Ctrl+L`, `Ctrl+C` (cancela solo sin selección; con selección copia), Enter explícito dentro del gesto, foco al hacer clic salvo seleccionando, scroll interno sin desplazar la página. SSR con ayuda estática visible sin JS. Registrada en el escritorio profesional (sustituye el mock de botones anterior, que se retira del markup) y alojada por el WindowManager en ambas perspectivas (nodo único, ADR-0016).
- Audio: `terminal.ok/error` (categoría `terminal`, clave `vf-sound-terminal` activada por defecto al 25% global, toggle en Configuración vía la infraestructura de A03); un blip por comando ejecutado, nunca por tecla, inicialización o cambio de perspectiva. Sintaxis fuera de alcance: pipes, redirecciones, sustituciones, `sudo`/`rm`/escritura — error controlado, no ejecución.

## Dependencias
- W02 (como aplicación), W03. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Alcance
- CommandRegistry + terminal: help, ls, cd, pwd, cat, tree, clear, whoami, echo, fastfetch (datos reales + entorno virtual etiquetado). Sin ejecutar comandos reales; sonido terminal.* solo tras interacción.
- Sin funcionalidades fuera de este módulo; no modificar el comportamiento de Bit/Disc Player salvo la adaptación mínima indicada en W07.

## Criterios de aceptación verificables
- [x] Los 10 comandos funcionan sobre el VFS real ES/EN, claro/oscuro (tema oscuro fijo de terminal, contraste AA) y móvil. *(Tests puros + CDP.)*
- [x] Sin JS: prompt y ayuda estática visibles; la información profesional sigue en el editor. *(SSR verificado en build/CDP inicial.)*
- [x] Cero errores nuevos de consola; límites de memoria (historial/salida/entrada) acotados.
- [x] Un solo nodo `[data-terminal-app]`; sesión e identidad conservadas al minimizar/reabrir y cambiar de perspectiva. *(CDP.)*
- [x] Entrada HTML/JS tratada como texto; sintaxis no soportada = error controlado, sin ejecución arbitraria. *(Tests puros + CDP sin elementos inyectados.)*

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.

- W04: `node frontend/scripts/check-terminal.mjs` — 55 checks (10 comandos, registro extensible, comillas, sintaxis no soportada, desconocidos, cd fallido sin mutar cwd, historial, autocompletado, límites, sesiones separadas, HTML literal, módulo sin eval/FS real) + CDP Chrome ad hoc (comandos reales, prompt dinámico, historial ↑/↓ con borrador, Tab, Ctrl+C/L, perspectiva con identidad y sesión, gating `vf-sound-terminal=off`, EN, móvil, 0 errores). Regresiones: VFS (51), window-manager, disc (36), pet, audio+geometría; build ES/EN. Capturas locales no versionadas en `docs/01-ux-design/evidence/w04-virtual-bash-terminal/`. Pendiente humano: escucha de blips y tacto real.

## Estrategia Git
Rama `docs/w00-virtual-desktop-architecture` es solo W00; este módulo abre su propia rama `feature/w04-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
