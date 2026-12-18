# Estrategia responsive

**Estado:** especificación de diseño. Los breakpoints son preliminares y se
validan en F02/F03. No se ha probado en dispositivos reales.

## 1. Principios

1. **Mobile-first sin recortes.** En móvil se ofrece todo el contenido
   esencial; no se eliminan secciones, solo se cambia su presentación.
2. **Misma información, distinta composición.** Libros, escritorio, foro y
   trayectoria degradan a alternativas estáticas completas.
3. **Sin scroll horizontal.** A 360 px y con zoom 200% no debe haber
   desbordamiento horizontal.
4. **Áreas táctiles ≥44 × 44 px** con separación suficiente.
5. **Foco visible y navegación por teclado** en todos los tamaños.
6. **Contenido antes que decoración.** Fondos, ilustraciones y columnas
   secundarias se simplifican antes que el texto.

## 2. Breakpoints preliminares

| Nombre | Rango orientativo | Uso principal |
| --- | --- | --- |
| `xs` | 320–479 px | Móvil pequeño; una columna estricta |
| `sm` | 480–767 px | Móvil grande; una columna |
| `md` | 768–1023 px | Tablet; dos columnas donde aporte |
| `lg` | 1024–1279 px | Desktop compacto; composiciones completas |
| `xl` | 1280–1535 px | Desktop amplio; libros doble página, rail |
| `2xl` | ≥1536 px | Pantallas grandes; límite de ancho de contenido |

Se implementarán preferiblemente con `min-width` mobile-first y valores
validados con contenido real. No se fija número exacto definitivo en F01.

## 3. Transformaciones por sección

### 3.1. Header y navegación

| Contexto | Comportamiento |
| --- | --- |
| Desktop | Marca, nav visible, selector de tema, CTA contextual |
| Tablet | Nav condensada o menú; CTA visible; sin iconos ambiguos |
| Móvil | Menú accesible (botón con nombre, panel/drawer o disclosure), tema y contacto accesibles; cierre con Escape y retorno de foco |
| Sin JS | Enlaces de navegación visibles/apilados o fallback que no oculte destinos |

El rail de secciones `01–05` se muestra en desktop amplio si el PoC confirma su
valor; en tablet/móvil se oculta o se integra como índice accesible. Debe
sincronizarse con el header sin duplicar estados divergentes.

### 3.2. Hero

- Desktop: dos columnas (texto + ilustración), nombre dominante sin desbordar.
- Tablet: dos columnas estrechas o texto arriba + ilustración reducida.
- Móvil: una columna; nombre con escala fluida (`clamp`) que no rompa palabras;
  CTAs apilados o en fila si caben; enlaces GitHub/LinkedIn con targets
  táctiles; ilustración opcional/reducida.
- La ilustración no debe ser el único vehículo de información.

### 3.3. Sobre mí / Desktop Experience

- Desktop amplio: escena del monitor con editor/terminal/paneles según F02 y
  trayectoria seleccionable.
- Tablet: monitor simplificado + trayectoria apilada/acordeón.
- Móvil: trayectoria apilada completa; monitor como ilustración reducida o
  ausente; sin secuencia animada obligatoria.
- Reduced motion: contenido estático completo en cualquier tamaño.

### 3.4. Project Book y Technology Book

| Contexto | Presentación |
| --- | --- |
| Desktop amplio | Doble página editorial; controles lateral/inferior; índice/selector |
| Desktop compacto/tablet | Una página por vista o doble página estrecha si la legibilidad lo permite; sin letra diminuta |
| Móvil | Una página por vista; controles anteriores/siguiente grandes; indicador; índice/lista; swipe opcional |
| Reduced motion | Sin transición 3D; cambio instantáneo o fundido mínimo |
| Sin JS | Lista/índice completo con todos los proyectos/categorías y enlaces |

Captura/evidencia: escalar manteniendo proporción, sin perder texto
identificable; en móvil se permite ampliar o enlace a imagen completa.

### 3.5. Comunidad en portada

- Desktop: lista + posible tarjeta lateral.
- Tablet/móvil: una columna; tabs en fila desplazable o selector accesible;
  tarjeta de comunidad debajo; enlaces a hilos con área táctil completa.

### 3.6. Footer y contacto

- Desktop: columnas identidad/navegación/más/conecta + acceso contacto.
- Tablet: dos columnas.
- Móvil: apilado; enlaces con separación; botón de contacto visible; formulario
  o diálogo a ancho completo con campos de tamaño adecuado; teclado virtual sin
  tapar el campo activo.

### 3.7. Foro `/community`

| Contexto | Columnas | Comportamiento |
| --- | --- | --- |
| Desktop amplio | 3 | Sidebar izquierda, lista central, panel derecho |
| Desktop compacto/tablet | 2 | Sidebar + lista; panel derecho colapsable o debajo |
| Móvil | 1 | Búsqueda ancho completo; filtros en fila desplazable o selector; categorías/actividad/reglas como secciones apiladas o drawers accesibles; tarjetas simplificadas sin perder metadatos |

Orden de lectura en móvil: título/búsqueda → acción nueva discusión → filtros →
lista → paginación → categorías/actividad/reglas. Los drawers no deben ocultar
información necesaria sin alternativa.

### 3.8. Detalle, creación y auth

- Una columna en móvil; editor y preview apilados; acciones principales
  alcanzables sin scroll horizontal.
- Comentarios anidados con sangría limitada en móvil (sin perder jerarquía).
- Login/registro centrados con ancho máximo legible.

## 4. Tablas, código y metadatos

- Tablas (si aparecen en evidencias o contenido) con contenedor desplazable
  accesible o transformación a bloques; nunca romper el layout.
- Bloques de código con `overflow-x: auto`, foco y etiqueta; no texto diminuto.
- Metadatos monoespaciados pueden envolver; alinear verticalmente en móvil.

## 5. Imágenes, medios y atmósfera

- Imágenes responsive con `srcset`/`sizes`, formatos modernos y dimensiones
  explícitas para evitar CLS.
- Ilustraciones decorativas pueden ocultarse o simplificarse en móvil sin
  eliminar información.
- Fondos escénicos: versión simplificada o color sólido con tokens en móvil y
  `saveData`/reduced motion.
- Sin autoplay de vídeo/audio.

## 6. Zoom, orientación y preferencias

- El diseño debe soportar zoom 200% y reflow (equivalente a 320 px CSS) sin
  pérdida de contenido (WCAG 1.4.10/1.4.4).
- Soporte landscape/portrait en móvil; no bloquear orientación.
- `prefers-reduced-motion`, `prefers-contrast` (si se soporta) y `saveData` se
  respetan en la medida viable.
- El tema claro/oscuro funciona en todos los breakpoints.

## 7. Matriz de verificación responsive futura

| Vista | 320–360 | 768 | 1024+ | Zoom 200% | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| Portada/Hero | Obligatoria | Obligatoria | Obligatoria | Obligatoria | Obligatoria |
| Desktop Experience | Estática | Estática/reducida | Completa | Fallback | Estática |
| Project Book | 1 página/lista | 1–2 páginas | Doble página | Reflow | Sin 3D |
| Technology Book | 1 página/lista | 1–2 páginas | Doble página | Reflow | Sin 3D |
| Comunidad portada | 1 col | 1 col | Lista | Reflow | Sin animación |
| Foro lista | 1 col | 2 col | 3 col | Reflow | Sin animación |
| Detalle | 1 col | 1 col | 1–2 col | Reflow | Sin animación |
| Contacto | Diálogo/inline | Diálogo/inline | Diálogo/inline | Reflow | Sin animación |

Estas comprobaciones se ejecutan en F05–F12 y F18; en F01 no se han ejecutado.

## 8. Riesgos

- Doble página ilegible en tablet → priorizar una página.
- Menú móvil que oculta contacto/navegación → enlaces esenciales accesibles.
- Ilustraciones pesadas → medios responsive y presupuesto F02/F03.
- Drawers del foro que atrapan foco o no se cierran con Escape.
- Textos de mockup largos que desbordan → validar con contenido real y escala
  fluida.

## 9. Referencias

- [VIEW_SPECIFICATIONS.md](VIEW_SPECIFICATIONS.md)
- [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md)
- [COMMUNITY_UX.md](COMMUNITY_UX.md)
- [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md)
