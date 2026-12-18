# Requisitos de assets

**Estado:** inventario de assets observados, faltantes y requisitos. Los
mockups originales son del propietario y **no se modifican**. No se generan
imágenes nuevas sin autorización. Ningún asset se produce ni instala en F01.

## 1. Mockups originales (referencia, no assets de producción)

| Archivo | Ruta | Uso | Estado |
| --- | --- | --- | --- |
| Frontpage claro | [Light_Frontpage.png](../../mockups/Light_Frontpage.png) | Referencia visual portada clara | Original preservado |
| Frontpage oscuro | [Night_Frontpage.png](../../mockups/Night_Frontpage.png) | Referencia visual portada oscura | Original preservado |
| Forum claro | [Light_Forum.png](../../mockups/Light_Forum.png) | Referencia visual foro claro | Original preservado |
| Forum oscuro | [Night_Forum.png](../../mockups/Night_Forum.png) | Referencia visual foro oscuro | Original preservado |

- Son referencias de diseño, no imágenes que se incrusten en la web.
- Sus datos (usuarios, contadores, proyectos, stack, institución, capturas)
  son ilustrativos y requieren aprobación (Q-037).
- No editar para quitar la referencia al Engineering Laboratory retirado; el
  reemplazo se hace en el contenido de ejemplo (M-04).

## 2. Assets faltantes por vista

### 2.1. Portada / Hero

| Asset | Necesidad | Prioridad | Estado | Notas |
| --- | --- | --- | --- | --- |
| Ilustración de escritorio/monitor (Hero) | Referencia visual de marca | Must (o alternativa aprobada) | Faltante | Debe optimizarse (SVG/WebP/AVIF responsive) o sustituirse por composición CSS/HTML; validar peso y claro/oscuro |
| Paisaje/atmósfera Hero y footer | Coherencia visual | Should | Faltante | Variantes claro/oscuro, simplificación móvil; puede ser CSS/SVG ligero |
| Favicon / icono de sitio | Identidad técnica | Must | Faltante | Derivado de marca `>_`; licencia propia |
| Imagen Open Graph | Compartir enlaces | Should | Faltante | Diseño limpio con identidad; texto legible; sin datos falsos |
| Fuentes (display/body/mono) | Tipografía | Must (elección) | Pendiente Q-032 | Licencias verificadas; self-hosted con subsetting o sistema |
| Iconos GitHub/LinkedIn/tema/etc. | UI | Must | Faltante | Set SVG consistente, licencias; no icon-only sin nombre |

### 2.2. Sobre mí / Desktop Experience

| Asset | Necesidad | Estado | Notas |
| --- | --- | --- | --- |
| Wallpaper del escritorio | Ambiente | Faltante | Claro/oscuro o generado por CSS; peso bajo |
| Contenido real de trayectoria | Datos | Faltante Q-037 | Formación, experiencia, enfoque, intereses; sin inventar |
| Ilustraciones de ventanas/terminal/editor | Composición | Faltante | Pueden ser HTML/CSS reales en lugar de imágenes |
| Texto de terminal (`whoami`, `cat trayectoria.md`, `ls projects/`) | Contenido | Faltante | Derivado de fuente central aprobada |

### 2.3. Project Book

| Asset | Necesidad | Estado | Notas |
| --- | --- | --- | --- |
| Datos reales de proyectos | Contenido | Faltante Q-037 | Nombre, problema, arquitectura, responsabilidades, decisiones, resultados verificables, repositorio/demo |
| Capturas reales de cada proyecto | Evidencia | Faltante | **FR-BOOK-008:** solo capturas auténticas con alt; si faltan, documentar y mostrar estado honesto/omitir; nunca ficticias |
| Logos/iconos de tecnologías | Fichas | Should | Licensing; pueden ser texto/chips sin logos |
| Miniaturas/evidencias adicionales | Evidencia | Could | Optimizadas, con dimensiones y alt |

La captura de «ElectronicCircuits» del mockup es **ilustrativa** y no se usa
como captura real.

### 2.4. Technology Book

| Asset | Necesidad | Estado | Notas |
| --- | --- | --- | --- |
| Datos reales de tecnologías y categorías | Contenido | Faltante Q-037 | Las 7 categorías definidas; tecnologías con descripción y vínculo a proyectos reales |
| Iconos de tecnologías | Visual | Could | Sin logos si comprometen licencia/consistencia; chips textuales aceptables |

No se usan barras/porcentajes; no se requieren imágenes de niveles.

### 2.5. Comunidad / foro

| Asset | Necesidad | Estado | Notas |
| --- | --- | --- | --- |
| Avatares/identicon | Perfil | Pendiente | Debe existir fallback accesible; no usar fotos inventadas de mockup |
| Datos reales de discusiones/categorías | Contenido/API | Faltante F11/F12 | Sin usuarios/contadores/actividad inventados |
| Ilustración vacía/error | Estados | Could | Puede ser CSS/icono; no bloqueante |
| Capturas de detalle/auth/moderación | Diseño | Pendiente | No hay mockups; se especifican en texto; no generar sin autorización |

### 2.6. Contacto y legal

| Asset | Necesidad | Estado | Notas |
| --- | --- | --- | --- |
| Textos legales/privacidad | Legal | Faltante Q-017 | Proveedor y retención pendientes |
| Texto de aviso de privacidad del formulario | Legal/UX | Faltante | Debe acompañar al formulario |
| Endpoint/proveedor de contacto | Técnico | Pendiente Q-014 | Sin email destino en cliente |

## 3. Requisitos técnicos de assets

- Formatos modernos (AVIF/WebP/SVG) con fallback cuando aporte; dimensiones
  explícitas; lazy loading para no críticos; evitar CLS.
- Presupuesto de peso según [PERFORMANCE_BUDGET.md](../00-discovery/PERFORMANCE_BUDGET.md)
  y resultados F02; toda imagen de Hero/footer debe justificar peso.
- Ilustrativos decorativos: `aria-hidden="true"` o alt vacío; informativos con
  alt descriptivo en español (u idioma del sitio, Q-013).
- Capturas reales: alt que explique qué demuestra la captura; no texto
  inventado; considerar enlace a tamaño completo.
- Licencias: documentar origen y licencia de fuentes, iconos, ilustraciones y
  fotografías; activos del propietario con permiso explícito.
- Sin texto esencial rasterizado; sin imágenes generadas presentadas como
  capturas reales.
- SVG optimizado, sin scripts remotos ni recursos externos; sanitizar si hay
  SVG de terceros.
- Sin secretos, emails, tokens ni metadatos sensibles en assets (EXIF, etc.).
- Nombres de archivo descriptivos y consistentes (inglés técnico).

## 4. Responsive y temas

Cada asset relevante debe definir:

- variante o tratamiento claro/oscuro (o justificación de una única versión);
- recortes/`sizes` para móvil/tablet/desktop;
- comportamiento con `prefers-reduced-motion` si anima;
- fallback si el asset no carga (fondo/color/superficie).

## 5. Assets descartados / no usar

- Capturas ficticias o placeholders presentados como proyectos reales.
- Avatares, usuarios o estadísticas inventadas de los mockups.
- Ilustraciones con la marca/laboratorio retirado como producto activo.
- Imágenes con texto de mockup no aprobado.
- Recursos de terceros sin licencia clara.

## 6. Pendientes de aprobación

1. Ilustración final del Hero/escritorio y paisajes (o alternativa CSS/HTML).
2. Fuentes y licencias (Q-032).
3. Contenido real y capturas auténticas (Q-037).
4. Iconografía definitiva y favicon/OG.
5. Avatares/fallback de comunidad.
6. Textos legales y proveedor de contacto.
7. Posibles mockups/wireframes adicionales (requieren autorización expresa).

## 7. Referencias

- [MOCKUP_INVENTORY.md](MOCKUP_INVENTORY.md)
- [DESIGN_VALIDATION_PLAN.md](DESIGN_VALIDATION_PLAN.md)
- [VISUAL_DIRECTION.md](VISUAL_DIRECTION.md)
- [FR-BOOK-008](../00-discovery/REQUIREMENTS.md)
- [DATA_MODEL.md](../00-discovery/DATA_MODEL.md)
