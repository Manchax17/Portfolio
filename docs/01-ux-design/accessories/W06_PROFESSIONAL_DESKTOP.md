# W06 — Escritorio profesional (instancia 01)

**Estado:** Implementado (pendiente revisión visual/funcional del propietario). **Módulo:** W06. **Objetivo:** Integración en #sobre-mi: iconos, terminal, explorador, visor y taskbar; sustituye progresivamente el escritorio actual de PortfolioDesktop conservando su contenido profesional y la vista sin JS.

## Dependencias
- W01–W05. Contrato general: [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md); perspectivas: [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Implementado
- **Iconos de escritorio** (`DesktopShortcut.ts`/`DesktopShortcut.astro`, reutilizando `DesktopIcon`): accesos a **Projects** (carpeta → explorador en `/home/manchax17/projects`), **About me / Trayectoria / Technologies** (documentos → visor en su ruta VFS real), distinguibles de los iconos de aplicación (Terminal, File Explorer, Editor, Visor) por borde discontinuo. Sin contenido duplicado: todo abre los singletons existentes en su ruta.
- **Comunicación entre aplicaciones** (contratos explícitos por eventos, ya usados en W05): `vdesktopopenapp` (abrir/enfocar/restaurar la app singleton vía WindowManager, un solo `desktop.open` si abre) + `openmarkdown {path}` (visor) / `openexplorerpath {path}` (explorador). Si la app está abierta se enfoca y se actualiza documento/ruta; si está minimizada se restaura; si está cerrada se recupera su nodo aparcado. Nada se clona; dock, foco y z-order quedan sincronizados por el gestor.
- **Perspectivas**: convencional SSR sin JS intacta (editor con archivos legibles); virtual por defecto **preparada pero no activada** (el arranque sigue en convencional hasta A05/W08, que organizará las preferencias globales; las guardadas prevalecen). Al cambiar de perspectiva se conservan sesión de terminal, cwd/historial del explorador, documento y modo Preview/Source del visor, geometría/estado de ventanas y preferencias (ADR-0016).
- **Audio**: se reutilizan los `desktop.*` existentes; un icono que abre+ruta no duplica sonidos (la ruta no emite audio).

## Investigación de rendimiento W05 (acotada, 2026-12-20)
Re-ejecutado el comparador versionado (`check-w05-performance-compare.mjs`, modo trace: 6 ensayos contrabalanceados, 390×844, CPU 4×, Chrome headless, builds W04 `e6f2c53` vs candidato W05). Acción «perspectiva virtual» — mayor RunTask / Layout:
- Baseline W04: tareas ~48–57ms máx, Layout ~18–20ms.
- Candidato W05/W06: tareas 37–68ms (con solape: un ensayo fue el más rápido), Layout ~24–38ms, consistente por encima.
Revisión estática focalizada (sin causa pequeña clara): no se detectaron listeners/observadores duplicados ni trabajo de inicialización oculto atribuible; el coste extra dominante es de **layout**, coherente con mostrar 4 ventanas/aplicaciones en vez de 2 al entrar en virtual (+121 nodos DOM: 1440 vs 1319) y con re-acotar geometrías. Ambas builds superan puntualmente el presupuesto de laboratorio «long tasks <50ms» de `PERFORMANCE_BUDGET.md` bajo CPU 4× headless (no es medición de campo INP p75). **Seguimiento obligatorio en A06/M06**: medir INP/presupuestos completos en condiciones documentadas y perfilar la entrada a virtual; no se aplicó ninguna optimización sin evidencia fiable. Detalle y limitaciones en [W05_APPS.md](W05_APPS.md).

## Criterios de aceptación verificables
- [x] Todos los iconos funcionan (Projects, 3 documentos, Terminal, File Explorer) ES/EN, teclado (Space) y móvil 390px. *(check-w06-workspace-browser: 17/17.)*
- [x] Sin JS: la perspectiva convencional SSR sigue mostrando el contenido completo. *(Sin cambios en ese camino; regresión lifecycle W05.)*
- [x] Cero errores nuevos de consola; presupuestos: ver investigación anterior (posible regresión de laboratorio sin resolver, mismo orden de magnitud que el baseline superando 50ms puntualmente).
- [x] Una sola instancia por aplicación tras aperturas repetidas/minimizar/perspectiva. *(CDP: conteos =1, identidad de nodo, estado conservado.)*

## Pruebas
Build (`cd frontend && npm run build`), checks puros existentes, validación CDP y regresión A02/A03/A04 + geometría M04. La escucha real y el lector de pantalla quedan para A06/M06.
- W06: `node frontend/scripts/check-w06-workspace-browser.mjs <dist>` — 17 checks (rutas de iconos, restauración desde minimizado, reutilización sin duplicar, teclado, perspectiva, EN, móvil, 0 errores). Regresiones re-ejecutadas: VFS 51, terminal 55, window-manager, disc 36, pet, audio-engine, audio-browser, professional-apps/markdown/app-state/fastfetch puros y lifecycle W05 (38). Build ES/EN. Captura local no versionada: `docs/01-ux-design/evidence/w06-professional-workspace/01-virtual-surface-shortcuts.png`. Pendiente humano: revisión visual, tacto real, lector de pantalla.

## Estrategia Git
Rama `feature/w06-professional-workspace` desde `develop` actualizado (con PR #34 integrada); PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
