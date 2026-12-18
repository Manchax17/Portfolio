# Presupuesto de rendimiento

## 1. Objetivos preliminares

| Métrica | Objetivo | Ámbito |
| --- | --- | --- |
| Lighthouse Performance | ≥95 | Móvil, rutas clave |
| Lighthouse Accessibility | ≥95 | Móvil, rutas clave |
| LCP | ≤1,5 s | p75, móvil |
| INP | ≤100 ms | p75, móvil |
| CLS | ≤0,05 | p75, móvil |
| TBT (medición de laboratorio) | ≤200 ms | Móvil emulado |
| Animaciones principales | 60 FPS | Dispositivo de gama media compatible |
| Long tasks | <50 ms | Durante interacción/scroll |

Son objetivos **aspiracionales** hasta establecer condiciones de medición
reproducibles. No sustituyen mediciones reales de usuarios.

## 2. Condiciones de medición

### 2.1. Mediciones de laboratorio

- Lighthouse móvil por defecto (emulación Moto G Power o equivalente).
- Red simulada: Slow 4G / latencia ~150 ms.
- CPU: 4× slowdown.
- Caché fría; sin extensiones.
- Rutas previstas: `/` (página única con secciones), `/community`,
  `/community/t/[slug]`, `/login`, `/register` cuando existan; el detalle
  extenso de proyecto se añade si Q-036 decide ruta propia.
- En `/` medir también estados con Desktop Experience/libros/ambiente activos y
  fallback estático/reduced motion; medir `/community` con datos, carga y error.
- Ejecutar 3 veces y usar mediana.
- Documentar versión de Lighthouse, Chrome y fecha.
- «Laboratorio» aquí significa medición controlada de rendimiento; no se
  refiere al Engineering Laboratory retirado (ADR-0013).

### 2.2. Campo (RUM)

- Core Web Vitals p75 por tipo de dispositivo cuando exista tráfico.
- Herramienta a decidir: `web-vitals` + endpoint propio o proveedor respetuoso
  con la privacidad; requiere consentimiento si aplica.
- No confundir datos de laboratorio con experiencia real.
- Sin rastreadores de terceros en el MVP.

## 3. Presupuestos de recursos

Valores iniciales para el MVP; se refinan con mediciones en F04/F18.

| Recurso | Presupuesto | Notas |
| --- | --- | --- |
| JavaScript inicial por ruta | ≤100 KB gzip | Excluye islas cargadas bajo demanda |
| JavaScript total por ruta | ≤170 KB gzip | Desktop Experience + libros + ambiente/contacto si se cargan |
| CSS inicial | ≤50 KB gzip | Tokens + estilos críticos |
| Fuentes | ≤150 KB total, ≤3 archivos woff2 | Subconjuntos; `font-display: swap` |
| Imagen LCP | ≤150 KB | AVIF/WebP, dimensiones explícitas |
| Imágenes por vista | ≤300 KB iniciales | Lazy load bajo el fold |
| Peso total inicial | ≤1 MB | Sin contar recursos diferidos |
| Solicitudes iniciales | ≤40 | HTTP/2/3 en CDN |
| Terceros | 0 en MVP | Analítica solo si se aprueba |
| Nodos DOM | ≤1,500 por página | Evitar HTML inflado |
| Capa ambiental | ≤150 KB gzip (SVG/Canvas); ≤500 KB solo WebGL justificado | Carga tras LCP |
| Isla de Desktop Experience | ≤80 KB gzip JS | Monitor + narrativa; Vanilla TS o framework justificado |
| Isla de libros (motor compartido si es viable) | ≤40 KB gzip JS | Project Book + Technology Book; sin 3D pesado |
| Isla ambiental | ≤60 KB gzip JS | Además de assets |
| Isla de contacto | ≤20 KB gzip JS | Diálogo/formulario, validación y estados; sin email destino |
| UI de comunidad en portada | ≤20 KB gzip JS adicionales | Carga/errores; datos reales o fallback estático |

> Si se añade React/Svelte/Tailwind/GSAP/Three.js, el presupuesto debe seguir
> cumpliéndose; no se amplía automáticamente. Cualquier ampliación requiere ADR
> y autorización.

## 4. Presupuestos de animación y CPU/GPU

- Frame budget: 16,7 ms a 60 FPS.
- Animar `transform` y `opacity`; evitar propiedades que provoquen layout/paint.
- Sin long tasks >50 ms durante scroll/interacción.
- `requestAnimationFrame` solo cuando la escena es visible y la pestaña está
  activa.
- Pausar animaciones offscreen (`IntersectionObserver`) y en `visibilitychange`.
- DPR máximo 2 en Canvas/WebGL.
- Limitar partículas/nodos por tier de dispositivo.
- Evitar blur, sombras grandes y filtros costosos en móvil.
- Reducir o eliminar animaciones con `prefers-reduced-motion` y `saveData`.
- El contenido no espera a que termine una animación.

## 5. Estrategia de carga

### 5.1. Red y entrega

- CDN (Netlify) con compresión Brotli/gzip.
- Assets con hash y cache `immutable`.
- HTML con revalidación.
- HTTP/2 o HTTP/3.
- Precarga solo de recursos críticos (fuente principal, LCP image si aplica).
- `fetchpriority="high"` en imagen LCP; `loading="lazy"` bajo el fold.
- Dimensiones explícitas en imágenes para evitar CLS.

### 5.2. JavaScript

- Astro genera HTML estático; hidratación solo de islas.
- Carga diferida de Desktop Experience/libros/ambiente/contacto/comunidad
  cuando aporten valor.
- La trayectoria, el contenido de proyectos/tecnologías y el footer/contacto
  base existen en HTML estático antes de hidratar.
- Sin librerías de UI globales en el MVP.
- Code splitting por isla; evitar duplicación entre libros compartiendo motor
  cuando sea viable.
- Evaluar `client:visible`/`client:idle` (Astro) en la implementación.
- La sección de comunidad no bloquea el LCP ni el resto de la página si la API
  tarda o falla.

### 5.3. CSS y fuentes

- Tokens como custom properties; CSS crítico mínimo.
- Evitar frameworks CSS pesados sin justificación.
- Subconjuntos de fuentes; limitar pesos y estilos.
- Fallbacks del sistema para evitar FOIT.
- No cargar fuentes de terceros sin revisar privacidad y rendimiento.

### 5.4. Imágenes y SVG

- Capturas de proyectos en AVIF/WebP con fallback.
- Optimización en build.
- SVG para diagramas e iconos, optimizados con SVGO.
- Evitar SVG gigantes o con filtros costosos.

## 6. Degradación

Si un recurso excede el presupuesto:

1. Reducir complejidad de la animación/escena.
2. Cargar bajo demanda o solo en desktop compatible.
3. Sustituir por versión estática.
4. Nunca recortar contenido, accesibilidad o navegación.

Tiers de ambiente:

- Tier A: escena completa si cabe.
- Tier B: versión reducida.
- Tier C: CSS/SVG estático.
- Tier D: sin capa (reduced motion/toggle).

## 7. Verificación y enforcement

| Herramienta | Uso | Estado |
| --- | --- | --- |
| Lighthouse CI | Rendimiento, accesibilidad, SEO, presupuestos | No instalado |
| `size-limit` o equivalente | Tamaño de bundles JS/CSS | No instalado |
| Playwright | Traces de interacción/scroll | No instalado |
| Chrome DevTools Performance | Análisis manual | Disponible en navegador |
| WebPageTest (opcional) | Red/dispositivo real | Externo |
| RUM (`web-vitals`) | Campo | Pendiente decisión |

Reglas:

- Los presupuestos se verifican en CI en rutas clave.
- Un cambio que exceda el presupuesto falla el pipeline o requiere justificación
  y ADR.
- Los presupuestos son «ratchets»: se endurecen con el tiempo, no se relajan
  silenciosamente.
- Las métricas de laboratorio y campo se reportan por separado.

## 8. Riesgos de rendimiento

| Riesgo | Mitigación |
| --- | --- |
| Desktop Experience/monitor pesado | Vanilla TS, islas, lazy load, alternativa estática |
| Libros 3D/animaciones | Motor compartido, CSS/WAAPI; 3D solo justificado |
| Ambiente WebGL | Tiers, pausa, DPR limitado, fallback |
| Página única demasiado larga | Carga progresiva no bloqueante, imágenes diferidas, HTML esencial primero |
| Comunidad en portada acopla LCP/INP | Carga tras contenido esencial, timeout, fallback estático |
| Diálogo de contacto añade JS o proveedor externo | Isla mínima, carga bajo demanda, endpoint opaco, sin scripts de terceros no aprobados |
| Fuentes decorativas | Subconjuntos, límite de archivos, sistema |
| Imágenes sin optimizar | Pipeline de imágenes, dimensiones, lazy |
| Terceros/analítica | Evitar en MVP; consentimiento |
| Regresiones silenciosas | CI con presupuestos y alertas |
| INP por JS de islas | Hidratación mínima, tareas cortas |

## 9. Fases

| Fase | Acción |
| --- | --- |
| F04 | Configurar Lighthouse CI y size-limit con presupuestos base |
| F05–F08 | Medir cada isla/escena; ajustar tiers |
| F10 | Medir fallback de API y estados de carga |
| F17 | Verificar CDN, caché y cabeceras en producción |
| F18 | Auditoría completa y RUM si se aprueba |

## 10. Criterios de aceptación

- [ ] Lighthouse móvil ≥95 en Performance y Accessibility en rutas clave.
- [ ] LCP ≤1,5 s, INP ≤100 ms, CLS ≤0,05 en condiciones documentadas.
- [ ] Bundles dentro de los presupuestos.
- [ ] Sin terceros no aprobados.
- [ ] Ambiente pausado offscreen y sin CLS.
- [ ] Animaciones a 60 FPS en dispositivo de gama media.
- [ ] Desktop Experience y libros con alternativa estática medida y usable.
- [ ] Comunidad en portada con timeout/fallback sin degradar contenido esencial.
- [ ] Contacto sin email destino ni scripts innecesarios en el bundle público.
- [ ] Reduced motion y `saveData` respetados.
- [ ] CI bloquea regresiones de presupuesto.

## 11. Decisiones pendientes

- Dispositivo/red de referencia exactos.
- Herramienta RUM y consentimiento.
- Límites definitivos tras primeras mediciones.
- Umbral de tamaño para WebGL.
- Estrategia de fuentes (self-hosted vs sistema).
- Si se permite algún tercero (analítica, Sentry) y con qué coste.
