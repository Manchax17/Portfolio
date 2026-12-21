# C00 — Pink Noir Codec Communication: arquitectura

**Estado:** documento de planificación C00, actualizado con la integración candidata C05; revisión del propietario pendiente. Inspiración: el Codec del primer Metal Gear Solid (1998), adaptado a Pink Noir. **Sin assets, personajes, diálogos ni sonidos del videojuego**: todo el arte, texto y audio serán originales.

## 1. Ubicación e integración con el Hero (verificado)

C05 sustituye la decisión anterior de superponer el Codec sobre el polígono `pn-screen`: `PortfolioHero.astro` presenta `Workstation.astro` y `CodecCommunication.astro` como alternativas hermanas e independientes. El SVG conserva su pantalla y mini-terminal decorativa; el Codec es rectangular y no depende de su geometría. Un selector local permanece fuera de ambas perspectivas. Sin JavaScript se muestra la ilustración completa; con JavaScript Codec es el valor por defecto si no existe preferencia guardada.

La reserva compartida de altura reduce saltos, a cambio de espacio vacío bajo la ilustración móvil. La evidencia automática y las capturas pendientes de aprobación están en [C05](C05_CODEC_HERO_INTEGRATION.md). C04 no está implementado; A06/M06 conservan la validación de rendimiento y lifecycle.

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

- Un solo temporizador en la vista; se **suspende** al seleccionar la ilustración, salir del viewport o ocultar la pestaña y se reanuda sin perder línea ni caracteres. C04 sigue pendiente: cualquier audio futuro deberá cancelar sonidos pendientes al ocultar y no reproducirlos al volver.
- `prefers-reduced-motion` (y la preferencia de movimiento del sistema ya existente): escritura instantánea por línea, sin parpadeo ni alternancia de boca; la conversación sigue siendo navegable con el botón de avance.
- Sin autoplay: nada empieza al cargar; la llamada nace de una interacción válida (botón), que también es el gesto que habilita el audio.

## 5. Diálogos

Conversaciones originales breves (UNKNOWN interroga, MANCHAX17 responde) que presenten al propietario, sus proyectos reales (mismos datos que `cat`/visor), tecnologías y las funcionalidades del portafolio (escritorios virtuales, Bit, Disc Player…), en ES/EN desde la misma fuente localizada. Cada línea: `{ speaker: 'unknown'|'manchax17', text(es|en) }`. Nada de texto del videojuego de referencia (ni nombres de sus personajes/organizaciones).

## 6. Preferencias

La clave `vf-hero-perspective` guarda `codec` o `illustration` solo al elegir explícitamente. `getHeroPerspective` y `applyHeroPerspective` comparten el contrato de lectura y el evento `heroperspectivechange`; el reset de preferencias la elimina y restaura Codec. Los eventos `storage` sincronizan otras pestañas. A05/W08 podrá reutilizar este contrato sin reorganizar ahora el panel global.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Retratos del propietario no entregados/aprobados | C02 bloqueado en ese punto; rutas exactas solicitadas; prohibido derivar de fotos del repo sin aprobación expresa. |
| Parecido con assets/personajes de MGS (IP) | Arte, nombres («UNKNOWN» genérico), diálogos y sonidos 100% originales; revisión en C05. |
| Perspectivas responsive | Contenedores hermanos exclusivos; verificar composición y ausencia de overflow en escritorio y móvil. |
| Temporizadores/animación con la pestaña oculta | Suspensión por visibilidad (§4); un solo timer. |
| Coste de red de retratos | WebP pequeños, `loading`/`decoding` adecuados, precarga solo del estado siguiente. |

## 8. Criterios de aceptación de C00
- [x] Arquitectura, integración Hero, contrato de retratos, animación, audio, diálogos y preferencias definidos.
- [x] Documentación modular C01–C05 creada con dependencias, alcance y criterios.
- [x] Roadmap actualizado y pendiente de rendimiento/flake de timing registrados para A06/M06.

## 9. Plan de pruebas (para C01–C05)
Unitarios puros de sesión/parser de diálogo/animación (patrón `check-*.mjs`); CDP: conexión solo tras gesto, escritura/avance/repetición/final, sincronía boca-texto, suspensión al ocultar, reduced-motion, sin JS (ilustración), ES/EN, claro/oscuro, móvil sin overflow, gating de audio por categoría, 0 errores. Regresiones W01–W07 + A02–A04.

## Definición de terminado
En la planificación original, este documento y C01–C05 debían ser revisables antes de implementar el Codec. C01–C03 ya avanzaron; la corrección C05 sigue pendiente de revisión visual y funcional del propietario.
