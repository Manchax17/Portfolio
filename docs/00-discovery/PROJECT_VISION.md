# Visión del producto

> **Revisión F00-R1/F01:** visión actualizada por el propietario. La página de
> inicio es una experiencia continua con Hero, Desktop Experience, Project
> Book, Technology Book, Comunidad y contacto en footer; el Engineering
> Laboratory queda retirado; la dirección visual pastel y el contacto con email
> protegido están confirmados (ADR-0013, ADR-0014, ADR-0015).

## 1. Declaración de visión

Construir un portafolio profesional fullstack de **Diego Alejandro Contreras
(Manchax17)** que demuestre, con evidencia verificable, capacidad real de
ingeniería de software y de desarrollo frontend, y que integre una comunidad
técnica propia. El sitio debe funcionar como una experiencia memorable, clara y
accesible para visitantes, y como un artefacto defendible en entrevistas
técnicas: código mantenible, decisiones justificadas, infraestructura real y
una experiencia de usuario cuidada.

El producto no será una colección de tarjetas, una página personal genérica, una
estética de IA ni una demo visual sin profundidad. Será un **sistema** que
integra narrativa, interacción, contenido profesional, backend propio, comunidad
y automatización, sin anteponer el espectáculo al acceso.

## 2. Problema que resuelve

Un portafolio convencional suele limitarse a listar proyectos y tecnologías. Eso
no demuestra cómo piensa su autor, cómo toma decisiones, cómo mide resultados ni
cómo mantiene un sistema en producción. Al mismo tiempo, las experiencias
inmersivas suelen sacrificar usabilidad, accesibilidad y rendimiento.

Este proyecto busca resolver esa tensión:

- Ofrecer información profesional clara y accesible en segundos.
- Permitir una exploración profunda para quien quiera evaluar ingeniería.
- Demostrar creatividad sin secuestrar la navegación ni depender de animaciones,
  ventanas o metáforas para acceder al contenido.
- Sostener un backend y una comunidad reales, no simulados.
- Mantener rendimiento, accesibilidad, privacidad y seguridad como requisitos,
  no como extras.

## 3. Identidad confirmada del propietario

- **Nombre:** Diego Alejandro Contreras.
- **Alias:** Manchax17.
- **GitHub:** `https://github.com/Manchax17`.
- **LinkedIn:** `https://www.linkedin.com/in/diego-contreras-652aa61b7/`.
- **Otras redes:** no confirmadas; no se añaden sin aprobación del propietario.
- **Email personal público:** no se publica. El canal de contacto usa un email
  destino protegido que nunca se expone en cliente (ADR-0015).
- **Contenido profesional:** no se inventan experiencia, certificaciones,
  habilidades, métricas, resultados, publicaciones ni estadísticas. Los datos
  vistos en mockups (por ejemplo institución, stack, usuarios, contadores) son
  ilustrativos hasta validación del propietario.
- **README de perfil `Manchax17/Manchax17`:** se considera preliminar y requiere
  confirmación del propietario antes de publicarse o modificarse.

## 4. Audiencias

| Audiencia | Necesidad principal | Recorrido esperado |
| --- | --- | --- |
| Recruiter / hiring manager | Evaluar perfil, trayectoria y contacto rápido | Hero → Sobre mí/Desktop → Proyectos → contacto en footer |
| Ingeniero/a senior | Evaluar arquitectura, decisiones, código y resultados | Hero → Project Book/detalle → Technology Book → repositorios |
| Visitante no técnico | Entender quién es y qué hace sin fricción | Hero → Sobre mí → proyectos destacados |
| Posible colaborador | Identificar áreas de expertise e intereses | Sobre mí → Technology Book → Comunidad → contacto |
| Miembro de la comunidad | Leer, discutir y aportar | `/community` → discusión → proyecto/artículo vinculado |
| Reclutador técnico / entrevistador | Profundizar y cuestionar decisiones | Project Book → evidencias → GitHub/demo |

## 5. Pilares del producto

1. **Portafolio profesional en página única:** Hero, trayectoria, proyectos,
   tecnologías, comunidad y contacto integrados en una experiencia continua con
   anclas y acceso directo.
2. **Desktop Experience inmersiva y acotada:** un monitor/entorno de escritorio
   inspirado en Linux dentro de la sección «Sobre mí», con secuencia narrativa
   A→D ligada al scroll nativo, terminal narrativa limitada y alternativa
   directa accesible. No es un shell global ni un sistema operativo simulado.
3. **Interactive Books:** Project Book (exclusivo de proyectos, con ficha y
   evidencias reales) y Technology Book (tecnologías por categoría, enlazadas a
   proyectos reales), compartiendo principios y motor cuando sea viable.
4. **Engineering Ambient:** capa ambiental sutil coherente con la estética
   pastel y los temas claro/oscuro, estática o animada según contexto,
   desactivable y de bajo coste. No debe confundirse con el Engineering
   Laboratory retirado.
5. **Comunidad y foro técnico propio:** backend Spring Boot con lectura
   pública, participación autenticada, `/community` independiente y una sección
   de discusiones destacadas en portada que comparte datos reales.
6. **Contacto seguro en footer:** acceso compacto a contacto por email y enlaces
   profesionales, sin exponer nunca la dirección destino en cliente.
7. **Motion Design System:** movimiento coherente, tokenizado, reversible,
   interrumpible y accesible; la tecnología de animación se decide tras PoCs.
8. **Generación SVG para GitHub:** recursos visuales programáticos, claros y
   oscuros, alimentados por los mismos datos y tokens.
9. **Infraestructura fullstack real:** PostgreSQL, migraciones, despliegue,
   observabilidad, backups y CI/CD.

## 6. Dirección visual confirmada

La dirección visual es una decisión del propietario (ADR-0014):

- **Tema claro:** rosa pastel, lavanda, malva y blanco marfil; limpio, ligero,
  pastel, texto oscuro y sombras sutiles; ambiente poco intrusivo.
- **Tema oscuro:** fondos oscuros con matiz violeta, rosa pastel luminoso,
  superficies oscuras diferenciadas, texto claro y acentos suaves; iluminación
  ambiental moderada.
- **Lenguaje:** tipografía limpia, detalles técnicos monoespaciados, contraste
  controlado; evitar estética genérica de IA, neón intenso, glow/gradientes/
  partículas/glassmorphism excesivos y exceso de tarjetas.
- **Coherencia:** el tema claro y el oscuro deben sentirse como el mismo
  producto; portafolio y foro comparten tokens, componentes y patrones.
- Los tokens concretos y las fuentes se validan en F01–F03.

## 7. Diferenciadores

- **Contenido primero, interacción después:** la información esencial funciona
  sin JavaScript complejo ni backend.
- **Creatividad con restricciones:** la experiencia inmersiva no puede degradar
  accesibilidad, rendimiento o claridad; siempre hay alternativa directa.
- **Evidencia, no porcentajes:** las tecnologías se demuestran con proyectos,
  decisiones y resultados, no con barras arbitrarias.
- **Backend propio:** el foro no se delega a Giscus, GitHub Discussions ni
  servicios backend-as-a-service.
- **Privacidad del contacto:** el email destino nunca se expone en HTML, JS,
  JSON, metadatos, assets, variables públicas ni código publicado.
- **Datos profesionales compartidos:** el sitio, el CV y los SVG de GitHub
  consumen una fuente centralizada y validada.
- **Decisiones documentadas:** ADRs, requisitos y criterios de aceptación forman
  parte del producto, no solo del proceso.
- **Defendible en entrevistas:** cada decisión técnica debe poder explicarse y
  justificarse.

## 8. Principios de producto y ingeniería

1. **Claridad antes que espectáculo.** La información esencial debe estar a dos
   clics o menos y ser legible sin tutorial.
2. **Progressive enhancement.** HTML semántico y contenido estático como base;
   la interacción añade valor, no lo reemplaza.
3. **Accesibilidad por defecto.** WCAG 2.2 AA, teclado, foco, contraste,
   semántica y movimiento reducido desde el diseño.
4. **Rendimiento como requisito.** Presupuestos medibles y verificación continua.
5. **Seguridad y privacidad desde el diseño.** Minimización de datos, control de
   acceso, validación, gestión segura de sesiones y protección del email de
   contacto.
6. **Simplicidad deliberada.** Monolito modular, una base de datos, sin
   microservicios, CQRS, event sourcing, Redis ni brokers sin necesidad
   demostrable.
7. **Mantenibilidad.** Módulos con límites claros, pruebas, documentación y
   dependencias justificadas.
8. **Evidencia.** No inventar experiencia, certificaciones, métricas,
   conocimientos, usuarios ni resultados.
9. **Reversibilidad.** Animaciones, navegación y estados deben poder
   interrumpirse y deshacerse.
10. **Autorización explícita.** Las decisiones pendientes no se cierran
    unilateralmente.

## 9. No objetivos

- Simular un sistema operativo completo o un escritorio funcional genérico.
- Convertir todo el portafolio en un libro o en una narrativa obligatoria.
- Depender de animaciones, ventanas, libros o una metáfora de escritorio para
  navegar o leer la trayectoria.
- Mantener un Engineering Laboratory o demos interactivas como producto activo.
- Usar porcentajes arbitrarios para representar conocimientos.
- Implementar un foro con servicios backend-as-a-service.
- Introducir microservicios, CQRS, event sourcing, Redis o brokers sin necesidad.
- Añadir React, Svelte, Tailwind, GSAP o Three.js por moda o por defecto.
- Usar estética genérica de IA, neón intenso, glow/partículas/glassmorphism
  excesivos.
- Exponer el email destino en cliente o usar `mailto:`.
- Priorizar efectos visuales sobre accesibilidad, rendimiento o claridad.
- Inventar contenido profesional, métricas, usuarios o actividad.
- Desplegar infraestructura de producción durante la Fase 00/01.
- Modificar el repositorio de perfil `Manchax17/Manchax17` sin autorización.

## 10. Métricas de éxito

### Producto

- Un recruiter puede identificar perfil, trayectoria, proyectos y contacto en
  menos de 2 minutos.
- Un ingeniero puede encontrar arquitectura, decisiones y evidencias de al
  menos tres proyectos.
- La navegación convencional cubre el 100 % del contenido esencial.
- El contenido profesional sigue disponible si el backend no responde.
- La trayectoria es legible sin esperar animaciones ni interacción con ventanas.
- El email destino no aparece en ningún artefacto público.

### Calidad

- Lighthouse Performance ≥ 95 y Accessibility ≥ 95 en móvil.
- LCP ≤ 1,5 s, INP ≤ 100 ms, CLS ≤ 0,05 en condiciones reproducibles.
- WCAG 2.2 AA verificado con pruebas automatizadas y manuales.
- Cero vulnerabilidades críticas o altas conocidas en dependencias al desplegar.
- CI verde en cada cambio: build, tests, lint, typecheck, accesibilidad y
  presupuestos de rendimiento.

### Ingeniería

- Cobertura significativa de dominio y servicios; rutas críticas cubiertas.
- Decisiones registradas en ADRs y trazables a requisitos.
- Migraciones Flyway reproducibles y backups restaurables.
- Primer slice frontend/backend integrado antes de completar todo el frontend.
- Lanzamiento del portafolio público independiente de la entrega de comunidad.

## 11. Restricciones

- Un único maintainer principal; el alcance debe ser incremental.
- Presupuesto limitado; no se asume que los servicios gratuitos lo sean para
  siempre.
- Netlify se mantiene como plataforma prevista para el frontend.
- El backend y PostgreSQL tendrán infraestructura independiente.
- El repositorio de perfil de GitHub es un consumidor, no el proyecto principal.
- La dirección visual pastel está confirmada; los tokens y fuentes definitivos
  se validan en F03.
- El proveedor de contacto (Netlify Forms o endpoint propio) está pendiente de
  decisión (Q-014); el requisito de privacidad es obligatorio.
- No se dispone de contenido profesional validado ni capturas reales más allá
  de lo que el propietario proporcione; no se inventará.

## 12. Narrativa del producto

El visitante llega a una portada que entiende de inmediato: nombre, rol,
propuesta breve y accesos a proyectos, contacto y enlaces profesionales. Al
desplazarse descubre un monitor/escritorio que introduce su trayectoria de forma
visual, pero el contenido también está disponible de forma directa. Después
explora proyectos como un libro editorial con evidencias reales, revisa su stack
en un segundo libro enlazado a proyectos y ve la actividad real de la comunidad.
Si quiere participar, entra en `/community`. Si busca contacto, lo encuentra en
el footer sin que su dirección de email quede expuesta. La capa ambiental aporta
atmósfera sin robar protagonismo y puede desactivarse.

## 13. Elevator pitch

> Un portafolio fullstack de página única con una experiencia de escritorio
> acotada, libros interactivos de proyectos y tecnologías, capa ambiental
> pastel y un foro técnico propio. Construido con Astro, Spring Boot y
> PostgreSQL, con accesibilidad, rendimiento, privacidad y seguridad tratados
> como requisitos de ingeniería.

## 14. Relación con las fases

- **Fase 00 (revisada F00-R1):** visión, requisitos, arquitectura y riesgos.
- **Fase 01:** dirección visual confirmada y especificación UX/UI; handoff a
  PoCs.
- **Fases 02–03:** PoCs de experiencia/movimiento/contacto y sistemas de diseño
  y movimiento.
- **Fases 04–09:** consolidación técnica, Hero/Desktop Experience, narrativa,
  libros, ambiente y contenido.
- **Fases 10–13:** backend, contacto, autenticación, comunidad y moderación.
- **Fases 15–16:** generación SVG y automatización de GitHub.
- **Fases 17–18:** despliegue y auditoría integral.
- **F14:** cancelada; Engineering Laboratory retirado (ADR-0013).

La secuencia es orientativa y puede paralelizarse según las dependencias del
[roadmap](ROADMAP.md).
