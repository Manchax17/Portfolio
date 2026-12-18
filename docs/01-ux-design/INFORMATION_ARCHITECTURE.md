# Arquitectura de información

**Estado:** propuesta alineada con la visión confirmada. Las rutas marcadas como
«propuesta» no están implementadas ni cerradas definitivamente.

## 1. Principios

1. **Una página, una narrativa.** La portada concentra la información esencial
   en una experiencia continua con anclas.
2. **Acceso directo.** Header, rail, footer, skip links y URLs profundas permiten
   llegar a cualquier sección sin recorrer la narrativa.
3. **Comunidad separada.** `/community` es una vista propia que comparte API y
   datos con la sección de portada.
4. **Estado en la URL.** Secciones, páginas de libro y estados relevantes deben
   poder compartirse y restaurarse.
5. **Contenido antes que metáfora.** Ninguna sección depende de animación,
   terminal, hover o ventana para ser leída.
6. **Sin datos inventados.** El contenido vacío o sin backend muestra un estado
   honesto.

## 2. Mapa de rutas

| Ruta | Vista | Prioridad | Estado |
| --- | --- | --- | --- |
| `/` | Página única: Hero, Sobre mí/Desktop Experience, Project Book, Technology Book, Comunidad, footer/contacto | Must | Propuesta confirmada |
| `/community` | Lista de discusiones, búsqueda, filtros, categorías, actividad y perfil | Must (visión) | Propuesta |
| `/community/t/[slug]` | Detalle de discusión y comentarios | Must (visión) | Propuesta; slug a validar |
| `/login` | Inicio de sesión | Must (visión) | Propuesta; proveedor Q-006 |
| `/register` | Registro | Must (visión) | Propuesta |
| `/privacy` | Política de privacidad | Should (con contacto/comunidad) | Nombre y alcance pendientes |
| `/terms` | Términos/reglas | Should (con comunidad) | Nombre y alcance pendientes |
| `/cv` | CV si el propietario lo aporta | Could | Sin ruta decidida |
| Detalle extenso de proyecto | Caso de estudio ampliado | Evaluar | Q-036 |
| Perfil, recuperación, edición, moderación | Vistas de cuenta/admin | Evaluar | Q-038; especificar antes de implementar |
| `404` | Página no encontrada | Must | Propuesta |

No se crean rutas independientes por sección de la portada (`/about`, `/work`,
`/stack`, `/contact`, `/lab`, etc.). El contacto vive en el footer. Cualquier
ruta adicional requiere justificación y autorización.

## 3. Estructura de la página de inicio

| Orden | Sección | Ancla propuesta | Contenido mínimo |
| --- | --- | --- | --- |
| 1 | Hero | `#inicio` | Nombre, alias, rol/descripción breve, GitHub/LinkedIn, acceso a proyectos y contacto, nav, tema |
| 2 | Sobre mí / trayectoria | `#sobre-mi` | Texto editorial + Desktop Experience + alternativa estática de formación, experiencia, enfoque e intereses |
| 3 | Project Book | `#proyectos` | Proyectos por relevancia, fichas y evidencias reales, índice/lista alternativa |
| 4 | Technology Book | `#tecnologias` | Siete categorías, tecnologías y enlaces a proyectos reales; sin porcentajes |
| 5 | Comunidad | `#comunidad` | Discusiones reales recientes/destacadas o fallback; enlaces y CTA al foro |
| 6 | Footer / contacto | `#contacto` | Identidad, navegación, GitHub/LinkedIn, acceso a contacto seguro, legal; formulario/diálogo |

Los identificadores definitivos de ancla se validan en F03/F05; deben ser
estables y legibles.

## 4. Navegación

### 4.1. Header global

- Marca `>_` + «MANCHAX17 / PORTFOLIO».
- Enlaces: Inicio, Sobre mí, Proyectos, Tecnologías, Comunidad.
- Selector de tema accesible.
- Acción contextual: comunidad/contacto según vista. La inconsistencia observada
  en mockups (Comunidad vs Contacto) se resuelve en Q-039/F03.
- Iconos sin etiqueta visible: requieren nombre accesible o rediseño.

### 4.2. Rail de secciones (desktop)

- Indicador `01 Portada` … `05 Comunidad` con enlace/ancla y estado activo.
- Complementa, no sustituye, al header ni al footer.
- En móvil se oculta o se convierte en índice accesible.
- El estado activo no depende solo del color.

### 4.3. Footer

- Identidad y descripción breve.
- Navegación principal y «Más».
- GitHub y LinkedIn confirmados.
- Acceso a contacto por email (sin dirección expuesta).
- Enlaces legales cuando aplique.
- Formulario compacto/diálogo o equivalente.

### 4.4. Navegación dentro de la comunidad

- Header/footer compartidos con la portada.
- Sidebar de comunidad: inicio, recientes, populares, filtros acordados y
  categorías.
- Breadcrumb o enlace de retorno en el detalle de discusión.
- La participación redirige a `/login` o `/register` conservando el destino
  cuando sea viable.
- Moderación y perfil no asumen rutas definitivas.

### 4.5. Accesibilidad de navegación

- Skip links a contenido principal, secciones y footer.
- Orden de foco lógico y foco visible.
- Sin trampas de foco.
- Los atajos de teclado (por ejemplo `/` para búsqueda) no secuestran la
  escritura y se documentan.
- Enlaces con texto descriptivo; no «clic aquí».

## 5. URLs, anclas y estado

| Estado | Representación propuesta | Restauración |
| --- | --- | --- |
| Sección de portada | `/#proyectos` | Scroll/foco a la sección |
| Página de Project Book | `/#proyectos/<slug>` o parámetro equivalente | Abre el proyecto/página correcta |
| Página de Technology Book | `/#tecnologias/<categoria>` o equivalente | Abre la categoría/página |
| Tema | Preferencia local; no necesariamente URL | Persistencia sin flash |
| Filtros de comunidad | Query params (`?sort=recent&category=...`) | Compartibles y restaurables |
| Discusión | `/community/t/[slug]` | Carga detalle; 404 si no existe |
| Login/registro | `/login`, `/register` con retorno seguro | Redirige al destino permitido |

Reglas:

- Un estado inválido cae a un fallback legible (portada/sección/lista).
- No se guardan datos sensibles ni el email destino en URL/localStorage.
- Los enlaces compartidos no dependen de una animación para mostrar contenido.
- La URL no debe exponer tokens de sesión.

## 6. Flujos de información

### 6.1. Recruiter

`/` Hero → Sobre mí (texto/trayectoria) → Proyectos → footer/contacto.

Debe poder completarse sin usar la Desktop Experience, los libros ni el foro.

### 6.2. Ingeniero

`/` → `#proyectos` → Project Book/lista → ficha/evidencias → Technology Book →
GitHub/demo → `/community` si busca discusión.

### 6.3. Visitante de comunidad

`/` sección comunidad (datos reales o fallback) → `/community` → detalle →
participar → `/login`/`/register` → volver al hilo.

### 6.4. Móvil / teclado / reduced motion

Las mismas rutas y contenidos, con alternativas estáticas, sin scroll
horizontal, sin gestos exclusivos y con foco visible.

## 7. Diagrama de navegación

```mermaid
flowchart TD
    home["/ Página única"]
    hero["#inicio Hero"]
    about["#sobre-mi Trayectoria + Desktop Experience"]
    projects["#proyectos Project Book"]
    tech["#tecnologias Technology Book"]
    communitySection["#comunidad Discusiones destacadas"]
    footer["#contacto Footer / contacto"]
    community["/community Foro"]
    thread["/community/t/[slug] Detalle"]
    login["/login"]
    register["/register"]
    legal["/privacy /terms (pendiente)"]

    home --> hero
    home --> about
    home --> projects
    home --> tech
    home --> communitySection
    home --> footer
    communitySection --> community
    community --> thread
    thread --> login
    thread --> register
    home --> community
    footer --> legal
```

## 8. Prioridad de contenido

- **Nivel 1 (esencial):** nombre, rol, propuesta, proyectos, contacto,
  GitHub/LinkedIn.
- **Nivel 2 (evaluación):** trayectoria, fichas de proyecto, tecnologías,
  evidencias, comunidad.
- **Nivel 3 (exploración):** monitor/Desktop Experience, animaciones, terminal
  narrativa, ambiente, libros como metáfora visual.

La información de nivel 1 y 2 debe existir en HTML accesible sin depender del
nivel 3.

## 9. Navegación desde estados degradados

| Situación | Comportamiento |
| --- | --- |
| Sin JavaScript | Página y secciones legibles; libros como lista; formulario de contacto con fallback/aviso si el proveedor lo requiere |
| `prefers-reduced-motion` | Estados estáticos/instantáneos; sin tipeo, parallax ni 3D |
| Backend de comunidad caído | Sección de portada con fallback; `/community` con error claro y reintento; portafolio intacto |
| Sin datos reales de comunidad | Estado vacío honesto; sin usuarios/contadores inventados |
| Contacto no disponible | Mensaje claro y alternativa; el resto del sitio sigue operativo |
| 404 | Enlaces a inicio, proyectos y contacto |

## 10. Decisiones pendientes

- Anclas y formato exacto de deep links de libros (Q-036/F07).
- Rutas finales de perfil, recuperación, edición y moderación (Q-038).
- CTA/iconos del header y patrón de navegación contextual (Q-039).
- Nombres y alcance de `/privacy` y `/terms`.
- Si el rail de secciones se mantiene en desktop y cómo se adapta.
- Dominio y URLs absolutas (Q-031).
- Idioma(s) y estrategia i18n (Q-013).
