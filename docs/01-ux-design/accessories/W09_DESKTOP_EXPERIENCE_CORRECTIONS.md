# W09 — Correcciones de experiencia de escritorios virtuales

**Estado:** Implementado (pendiente revisión visual del propietario). **Módulo:** W09 (creado por decisión del propietario tras revisar W05/W06 en humano). **Objetivo:** escritorios virtuales por defecto en primera visita, superficie profesional dinámica sin obligar a abrir todas las apps, y correcciones visuales de explorador/visor detectadas en revisión humana.

## Defectos corregidos
1. **Perspectiva inicial**: ambos escritorios arrancan en **virtual** en primera visita; la convencional queda como alternativa explícita (toggle), se respeta la preferencia guardada (`vf-desktop-perspective-<instance>`, evento `perspectivechange`) y el fallback SSR sin JS sigue siendo convencional. Solo se persiste la elección explícita del toggle —la reorganización global de preferencias sigue siendo A05/W08—.
2. **Distribución inicial profesional**: en primera visita abren solo **Editor y Terminal** (vía `data-default-open`); Explorer y Viewer nacen cerrados y se abren desde iconos/accesos (Projects/documentos). Se pueden cerrar todas las ventanas (superficie vacía con iconos + dock operables) y reabrirlas. En accesorios abren Bit y Disc Player.
3. **Explorador**: toolbar compacta de una sola fila (botones 40px, breadcrumbs elásticos con truncado), filas en grid `[nombre 1fr][abrir 44px]` (el botón de apertura ya no queda separado de su fila), lista que ocupa el alto disponible con scroll propio natural (sin `max-height` arbitrario ni espacios vacíos), badge de solo lectura discreto, paddings reducidos.
4. **Visor**: toolbar y badge de solo lectura más sutiles (sigue presente, sin protagonismo), cuerpo flexible con scroll interno y padding adaptado a ventanas pequeñas. Preview/Source intactos.

## Contrato
Sin cambios en WindowManager (W02), VFS (W03), terminal (W04) ni apps accesorias salvo el arrastre de perspectiva: `perspective.ts` aplica al iniciar la preferencia guardada o el default virtual (sin robar foco: la aplicación inicial no enfoca el toggle) y persiste solo elecciones explícitas. La geometría/estado persistidos por `vf-wm-*` siguen teniendo prioridad sobre la distribución inicial en visitas siguientes.

## Criterios verificables
- [x] Primera visita sin preferencias: ambos escritorios en virtual; editor+terminal abiertos en profesional, explorador/visor cerrados pero accesibles.
- [x] Toggle a convencional persiste tras recarga; sin preferencias guardadas vuelve el default virtual.
- [x] Cerrar todas las ventanas deja superficie vacía operable (iconos + dock) y todo se puede reabrir sin duplicar nodos.
- [x] Explorador compacto en ventana pequeña: filas alineadas, botón de apertura junto a su fila, sin recortes ni overflow.
- [x] ES/EN, claro/oscuro, teclado, móvil 390 sin overflow horizontal, 0 errores nuevos de consola.

## Pruebas
- `frontend/scripts/check-w09-workspace-browser.mjs` (navegador): default virtual en perfil limpio, distribución inicial, cerrar-todo/reabrir, persistencia de perspectiva, identidad/estado, EN, móvil.
- Regresiones W01–W07/A02–A04 pertinentes y build ES/EN. Rendimiento: sin investigación nueva (el seguimiento de W05/W06 sigue en A06/M06).

## Fuera de alcance
W10 (VFS editable) y A07 (reproductor real) solo se planifican en esta fase; C02 espera a la fusión de W09 según decisión del propietario.
