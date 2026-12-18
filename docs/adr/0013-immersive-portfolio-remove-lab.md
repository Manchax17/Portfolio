# ADR-0013 — Portafolio inmersivo de página única y retirada del Engineering Laboratory

- **Estado:** Accepted (decisión del propietario, F00-R1/F01)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0002, ADR-0005, ADR-0010, ADR-0014, ADR-0015, `REQUIREMENTS.md`, `ROADMAP.md`

## Contexto

La revisión inicial de Fase 00 planteaba una experiencia genérica de escritorio
(shell con ventanas, dock, paneles y explorador) como capa transversal, un
laboratorio de ingeniería independiente en F14 y varias rutas separadas
(`/about`, `/work`, `/stack`, `/writing`, `/contact`, `/lab`).

El propietario ha definido una visión actualizada:

- Página de inicio única y continua: Hero, Sobre mí/trayectoria mediante una
  experiencia de escritorio inmersiva, Project Book, Technology Book, sección de
  comunidad/discusiones destacadas y contacto integrado en el footer.
- La creatividad debe mejorar el acceso, no ser un peaje ni depender de
  animaciones, ventanas o metáforas para navegar.
- El Engineering Laboratory queda definitivamente fuera del producto y del
  roadmap activo; se conservan referencias históricas, sin reutilizar sus IDs.
- La comunidad propia se mantiene como producto diferenciado e independiente
  (`/community`) con la misma API y datos que la sección de portada.

## Decisión

1. Adoptar una página de inicio continua con anclas y acceso directo a cada
   sección, sin crear rutas independientes por sección sin justificación.
2. Acotar la experiencia de escritorio a un monitor/entorno Linux-inspired
   dentro de la sección «Sobre mí», con una secuencia narrativa ligada al scroll
   nativo (A→D), terminal narrativa limitada (`whoami`, `cat trayectoria.md`,
   `ls projects/`) y alternativa directa accesible.
3. Los libros interactivos se limitan a Project Book y Technology Book,
   compartiendo principios y, cuando sea viable, motor.
4. Mantener la comunidad en `/community`, con lectura pública, participación
   autenticada y una sección de portada alimentada por los mismos datos
   reales; sin datos inventados.
5. Integrar el contacto en el footer (identidad, navegación, GitHub, LinkedIn,
   acceso a contacto por email, legal cuando aplique), sin sección extensa
   independiente y con el email destino nunca expuesto en cliente.
6. **Retirar el Engineering Laboratory**: `FR-LAB-001`, `FR-LAB-002` y
   `FR-LAB-003` pasan a estado retirado; F14 deja el roadmap activo y se
   conserva únicamente como referencia histórica cancelada. El resto de fases
   conserva su numeración.
7. Mantener las decisiones técnicas vigentes (monorepo, Astro estático,
   Spring Boot, PostgreSQL, Flyway, Testcontainers, monolito modular, contenido
   centralizado, Netlify + backend independiente) y no decidir Frameworks,
   librerías de animación ni proveedor de contacto en esta ADR.

## Consecuencias

### Positivas

- La información esencial es accesible sin aprender una metáfora de escritorio.
- Se reduce el alcance y el riesgo de sobreingeniería al eliminar el
  laboratorio y el shell genérico.
- La página única da coherencia narrativa y visibilidad a proyectos,
  tecnologías y comunidad.
- El contacto y la privacidad del email quedan tratados como requisito de
  producto y seguridad.

### Negativas / costes

- La página única concentra mucho contenido: exige control de rendimiento,
  jerarquía y navegación por anclas.
- La experiencia inmersiva requiere PoCs y validación de accesibilidad antes de
  fijar tecnología de animación.
- El contacto necesita un proveedor o endpoint seguro (Q-014) antes de
  publicarse; no puede resolverse con `mailto:` ni ofuscación cliente.

### Neutrales

- Las rutas de detalle extenso de proyecto y las rutas de perfil/edición/
  recuperación/moderación de comunidad quedan pendientes de evaluación en
  fases posteriores.
- La identidad visual y las decisiones concretas de contacto se registran en
  ADR-0014 y ADR-0015.

## Alternativas consideradas

- **Mantener el shell de escritorio como capa global y rutas separadas:**
  contradice la visión de página única y aumenta el riesgo de navegación
  confusa.
- **Mantener el Engineering Laboratory como fase opcional futura:** el
  propietario lo ha retirado del producto; conservarlo como activo generaría
  ambigüedad y deuda de planificación.
- **Foro embebido únicamente en la portada sin `/community`:** impide una
  lectura y moderación dedicadas y acopla el rendimiento del portafolio.

## Referencias

- [Requisitos actualizados](../00-discovery/REQUIREMENTS.md)
- [Roadmap actualizado](../00-discovery/ROADMAP.md)
- [Dirección UX actualizada](../00-discovery/UX_DIRECTION.md)
- [Especificación F01](../01-ux-design/README.md)
