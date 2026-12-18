# Inventario y análisis de mockups

**Estado:** análisis documental de los originales proporcionados por el
propietario. Los archivos **no se modifican**. Las imágenes son referencias
visuales; los datos que contienen son ilustrativos y no se publican como reales
sin aprobación (Q-037).

## 1. Archivos inspeccionados

| Archivo | Vista | Tema | Dimensiones | Estado |
| --- | --- | --- | --- | --- |
| [Light_Frontpage.png](../../mockups/Light_Frontpage.png) | Página de inicio / portafolio | Claro | 1024 × 1536 | Original del propietario |
| [Night_Frontpage.png](../../mockups/Night_Frontpage.png) | Página de inicio / portafolio | Oscuro | 1024 × 1536 | Original del propietario |
| [Light_Forum.png](../../mockups/Light_Forum.png) | Comunidad / lista de foro | Claro | 1234 × 1274 | Original del propietario |
| [Night_Forum.png](../../mockups/Night_Forum.png) | Comunidad / lista de foro | Oscuro | 1278 × 1230 | Original del propietario |

No se recibieron mockups de detalle de discusión, creación, login/registro,
perfil, moderación, contacto, estados de carga/error, Project Book a página
completa, Technology Book ni versiones móviles. Esas vistas quedan como
**pendientes de diseño/validación**; no se generan imágenes nuevas sin
autorización.

## 2. Convenciones de lectura

- **Decisión:** confirmada por el propietario (ADR/requisitos).
- **Observado:** visible en la imagen; puede ser ilustrativo o accidental.
- **Interpretación:** lectura técnica del agente, sujeta a revisión.
- **Pendiente:** requiere decisión o validación.

## 3. Light_Frontpage.png

### 3.1. Descripción general

Vista de página única en tema claro, con estética pastel rosa/malva/marfil.
Muestra header, rail lateral de secciones, Hero con ilustración de escritorio,
Sobre mí con editor de trayectoria, Proyectos como libro abierto, Tecnologías
como segundo libro y Comunidad con discusiones, además de footer escénico.

### 3.2. Jerarquía visual observada

1. Nombre «Diego Alejandro Contreras.» en enorme display, con la segunda línea
   en rosa.
2. Alias/rol «@Manchax17 · Fullstack Developer» y propuesta breve.
3. CTAs «Explorar proyectos →» y «Sobre mí».
4. Ilustración del escritorio/monitor a la derecha.
5. Títulos de sección («Mi trayectoria como ingeniero», Proyectos,
   Tecnologías, Comunidad).
6. Contenido editorial de cada sección.

### 3.3. Layout y componentes

| Zona | Elementos observados |
| --- | --- |
| Header | Logo `>_`, «MANCHAX17 / PORTFOLIO», nav Inicio (activo con pill rosa), Sobre mí, Proyectos, Tecnologías, Comunidad; dos iconos cuadrados sin etiqueta; CTA contorneado «Comunidad ↗» |
| Rail izquierdo | 01 Portada, 02 Sobre mí, 03 Proyectos, 04 Tecnologías, 05 Comunidad; puntos/línea rosa; estado activo |
| Hero | Eyebrow «HOLA, SOY»; nombre; alias/rol; descripción; CTAs; GitHub/LinkedIn; ilustración de escritorio con monitor, terminal, ventana de código, planta, lámpara, teclado, ratón, auriculares y paisaje |
| Sobre mí | Título «Mi trayectoria como ingeniero»; filas Formación (seleccionada), Experiencia, Enfoque, Intereses; editor «trayectoria.md» con números de línea y secciones Formación académica, Enfoque profesional, Intereses |
| Proyectos | Libro abierto «Proyecto 01 ElectronicCircuits»; chips Java/Métodos Numéricos/UI; Problema/Arquitectura/Resultados; «1 / 4»; captura de app «ElectronicCircuits» con tabs Inicio/Solución/Validación/Comparación, diagrama de circuito y tabla Nodos (V); flechas laterales y 4 dots; CTA «Ver todos los proyectos ↗» |
| Tecnologías | Libro abierto con páginas Backend (Java, Spring Boot, PostgreSQL), Frontend (React, TypeScript, Astro), Herramientas (Git, Docker, Linux), Otras (Python, Flutter, Nginx) |
| Comunidad | Tabs Recientes/Populares/Categorías; tres hilos; hilo «Ideas para el Engineering Laboratory» con #proyectos, 15 respuestas, hace 1 día; tarjeta «Únete a la comunidad» y CTA «Ir al foro completo ↗» |
| Footer | Logo y nombre; «Portafolio de Ingeniería de Sistemas»; columnas Navegación (Inicio, Sobre mí, Proyectos), Más (Tecnologías, Comunidad (Foro), Contacto), Conecta (GitHub, LinkedIn); paisaje de montañas/pinos |

### 3.4. Elementos persistentes

Header, rail de secciones, tema visual, CTAs y footer. La acción de comunidad
aparece tanto en header como en la sección y el footer.

### 3.5. Estados visibles

- Nav «Inicio» activo con pill rosa.
- Formación seleccionada en la lista de trayectoria.
- Libro de proyectos abierto en la página 1 de 4.
- Tabs de comunidad con «Recientes» aparentemente activo.
- Enlaces y botones con contorno/relleno.

### 3.6. Comportamientos que una imagen estática no muestra

- Scroll y transición Hero→monitor→libros→comunidad.
- Apertura/cierre de ventanas del escritorio y comportamiento de la terminal.
- Cambio de páginas del libro, arrastre/swipe, foco y anuncios accesibles.
- Cambio de tema y persistencia.
- Estados hover/focus/active/disabled/loading/error.
- Apertura del contacto y envío.
- Fallback con backend caído o datos vacíos.
- Navegación móvil y menú.

### 3.7. Riesgos de accesibilidad observados

- Dos iconos sin etiqueta en el header: significado ambiguo y nombre accesible
  desconocido.
- Texto pequeño y de bajo contraste potencial en metadatos, rail y footer.
- Dependencia de la ilustración para entender el Hero; debe haber contenido
  textual equivalente.
- Libro con posible navegación solo visual; requiere controles, teclado y lista.
- Tabs y selector de trayectoria deben exponer estado y relaciones.
- Fondos escénicos del footer pueden reducir contraste; requieren velo.
- No se muestra skip link ni foco visible.

### 3.8. Adaptación responsive necesaria

- Header a menú accesible; rail lateral oculto o convertido en índice.
- Hero a una columna; ilustración debajo o reducida.
- Editor de trayectoria apilado y legible sin líneas decorativas.
- Libro a una página por vista con navegación clara y lista alternativa.
- Comunidad a una columna; tarjeta de unirse y CTA reubicados.
- Footer apilado con contacto visible y enlaces táctiles ≥44 px.

### 3.9. Riesgos de implementación

- La ilustración del escritorio es rica: puede ser pesada y difícil de adaptar.
- El libro abierto con dos páginas y captura interna puede ser costoso en móvil.
- El rail y el header duplican navegación; hay que evitar dos fuentes de verdad
  y estados desincronizados.
- El texto del editor simula código; debe ser HTML real y no una imagen.
- El hilo de laboratorio y los datos de proyectos/tecnologías son ilustrativos.

### 3.10. Elementos a validar

- Significado de los iconos del header y CTA correcto.
- Contenido real de trayectoria, proyectos, tecnologías y comunidad.
- Nivel de detalle de la captura del proyecto (debe ser real).
- Si el rail se mantiene, se oculta o se convierte en índice.
- Legibilidad y contraste en claro.
- Comportamiento del libro y de la terminal.

## 4. Night_Frontpage.png

### 4.1. Descripción general

Misma composición que la portada clara, en tema oscuro violeta. La estructura,
secciones y componentes se mantienen; cambian superficies, texto, ilustración y
atmósfera. Es evidencia de que claro/oscuro deben sentirse como el mismo
producto.

### 4.2. Jerarquía y layout

Se conservan nombre, alias, CTAs, escritorio, trayectoria, libros, comunidad y
footer. El rosa pastel y los textos claros destacan sobre fondos violetas
profundos. Las superficies están diferenciadas por tono, no por bordes fuertes.

### 4.3. Elementos y estados

- Header, rail, Hero, CTAs y enlaces con acentos rosas.
- Monitor/escritorio con luz ambiental moderada.
- Editor de trayectoria con fondo oscuro y texto claro.
- Libro de proyectos con páginas oscuras y captura de app.
- Libro de tecnologías con categorías.
- Comunidad y footer con el mismo contenido.
- Estados visibles equivalentes al tema claro.

### 4.4. Comportamientos no visibles

Los mismos que en la portada clara. Además, no se muestra cómo se transiciona
entre temas ni cómo se evita el flash de tema incorrecto.

### 4.5. Riesgos de accesibilidad

- Contraste de bordes y superficies oscuras: un borde tenue puede no ser
  perceptible; no debe ser el único indicador.
- Texto rosa sobre fondo oscuro debe validarse en todos los tamaños.
- La luz ambiental y la ilustración no deben reducir el contraste del texto.
- Los iconos sin etiqueta siguen siendo un riesgo.
- El libro oscuro puede perder separación entre páginas y controles.

### 4.6. Adaptación responsive

Igual que la portada clara. En móvil, reducir la escena y priorizar contenido;
evitar fondos oscuros con texto pequeño o sombras que reduzcan legibilidad.

### 4.7. Riesgos de implementación

- Duplicar assets claro/oscuro sin sistema de tokens.
- Sombras/glows excesivos para compensar la oscuridad.
- Contraste insuficiente en metadatos y chips.
- Peso de la ilustración y del fondo escénico.

### 4.8. Elementos a validar

- Que sea el mismo producto y no una variante «neón».
- Contraste real de textos, chips, bordes y foco.
- Tratamiento de la ilustración y del paisaje en oscuro.
- Persistencia y transición de tema.

## 5. Light_Forum.png

### 5.1. Descripción general

Vista de comunidad/foro en tema claro, con hero de comunidad, búsqueda, layout
de tres columnas, sidebar de navegación/categorías/actividad, lista central de
discusiones y panel derecho de perfil/reglas.

### 5.2. Jerarquía visual

1. Título «Comunidad» y subtítulo «Foro y discusión técnica».
2. Buscador «Buscar en la comunidad...» con pista `/`.
3. Botón «Nueva discusión».
4. Filtros y lista de hilos.
5. Sidebar de categorías/actividad y panel de perfil/reglas.

### 5.3. Layout y componentes

| Zona | Elementos observados |
| --- | --- |
| Header | Mismo header del portafolio; «Comunidad» activo; CTA derecho «Contacto» (distinto de la portada) |
| Hero | Título, subtítulo, buscador, pista de teclado |
| Sidebar izquierdo | «Nueva discusión»; nav Inicio/Recientes/Populares/Siguiendo; Categorías con contadores (Desarrollo 42, Arquitectura 18, Ingeniería 27, Algoritmos 14, DevOps 11, Herramientas 20, Proyectos 16); Actividad reciente con usuarios ilustrativos |
| Centro | Tabs Recientes/Populares/Sin responder; selector «Ordenar por: Más recientes»; tarjetas de hilo con pin, título, extracto, tags, respuestas, vistas y tiempo relativo; paginación `< 1 2 3 4 ... 8 >` |
| Panel derecho | Perfil Manchax17 @manchax17 «Propietario»; stats 128 Aportes / 24 Discusiones / 496 Reacciones; «Sobre la comunidad»; «Reglas básicas»; enlace «Ver reglas completas ↗» |
| Footer | Mismo footer escénico del portafolio |

Hilos visibles: «Arquitectura del portafolio fullstack» (12/284/hace 3 h),
«Métodos numéricos en la práctica» (8/156/hace 7 h), «Ideas para el Engineering
Laboratory» (15/320/hace 1 día), «Despliegue del backend en la nube» (6/98/hace
2 días), «Experiencias interactivas con Astro» (9/201/hace 3 días).

### 5.4. Estados visibles

- «Comunidad» activo en nav.
- Tabs de filtro; «Recientes» aparentemente activo.
- Selector de orden.
- Paginación con página 1 activa.
- Hilo fijado (pin).
- Botón primario «Nueva discusión».

### 5.5. Comportamientos no visibles

- Búsqueda real, filtros, orden y paginación.
- Carga, vacío, error, sin resultados y sin conexión.
- Detalle de discusión y comentarios.
- Creación/edición y validación.
- Login/registro y redirección de participación.
- Moderación, reportes y permisos.
- Perfil real y edición.
- Cambio de tema en el foro.
- Responsive y menú móvil.

### 5.6. Riesgos de accesibilidad

- Tres columnas con mucho contenido y orden de lectura potencialmente confuso.
- Buscador con atajo `/` debe ser accesible y no secuestrar la escritura.
- Tabs, selector y paginación requieren semántica y foco.
- Contadores y metadatos pequeños pueden incumplir contraste/tamaño.
- El pin y los estados no deben depender solo de iconos/color.
- El panel de perfil con estadísticas ilustrativas no debe anunciarse como dato
  real.
- Enlaces «Ver reglas completas» y navegación lateral necesitan foco visible.
- El botón «Nueva discusión» debe tener alternativa si no hay sesión.

### 5.7. Adaptación responsive necesaria

- 3 columnas → 2 en tablet → 1 en móvil.
- Sidebar y panel derecho como drawers/acordeones accesibles o contenido
  apilado; no ocultar categorías/reglas sin alternativa.
- Buscador a ancho completo; filtros en una fila desplazable o menú.
- Tarjetas de hilo con metadatos reorganizados sin perder información.
- Paginación simplificada y operable por teclado/touch.

### 5.8. Riesgos de implementación

- Muchos datos y componentes; riesgo de sobrecarga visual y de rendimiento.
- Contadores/estadísticas y usuarios inventados que no deben publicarse.
- Duplicación de navegación (header + sidebar) y estados inconsistentes.
- Dependencia de la API para toda la vista; requiere estados de carga/error.
- El hilo de laboratorio debe sustituirse en el contenido de ejemplo, sin editar
  la imagen.

### 5.9. Elementos a validar

- CTA del header (Comunidad vs Contacto).
- Etiqueta «Siguiendo» vs «Sin responder» entre temas.
- Categorías reales y si los contadores se muestran.
- Estadísticas de perfil: ocultar o calcular con datos reales.
- Contenido del hilo de laboratorio (reemplazo).
- Búsqueda, filtros y paginación.
- Estructura responsive y orden de lectura.

## 6. Night_Forum.png

### 6.1. Descripción general

Misma vista de foro en tema oscuro violeta. Conserva estructura y componentes;
cambian superficies, texto, contraste y atmósfera.

### 6.2. Jerarquía y layout

Se mantienen hero, búsqueda, sidebar, lista, panel derecho y footer. El panel
izquierdo muestra «Sin responder» en lugar de «Siguiendo» (inconsistencia
observada). Los contadores, usuarios y estadísticas siguen siendo ilustrativos.

### 6.3. Estados y componentes

- Nav «Comunidad» activo.
- Botón «Nueva discusión», filtros, selector y paginación.
- Tarjetas de hilo con tags, respuestas, vistas y tiempo.
- Panel de perfil/reglas.
- Tema oscuro con rosa pastel como acento.

### 6.4. Comportamientos no visibles

Los mismos del foro claro. Tampoco se muestra el estado de foco, hover o
selección en oscuro.

### 6.5. Riesgos de accesibilidad

- Contraste de metadatos, tags y bordes en oscuro.
- Superficies de tarjetas muy próximas entre sí; separación insuficiente.
- El panel derecho y la actividad reciente pueden ser densos en lectores.
- Estados activos que dependen solo del color.
- Enlaces y botones sobre fondos violetas.

### 6.6. Adaptación responsive

Igual que el foro claro. Evitar que el tema oscuro oculte bordes/controles y
mantener targets táctiles.

### 6.7. Riesgos de implementación

- Duplicar estilos del foro claro en vez de usar tokens.
- Introducir glow/neón para separar superficies.
- Mantener datos ilustrativos o estados inconsistentes.

### 6.8. Elementos a validar

- Coherencia con la portada oscura.
- Contraste de todos los estados.
- Consistencia de la navegación lateral y CTA.
- Datos reales vs ilustrativos.

## 7. Hallazgos compartidos y contradicciones

| ID | Hallazgo | Impacto | Tratamiento |
| --- | --- | --- | --- |
| M-01 | CTA del header es «Comunidad ↗» en portada y «Contacto» en foro | Navegación inconsistente | Q-039; unificar en F03/F12 |
| M-02 | Dos iconos cuadrados sin etiqueta (uno vacío, uno con X) | Accesibilidad/ambigüedad | Q-039; nombre accesible o rediseño |
| M-03 | Nav lateral del foro: «Siguiendo» en claro y «Sin responder» en oscuro | Inconsistencia funcional | Decidir filtros reales en F12 |
| M-04 | Hilo «Ideas para el Engineering Laboratory» | Referencia a producto retirado | Sustituir en el contenido de ejemplo; no editar la imagen |
| M-05 | Usuarios, contadores, vistas, tiempos y estadísticas | Datos inventados | No publicar sin datos reales; estado vacío/oculto |
| M-06 | Institución, proyectos, stack y captura de app | Contenido ilustrativo | Validar con el propietario (Q-037); capturas reales o ausencia |
| M-07 | Footer sin acceso visible a contacto/formulario | Gap frente a la visión | Especificar footer/contacto en F01; implementar F10 |
| M-08 | Rail lateral + header + footer | Posible duplicación y sobrecarga | Mantener una jerarquía clara; rail opcional/desktop |
| M-09 | Textos pequeños y metadatos densos | Riesgo de contraste/legibilidad | Auditar en F03/F18 |
| M-10 | Sin mockups de móvil, detalle, auth, contacto ni estados | Cobertura incompleta | Documentar como pendiente; no inventar imágenes |

## 8. Vistas no cubiertas por los mockups

Pendientes de diseño/validación, registradas para no asumir que ya existen:

- Project Book completo (todas las páginas, índice/lista, móvil).
- Technology Book completo.
- Desktop Experience en sus estados A→D y alternativa estática.
- Detalle de discusión y comentarios/respuestas.
- Creación/edición de discusión.
- Login, registro, recuperación y estados de autenticación.
- Perfil de usuario y configuración.
- Moderación, reportes y administración.
- Contacto en footer: diálogo/formulario, validación, carga, éxito y error.
- Estados de carga, vacío, error, sin conexión y 404.
- Versiones móviles y tablet de portada y foro.
- Tema claro/oscuro de las vistas anteriores.

## 9. Clasificación final

| Elemento | Clasificación |
| --- | --- |
| Composición general, secciones y orden | **Decisión del propietario** (ADR-0013) + observado |
| Paleta y atmósfera pastel/violeta | **Decisión del propietario** (ADR-0014) + observado |
| Detalle de ilustraciones, iconos, textos y datos | **Observado/ilustrativo**; no requisito literal |
| Contradicciones M-01…M-10 | **Pendientes** de decisión/validación |
| Vistas no cubiertas | **Pendientes de diseño**; no se generan sin autorización |

## 10. Referencias

- [VISUAL_DIRECTION.md](VISUAL_DIRECTION.md)
- [INFORMATION_ARCHITECTURE.md](INFORMATION_ARCHITECTURE.md)
- [VIEW_SPECIFICATIONS.md](VIEW_SPECIFICATIONS.md)
- [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md)
- [OPEN_QUESTIONS.md](../00-discovery/OPEN_QUESTIONS.md)
