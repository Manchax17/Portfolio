# C00 — Pink Noir Codec Communication: arquitectura

**Estado:** Planificación técnica y artística (solo documentación). **Módulo:** C00. Inspiración: el Codec del primer Metal Gear Solid (1998), adaptado a Pink Noir. **Sin assets, personajes, diálogos ni sonidos del videojuego**: todo el arte, texto y audio serán originales.

## 1. Ubicación e integración con el Hero (verificado)

El Hero (`PortfolioHero.astro`) monta `Workstation.astro`: un SVG decorativo (`pointer-events:none`, `z-index:-1`, `aria-hidden`) a la derecha, cuyo monitor contiene una pantalla dibujada (clip `pn-screen`, polígono en viewBox 900×480: `392,99 764,31 704,333 350,324`) con una mini-terminal ilustrada dentro.

Estrategia propuesta (detalle en C05): un panel HTML `CodecCommunication` superpuesto sobre esa pantalla —recortado con `clip-path` al mismo polígono en porcentajes y anclado en el mismo contenedor relativo—, **sin skew/perspectiva sobre el texto** (el texto va recto dentro del recorte; el bisel del monitor lo enmarca). La ilustración actual permanece debajo como presentación alternativa: con Codec desactivado o sin JS se ve exactamente el Hero actual. No se crea sección independiente ni se tocan libros/escritorios virtuales.

## 2. Arquitectura propuesta (sin fragmentación innecesaria)

| Pieza | Responsabilidad |
|---|---|
| `virtual-desktop/CodecCommunication.astro` (en `components/portfolio/`) | Vista única: dos retratos (UNKNOWN izq., MANCHAX17 der.), indicador de señal/hablante, caja de diálogo y controles (llamar/avanzar/repetir/finalizar). Sub-bloques como funciones de render del mismo archivo; se extrae a componentes separados solo si supera ~500 líneas. |
| `virtual-desktop/codec-session.ts` (puro) | Máquina de estados `idle → connecting → writing → awaiting → ended`, avance/completado de línea, historial de sesión en memoria (sin persistir), límites. El binder de vista posee el único temporizador. |
| `virtual-desktop/codec-dialogues.ts` (contenido) | Diálogos originales ES/EN separados de lógica y presentación; construidos desde las fuentes reales (`copy.ts`, `bookContent.ts` vía el mismo patrón que `portfolio-content.ts`): presentación del propietario, proyectos, tecnologías y funcionalidades del portafolio. Sin inventar datos. |
| `virtual-desktop/codec-animation.ts` (puro) | Selección de fotograma desde el estado de escritura (habla alterna `talk-01/02`, parpadeo programado determinista), decisiones `prefers-reduced-motion` (reutiliza `motion.ts`), suspensión si el panel no es visible. |
| `virtual-desktop/codec-assets.ts` | Manifiesto de retratos por personaje/estado (contrato §3). |
| `audio.ts` (existente) | Categoría `codec` ya presente en el tipo (`SoundCategory`). C04 añade clave `vf-sound-codec` (activada por defecto, mismo patrón que pet/disc/desktop/terminal), efectos `codec.*` y adaptador `codecaction` solo con gesto válido. Un único `AudioContext` compartido. |

Diagrama de dependencias: `CodecCommunication → codec-session/codec-dialogues/codec-animation/codec-assets → VFS no aplica; audio.ts (eventos) · motion.ts (reduced-motion) · settings.ts (preferencia codec_on en A05/W08)`. El Codec no es una ventana del WindowManager: vive en el Hero, fuera de ambos escritorios virtuales.

## 3. Contrato de recursos gráficos (retratos)

- **Origen**: recursos proporcionados por el propietario. **No se recorren sus Descargas ni directorios personales**: C02 pedirá rutas exactas de los archivos aprobados. Las fotografías originales **no** se incorporan al repositorio; solo derivados ilustrados/pixelados aprobados (WebP optimizados).
- **Personajes**: `UNKNOWN` (izquierda) y `MANCHAX17` (derecha, basado en fotos reales del propietario). Siluetas pixeladas originales, sombras negras pronunciadas, paleta monocromática limitada, sin fotorrealismo ni 3D.
- **Estados por personaje**: `idle`, `talk-01`, `talk-02`, `blink`, `smile` (cuando corresponda). Todos comparten lienzo (propuesto 256×256), encuadre y alineación de rostro para que el cambio de frame no salte.
- **Formato recomendado**: WebP independientes por estado/personaje (10 ficheros pequeños, cacheables, tinte CSS sencillo, precarga del siguiente frame). Sprite sheet como alternativa solo si el propietario entrega una hoja ya alineada (gestiona `background-position` el manifiesto; mismo contrato de estados).
- **Temas**: assets monocromáticos (tinta única) reutilizados en claro/oscuro mediante tokens CSS (color del marco/fondo y `filter`/`mix-blend` suaves sobre el retrato), validando contraste en ambos temas (C02).
- **Provisionales**: durante C01 pueden usarse siluetas temporales claramente marcadas como no definitivas en desarrollo local; **no se fusiona C02 sin los retratos aprobados**.

## 4. Animación y ciclo de vida

Secuencia: llamada (botón explícito) → conexión (señal parpadea, sube nivel) → escritura progresiva por interlocutor (boca alterna `talk-01/02` al ritmo de caracteres, parpadeo ocasional, indicador del hablante activo, indicador de señal) → espera de avance → siguiente línea → fin de llamada (desconexión). Controles: avanzar (completa la línea si está escribiendo; siguiente si ya terminó), repetir conversación, finalizar.

- Un solo temporizador de escritura en la vista; se **suspende** si el panel sale del viewport (IntersectionObserver) o la pestaña se oculta, y se reanuda sin perder texto visible.
- `prefers-reduced-motion` (y la preferencia de movimiento del sistema ya existente): escritura instantánea por línea, sin parpadeo ni alternancia de boca; la conversación sigue siendo navegable con el botón de avance.
- Sin autoplay: nada empieza al cargar; la llamada nace de una interacción válida (botón), que también es el gesto que habilita el audio.

## 5. Diálogos

Conversaciones originales breves (UNKNOWN interroga, MANCHAX17 responde) que presenten al propietario, sus proyectos reales (mismos datos que `cat`/visor), tecnologías y las funcionalidades del portafolio (escritorios virtuales, Bit, Disc Player…), en ES/EN desde la misma fuente localizada. Cada línea: `{ speaker: 'unknown'|'manchax17', text(es|en) }`. Nada de texto del videojuego de referencia (ni nombres de sus personajes/organizaciones).

## 6. Preferencias

Codec **activado por defecto** cuando A05/W08 consolide las preferencias globales (decisión aprobada; se respeta lo guardado y la accesibilidad del sistema). Hasta entonces, C01–C05 no reordenan el menú: el panel mostrará su control local mínimo (llamar/finalizar) y la preferencia `codec` se integrará en `settings.ts` siguiendo el patrón existente. Sin JS: ilustración actual (fallback completo).

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Retratos del propietario no entregados/aprobados | C02 bloqueado en ese punto; rutas exactas solicitadas; prohibido derivar de fotos del repo sin aprobación expresa. |
| Parecido con assets/personajes de MGS (IP) | Arte, nombres («UNKNOWN» genérico), diálogos y sonidos 100% originales; revisión en C05. |
| Panel HTML sobre pantalla SVG responsive | Recorte por polígono en % del contenedor + pruebas a 320/390/1440; si el encaje degrada legibilidad, añadir paso adaptativo (panel opaco interior) decidido en C05 con evidencia. |
| Temporizadores/animación con la pestaña oculta | Suspensión por visibilidad (§4); un solo timer. |
| Coste de red de retratos | WebP pequeños, `loading`/`decoding` adecuados, precarga solo del estado siguiente. |

## 8. Criterios de aceptación de C00
- [x] Arquitectura, integración Hero, contrato de retratos, animación, audio, diálogos y preferencias definidos.
- [x] Documentación modular C01–C05 creada con dependencias, alcance y criterios.
- [x] Roadmap actualizado y pendiente de rendimiento/flake de timing registrados para A06/M06.

## 9. Plan de pruebas (para C01–C05)
Unitarios puros de sesión/parser de diálogo/animación (patrón `check-*.mjs`); CDP: conexión solo tras gesto, escritura/avance/repetición/final, sincronía boca-texto, suspensión al ocultar, reduced-motion, sin JS (ilustración), ES/EN, claro/oscuro, móvil sin overflow, gating de audio por categoría, 0 errores. Regresiones W01–W07 + A02–A04.

## Definición de terminado
Este documento + C01–C05 revisables por el propietario, sin código de Codec implementado. C01 no empieza hasta aprobar este plan y disponer de la decisión sobre retratos (C02).
