# Desktop Experience

**Estado:** especificación de comportamiento para F02/F05/F06. No implementada.
La tecnología de animación y el nivel final de interacción se deciden tras los
PoCs de F02 ([PHASE_02_HANDOFF.md](PHASE_02_HANDOFF.md)).

## 1. Propósito y alcance

La Desktop Experience es el diferenciador narrativo de la sección «Sobre mí».
Representa un monitor/PC con un escritorio inspirado en Linux que revela la
trayectoria profesional de forma progresiva, sin simular un sistema operativo
ni convertirse en un shell.

**Dentro del alcance:**

- un monitor/escritorio visual integrado en la sección «Sobre mí»;
- secuencia A→D vinculada al scroll nativo;
- elementos evaluados en F02: workspace bar, terminal narrativa, editor de
  texto/código, explorador de archivos, ventanas/paneles, wallpaper,
  indicadores activos;
- alternativa estática completa de la trayectoria.

**Fuera del alcance:**

- shell real, ejecución de comandos, entrada libre o comandos arbitrarios;
- boot/arranque simulado del SO, login de SO, gestor de ventanas global;
- que otras secciones (libros, comunidad, contacto) dependan de esta escena;
- menús contextuales y tutorial opcional en el MVP (`FR-DESKTOP-006/007`,
  Won't).

## 2. Relato de la secuencia A→D

| Estado | Nombre | Qué ve el usuario | Qué debe comprenderse |
| --- | --- | --- | --- |
| A | Hero | Nombre, alias, propuesta y acceso a proyectos/contacto; el monitor aparece como parte de la ilustración del escritorio | Quién es y qué puede encontrar |
| B | Monitor descubierto | Al avanzar el scroll, el Hero da paso a la sección «Sobre mí» y el monitor ocupa mayor protagonismo | Entra en la trayectoria narrativa |
| C | Acercamiento a la pantalla | La cámara/encuadre se aproxima al monitor; la trayectoria textual empieza a estar disponible | El escritorio contiene la trayectoria |
| D | Escritorio revela la trayectoria | En el monitor se muestra el escritorio (wallpaper, workspace bar, terminal narrativa, editor `trayectoria.md`, paneles/archivos) y la trayectoria completa queda legible; transición hacia Project Book | La trayectoria está completa y accesible sin jugar con la metáfora |

La secuencia es una ayuda visual. El DOM contiene la trayectoria completa en
todo momento (ver §5).

## 3. Reglas de scroll e interacción

1. **Scroll nativo.** Se usa el desplazamiento del navegador. No se captura la
   rueda, no se usa `preventDefault` para secuestrar, no hay scroll horizontal
   forzado, no se oculta la barra nativa.
2. **Progreso reversible.** Subir el scroll invierte la secuencia sin saltos ni
   estados inconsistentes.
3. **Interrumpible.** Un salto por ancla, teclado, búsqueda del navegador o
   enlace directo aterriza en un estado coherente y deja la escena en reposo.
4. **Deep link.** Llegar a `#sobre-mi` (o a un subestado acordado) muestra la
   escena en el estado correspondiente o en su fallback estático; nunca deja el
   contenido oculto esperando una animación.
5. **Foco y teclado.** La secuencia no atrapa el foco. Las acciones de la
   terminal/paneles son opcionales y tienen equivalente textual. PageUp/Down,
   espacio, flechas y Tab funcionan de forma convencional.
6. **Sin carga bloqueante.** La escena se inicializa como mejora progresiva; el
   LCP y el contenido esencial no esperan a su JS.

## 4. Terminal narrativa

Cumple `FR-DESKTOP-005` (Could en MVP; su inclusión final se valida en F02).

- **Comandos permitidos y únicos:** `whoami`, `cat trayectoria.md`,
  `ls projects/`.
- Cada comando produce una salida **predefinida desde la fuente de contenido**
  (no se ejecuta nada en servidor ni cliente).
- No hay prompt de entrada libre ni autocompletado de sistema. Si se ofrece
  selección, son controles/botones etiquetados o un campo restringido a esas
  opciones con mensaje claro.
- La salida de `cat trayectoria.md` coincide exactamente con el contenido de la
  alternativa textual.
- **Sin obligación de tipeo:** la trayectoria se lee sin escribir comandos ni
  esperar animación de máquina de escribir. Con `prefers-reduced-motion` la
  salida aparece completa.
- Accesible por teclado; cada salida se anuncia de forma adecuada sin leer
  código decorativo línea a línea.
- No es una superficie de seguridad: no evalúa expresiones, no usa `innerHTML`
  con entrada, no revela rutas internas ni secretos.

## 5. Alternativa directa y contenido equivalente

Debe existir siempre una versión textual completa de la trayectoria:
Formación, Experiencia, Enfoque e Intereses, con enlaces y datos validados.

| Contexto | Presentación de la trayectoria |
| --- | --- |
| Desktop con movimiento normal | Escena del monitor + trayectoria textual disponible (selección/acordeón o lista) |
| Desktop con `prefers-reduced-motion` | Escena estática o mínima + trayectoria completa visible; sin tipeo ni parallax |
| Móvil/tablet | Trayectoria apilada estática; el monitor puede mostrarse como ilustración reducida o no mostrarse si el presupuesto no lo permite |
| Teclado | Mismos controles alcanzables; la trayectoria no requiere ratón ni hover |
| Sin JavaScript | Trayectoria completa en HTML semántico; la escena no deja huecos ni contenido oculto |

La alternativa no es un resumen: es la misma información. Un cambio en los
datos de contenido actualiza escena y alternativa.

## 6. Elementos evaluados en F02

Cada elemento debe justificar su valor narrativo frente a su coste de
rendimiento, accesibilidad y mantenimiento.

| Elemento | Hipótesis | Alternativa si el PoC falla | Criterio de éxito |
| --- | --- | --- | --- |
| Monitor/marco | Ancla visual de la trayectoria | Ilustración estática + contenido directo | No bloquea LCP; se adapta sin CLS |
| Workspace bar | Refuerza ambiente Linux sin ruido | Omitir o simplificar a un indicador estático | No confunde ni roba foco; contraste AA |
| Terminal narrativa | Refuerza identidad técnica | Texto/editor sin terminal o sin interacción | 3 comandos fijos; sin shell; teclado; salida igual a trayectoria |
| Editor `trayectoria.md` | Presenta la trayectoria como documento legible | HTML editorial sin números de línea | Texto real seleccionable; legible al zoom 200% |
| Explorador/ventanas/paneles | Profundiza metáfora de escritorio | Mostrar solo editor + trayectoria | No necesario para leer; sin trampa de foco; coste asumible |
| Wallpaper | Identidad pastel y continuidad visual | Fondo plano con tokens | Peso optimizado; claro/oscuro coherentes |
| Indicadores activos | Orientación dentro de la escena | Estado textual/estático | No dependen solo del color; accesibles |

## 7. Rendimiento y movimiento

- Presupuesto dependiente de F02/F06 y
  [PERFORMANCE_BUDGET.md](../00-discovery/PERFORMANCE_BUDGET.md): sin long tasks
  >50 ms atribuibles a la narrativa; sin JS continuo cuando la escena no está
  visible.
- Pausa con `IntersectionObserver` y `visibilitychange`.
- `prefers-reduced-motion` elimina parallax, acercamiento, tipeo y transiciones
  de cámara; los estados se muestran estáticos o instantáneos.
- Capa gráfica decorativa con `aria-hidden` y `pointer-events: none`.
- Sin WebGL/3D por defecto; solo si F02 demuestra valor y presupuesto (Q-030).
- La tecnología (CSS scroll-driven animations, WAAPI, librería externa) no se
  decide en F01; se compara en P-01/P-02 de F02.

## 8. Relación con Project Book y Engineering Ambient

- Al final de D se ofrece una transición hacia Project Book, pero el enlace
  directo `#proyectos` siempre funciona.
- La Desktop Experience y la capa ambiental (F08) son elementos distintos: el
  ambiente es una textura/fondo no interactiva; la Desktop Experience es una
  sección narrativa acotada.
- Ninguna referencia activa al Engineering Laboratory retirado (ADR-0013).

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Escena pesada en móvil/gama baja | Alternativa estática; carga diferida; presupuesto F02 |
| Secuestro de scroll o mareo | Scroll nativo; sin pin prolongado; reduced motion |
| Usuario no descubre la trayectoria | Trayectoria siempre en HTML y visible sin interacción |
| Prompt de terminal interpretado como shell real | Comandos limitados, sin entrada libre, texto explicativo |
| Contraste insuficiente en oscuro | Tokens y auditoría F03/F18 |
| Mantenimiento de doble representación | Fuente única de datos; prueba de equivalencia |

## 10. Criterios de aceptación de la especificación

- [ ] La secuencia A→D está definida con estados, disparador y reversión.
- [ ] El scroll es nativo y no secuestra la entrada.
- [ ] La trayectoria completa existe sin animación, sin tipeo y sin JS.
- [ ] La terminal, si existe, solo admite los tres comandos definidos.
- [ ] Las alternativas móvil/teclado/reduced motion muestran la misma
      información.
- [ ] Los elementos evaluados tienen hipótesis, alternativa y criterio para
      F02.
- [ ] No hay dependencia de la escena para acceder a libros, comunidad o
      contacto.

## 11. Referencias

- [INTERACTION_STORYBOARDS.md](INTERACTION_STORYBOARDS.md)
- [RESPONSIVE_STRATEGY.md](RESPONSIVE_STRATEGY.md)
- [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md)
- [PHASE_02_HANDOFF.md](PHASE_02_HANDOFF.md)
- [FR-DESKTOP-001…009](../00-discovery/REQUIREMENTS.md)
