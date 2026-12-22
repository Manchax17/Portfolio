# DTE04 — Escritorio expandido y Fullscreen API

**Estado:** implementación candidata, pendiente de revisión visual y funcional del propietario; no se declara terminada ni aprobada. La evidencia automatizada y las revisiones no sustituyen esa revisión. Worktree: `.local/worktrees/dte04-desktop-fullscreen`; rama `feature/dte04-desktop-fullscreen`; HEAD observado `1f81500c72fb086294d11c113abfba5670382feb`. PR para revisión del propietario pendiente; no fusionar automáticamente.

## Implementación

- El controlador distingue integrado, convencional, expandido CSS y fullscreen nativo. Los dos últimos son transitorios: no se persisten ni se restauran al recargar. El escritorio y sus aplicaciones siguen siendo los mismos nodos funcionales, conforme a [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md) y [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md).
- La expansión ocupa el viewport sin solicitar Fullscreen API. Para evitar el recorte de un ancestro, traslada temporalmente el mismo nodo raíz al `body`, reserva su hueco y lo devuelve al salir. Controla y restaura el scroll; configuración conserva su nodo global y se eleva visualmente.
- La entrada nativa solicita fullscreen sobre el escritorio completo a partir del gesto del visitante, no sobre la página. El controlador observa `fullscreenElement`, `fullscreenchange` y `fullscreenerror`, comprueba el propietario antes de salir y ofrece expansión CSS con aviso accesible ante incompatibilidad o rechazo. No debe desalojar a otro propietario de fullscreen. Hay controles de salida visibles; Escape prioriza paneles y el navegador conserva el control de su salida nativa.
- En fullscreen los mismos nodos globales de configuración y su fondo se trasladan temporalmente al escritorio y regresan mediante marcadores, sin duplicar preferencias. Menú, taskbar, reloj, calendario y volumen permanecen integrados en la superficie.
- Se conserva una instantánea de geometría integrada; `ResizeObserver` adapta temporalmente las ventanas sin modificarla. Los desplazamientos y cambios de tamaño explícitos actualizan esa geometría integrada mediante sus diferencias y se limitan al espacio integrado; los cambios automáticos del viewport no se guardan como ediciones. Al salir se proyectan las geometrías y estados al integrado. La corrección de ediciones explícitas y la matriz completa de geometría y orden z siguen pendientes de verificación con un build actualizado e independiente.

## Evidencia observada y límites

El build ES/EN verificado por el agente principal en `/tmp/dte04-native4.DQQC8CAt/dist` corresponde a la fuente comprobada. Los resultados siguientes son evidencia comunicada por el agente principal, no una nueva ejecución de este documento:

- Fullscreen: 15/15 comprobaciones nativas y simuladas. Entrada real con puntero CDP confiable y salida real con botón; también se observó un propietario fullscreen ajeno. Incompatibilidad, rechazo y carreras se simularon; no prueban compatibilidad real en todos los navegadores. Escape CDP no equivale a Escape físico nativo del navegador.
- Expansión: 26/26. Ciclo de vida: 17/17, incluidos tres ciclos nativos reales y comprobación del estado de aplicaciones y estabilidad observada de listeners, intervalos y `AudioContext`. Esto no demuestra ausencia de cualquier fuga ni calidad de audio audible.
- Quince scripts puros pasan, incluidos estado (13 comprobaciones), WindowManager, VFS, Terminal, audio, Bit, Disc Player y Codec. Regresiones comunicadas: DTE03 14/14; W05 38/38, W06 17/17, W07 20/20 y W09 15/15; Fastfetch 85/85; seguridad W05 19/19; Codec C01 10/10, C02 12/12 y C03 15/15; Hero 28/28. Las pruebas de navegador de audio y contenido profesional pasaron solo en Chromium, sin comprobar calidad audible. No se atribuye un aprobado a otras regresiones S12 que no constan aquí.
- DTE02 navegador: **27/32**, no aprobado. Fallan las mismas cinco comprobaciones registradas en el baseline: hit test inicial de taskbar y visibilidad completa de taskbar móvil en ES/EN a 320 y 390 px. Mantener el seguimiento de auditoría DTE02; en móvil una etiqueta puede quedar parcialmente recortada hasta desplazar la tira.
- La verificación independiente de expansión fue parcial. La verificación nativa independiente también fue parcial: consta evidencia propia nativa 15/15 y 5/5 independientes, pero falta la matriz completa de geometría/orden z y la comprobación física de Escape, tecnologías de asistencia, tacto y audio. No se infiere aprobación de esas verificaciones.
- La revisión de código nativo `review-505222495915b5c0` aprobó el candidato; la revisión CSS `review-ec579de6a36e2254` aprobó con los seguimientos informativos indicados arriba. Una revisión de código no es una verificación independiente de comportamiento ni aprobación del propietario.

## Capturas locales

Diez capturas no versionadas bajo `docs/01-ux-design/evidence/dte04-fullscreen/capture-native4-20260927-b-*`: 01 integrado claro; 02–03 expansión clara/oscura; 04 ventanas abiertas; 05 maximizada; 06 fullscreen real; 07 calendario y 08 audio en fullscreen real; 09 regreso a integrado; 10 expansión móvil. Las capturas 06–08 comprobaron propiedad fullscreen nativa del escritorio. Escritorio a 1440×1000 y móvil emulado a 390×844; no sustituyen revisión visual ni táctil en dispositivo real.

## Recorrido manual pendiente

1. Servir el build actualizado localmente y abrir ES y EN. En integrado, anotar posición de scroll, foco, geometría, ventana activa, orden z y estados abierta, minimizada y maximizada; abrir Terminal, Explorador/visor, Bit y Disc Player y dejar estado reconocible.
2. Expandir con el control visible; comprobar superficie, taskbar, menú, reloj, calendario y volumen. Abrir configuración, cambiar tema claro/oscuro y comprobar que sus controles y preferencias funcionan sin duplicados. Cerrar cada panel con Escape y comprobar foco, scroll y ausencia de trampa de teclado; salir con el botón y comprobar restauración.
3. Entrar en fullscreen mediante el botón y confirmar que el navegador muestra el escritorio completo. Comprobar calendario, volumen y configuración; cerrar paneles con Escape, salir con el botón y revisar foco, scroll y estado. Repetir y salir mediante **Escape físico nativo**, observando comportamiento real del navegador, incluidos paneles abiertos y retorno al integrado.
4. Repetir transiciones, modificar posición y tamaño de ventanas durante expansión, maximizar/restaurar y minimizar; comparar geometrías integradas, restauración, orden z y ventana activa. Comprobar también cambio a perspectiva convencional con configuración móvil abierta y recarga sin restauración automática del modo transitorio.
5. Repetir en móvil físico con gestos y tacto, en ambas orientaciones y en ES/EN; desplazar la taskbar para inspeccionar todas sus etiquetas. Revisar foco con teclado, lector de pantalla, reduced-motion y audio audible en dispositivos y navegadores disponibles. Comparar las capturas locales con el resultado y registrar diferencias y errores de consola sin extrapolar a entornos no probados.

## Alcance y seguimientos

No se incluyen pestañas Markdown, snap/interacciones avanzadas, sistema de archivos editable, reproducción musical real, sonidos de Codec ni consolidación final de preferencias. Los wallpapers definitivos del propietario siguen pendientes; el fondo CSS es provisional. Continúan el seguimiento de auditoría DTE02 y el de rendimiento/INP móvil A06/M06. No hay aprobación visual ni funcional implícita, despliegue ni release.

## Criterios y entrega

Los criterios de ES/EN, temas, teclado, móvil, instancia única, conservación de estado, consola y rendimiento requieren evidencia adecuada para cada entorno; las cifras anteriores no cierran las pruebas físicas ni la matriz completa. La perspectiva convencional SSR sin JS en `#sobre-mi` también debe verificarse antes de marcar el conjunto como terminado. La entrega se detiene para revisión del propietario; no se marca ningún criterio global como aprobado por inferencia.
