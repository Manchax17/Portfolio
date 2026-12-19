# Alcance del MVP

> **Revisión F00-R1:** MVP alineado con la página única inmersiva, Desktop
> Experience acotada dentro de «Sobre mí», Project Book y Technology Book,
> capa ambiental pastel y contacto seguro en footer (ADR-0013, ADR-0014,
> ADR-0015). El Engineering Laboratory queda fuera del producto.

## 1. Definición

El **MVP** es el primer corte público defendible: un portafolio profesional
estático, accesible y rápido, con una página única que integra Hero, Desktop
Experience acotada, Project Book, Technology Book, una sección de comunidad
preparada para datos reales (con fallback estático) y contacto seguro en el
footer, contenido validado y un slice delgado de backend que demuestre
integración real sin poner en riesgo la disponibilidad del contenido.

El MVP **no** incluye el foro completo en producción ni autenticación operativa,
generación SVG ni escenas 3D complejas. Esos elementos pertenecen a la visión
completa y a fases posteriores. La sección de comunidad de la portada nunca
muestra datos inventados: sin backend/datos reales usa un estado vacío honesto.

## 2. Objetivo del MVP

Permitir que:

1. Un reclutador entienda el perfil y llegue a proyectos/contacto en menos de 2
   minutos.
2. Un ingeniero evalúe al menos tres proyectos con problema, arquitectura,
   decisiones y evidencias.
3. El sitio funcione en móvil, teclado y movimiento reducido, con alternativas
   directas a la experiencia inmersiva y a los libros.
4. El contenido esencial siga disponible si el backend no responde.
5. Exista una integración frontend/backend verificable y documentada.
6. El contacto esté disponible sin exponer la dirección destino en cliente y
   sin depender de que el foro esté operativo.

## 3. Dentro del MVP

### 3.1. Fundación técnica (F04)

- Docker Compose para frontend, backend y PostgreSQL local.
- Perfiles y variables de entorno con `.env.example`.
- Typecheck, lint, formato y pruebas mínimas.
- CI con build, tests, lint, typecheck y presupuestos.
- JDK 25 fijado; Node fijado; versiones de PostgreSQL fijadas.
- Documentación operativa actualizada.

### 3.2. Sistema de diseño y movimiento (F01–F03)

- Design tokens: color, tipografía, espaciado, bordes, sombras, elevación,
  breakpoints y movimiento.
- Temas claro/oscuro/sistema con persistencia.
- Contraste AA y foco visible.
- Motion tokens y estados de interacción.
- Dirección visual confirmada por el propietario (ADR-0014): pastel rosa,
  lavanda, malva y blanco marfil en claro; fondos violetas oscuros en oscuro;
  tipografía limpia y monoespaciada para detalles técnicos. Tokens definitivos
  e implementación en F03.

### 3.3. Contenido profesional (F09)

- Fuente centralizada y validada.
- Perfil, formación, experiencia, proyectos, tecnologías, certificaciones
  (solo si existen), publicaciones (solo si existen), CV si está disponible,
  enlaces confirmados y textos de contacto públicos.
- La dirección de email destino **no** forma parte del contenido público ni de
  los artefactos del frontend.
- Al menos tres proyectos con ficha completa y evidencia real.
- Contenido aprobado por el propietario; sin placeholders publicados. Los datos
  ilustrativos de los mockups (institución, stack, contadores, usuarios) no se
  publican sin validación.
- Build falla si el esquema es inválido.

### 3.4. Experiencia pública (F05–F07)

- Página única con orden confirmado: Hero → Sobre mí/Desktop Experience →
  Project Book → Technology Book → Comunidad (datos reales o fallback) →
  footer con contacto.
- Navegación convencional por header, rail de secciones, anclas y footer;
  acceso directo a todo el contenido esencial sin depender de la experiencia de
  escritorio.
- Desktop Experience acotada dentro de «Sobre mí»: monitor con entorno Linux
  inspirado, secuencia A→D ligada al scroll nativo, terminal narrativa limitada
  (`whoami`, `cat trayectoria.md`, `ls projects/`) y alternativa estática
  directa (móvil/teclado/reduced motion/sin JS).
- Deep links a secciones y páginas/estado de los libros.
- Narrativa continua sin secuestrar el scroll.
- Project Book y Technology Book con índice/lista alternativa, navegación por
  teclado/touch y sin porcentajes arbitrarios.
- Capturas reales o ausencia documentada; nunca capturas ficticias.
- Menús contextuales y tutorial opcional permanecen fuera del MVP Core
  (Won't/Could).

### 3.5. Capa ambiental (F08)

- Capa sutil, no interactiva, con carga diferida y pausa offscreen.
- Tiers por capacidad y fallback estático.
- Toggle manual persistente y respeto a `prefers-reduced-motion`.
- Si el PoC de F02 no demuestra el presupuesto de rendimiento, el MVP se lanza
  sin ambiente y se pospone; los requisitos Must de la capa solo aplican si se
  implementa.

### 3.6. Backend mínimo (F10)

- `/actuator/health` operativo.
- API versionada `/api/v1`.
- Endpoint de lectura de proyectos (o contenido equivalente) con OpenAPI.
- PostgreSQL con Flyway y una migración inicial.
- Testcontainers con versión de PostgreSQL fijada.
- Cliente frontend con timeout, manejo de errores y fallback al contenido
  estático.
- Sin autenticación ni escritura de usuarios en el MVP.
- Contacto en footer según proveedor aprobado en Q-014: Netlify Forms o
  endpoint propio Spring Boot; en ambos casos la dirección destino vive solo en
  servidor/proveedor y nunca se expone al cliente. El formulario/diálogo
  incluye validación, honeypot/antispam, estados de carga/confirmación/error y
  accesibilidad; no depende de la disponibilidad del foro.

### 3.7. Calidad, seguridad y despliegue (F17–F18)

- CI verde y gates de calidad.
- Auditoría de accesibilidad y rendimiento.
- Escaneo de dependencias y secretos.
- Despliegue del frontend en Netlify.
- Backend/PostgreSQL en el proveedor elegido.
- Health checks, logs, backups y rollback documentados.
- Revisión de seguridad del slice público, incluida auditoría de artefactos y
  red para confirmar que la dirección de email destino no está expuesta.
- El portafolio público puede lanzarse sin comunidad operativa; la entrega de
  comunidad (F11–F13) es independiente del lanzamiento del MVP.

## 4. Fuera del MVP

| Elemento | Motivo | Fase |
| --- | --- | --- |
| Foro completo en producción | Requiere autenticación, moderación y operación; riesgo y alcance altos. La sección de portada se entrega con fallback hasta F12 | F11–F13 |
| Registro/login/roles | No es necesario para el portafolio público | F11 |
| Engineering Laboratory | **Retirado del producto** (ADR-0013); IDs FR-LAB históricos no reutilizables | Cancelada (antes F14) |
| Generador SVG y Actions | Automatización del perfil; posterior al contenido estable | F15–F16 |
| Escenas 3D/WebGL complejas | Coste y riesgo de rendimiento; requieren PoC | F02/F08 |
| GSAP/Three.js | Sin justificación todavía | F02 |
| React/Svelte/Tailwind | No se asume que hagan falta | F02/F04 |
| i18n completo | Depende de decisión de idioma y contenido | F01/F09 |
| Buscador global | Útil, no esencial para el primer corte | F12+ |
| Sección `/contact` o enlaces `mailto:` | El contacto está integrado en footer y el email destino no puede exponerse | — |
| CMS | El contenido estático validado es suficiente | — |
| Analítica invasiva | Privacidad; solo analítica respetuosa si se aprueba | F17 |
| PWA/offline | No es prioridad del MVP | — |
| Comentarios en proyectos | Se cubre con el foro futuro | F12 |

## 5. Cortes verticales

El MVP se construye en cortes verticales verificables, no en una secuencia de
capas aisladas:

### S0 — Fundación

**Entregable:** entorno reproducible, CI, Compose, perfiles, lint/typecheck y
pruebas mínimas.

**Criterio de salida:** un clon limpio puede instalar, compilar y ejecutar el
stack con instrucciones documentadas; CI verde.

### S1 — Contenido y página única estática

**Entregable:** fuente de contenido validada, portada con secciones semánticas
(Hero, Sobre mí/trayectoria accesible, Project Book/lista, Technology Book,
Comunidad con fallback, footer con contacto), SEO básico.

**Criterio de salida:** build falla con contenido inválido; todas las secciones
son accesibles sin JS; contenido aprobado; ningún dato de mockup ni email
destino en artefactos.

### S2 — Experiencia inmersiva, libros y contacto

**Entregable:** Desktop Experience acotada con secuencia A→D, narrativa
continua, Project Book y Technology Book con navegación por teclado/touch,
alternativas estáticas, contacto en footer y estados.

**Criterio de salida:** navegación por teclado, móvil y deep links; reduced
motion; sin secuestro de scroll; e2e de recorridos principales; auditoría de
email no expuesto.

### S3 — Movimiento y ambiente

**Entregable:** tokens aplicados, transiciones, capa ambiental opt-in pastel.

**Criterio de salida:** presupuesto de rendimiento; pausa offscreen; toggle;
sin CLS; auditoría de movimiento.

### S4 — Backend mínimo y contacto

**Entregable:** health, OpenAPI, endpoint de lectura, Flyway, Testcontainers,
cliente con fallback y canal de contacto operativo según proveedor aprobado
(Q-014).

**Criterio de salida:** API probada; frontend funciona con backend apagado;
contrato validado; email destino únicamente en servidor/proveedor y ausente de
artefactos públicos; formulario con validación/antispam/accesibilidad.

### S5 — Hardening y despliegue

**Entregable:** auditorías, CI/CD, despliegue, backups, rollback y runbook.

**Criterio de salida:** checklist de release completo; sitio público estable;
lanzamiento del portafolio independiente de la comunidad.

## 6. Orden recomendado

```text
F00/F00-R1 → F04 → {F01, F02, F03} → F09 → F05 → F06 → F07 → F08
                         ↘ F10 (slice backend + contacto) ↗
                                          F17 → F18
```

- F01/F02 pueden solaparse.
- F09 (contenido) puede empezar en paralelo con F01/F03.
- F10 no debe esperar a que todo el frontend esté terminado: se integra en cuanto
  S1 y F04 estén listos.
- F08 se incluye solo si el PoC de F02 demuestra el presupuesto.
- F15/F16 pueden ejecutarse después de F09, en paralelo con F11–F13.
- F11–F13 (comunidad) se entregan después del lanzamiento del portafolio
  público; F14 no existe en el roadmap activo (cancelada).

## 7. Criterios de release del MVP

El MVP se considera publicable cuando:

- [ ] Todos los requisitos Must del alcance están implementados y verificados.
- [ ] El build estático funciona sin backend y sin JavaScript del Desktop
      Experience.
- [ ] La navegación convencional cubre el 100 % del contenido esencial.
- [ ] Lighthouse móvil ≥95 en Performance y Accessibility en rutas clave.
- [ ] LCP ≤1,5 s, INP ≤100 ms, CLS ≤0,05 en condiciones documentadas.
- [ ] Auditoría WCAG 2.2 AA sin incidencias críticas.
- [ ] Teclado, foco, contraste y movimiento reducido verificados.
- [ ] Contenido profesional aprobado; sin datos inventados, datos de mockup ni
      placeholders.
- [ ] Backend health/OpenAPI/endpoint de lectura probados con Testcontainers.
- [ ] Cliente API con timeout, errores y fallback verificados.
- [ ] Contacto en footer operativo con validación, antispam, accesibilidad y
      estados; sin `mailto:` ni email destino en artefactos públicos.
- [ ] CI verde: build, tests, lint, typecheck, accesibilidad y presupuestos.
- [ ] Sin vulnerabilidades críticas o altas conocidas al desplegar.
- [ ] Backups y restauración probados; rollback documentado.
- [ ] README, AGENTS y documentación de fase actualizados.
- [ ] Despliegue en Netlify y backend/PostgreSQL operativos.
- [ ] Revisión final del propietario.

## 8. Métricas de éxito del MVP

| Métrica | Objetivo |
| --- | --- |
| Tiempo hasta proyectos/contacto | ≤2 minutos para un reclutador |
| Proyectos con caso de estudio | ≥3 |
| Cobertura de navegación convencional | 100 % del contenido esencial |
| Lighthouse Performance (móvil) | ≥95 |
| Lighthouse Accessibility (móvil) | ≥95 |
| LCP / INP / CLS | ≤1,5 s / ≤100 ms / ≤0,05 |
| Dependencias críticas/altas | 0 |
| Exposición de email destino | 0 apariciones en artefactos públicos |
| Fallback con backend caído | Contenido esencial disponible |
| CI | Verde en cada cambio |

## 9. Dependencias críticas y bloqueos

- **Contenido real:** sin perfil, experiencia, proyectos y evidencias aprobados,
  el MVP no puede publicarse. No se inventará contenido.
- **JDK 25:** el backend declara Java 25; la máquina tiene 27. Se debe fijar el
  entorno antes de F10.
- **Dependencias Maven:** la primera compilación requiere autorización para
  descargar Spring Boot 4.2.0.
- **Imagen PostgreSQL:** Testcontainers usa `postgres:latest`; debe fijarse.
- **Proveedor de contacto (Q-014):** Netlify Forms o endpoint propio Spring
  Boot; sin decisión no se puede cerrar la implementación de contacto. El
  requisito de privacidad del email es obligatorio y no está en discusión.
- **Presupuesto de rendimiento:** si el Desktop Experience, el ambiente o los
  libros exceden los límites, se recorta el efecto, no la accesibilidad ni el
  contenido.
- **Tiempo del maintainer:** el alcance debe ajustarse a la capacidad real.

## 10. Relación con la visión completa

| Capacidad | MVP | Visión completa |
| --- | --- | --- |
| Página única inmersiva | Sí | Sí, ampliada |
| Desktop Experience acotada | Sí | Sí |
| Narrativa continua | Sí | Sí, ampliada |
| Project Book | Sí | Sí |
| Technology Book | Sí (Must con lista/índice) | Sí, ampliado |
| Ambient pastel | Opt-in, si cabe | Sí |
| Contacto en footer | Sí, según Q-014 | Sí |
| Backend | Slice de lectura + contacto | API completa |
| Autenticación | No | Sí |
| Foro `/community` | No operativo; sección de portada con fallback | Sí |
| Engineering Laboratory | **No (retirado)** | **No (retirado)** |
| SVG GitHub | No | Sí |
| 3D/WebGL | No | Solo si se justifica |
| i18n | Preparado | Decidido |
