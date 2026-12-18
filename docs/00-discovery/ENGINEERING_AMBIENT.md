> **Revisión F00-R1:** el Engineering Laboratory está retirado del producto
> (ADR-0013). Engineering Ambient se mantiene como capa ambiental pastel sutil
> (ADR-0014), no como laboratorio ni como escena técnica agresiva.

# Engineering Ambient

## 1. Concepto

Una capa ambiental de fondo que acompañe la identidad visual pastel —paisaje
suave, retícula, trazas técnicas discretas, grafos o capas de sistema— sin
competir con el contenido. Debe aportar atmósfera y contexto, no convertirse en
el protagonista ni en un obstáculo, y no debe confundirse con el Engineering
Laboratory retirado (F14 cancelada, `FR-LAB-001…003` retirados).

La capa es **opcional, desactivable y dependiente de capacidades**. Su ausencia
no debe afectar al contenido ni a la navegación. En tema claro se percibe
limpia, ligera y pastel; en oscuro, con fondos violetas y luz ambiental
moderada (ADR-0014). Evita neón intenso, glow/glassmorphism excesivo,
gradientes o partículas desmedidas.

Referencia visual y tokens preliminares:
[VISUAL_DIRECTION.md](../01-ux-design/VISUAL_DIRECTION.md),
[THEME_SPECIFICATION.md](../01-ux-design/THEME_SPECIFICATION.md).

## 2. Principios

1. **Subordinación.** El contenido manda; el ambiente es textura.
2. **No interacción.** No captura puntero, foco, scroll ni selección.
3. **Degradación.** Si el dispositivo no puede, se muestra una versión estática
   o nada.
4. **Eficiencia.** Pausa fuera de pantalla, en pestaña oculta y con `saveData`.
5. **Accesibilidad.** Movimiento reducido, sin parpadeos, sin mareo.
6. **Estabilidad.** Sin CLS, sin desplazamientos inesperados.
7. **Seguridad.** Sin recursos remotos, `eval` ni contenido no confiable.
8. **Presupuesto.** La capa no puede consumir el presupuesto del contenido.

## 3. Metáforas visuales

| Escena | Idea | Complejidad | Render sugerido |
| --- | --- | --- | --- |
| Pastel landscape | Montañas, pino, sol/luna y niebla suave coherentes con los mockups | Baja | CSS/SVG estático o capas |
| Technical grid | Retícula, coordenadas y trazos finos de ingeniería | Baja | CSS/SVG |
| Circuit traces | Pistas y nodos ortogonales muy sutiles | Baja/media | SVG o Canvas 2D |
| Graph network | Nodos y aristas con conexiones | Media | Canvas 2D o SVG |
| Architecture layers | Capas y bloques de sistema | Baja | SVG |
| Soft data flow | Paquetes/líneas de datos a baja velocidad | Media | Canvas 2D |

No se implementan todas. Se eligen 1–3 variantes en F02/F08 según identidad,
contraste y presupuesto; se prefieren opciones estáticas o de bajo coste. Las
escenas deben leerse como atmósfera pastel, no como «hacker movie» ni como
demostraciones de laboratorio.

## 4. Matriz de render

| Tecnología | Cuándo usarla | Ventajas | Riesgos |
| --- | --- | --- | --- |
| CSS | Patrones, capas suaves, gradientes muy contenidos | Muy ligero, accesible, sin JS | Limitado para animación compleja |
| SVG | Paisaje, diagramas, trazas, grafos pequeños | Escalable, inspeccionable, animable | DOM costoso con muchos nodos |
| Canvas 2D | Muchas partículas/líneas | Buen rendimiento, control | No accesible por sí solo; requiere fallback |
| WebGL/Three.js | 3D real o miles de elementos | Potencia visual | Peso, GPU, complejidad, accesibilidad |

**Regla:** empezar por CSS/SVG. Canvas solo si hay necesidad medida. WebGL solo
si un PoC demuestra que aporta valor y cabe en el presupuesto; no se asume
Three.js.

## 5. Tiers de capacidad

| Tier | Condición | Comportamiento |
| --- | --- | --- |
| A — Alto | Desktop, sin `saveData`, hardware razonable | Variante completa (CSS/SVG o Canvas si se aprobó) |
| B — Medio | Móvil/tablet o hardware limitado | Versión reducida (SVG/CSS) |
| C — Bajo | `saveData`, poca memoria/núcleos, batería baja | Estático o animación mínima |
| D — Reducido | `prefers-reduced-motion: reduce` o toggle off | Estático o sin capa |

Señales disponibles (con fallbacks):

- `prefers-reduced-motion`
- `navigator.connection.saveData`
- `navigator.hardwareConcurrency`
- `navigator.deviceMemory` (cuando exista)
- `document.visibilityState`
- `IntersectionObserver`
- Tamaño de viewport y DPR

No usar fingerprinting ni almacenar datos innecesarios.

## 6. Ciclo de vida

1. **Carga:** el contenido y el LCP tienen prioridad. La capa se inicializa
   después del LCP o en `requestIdleCallback`.
2. **Montaje:** contenedor fijo, `aria-hidden="true"`, `pointer-events: none`.
3. **Visibilidad:** `IntersectionObserver` pausa cuando sale del viewport.
4. **Pestaña oculta:** `visibilitychange` detiene el loop.
5. **Cambio de preferencia:** reacciona a reduced motion, tema y toggle.
6. **Desmontaje:** cancela RAF, listeners y recursos.
7. **Fallo:** si el render falla, se muestra el fallback estático y se registra
   sin bloquear.

## 7. Controles de usuario

- Toggle en ajustes: «Ambiente: automático / activado / desactivado».
- Persistencia en `localStorage` (preferencia no sensible).
- Valor inicial: respeta reduced motion y `saveData`.
- El toggle debe ser accesible por teclado y anunciar el estado.
- No usar un modal intrusivo para preguntar.

## 8. Accesibilidad

- `aria-hidden="true"` en la capa decorativa.
- Sin elementos enfocables.
- Sin texto esencial dentro de Canvas.
- Alternativa textual/estática si la escena comunica algo.
- Sin parpadeos >3 Hz.
- Reduced motion: sin animación continua.
- Contraste del contenido no depende del fondo; usar capas/velos.
- No provocar mareo con movimientos amplios o rápidos.

## 9. Rendimiento

Presupuesto preliminar (ver [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md)):

- Inicialización después del LCP.
- Peso de la capa: ≤150 KB gzip para Canvas/SVG; ≤500 KB solo si WebGL se
  justifica y se carga bajo demanda.
- DPR máximo 2.
- Partículas/nodos limitados por tier.
- Sin sombras/blur costosos en móvil.
- Sin `requestAnimationFrame` cuando no se ve.
- CPU objetivo: <10 % en idle en gama media; sin long tasks.
- CLS atribuible: 0.

## 10. Seguridad

- Sin recursos remotos ni scripts de terceros.
- Sin `eval`, `new Function` ni HTML dinámico no confiable.
- Sin acceso a cámara, micrófono, ubicación ni sensores.
- Sin almacenar datos personales.
- Compatible con CSP estricta.
- El fallback no debe romper la página.

## 11. Escenas candidatas

### 11.1. Pastel landscape

- Montañas, niebla y siluetas suaves inspiradas en los mockups de portada y
  footer.
- SVG/CSS estático por defecto; animación mínima (deriva de niebla) solo si el
  presupuesto lo permite.
- Contraste controlado; no compite con el texto ni con las tarjetas.

### 11.2. Technical grid / circuit traces

- Retícula fina, coordenadas y trazas ortogonales con nodos muy sutiles.
- SVG para pocas trazas; Canvas solo si se justifica densidad.
- Movimiento lento, opacidad baja.
- Evitar apariencia de «hacker movie» y neón.

### 11.3. Graph network / architecture layers

- Nodos y aristas o bloques de sistema que representan un sistema.
- SVG/Canvas 2D para densidad media.
- Sin interacción; sin tooltips.
- Pausa offscreen; fallback estático.

## 12. Fases

- **F01:** criterios visuales, relación con temas y especificación de
  comportamiento (documento).
- **F02:** PoC de 1–2 variantes; medir FPS, CPU, memoria y percepción.
- **F03:** tokens visuales y de movimiento; integración con temas.
- **F08:** implementación, tiers, controles y pruebas.
- **F18:** auditoría de rendimiento y accesibilidad.

## 13. Criterios de aceptación

- [ ] La capa es coherente con la dirección pastel claro/oscuro y no introduce
      neón, glow/glassmorphism excesivos ni motivos de laboratorio.
- [ ] La capa no intercepta interacciones.
- [ ] Se desactiva y persiste la preferencia.
- [ ] Respeta reduced motion y `saveData`.
- [ ] Pausa fuera de pantalla y en pestaña oculta.
- [ ] No provoca CLS.
- [ ] No bloquea el LCP.
- [ ] Funciona con backend caído y JS del Desktop Experience desactivado.
- [ ] Pasa el presupuesto de rendimiento en gama media.
- [ ] Auditoría de accesibilidad sin incidencias.

## 14. Decisiones pendientes

- Número y tipo de variantes (paisaje, retícula, trazas, grafo).
- ¿CSS, SVG o Canvas? ¿Se justifica WebGL?
- Nivel de densidad, opacidad y velocidad.
- Relación exacta con el tema claro/oscuro y con los fondos de sección.
- ¿Ambiente global de portada, por sección o solo en Hero/footer? ¿También en
  `/community`?
