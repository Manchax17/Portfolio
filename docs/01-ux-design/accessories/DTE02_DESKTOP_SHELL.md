# DTE02 — Desktop Shell: wallpapers, iconos, menú y taskbar

**Estado:** En revisión; pendiente aprobación visual del propietario y comprobaciones físicas. **Módulo:** DTE02. **Objetivo:** Superficie con wallpaper Pink Noir (Light/Dark, recursos independientes sin UI incrustada; rutas exactas del propietario, nunca las capturas mockup como fondo), iconos de aplicaciones/archivos/carpetas seleccionables (sin duplicar contenido), menú de aplicaciones, taskbar única inferior (ancladas, indicadores abierta/activa/minimizada), eliminar la doble fila actual. Diferenciar app/ventana/documento/acceso: abrir documentos no crea iconos de tarea ni resalta todos los accesos a la vez.

## Dependencias
- DTE01; wallpapers aprobados del propietario (o degradado CSS provisional aceptado). Arquitectura general y migración: [DTE00_PINK_NOIR_DESKTOP_OS.md](DTE00_PINK_NOIR_DESKTOP_OS.md); decisiones: [ADR-0017](../../adr/0017-unified-pink-noir-desktop.md) y [ADR-0016](../../adr/0016-virtual-desktop-single-node-perspectives.md).

## Referencias y estado visual
- Mockups completos inspeccionados en la raíz del repositorio propietario: `mockups/Pink Noir Markdown Portfolio-1.png`, `mockups/Pink Noir Portfolio Desktop-2.png` y `mockups/Pink Noir OS_ Sakura Desktop Sunset-3.png`. Son referencias de pantalla, no wallpapers.
- No se entregaron wallpapers independientes; el paisaje CSS Light/Dark es provisional y no reproduce las capturas. Los fondos definitivos siguen pendientes.
- Evidencia local no publicada: `docs/01-ux-design/evidence/dte02-desktop-shell/dte02-candidate5-20260717a-*` (Light, Dark, apps, menú, convencional y móvil). La comparación con los mockups muestra una composición geométrica CSS simplificada, no el paisaje ilustrado final; falta aprobación visual del propietario.

## Alcance
- Superficie con wallpaper Pink Noir (Light/Dark, recursos independientes sin UI incrustada; rutas exactas del propietario, nunca las capturas mockup como fondo), iconos de aplicaciones/archivos/carpetas seleccionables (sin duplicar contenido), menú de aplicaciones, taskbar única inferior (ancladas, indicadores abierta/activa/minimizada), eliminar la doble fila actual. Diferenciar app/ventana/documento/acceso: abrir documentos no crea iconos de tarea ni resalta todos los accesos a la vez.
- Sin funcionalidades fuera de este módulo; no reconstruir aplicaciones existentes (singleton por app, traslado de nodo ADR-0016).
- Taskbar: una entrada por app registrada (editor, terminal, explorador, visor, Bit y Disc Player), con Configuración como un único acceso adicional. Todos permanecen disponibles al cerrar; cada documento utiliza la entrada del visor, sin tarea propia. Configuración conserva el lanzador existente al panel global.

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Una sola instancia funcional por aplicación; estado conservado al cerrar/minimizar/cambiar de perspectiva.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión (con el seguimiento de rendimiento de A06/M06 vigente).
- [ ] Sin JS: perspectiva convencional SSR completa en #sobre-mi.

## Pruebas
El build aislado de la fuente candidata (`npm run build`, ES/EN) terminó correctamente. Sobre esa salida, `check-dte02-shell-browser.mjs` 29/29 (incluye el lanzador real de Configuración); `check-w05-lifecycle-browser.mjs` 38/38; W06 17/17; W07 20/20; W09 15/15. Cubren, entre otros, estado de ventanas, identidad de nodos, fallback sin JS ES/EN, tema, teclado y móvil; no sustituyen pruebas físicas.

El controlador también verificó con fixtures correctas: audio navegador exit 0, aplicaciones profesionales 9/9 y seguridad W05 19/19; Codec C01 10/10, C02 12/12, C03 15/15, Hero 28/28, Fastfetch navegador 85/85 y 13 scripts puros exit 0. Audio audible, tacto real, lector de pantalla, presupuestos de rendimiento y aprobación visual del propietario siguen pendientes.

## Correcciones DTE02-R1 (accesibilidad del menú y taskbar móvil)

- **Escape global**: cerrar el menú funciona desde cualquier foco (incluido el propio botón disparador) con restauración de foco al botón; antes solo funcionaba con el foco dentro del menú.
- **Tab sin trampa**: Tab desde un ítem cierra el menú dejando seguir el foco natural (sin `preventDefault` ni robo de foco); `focusout` hacia fuera también lo cierra. Las flechas ↑/↓ siguen recorriendo los ítems con wrap.
- **Taskbar móvil en una fila**: en contenedores estrechos la barra ya no envuelve a 3 filas; botón de menú y Configuración quedan fijos y las apps se desplazan horizontalmente, con `scrollIntoView` del botón enfocado (el navegador no lo revelaba por completo al quedar parcialmente visible) para que el recorrido por teclado mantenga cada acción visible.
- Regresión específica en `check-dte02-shell-browser.mjs` (32/32): Tab sale del menú, Escape desde el disparador restaura foco, taskbar móvil de una sola fila alcanzable por teclado a 320/390px ES/EN. El wallpaper CSS sigue siendo provisional (fondos definitivos pendientes del propietario).

## Estrategia Git
Rama `docs/dte00-pink-noir-desktop` es solo DTE00; este módulo abre su propia rama `feature/dte02-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
