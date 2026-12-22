# Accessories Roadmap — orden, ramas y checkpoints

## Orden de ejecución
1. **A01** Contenedor — esqueleto responsive en `#sobre-mi`. *(Integrado, PR #24.)*
2. **A02** Mascota Virtual — estado, sprites, cuidados, persistencia, descanso. *(Integrado, PR #25.)*
3. **A03** Audio 8 bits — motor compartido, global y Bit activados, volumen 25%, solo tras interacción. *(Integrado, PR #26; escucha real confirmada por el propietario.)*
4. **A04** Reproductor de Discos — visual, sin música real jamás; blips de control vía A03. *(Implementado en esta sesión; pendiente revisión del propietario.)*
5. **W00** Arquitectura del escritorio virtual — estrategia de perspectivas (ADR-0016: nodo único portable). *(Documentado; pendiente revisión del propietario.)*
6. **W01** Componente base de escritorio reutilizable.
7. **W02** Gestor de ventanas (abrir/cerrar, arrastre, minimizar, maximizar/restaurar, foco, orden, límites, teclado, táctil/móvil, sonidos vía `audio.ts`).
8. **W03** Sistema de archivos virtual.
9. **W04** Terminal Bash simulada (sin ejecutar comandos reales ni acceder al FS real del visitante).
10. **W05** `fastfetch`, explorador de archivos y visor Markdown. *(Candidato en curso; revisión visual y funcional pendiente; ver [W05](W05_APPS.md).)*
11. **W06** Integración del escritorio profesional (instancia 01, dentro de Sobre mí).
12. **W07** Integración del escritorio de accesorios (instancia 02: Bit y Disc Player como ventanas, reutilizando `VirtualPet.astro`/`DiscPlayer.astro` y su estado; no reimplementar).
13. **C00–C05** Codec Communication (ver extensión abajo). *(C00–C02 integrados; C03 en PR #41; C04 planificado; candidato C05 con verificaciones automáticas en la misma PR, pendiente de revisión del propietario. Ver [C05](C05_CODEC_HERO_INTEGRATION.md).)*
14. **W09** Correcciones de experiencia (default virtual, distribución inicial, explorador/visor compactos) — **antes de C02**, por decisión del propietario. *(Implementado en esta rama; ver [W09](W09_DESKTOP_EXPERIENCE_CORRECTIONS.md).)*
15. **DTE00–DTE06** Pink Noir Desktop OS (escritorio unificado; ver [DTE00](DTE00_PINK_NOIR_DESKTOP_OS.md) y [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md)): DTE00 arquitectura → DTE01 instancia única → DTE02 shell/wallpapers/taskbar → DTE03 tray/reloj → DTE04 expandido/fullscreen → DTE05 documentos con pestañas → DTE06 interacciones avanzadas. *(DTE00 documentado en esta rama.)*
16. **W10** Workspace escribible y **A07** reproductor funcional: planificados, a implementar **después de C05** (y tras DTE si el propietario lo confirma). Ver [W10](W10_WRITABLE_WORKSPACE.md) y [A07](A07_FUNCTIONAL_DISC_PLAYER.md).
17. **A05 / W08** Consolidación de preferencias, controles locales/rápidos y cambio de perspectivas.
18. **A06 / M06** Validación integral y cierre de pruebas pendientes.

## Estrategia Git (por módulo)
- Una rama por módulo (`feature/a01-desktop-accessories`, `feature/a02-virtual-pet`, `feature/a03-shared-audio-engine`, `feature/a04-disc-player`, `feature/w00-virtual-desktop-architecture`, …) desde `develop` actualizado; si la PR anterior sigue abierta, apilar/PR encadenada en lugar de rebasar sin permiso.
- Commits `type(scope): description`; PR hacia `develop`; el propietario fusiona. No tocar `main`, ni publicar releases, ni desplegar producción manualmente. No mezclar módulos en una PR.

## Prompts cortos por módulo
- **A01:** «Ejecuta solo A01 según docs/01-ux-design/accessories/A01_CONTAINER.md. Contenedor DesktopAccessories en #sobre-mi tras el escritorio, responsive, data-reveal body. Sin mascota ni discos todavía.» *(Hecho.)*
- **A02:** «Ejecuta solo A02 según docs/01-ux-design/accessories/A02_VIRTUAL_PET.md.» *(Hecho.)*
- **A03:** «Ejecuta solo A03 según docs/01-ux-design/accessories/A03_AUDIO_8BIT.md.» *(Hecho; propietario confirmó escucha real correcta.)*
- **A04:** «Ejecuta solo A04 según docs/01-ux-design/accessories/A04_DISC_PLAYER.md. Disco iridiscente CSS, catálogo aprobado, controles visuales, progreso simulado y persistencia segura. Sin música real ni autoplay.» *(Hecho en esta sesión; pendiente revisión.)*
- **W00:** «Ejecuta solo W00: arquitectura del escritorio virtual. Evalúa montar/desmontar/trasladar vistas entre perspectiva virtual y convencional sin perder estado de Bit ni del Disc Player (única fuente de verdad, sin duplicar listeners, temporizadores ni AudioContext). Sin implementar todavía el gestor de ventanas.»
- **W00:** «Arquitectura en [W00_VIRTUAL_DESKTOP_ARCHITECTURE.md](W00_VIRTUAL_DESKTOP_ARCHITECTURE.md) + ADR-0016 (nodo único portable). Pendiente revisión del propietario.»
- **W01:** «Ejecuta solo W01 según docs/01-ux-design/accessories/W01_COMPONENT.md y W00_VIRTUAL_DESKTOP_ARCHITECTURE.md. Componente base VirtualDesktop reutilizable con dos instancias y perspectivas por traslado de nodo (ADR-0016), sin gestor de ventanas todavía.»
- **W02–W08:** documentación modular en `W0N_*.md` de este directorio; prompt específico al asignar cada módulo.
- **C00:** «Planificación en [C00_CODEC_ARCHITECTURE.md](C00_CODEC_ARCHITECTURE.md) y módulos C01–C05. Pendiente revisión y entrega de retratos aprobados (rutas exactas); no generar retratos provisionales como definitivos.»
- **C01:** «Interfaz implementada; C05 sustituye el encaje dentro del monitor por dos perspectivas hermanas e independientes.»
- **C02–C05:** documentación modular en `C0N_*.md`; prompts específicos al asignar cada subfase (C02 exige las rutas exactas de los recursos aprobados por el propietario).
- **DTE01:** «Ejecuta solo DTE01 según DTE01_UNIFIED_DESKTOP.md y DTE00_PINK_NOIR_DESKTOP_OS.md: una única instancia VirtualDesktop con registro y WindowManager únicos, migrando geometrías vf-wm-professional/accessories a vf-wm-unified sin perder estado ni duplicar listeners/timers (ADR-0016/0017). Sin shell nueva todavía (DTE02).»
- **A05/W08:** «Ejecuta A05/W08 según A05_PREFERENCES.md y ACCESSORIES_ROADMAP.md §Datos predeterminados y controles rápidos. Consolida visibilidad de accesorios, controles locales (Hero y junto a escritorios) y cambio de perspectiva sobre la misma infraestructura de preferencias.»
- **A06/M06:** «Ejecuta A06/M06 según A06_INTEGRATED_VALIDATION.md. Matriz completa ES/EN, temas, navegadores, móvil, teclado, reduced-motion, sin JS, perspectivas y no-regresión M01–M05/W/C.»

## Protocolo de continuidad
Igual que en motion: `AGENTS.md` → este índice (`README.md` de accessories) → módulo asignado (+dependencias) → `.local/HANDOFF.md`; verificar rama/SHA; continuar desde `.local/PROGRESS.md`; checkpoint con módulo, SHA, archivos, pruebas, pendientes y siguiente acción exacta. «Terminado» solo con evidencia verificable.

## Extensiones comprometidas (decisión del propietario, no opcionales)

### Virtual Desktop (W00–W07) — funcionalidad comprometida
Componente base de escritorio reutilizable con **dos instancias independientes** (estado de ventanas propio por instancia; servicios y componentes funcionales compartidos):

- **Instancia 01 — Escritorio profesional** (dentro de Sobre mí): iconos interactivos, gestor de ventanas, explorador de archivos, terminal Bash simulada, visor Markdown, sistema de archivos virtual, barra de tareas/dock y aplicaciones/archivos abribles con clic. Estructura inicial: `trayectoria.md`, `about.md`, `projects/`, `technologies.md`; `projects/` reutiliza los datos reales del portafolio. Terminal inicial: `help`, `ls`, `cd`, `pwd`, `cat`, `tree`, `clear`, `whoami`, `echo`, `fastfetch`. `fastfetch` con presentación personalizada: información profesional real del propietario + entorno virtual claramente identificado. Nunca ejecutar comandos reales ni acceder al FS real del visitante.
- **Instancia 02 — Escritorio de accesorios** (después del profesional): Bit y Disc Player como aplicaciones abribles, cerrables, minimizables y maximizables. Reutiliza `VirtualPet.astro`, `DiscPlayer.astro` y sus lógicas de estado; no se reimplementan.
- **Gestor de ventanas (W02):** apertura/cierre, arrastre, minimización, maximización, restauración, foco, orden, límites del contenedor, teclado, adaptación móvil/táctil y sonidos vía `audio.ts` (categoría `desktop`).

### Dos perspectivas de presentación (decisión aprobada)
Cada escritorio ofrece **perspectiva virtual** (aplicaciones dentro del escritorio interactivo) y **perspectiva convencional** (los mismos componentes directamente en la página, con el diseño aprobado). Cambiar de perspectiva **no** crea una segunda mascota ni reinicia estadísticas/nombre/edad de Bit, ni pierde el estado del reproductor, ni duplica listeners, AudioContext, temporizadores, datos ni efectos involuntarios: una única fuente de verdad por aplicación, estados funcionales independientes de los contenedores visuales. W00 evalúa la estrategia de montar/desmontar/trasladar vistas; no se implementa aún. Junto a cada escritorio habrá un control de perspectiva (consolidado en A05/W08).

### Codec Communication (C00–C05) — extensión comprometida
Interfaz de comunicación original inspirada en Metal Gear Solid, **sin recursos gráficos/sonoros ni nombres de la franquicia**. C05 sustituye la anterior ubicación dentro del monitor: Codec e ilustración son perspectivas independientes y exclusivas del lado derecho del Hero. C02 aportó los retratos aprobados; C03 aporta sesión y diálogos. C04 y su audio original siguen pendientes. El candidato C05 tiene evidencia automática y capturas `final-01..08`, aún sin aprobación del propietario; requiere revisión visual, accesibilidad manual, uso táctil físico y escucha cuando corresponda. La altura reservada deja espacio vacío bajo la ilustración móvil. A06/M06 mantienen el seguimiento de rendimiento y lifecycle; ver [C05](C05_CODEC_HERO_INTEGRATION.md).

## Datos predeterminados y controles rápidos (aprobados; aplicación progresiva)
Las experiencias interactivas están **activadas por defecto**; estos valores objetivo se aplican progresivamente cuando cada funcionalidad exista, las preferencias guardadas prevalecen y se respetan las preferencias de accesibilidad del sistema. Sin autoplay de audio ni del reproductor.

| Preferencia | Default objetivo |
|---|---|
| Sakura | activada |
| Animaciones | activadas |
| Codec Communication | activado |
| Escritorio profesional virtual | activado |
| Escritorio virtual de accesorios | activado |
| Bit visible / Disc Player visible | visibles |
| Audio global / sonidos de aplicaciones | activados |
| Volumen | 25% |
| Navegador lateral | desactivado (excepción conservada) |

`PortfolioSettings.astro` sigue siendo el componente central de preferencias: los controles rápidos del Hero (Sakura, Codec, Audio, Animaciones), el control de perspectiva junto a cada escritorio y los controles contextuales de accesorios reutilizan la **misma infraestructura de estado** (un cambio local se refleja al instante en Configuración y viceversa; todo persiste y participa en el restablecimiento). Iconos comprensibles, nombres accesibles y tooltips, sin textos innecesarios ni saturar el Hero. La consolidación es A05/W08; A04 solo adelantó el toggle de sonidos del reproductor (categoría `disc`) siguiendo el patrón de A03, sin tocar Sakura ni controles de funcionalidades futuras.

## Despliegue definitivo (fase futura, tras completar funcionalidades)
No se configura todavía (ni AWS, ni GitHub Actions/workflows, ni cambios en Netlify). Fase futura coordinada con D01 y la estrategia de versionado (`docs/deployment/`): AWS EC2, GitHub Actions CI/CD, frontend Astro + backend Spring Boot + PostgreSQL, evaluación de Docker/Nginx, HTTPS, gestión segura de secretos, backups, health checks, rollback, GitHub Deployments y trazabilidad commit ↔ Release ↔ despliegue real. La arquitectura definitiva de infraestructura se decidirá cuando corresponda. Ver `VERSIONING.md` (v0.4.0 Virtual Desktop, v0.5.0 Codec Communication como objetivos).

## Definición de terminado de la fase
A04 + W00–W08 + C00–C05 + A05/W08 implementados por módulos con criterios verificados, A06/M06 con informe y veredicto; los pendientes de dispositivo real quedan listados sin maquillar.
