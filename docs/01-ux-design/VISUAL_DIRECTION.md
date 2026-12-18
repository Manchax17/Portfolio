# Dirección visual

**Estado:** dirección general confirmada por el propietario (ADR-0014). Los
valores concretos de este documento son una **propuesta preliminar** para F02 y
se validan/implementan en F03. No son tokens definitivos ni código.

## 1. Idea rectora

Un portafolio editorial e inmersivo con sensibilidad pastel y técnica: limpio en
tema claro, profundo y violeta en tema oscuro, con rosa como acento emocional y
detalles monoespaciados que recuerdan a la ingeniería. La creatividad se expresa
en la composición, la narrativa y los libros; nunca en degradar la lectura.

La referencia son los cuatro mockups del propietario:

- [Light_Frontpage.png](../../mockups/Light_Frontpage.png)
- [Night_Frontpage.png](../../mockups/Night_Frontpage.png)
- [Light_Forum.png](../../mockups/Light_Forum.png)
- [Night_Forum.png](../../mockups/Night_Forum.png)

## 2. Principios visuales

1. **Contraste controlado.** El texto manda; el fondo acompaña.
2. **Pastel con intención.** El rosa y la lavanda son acentos, no una capa de
   ruido.
3. **Mismo producto en claro y oscuro.** Cambian superficies y luminosidad, no
   la identidad ni la jerarquía.
4. **Editorial, no dashboard.** Retícula amplia, tipografía con carácter,
   asimetría contenida y pocas tarjetas.
5. **Detalle técnico discreto.** Monoespaciada en metadatos, etiquetas y
   terminal; nunca en párrafos largos.
6. **Atmósfera con moderación.** Paisaje suave, retícula y trazos técnicos;
   sin neón, glassmorphism ni partículas decorativas sin propósito.
7. **Coherencia portafolio↔foro.** Mismos tokens, tipografía, header/footer y
   tratamiento de estados.
8. **Accesibilidad primero.** Ningún color, animación o textura sustituye
   semántica, foco o contraste.

## 3. Paleta de referencia

Los hex son **muestras aproximadas** de los mockups, no una extracción oficial de
marca. Se redondearán y validarán en F03.

### 3.1. Tema claro (muestras)

| Rol | Hex aproximado | Uso observado |
| --- | --- | --- |
| Fondo base | `#FDF4F7` / `#FEF1F4` | Lienzo marfil rosado |
| Superficie | `#FCEBF4` / `#FEF4F9` | Tarjetas, páginas de libro, paneles |
| Superficie alterna | `#F3E5EE` | Separadores, campos, hover suave |
| Texto principal | `#2E2433` (propuesta) | Títulos y párrafos |
| Texto secundario | `#63506A` (propuesta) | Metadatos y ayudas |
| Rosa primario | `#B8326B` (propuesta) | CTA, enlaces, foco, activo |
| Rosa luminoso | `#E85090` / `#EDB2D0` | Acentos, ilustración, detalles |
| Malva | `#976987` / `#BB92AE` | Bordes suaves, iconografía, texto terciario |
| Lavanda | `#BDADBC` / `#E6CADB` | Fondos secundarios y atmósfera |
| Borde | `#E6D4DC` (propuesta) | Separadores no esenciales |

### 3.2. Tema oscuro (muestras)

| Rol | Hex aproximado | Uso observado |
| --- | --- | --- |
| Fondo base | `#1B1620` / `#221B27` | Lienzo violeta profundo |
| Superficie | `#261C2C` / `#2B212F` | Tarjetas y paneles |
| Superficie elevada | `#302234` / `#372539` | Libro, diálogo, hover |
| Texto principal | `#F7EDF3` (propuesta) | Títulos y párrafos |
| Texto secundario | `#C9B4C4` (propuesta) | Metadatos y ayudas |
| Rosa primario | `#F08AB8` (propuesta) | CTA, enlaces y foco |
| Malva claro | `#C49CB3` / `#9B7C90` | Detalles y bordes suaves |
| Borde | `#4F3A4D` (propuesta, revisar) | Separadores; no usar como único indicador |
| Atmósfera | `#543A52` / `#6C5467` | Paisaje, resplandor moderado, profundidad |

> El borde oscuro `#4F3A4D` sobre `#1B1620` tiene ~1.73:1. Sirve como separador
> decorativo, pero **no** como borde de control/estado que exija 3:1. En F03 se
> definirá un borde interactivo más claro.

### 3.3. Contraste preliminar verificado aritméticamente

| Par | Ratio | Uso |
| --- | --- | --- |
| `#2E2433` sobre `#FDF4F7` | 13.74:1 | Texto normal claro |
| `#63506A` sobre `#FDF4F7` | 6.74:1 | Texto secundario claro |
| `#FFFFFF` sobre `#B8326B` | 5.67:1 | CTA claro |
| `#A52A5F` sobre `#FDF4F7` | 6.28:1 | Enlace claro |
| `#F7EDF3` sobre `#1B1620` | 15.53:1 | Texto normal oscuro |
| `#C9B4C4` sobre `#261C2C` | 8.41:1 | Texto secundario oscuro |
| `#F08AB8` sobre `#261C2C` | 7.03:1 | Enlace/acento oscuro |
| `#2A1B2A` sobre `#F08AB8` | 7.01:1 | Texto sobre CTA rosa oscuro |
| `#FFFFFF` sobre `#E85090` | 3.51:1 | **No apto para texto normal**; solo texto grande/UI |

Estos cálculos son una comprobación de la propuesta, no una auditoría de
componentes. En F03 se validan todos los pares reales, incluidos hover, focus,
disabled, bordes, placeholders y texto sobre imágenes/atmósfera.

## 4. Tipografía (propuesta, no definitiva)

| Rol | Dirección | Requisitos |
| --- | --- | --- |
| Display / títulos | Serif o sans de alto contraste con carácter editorial | Legible en tamaños grandes; licencia compatible; subsetting |
| Texto / UI | Sans humanista o geométrica limpia | Excelente legibilidad en 16–18 px; pesos 400–700 |
| Técnica / metadatos | Monoespaciada | Solo etiquetas, comandos, fechas, códigos y detalles |
| Acento manuscrito | **No usar** como texto esencial | Solo si un asset aprobado lo requiere; nunca para contenido |

- Escala fluida preliminar: `12, 14, 16, 18, 20, 24, 32, 40, 56, 72, 96 px` con
  `clamp()` en implementación.
- Altura de línea: 1.5–1.7 en cuerpo; 1.05–1.2 en display.
- Longitud de línea: 60–75 caracteres.
- No se eligen familias concretas en F01; fuentes y licencias quedan para F03
  (Q-032). No se instala ninguna fuente.

## 5. Espaciado, forma y elevación (preliminar)

| Token | Valor propuesto |
| --- | --- |
| Espaciado base | 4 px; escala 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 |
| Radio pequeño | 6 px |
| Radio medio | 12 px |
| Radio grande/libro | 18–24 px |
| Borde | 1 px; 1.5–2 px en foco |
| Sombra clara | Muy sutil, tinte malva, baja opacidad |
| Sombra oscura | Profundidad por superficie, no por glow |
| Ancho de contenido | 1120–1280 px máximo; texto 60–75 ch |
| Altura de sección | Variable; ritmo amplio, sin bloques idénticos |

El libro puede usar textura de papel muy sutil y un lomo visual; no se simula un
libro 3D fotorrealista ni se sacrifica legibilidad.

## 6. Estilo de componentes

### 6.1. Botones

- Primario: relleno rosa, texto con contraste AA, radio medio, sin glow.
- Secundario: contorno/borde y fondo transparente o superficie.
- Terciario/enlace: texto con subrayado o indicador claro.
- Icon-only: solo con nombre accesible y tooltip; los dos iconos ambiguos del
  mockup quedan pendientes (Q-039).

### 6.2. Chips y etiquetas

- Fondo pastel suave, texto oscuro/claro según tema, borde discreto.
- No usar chips como único indicador de categoría; incluir texto.
- En foro, chips de categoría/etiqueta con contraste y foco.

### 6.3. Tarjetas y superficies

- Usar tarjetas cuando agrupan información accionable; evitar una cuadrícula
  uniforme de tarjetas para todo.
- Superficies con borde y sombra mínima; en oscuro, elevación por diferencia de
  tono.
- El libro y el monitor son composiciones editoriales, no cards gigantes.

### 6.4. Header y footer

- Header: marca `>_` + `MANCHAX17 / PORTFOLIO`, navegación, tema y acción
  contextual. La acción «Comunidad» vs «Contacto» debe unificarse (Q-039).
- Footer: identidad, navegación, «Más», GitHub/LinkedIn y acceso a contacto
  seguro; paisaje/atmósfera de cierre.
- No incluir email destino ni `mailto:`.

### 6.5. Libros

- Páginas claras/oscuras según tema, tipografía editorial, metadatos
  monoespaciados.
- Ilustraciones y capturas reales; sin capturas ficticias.
- Lomo, bordes y sombras sutiles; sin 3D pesado por defecto.

### 6.6. Foro

- Lista editorial con filas/tarjetas discretas, no dashboard corporativo.
- Sidebar de categorías y actividad; panel de perfil solo con datos reales.
- Búsqueda visible, filtros y paginación coherentes con el resto.
- Mismos tokens y componentes que la portada.

## 7. Atmósfera e ilustración

- Paisaje de montañas, pinos, sol/luna y niebla suave en Hero/footer, coherente
  con los mockups.
- Escena de escritorio ilustrada para el monitor: teclado, lámpara, planta,
  auriculares, ventana de código y montañas. Es una **ilustración de referencia**,
  no un asset final.
- Retícula, trazos técnicos y grafos muy sutiles como textura, no como
  protagonistas.
- En oscuro, la iluminación es moderada: superficies violetas y rosa pastel, sin
  neón ni halos intensos.
- El ambiente debe poder desactivarse y no debe confundirse con el Engineering
  Laboratory retirado.

## 8. Movimiento (referencia, no implementación)

- Duraciones y curvas preliminares en
  [MOTION_DESIGN.md](../00-discovery/MOTION_DESIGN.md).
- Microinteracciones 80–150 ms; componentes 150–250 ms; libros 280–450 ms;
  narrativa puntual 400–600 ms.
- Todo reversible, interrumpible y con alternativa estática.
- `prefers-reduced-motion` elimina parallax, tipeo y 3D.
- La tecnología (CSS, WAAPI, View Transitions, GSAP/Three.js) no se decide en
  F01; se valida en F02.

## 9. Prohibiciones visuales

- Neón intenso, glow excesivo, halos, `box-shadow` de colores saturados.
- Glassmorphism, blur decorativo generalizado, gradientes llamativos sin función.
- Partículas, estrellas o líneas animadas constantes que compitan con el texto.
- Estética genérica de IA, robots, cerebros, circuitos verdes de «hacker».
- Exceso de tarjetas, badges y métricas decorativas.
- Porcentajes o barras de habilidad.
- Texto sobre imagen sin velo/superficie que garantice contraste.
- Iconos sin etiqueta o con significado ambiguo.
- Cursores personalizados, scrollbars no convencionales o animaciones que
  mareen.
- Datos de mockup presentados como reales.

## 10. Tokens preliminares (separados de F03)

Estos nombres son una **propuesta semántica** para discutir en F02/F03; no se
crean archivos de tokens ni se implementan ahora.

```text
color.bg.canvas
color.bg.surface
color.bg.surface-elevated
color.bg.subtle
color.text.primary
color.text.secondary
color.text.muted
color.text.on-accent
color.accent.primary
color.accent.soft
color.border.subtle
color.border.strong
color.focus.ring
color.state.success
color.state.warning
color.state.error
color.state.info

font.family.display
font.family.body
font.family.mono
font.size.*
font.weight.*
line-height.*
space.*
radius.*
shadow.*
duration.*
ease.*
z-index.*
breakpoint.*
```

Reglas:

- Los componentes consumen tokens semánticos, no hex directos.
- Los tokens de tema claro/oscuro comparten nombres y cambian valores.
- Los estados no dependen solo del color.
- Los valores definitivos se validan con contraste, licencias y rendimiento en
  F03.

## 11. Clasificación de esta propuesta

| Elemento | Clasificación |
| --- | --- |
| Paleta pastel claro + violeta oscuro | **Decisión del propietario** (ADR-0014) |
| Paisaje, escritorio ilustrado, libros y detalles mono | **Observado en mockups**; referencia, no requisito literal |
| Hex redondeados, escalas, radios y sombras | **Interpretación técnica preliminar**; validar en F03 |
| Familias tipográficas y licencias | **Pendiente** (Q-032) |
| Iconos ambiguos y CTA del header | **Pendiente** (Q-039) |
| Contraste final de componentes y atmósfera | **Pendiente de auditoría F03** |

## 12. Referencias

- [MOCKUP_INVENTORY.md](MOCKUP_INVENTORY.md)
- [THEME_SPECIFICATION.md](THEME_SPECIFICATION.md)
- [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md)
- [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md)
- [ADR-0014](../adr/0014-confirmed-visual-direction.md)
