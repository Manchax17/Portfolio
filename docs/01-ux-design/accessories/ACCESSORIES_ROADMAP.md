# Accessories Roadmap — orden, ramas y checkpoints

## Orden de ejecución
1. **A01** Contenedor — esqueleto responsive en `#sobre-mi`.
2. **A02** Mascota Virtual — estado, sprites, cuidados, persistencia, descanso.
3. **A03** Audio 8 bits — audio global y Bit activados, volumen 25%, solo tras interacción; adelanta preferencias de audio de A05 con persistencia y reset.
4. **A04** Reproductor de Discos — visual, sin audio real jamás.
5. **A05** Integración de preferencias — visibilidad de mascota y reproductor en el panel + reset; audio adelantado a A03.
6. **A06** Validación integral — matriz completa y veredicto.

## Estrategia Git (por módulo)
- Una rama por módulo (`feature/a01-desktop-accessories`, `feature/a02-virtual-pet`, `feature/a03-shared-audio-engine`, `feature/a04-disc-player`, `feature/a05-accessories-preferences`, `docs/a06-accessories-validation`) desde `develop` actualizado; si la PR anterior de la fase sigue abierta, apilar/PR encadenada en lugar de rebasar sin permiso.
- Commits `type(scope): description`; PR hacia `develop`; el propietario fusiona. No tocar `main` ni desplegar producción manualmente. No mezclar módulos en una PR.

## Prompts cortos por módulo
- **A01:** «Ejecuta solo A01 según docs/01-ux-design/accessories/A01_CONTAINER.md. Contenedor DesktopAccessories en #sobre-mi tras el escritorio, responsive, data-reveal body. Sin mascota ni discos todavía.»
- **A02:** «Ejecuta solo A02 según docs/01-ux-design/accessories/A02_VIRTUAL_PET.md. Mascota pixel-art SVG propia, stats con decay por timestamps, persistencia vf-pet, descanso sin muerte. Sin sonidos.»
- **A03:** «Ejecuta solo A03 según docs/01-ux-design/accessories/A03_AUDIO_8BIT.md. Web Audio original tras interacción, global y Bit activados, volumen inicial 25%, preferencias guardadas prioritarias y controles de audio en el panel, sin archivos.»
- **A04:** «Ejecuta solo A04 según docs/01-ux-design/accessories/A04_DISC_PLAYER.md. Disco iridiscente CSS, 3 diseños, controles visuales y progreso simulado. Sin audio real ni autoplay.»
- **A05:** «Ejecuta solo A05 según docs/01-ux-design/accessories/A05_PREFERENCES.md. Switches de visibilidad de mascota/reproductor con persistencia y reset, sin duplicar audio de A03.»
- **A06:** «Ejecuta solo A06 según docs/01-ux-design/accessories/A06_INTEGRATED_VALIDATION.md. Matriz completa ES/EN, temas, navegadores, móvil, teclado, reduced-motion, sin JS y no-regresión M01–M05.»

## Protocolo de continuidad
Igual que en motion: `AGENTS.md` → este índice (`README.md` de accessories) → módulo asignado (+dependencias) → `.local/HANDOFF.md`; verificar rama/SHA; continuar desde `.local/PROGRESS.md`; checkpoint con módulo, SHA, archivos, pruebas, pendientes y siguiente acción exacta. «Terminado» solo con evidencia verificable.

## Extensiones comprometidas posteriores a A06 (aprobadas, no iniciadas)

### Virtual Desktop
- Gestor de ventanas reutilizable (abrir/cerrar/enfocar/arrastrar según alcance que se defina).
- Dos instancias independientes del escritorio (profesional y de accesorios) sin compartir estado de ventanas.
- **Escritorio profesional:** terminal Bash simulada, `fastfetch` personalizado, sistema de archivos virtual, explorador y visor Markdown con los archivos ya existentes (`trayectoria.md`, `about.md`, `projects/`, `technologies.md`).
- **Escritorio de accesorios:** VirtualPet y DiscPlayer como ventanas (el contenedor A01 se adapta sin rehacer componentes; el estado `vf-pet` no depende del contenedor).
- Integración con el motor de audio compartido (A03): categorias `desktop`/`terminal`.

### Codec Communication
- Interfaz original inspirada en las comunicaciones de Metal Gear Solid (sin assets ni nombres de la franquicia).
- Ubicación: pantalla derecha de la portada.
- Personaje desconocido a la izquierda; retrato estilizado del propietario a la derecha (**fotografía de referencia pendiente de entrega**).
- Diálogos, animaciones y efectos sonoros originales vía el motor compartido (categoría `codec`).

Ambas extensiones son fases comprometidas posteriores a A06; códigos de módulo por asignar. No se implementan en A02-R1 ni en A03–A06 salvo lo ya descrito.

## Definición de terminado de la fase
A01–A06 con criterios verificados e informe A06; los pendientes de dispositivo real quedan listados sin maquillar.
