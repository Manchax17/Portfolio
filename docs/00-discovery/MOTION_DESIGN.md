# Motion Design System

## 1. Propósito

El movimiento debe ser un sistema coherente que explique cambios de estado,
jerarquice la información y aporte personalidad, sin sacrificar claridad,
accesibilidad ni rendimiento. No es una colección de efectos independientes.

La especificación de experiencia, storyboards y estados vive en
[docs/01-ux-design/](../01-ux-design/README.md). El movimiento no se impone
desde una tecnología de animación concreta: la decisión se toma tras los PoCs
de F02.

## 2. Principios

1. **Intención.** Cada animación comunica algo: apertura, cierre, jerarquía,
   cambio de contexto o feedback.
2. **Rapidez.** La interfaz responde antes de que el usuario perciba retraso.
3. **Jerarquía.** No todo se mueve con la misma duración ni amplitud.
4. **Reversibilidad.** Las animaciones pueden cancelarse o invertirse.
5. **Interrupción.** Un nuevo input no espera a que termine una animación.
6. **Accesibilidad.** `prefers-reduced-motion` es un requisito, no un extra.
7. **Rendimiento.** Animar `transform` y `opacity`; evitar layout/paint costoso.
8. **Consistencia.** Los mismos tokens para los mismos tipos de cambio.

## 3. Motion tokens (preliminares)

Los valores son una hipótesis para F02/F03; se validan con prototipos y traces.

### 3.1. Duraciones

| Token | Valor | Uso |
| --- | --- | --- |
| `duration-instant` | 0 ms | Cambios sin animación / reduced motion |
| `duration-fast` | 120 ms | Hover, focus, toggles pequeños |
| `duration-base` | 200 ms | Botones, inputs, tooltips |
| `duration-medium` | 280 ms | Paneles, popovers, menús |
| `duration-slow` | 400 ms | Ventanas, páginas, libro |
| `duration-narrative` | 600 ms | Transiciones narrativas puntuales |

Regla: las salidas suelen ser más rápidas que las entradas (≈70–80 %).

### 3.2. Curvas

| Token | Curva | Uso |
| --- | --- | --- |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Cambios generales |
| `ease-enter` | `cubic-bezier(0, 0, 0.2, 1)` | Elementos que aparecen |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Elementos que desaparecen |
| `ease-emphasized` | `cubic-bezier(0.2, 0, 0, 1.2)` | Énfasis controlado |
| `ease-linear` | `linear` | Progreso, bucles ambientales |

Evitar rebotes excesivos y curvas que simulen física sin propósito.

### 3.3. Distancias y escalas

| Token | Valor | Uso |
| --- | --- | --- |
| `distance-xs` | 4 px | Micro desplazamientos |
| `distance-sm` | 8 px | Tooltips, badges |
| `distance-md` | 16 px | Paneles |
| `distance-lg` | 32 px | Ventanas/páginas |
| `scale-enter` | 0.98 | Aparición sutil |
| `scale-press` | 0.98 | Feedback de pulsación |

## 4. Jerarquía de movimiento

| Nivel | Ejemplos | Duración | Amplitud |
| --- | --- | --- | --- |
| Micro | Hover, focus, press | 80–150 ms | Mínima |
| Componente | Botón, input, tooltip | 150–250 ms | Pequeña |
| Superficie | Menú, panel, popover | 200–320 ms | Media |
| Contexto | Ventana, página, libro | 280–450 ms | Media/alta |
| Narrativa | Capítulo, transición editorial | 400–600 ms | Alta, puntual |

No todas las superficies necesitan animación. Si un cambio es más claro
instantáneo, no se anima.

## 5. Estados de interacción

| Estado | Feedback | Movimiento |
| --- | --- | --- |
| Hover | Cambio de color/elevación | ≤120 ms |
| Focus | Anillo visible | Instantáneo o ≤120 ms |
| Active/press | Escala/desplazamiento mínimo | ≤100 ms |
| Disabled | Opacidad/patrón, no solo color | Sin animación |
| Loading | Indicador no bloqueante | Loop o progreso |
| Success | Confirmación visible | ≤200 ms |
| Error | Mensaje y borde/icono | ≤200 ms, sin shake excesivo |

El foco debe ser visible en todo momento y no depender de animación.

## 6. Movimiento por contexto

### 6.1. Desktop Experience (monitor acotado)

- Apertura/descubrimiento del monitor: `scale 0.98→1` + opacidad, 200–280 ms,
  reversible e interrumpible.
- Secuencia narrativa A→D ligada al scroll nativo (FR-DESKTOP-008); nunca
  secuestra rueda, touch, teclado ni barra.
- Terminal narrativa (`whoami`, `cat trayectoria.md`, `ls projects/`): el texto
  y el resultado están disponibles de inmediato; no se exige esperar tipeo.
- Ventanas/paneles internos de la escena: apertura/enfoque solo como
  representación visual; el foco real nunca queda atrapado en la escena.
- No existe shell global de escritorio, dock persistente ni minimizar ventanas
  del navegador. El detalle está en
  [DESKTOP_EXPERIENCE.md](../01-ux-design/DESKTOP_EXPERIENCE.md).

### 6.2. Página única, anclas y navegación

- Scroll nativo; las revelaciones progresivas acompañan la lectura sin
  ocultarla.
- Navegación por anclas y rail de secciones: cambio de sección activa sin
  bloquear el scroll.
- Transiciones entre secciones (Hero→Desktop→Project Book→Technology Book→
  Comunidad→footer): fundido/desplazamiento corto, 200–300 ms, opcional y
  reversible.
- View Transition API como enhancement si el navegador la soporta; fallback
  instantáneo.
- No bloquear la navegación ni el foco mientras termina la animación.
- `/community` puede compartir transición de ruta corta (F12) sin retrasar la
  carga de datos.

### 6.3. Libros

- Project Book y Technology Book comparten tokens y comportamiento de cambio
  de página: 280–450 ms, reversible e interrumpible.
- Sin 3D si reduced motion, móvil o dispositivo limitado.
- Índice/lista: transición instantánea o fundido.
- Deep link: abrir en la página correcta sin animación larga.
- El cambio de página anuncia el estado a tecnologías de asistencia sin
  depender de la animación.

### 6.4. Tema

- Cambio de tema: transición corta de color, 150–250 ms.
- Evitar flash de tema incorrecto.
- Respetar reduced motion (cambio instantáneo).
- El tema claro y el oscuro pertenecen al mismo producto (ADR-0014); la
  transición no debe parecer un cambio de aplicación.

### 6.5. Ambiente

- Movimiento lento y continuo, nunca protagonista; coherente con la estética
  pastel clara y violeta oscura (ADR-0014).
- Pausa fuera de pantalla/pestaña oculta.
- Reduced motion: estático.
- Sin movimiento que compita con el texto.
- No se confunde con el Engineering Laboratory retirado (ADR-0013).

### 6.6. Contacto en footer

- Apertura/cierre del diálogo o formulario compacto: 150–250 ms, reversible.
- Estados de carga/éxito/error con transición corta o instantánea; nunca
  bloquean el resto del footer.
- La gestión de foco es inmediata y no espera a la animación.

## 7. Accesibilidad

- `prefers-reduced-motion: reduce`:
  - Eliminar parallax, autoplay y transiciones largas.
  - Usar opacidad mínima o cambio instantáneo.
  - Mantener feedback de estado sin movimiento.
- Sin parpadeos >3 Hz.
- Sin movimiento que cause mareo o desorientación.
- No usar animación como única señal.
- Respetar `prefers-contrast` y zoom.
- Las animaciones no deben retrasar la lectura ni el foco.
- Documentar cómo desactivar el ambiente.

## 8. Interrupción y reversibilidad

- Toda animación de estado debe poder cancelarse.
- Apertura/cierre rápido no debe dejar estados inconsistentes.
- Usar `Animation.cancel()`/`finish()` o transiciones CSS reversibles.
- Evitar colas de animaciones para acciones rápidas.
- El estado final debe ser determinista.
- Probar doble clic, Escape, cambio de ruta y reduced motion a mitad de
  animación.

## 9. Rendimiento

- Animar solo `transform` y `opacity` cuando sea posible.
- Evitar `width`, `height`, `top`, `left`, `box-shadow` en bucles.
- `will-change` solo durante la animación y con moderación.
- Usar `requestAnimationFrame` para loops; pausar cuando no se ve.
- Evitar layout thrashing y lecturas/escrituras intercaladas.
- Limitar el número de elementos animados simultáneamente.
- Preferir CSS para microinteracciones; WAAPI para orquestación.
- Presupuesto: 16.7 ms por frame; long tasks <50 ms.
- En móvil, reducir partículas, blur y sombras.

## 10. Evaluación de herramientas

| Herramienta | Ventajas | Costes/riesgos | Uso propuesto |
| --- | --- | --- | --- |
| CSS transitions/animations | Nativo, ligero, accesible, sin dependencias | Limitado para orquestación compleja | Base para microinteracciones y estados |
| Web Animations API | Control, cancelación, promesas, sin dependencia | Más código; compatibilidad moderna | Orquestación de ventanas/libro |
| View Transition API | Transiciones de página nativas | Soporte variable; requiere fallback | Navegación progresiva |
| GSAP | Potente, timelines, plugins | Peso, licencia, complejidad | Solo si un PoC demuestra necesidad |
| Three.js | 3D/WebGL | Peso, GPU, accesibilidad, complejidad | Solo escenas 3D justificadas, lazy load |
| Lottie | Animaciones vectoriales | Peso, control, accesibilidad | Evaluar solo si hay assets |

**Decisión de Fase 00:** no instalar ninguna de estas dependencias. La base será
CSS + WAAPI + View Transition API cuando aporte valor. GSAP y Three.js quedan
condicionados a PoC y autorización.

## 11. Testing y auditoría

- Pruebas visuales de estados (hover, focus, active, disabled, loading).
- Pruebas de reduced motion.
- Pruebas de interrupción/reversibilidad.
- Traces de rendimiento en dispositivos de gama media.
- Revisión manual de mareo/legibilidad.
- Checklist por componente:
  - ¿Comunica un cambio?
  - ¿Usa tokens?
  - ¿Se puede interrumpir?
  - ¿Funciona sin movimiento?
  - ¿Respeta el foco?
  - ¿Mantiene 60 FPS?

## 12. Fases

- **F01:** dirección visual confirmada, storyboards, estados y alternativas de
  movimiento (documento, sin implementación).
- **F02:** PoCs de Desktop Experience/scroll, libros, ambiente, tema y
  contacto; medir rendimiento, accesibilidad y alternativas técnicas.
- **F03:** tokens definitivos, estados y documentación del sistema.
- **F05–F08:** aplicación en Hero/Desktop Experience, narrativa, libros y
  ambiente.
- **F18:** auditoría de accesibilidad y rendimiento.

## 13. Decisiones pendientes

- ¿View Transition API como base o enhancement?
- ¿WAAPI para los libros o CSS puro?
- ¿Se justifica GSAP para alguna timeline compleja (p. ej. secuencia A→D)?
- ¿Se justifica Three.js/WebGL para alguna escena del monitor o del libro?
- Valores definitivos de tokens tras PoC.
- Nivel de movimiento narrativo aceptable y umbral de desactivación automática.
- Estrategia de pruebas visuales.
- Integración del cambio de tema y del diálogo de contacto con el sistema de
  movimiento (F03).
