# Plan de validación de diseño

**Estado:** plan futuro. En F01 **no** se realizaron pruebas de usabilidad,
auditorías de accesibilidad, mediciones de rendimiento ni validaciones visuales
en navegador. Lo que sigue distingue la revisión documental hecha de la
validación pendiente.

## 1. Qué se validó documentalmente en F01

| Comprobación | Resultado | Alcance |
| --- | --- | --- |
| Cuatro mockups originales inspeccionados | Hecho | Observación visual y de contenido |
| Paleta aproximada y contraste aritmético de pares clave | Hecho (preliminar) | Cálculo de ratios; no auditoría de componentes |
| Coherencia con requisitos y ADRs | Hecho | Revisión documental |
| Presencia de referencias activas al Engineering Laboratory | Revisado | Sustituido en contenido de ejemplo; imagen original intacta |
| Enlaces relativos entre docs y mockups | Revisado | Comprobación de archivos y rutas |
| Inventario de vistas/estados | Especificado | Sin implementación |
| Mockups sin modificar | Verificado | Timestamps/archivos originales |
| Código/dependencias sin cambios | Verificado | Solo documentación |

Esto es **revisión documental**, no validación de producto.

## 2. Validación futura con prototipos F02/F03

### 2.1. Objetivos

1. Comprobar que la narrativa Hero→Desktop→Libros→Comunidad se entiende y no
   bloquea a reclutadores/ingenieros.
2. Validar que la trayectoria y los proyectos se encuentran y leen sin usar la
   metáfora.
3. Probar claridad del contacto en footer y confianza/privacidad percibida.
4. Evaluar legibilidad, coherencia claro/oscuro y densidad del foro.
5. Medir rendimiento real de la escena, libros y capa ambiental.

### 2.2. Participantes (propuesta, requiere autorización)

- Mínimo sugerido: 3–5 personas por perfil si el propietario lo autoriza:
  reclutador/técnico de RRHH y desarrollador/ingeniero.
- No inventar resultados ni participantes. Si no se realizan pruebas, dejarlo
  documentado como pendiente en F18.

### 2.3. Tareas guionizadas

| # | Tarea | Éxito observable | Prototipo |
| --- | --- | --- | --- |
| T1 | Encuentra quién es y cómo contactar | Contacto en ≤2 pasos; correo no visible en código | Wireframe/prototipo portada + contacto |
| T2 | Accede a un proyecto y sus evidencias sin usar el libro | Llega a ficha/lista por ancla o índice | Prototipo Project Book + lista |
| T3 | Cambia de página del libro con teclado y en móvil | Cambia página, foco/announce correcto | PoC libro P-04 |
| T4 | Encuentra la trayectoria con reduced motion | Contenido completo sin animación/tipeo | PoC Desktop P-01/P-02 |
| T5 | Lee/discute en el foro como anónimo y como autenticado | Comprende lectura pública y login para participar | Prototipo `/community` + detalle |
| T6 | Cambia tema claro/oscuro en portada y foro | Cambio sin flash y contraste legible | Prototipo F03 |

Preguntas abiertas de investigación, sin respuesta anticipada:

- ¿La metáfora de escritorio y libros aporta o distrae?
- ¿La terminal narrativa se entiende como ficción o se intenta usar como shell?
- ¿El rail lateral ayuda o duplica navegación?
- ¿El foro de 3 columnas se percibe denso?
- ¿El footer con contacto es suficientemente visible?

### 2.4. Métricas cualitativas y técnicas

- Cualitativas: comprensión, confianza, esfuerzo percibido, preferencias
  claro/oscuro, puntos de confusión.
- Técnicas: tareas completadas, tiempos (solo como apoyo), errores de foco.
- Rendimiento real de PoCs F02: LCP, INP, CLS, long tasks, CPU/GPU aproximada,
  peso transferido (ver `PERFORMANCE_BUDGET.md`).
- Accesibilidad F03+: auditoría automatizada, teclado, lector, zoom/reflow.

## 3. Validación del propietario antes de F02

El propietario revisa y aprueba:

- [ ] [VISUAL_DIRECTION.md](VISUAL_DIRECTION.md) y tokens preliminares.
- [ ] [MOCKUP_INVENTORY.md](MOCKUP_INVENTORY.md) y hallazgos M-01…M-10.
- [ ] [INFORMATION_ARCHITECTURE.md](INFORMATION_ARCHITECTURE.md) (rutas/anclas).
- [ ] [VIEW_SPECIFICATIONS.md](VIEW_SPECIFICATIONS.md) y vistas pendientes.
- [ ] [DESKTOP_EXPERIENCE.md](DESKTOP_EXPERIENCE.md).
- [ ] [INTERACTION_STORYBOARDS.md](INTERACTION_STORYBOARDS.md).
- [ ] [THEME_SPECIFICATION.md](THEME_SPECIFICATION.md).
- [ ] [RESPONSIVE_STRATEGY.md](RESPONSIVE_STRATEGY.md).
- [ ] [COMMUNITY_UX.md](COMMUNITY_UX.md).
- [ ] [ACCESSIBILITY_SPECIFICATION.md](ACCESSIBILITY_SPECIFICATION.md).
- [ ] [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md).
- [ ] [PHASE_02_HANDOFF.md](PHASE_02_HANDOFF.md) y alcance de PoCs.

Puntos que requieren decisión antes o durante F02:

- Q-010 framework de islas; Q-011 estilos; Q-012 GSAP/Three/Lottie; Q-030 3D;
- Q-014 proveedor de contacto (para P-06);
- Q-032 fuentes;
- Q-036 detalle extenso de proyecto;
- Q-039 header/CTA/iconos;
- Q-037 validación de datos de mockups (contenido);
- Q-013 idiomas (impacta textos y QA);
- Q-016 licencia;
- Q-018 categorías/filtros de comunidad.

## 4. Criterios de cierre de F01 (documentales)

- Documentos F01 completos y enlazados desde el índice.
- Decisiones confirmadas vs pendientes separadas.
- Sin contradicciones activas con requisitos/ADRs/roadmap.
- Sin referencias activas al laboratorio retirado.
- Mockups y código sin modificar.
- Handoff F02 con PoCs, hipótesis, alternativas y criterios de éxito.
- Revisión y autorización del propietario.

## 5. Criterios para no aprobar F01

- Tokens presentados como definitivos sin validación.
- Vistas pendientes presentadas como diseñadas o implementadas.
- Datos ilustrativos publicados como reales.
- Uso de `mailto:` o email destino en cliente.
- Dependencia de animaciones/tipeo para contenido esencial.
- Instalación de dependencias o cambios de código no autorizados.
- Pérdida de la dirección pastel/violeta o del enfoque accesible.

## 6. Registro de evidencia

Cuando se ejecuten fases posteriores, guardar:

- fecha, versión/prototipo, dispositivo/navegador, tema, preferencias de
  movimiento;
- tareas y observaciones por participante (anonimizado);
- resultados técnicos de PoCs y auditorías;
- decisiones tomadas y ADR si cambia una decisión.

No incluir datos personales de participantes sin consentimiento.

## 7. Referencias

- [README.md](README.md)
- [PHASE_02_HANDOFF.md](PHASE_02_HANDOFF.md)
- [TESTING_STRATEGY.md](../00-discovery/TESTING_STRATEGY.md)
- [PERFORMANCE_BUDGET.md](../00-discovery/PERFORMANCE_BUDGET.md)
