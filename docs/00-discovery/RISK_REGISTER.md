# Registro de riesgos

## 1. Metodología

- **Probabilidad (P):** 1 (rara) – 5 (casi segura).
- **Impacto (I):** 1 (menor) – 5 (crítico).
- **Score:** P × I. Prioridad: ≥15 alta, 8–14 media, ≤7 baja.
- **Estado:** Abierto, Mitigado (parcial), Cerrado, Aceptado.
- Revisión al final de cada fase y antes de cada release.

## 2. Matriz de riesgos

| ID | Riesgo | Categoría | P | I | Score | Fase | Mitigación | Contingencia | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | La metáfora de escritorio o los libros confunden o bloquean a reclutadores | Producto/UX | 4 | 5 | 20 | F01, F05–F07 | Desktop Experience acotada, navegación convencional obligatoria, alternativas estáticas, pruebas con usuarios | Reducir el monitor/libros a una capa visual o desactivarlos sin perder contenido | Abierto |
| R-002 | Animaciones/3D/ambiente degradan rendimiento o accesibilidad | Técnico/UX | 4 | 4 | 16 | F02, F08, F18 | PoCs con presupuesto, tiers, reduced motion, lazy load, CI | Eliminar/estatizar escenas; recortar efectos | Abierto |
| R-003 | Scope creep: el portafolio crece más rápido que la capacidad de entrega | Gestión | 4 | 4 | 16 | Todas | MVP acotado, fases, criterios de salida, MoSCoW | Posponer Should/Could; recortar a Must | Abierto |
| R-004 | Backend no verificado (dependencias no descargadas) | Técnico | 3 | 4 | 12 | F04, F10 | Solicitar autorización, compilar y probar temprano | Aislar fallos; usar versión estable compatible | Abierto |
| R-005 | JDK 27 local vs Java 25 declarado | Técnico | 3 | 3 | 9 | F04 | Instalar JDK 25, fijar toolchain/entorno | Compilar con `--release 25` y validar runtime | Abierto |
| R-006 | Ausencia de rama `develop` y divergencia de `main` | Proceso | 4 | 2 | 8 | F01/F04 | Definir estrategia de ramas (ADR-0011) | Trabajar con ramas desde `base`/`main` aprobadas | Abierto |
| R-007 | Tecnologías recientes (Spring Boot 4.2, Astro 7/Vite 8) con cambios | Técnico | 3 | 3 | 9 | F04, F10 | Versiones fijadas, lockfiles, pruebas tempranas, revisar release notes | Ajustar versiones o dependencias con autorización | Abierto |
| R-008 | `postgres:latest` en Testcontainers produce pruebas no reproducibles | Técnico | 3 | 3 | 9 | F04/F10 | Fijar versión/digest de PostgreSQL | Anclar imagen y actualizar pruebas | Abierto |
| R-009 | Seguridad del foro (XSS, CSRF, spam, abuso) | Seguridad | 3 | 5 | 15 | F11–F13 | Modelo de amenazas, sanitización, rate limiting, moderación, pruebas | Desactivar registro/escritura hasta corregir | Abierto |
| R-010 | Costes o límites de hosting (Netlify, backend, PostgreSQL) | Operación | 3 | 3 | 9 | F17 | Comparar proveedores, alertas de coste, arquitectura portable | Migrar a otro proveedor; reducir recursos | Abierto |
| R-011 | Dependencia de Netlify o proveedor de backend | Estratégico | 2 | 3 | 6 | F17 | Sitio estático portable; contenedor Docker; CI agnóstico | Redespliegue en otro hosting | Abierto |
| R-012 | Límites/cambios de la API de GitHub | Integración | 3 | 2 | 6 | F16 | Caché, reintentos, fallo seguro, no bloquear el sitio | Omitir estadísticas; publicar SVG sin datos dinámicos | Abierto |
| R-013 | Contenido profesional inventado, incompleto o no aprobado | Producto/Ética | 3 | 5 | 15 | F09 | Validación, revisión del propietario, sin placeholders | No publicar hasta tener datos reales | Abierto |
| R-014 | Regresiones de accesibilidad | UX/Legal | 3 | 4 | 12 | F03–F18 | WCAG AA, axe, pruebas manuales, CI | Corregir antes de release; bloquear merge | Abierto |
| R-015 | Cadena de suministro (dependencias/actions comprometidas) | Seguridad | 2 | 5 | 10 | F04, F18 | Lockfiles, versiones fijadas, actions por SHA, escaneo, mínimo privilegio | Revertir versión, rotar secretos, auditar | Abierto |
| R-016 | Fuga de secretos en repo/logs | Seguridad | 2 | 5 | 10 | Todas | `.gitignore`, gestor de secretos, escaneo, no imprimir tokens | Rotar secretos, revocar tokens, limpiar historial | Abierto |
| R-017 | Sin CI ni gates de calidad desde el inicio | Calidad | 4 | 3 | 12 | F04 | Crear CI en F04; gates bloqueantes | Añadir gates antes de features | Abierto |
| R-018 | Bus factor: un solo maintainer | Organizativo | 4 | 3 | 12 | Todas | Documentación, ADRs, AGENTS.md, scripts reproducibles | Reducir alcance; documentar handoff | Abierto |
| R-019 | Incumplimiento de privacidad/GDPR en comunidad | Legal/Privacidad | 2 | 4 | 8 | F11–F13 | Minimización, export/delete, retención, textos legales | Desactivar funciones hasta cumplir | Abierto |
| R-020 | SEO/contenido depende de JavaScript o backend | Producto | 3 | 3 | 9 | F05–F10 | HTML estático, fallback, SSR no requerido | Renderizar contenido en build | Abierto |
| R-021 | Dificultad de mantenimiento por sobreingeniería | Técnico | 3 | 3 | 9 | Arquitectura | Monolito modular, sin Redis/microservicios, ADRs | Simplificar módulos/eliminar capas innecesarias | Abierto |
| R-022 | Fuentes/iconos con licencias incompatibles | Legal | 2 | 3 | 6 | F01/F03 | Revisar licencias antes de usar; preferir open source | Sustituir recursos | Abierto |
| R-023 | Dependencia de cuentas/planes gratuitos que cambian | Operación | 3 | 3 | 9 | F17 | Documentar límites y costes; alertas | Migrar o pagar plan mínimo | Abierto |
| R-024 | Fallos de backup/restore o migración | Operación | 2 | 5 | 10 | F17 | Backups automáticos, restore probado, expand-contract | Restaurar desde backup; rollback | Abierto |
| R-025 | Ambigüedad de identidad visual retrasa el diseño | Producto | 3 | 2 | 6 | F01 | Dirección pastel confirmada por el propietario (ADR-0014); tokens a validar en F03 | Ajustar tokens sin reabrir la dirección general | Cerrado (dirección confirmada; validación pendiente) |
| R-026 | Exposición del email destino en HTML/JS/JSON/metadatos/assets/código público | Seguridad/Privacidad | 3 | 5 | 15 | F04, F10, F17, F18 | ADR-0015: sin `mailto:` ni ofuscación; secreto de servidor/proveedor; auditoría de artefactos/red/repo | Bloquear publicación; retirar canal de contacto hasta corregir; rotar dirección si se expone | Abierto |
| R-027 | Página única demasiado larga genera fatiga, navegación confusa o degradación de rendimiento | Producto/UX/Rendimiento | 3 | 4 | 12 | F01–F07, F18 | Anclas/rail/skip links, resumen por sección, alternativas estáticas, presupuestos y medición móvil | Reducir animaciones/contenido no esencial; reforzar accesos directos | Abierto |
| R-028 | Datos ilustrativos de mockups o assets ficticios se publican como contenido real | Producto/Ética/Legal | 3 | 5 | 15 | F01, F09, F12 | Inventario de mockups y assets; contenido real validado; sin capturas/usuarios/métricas inventadas | Omitir datos/assets no verificados y documentar pendientes | Abierto |
| R-029 | Proveedor de contacto indeciso bloquea la entrega o introduce spam/dependencia indebida | Gestión/Seguridad/Operación | 3 | 4 | 12 | F02, F10, F17 | Q-014: comparar Netlify Forms y endpoint propio con antispam, privacidad y disponibilidad | Mantener portafolio publicado sin formulario operativo hasta decisión; nunca usar `mailto:` | Abierto |
| R-030 | Sección de comunidad de portada acopla el portafolio al backend o duplica datos | Técnico/Producto | 3 | 4 | 12 | F10, F12, F17 | Misma API/datos, lectura pública, fallback estático, timeouts y estados vacíos/error | Ocultar actividad dinámica y conservar portafolio estático; entregar comunidad por separado | Abierto |

## 3. Riesgos prioritarios (score ≥15)

1. **R-001** — Usabilidad de Desktop Experience y libros.
2. **R-002** — Rendimiento/accesibilidad de animaciones y ambiente.
3. **R-003** — Scope creep.
4. **R-009** — Seguridad del foro.
5. **R-013** — Contenido no aprobado/inventado.
6. **R-026** — Exposición del email destino.
7. **R-028** — Datos/assets ilustrativos publicados como reales.

Estos riesgos deben revisarse al final de F01, F02, F03, F09, F10, F12 y antes
de cualquier lanzamiento público.

## 4. Riesgos aceptados / pendientes de decisión

- R-005 (JDK): se acepta temporalmente el JDK 27 local solo para inspección; no
  para builds reproducibles.
- R-006 (ramas): la rama `docs/phase-00-discovery` se creó desde `base` con
  autorización; la estrategia definitiva sigue pendiente.
- R-010/R-011/R-023: dependen de la decisión de hosting en F17.
- R-025: dirección visual cerrada por decisión del propietario (ADR-0014); los
  tokens definitivos y su contraste siguen pendientes de F03.
- R-029: la privacidad del contacto no es negociable (ADR-0015); solo el
  proveedor/implementación está pendiente (Q-014).

## 5. Revisión

- Actualizar estado y score al final de cada fase.
- Añadir riesgos nuevos detectados en PoCs, pruebas o auditorías.
- Cerrar un riesgo solo con evidencia (prueba, medición o decisión registrada).

## 6. Actualización F02-A (2026-12-17)

- **F02-A ejecutada y medida en laboratorio** (ver
  `01-ux-design/F02A_VISUAL_FOUNDATION_REPORT.md`): no se detectan regresiones
  de rendimiento en el prototipo (CLS 0, sin long tasks, LCP throttled
  ~0,43 s en red emulada local); estos números **no** se extrapolan al
  producto final ni sustituyen Lighthouse/RUM.
- **R-06x (nuevo, experimental):** los tokens F02-A son preliminares; riesgo
  de fossilizarlos sin revisión visual del propietario → mitigación: revisión
  visual antes de F02-B/F03 (ADR-0014).
- **R-06y (nuevo, proceso):** F00/F01 sin integrar; mezclar docs sin commitear
  con el experimento contaminaría el historial → mitigación: worktree y rama
  independientes desde `origin/develop`; nada commiteado/pusheado sin
  autorización.
- **R-06z (nuevo, accesibilidad fina):** en claro, `--vf-border-strong`
  (#b993a7) sobre fondo da 2,50:1 (< 3:1 para componentes UI); el foco no
  depende de él (anillo accent-ink 7,85:1), pero F03 debe endurecer el token
  de borde interactivo.

## 7. Actualización F02-B (2026-12-17)

- **R-06z-b (nuevo, técnico):** el minificador CSS (LightningCSS) fusiona
  `animation`+`animation-timeline` y colapsa `animation-range`, congelando
  animaciones scroll-driven → mitigación aplicada: propiedades largas;
  vigilar en F03 con prueba visual de regresión.
- **R-01 sigue abierto:** la metáfora Hero→Desktop se ejecuta y se graba,
  pero sin usuarios reales no se sabe si aporta o distrae (R-001); hacen
  falta pruebas (DESIGN_VALIDATION_PLAN) antes de F05.
- **Controles <44 px durante la aproximación** por la escala del monitor:
  aceptable en el PoC (≥24 px siempre), a corregir con escala mínima ≥0,8
  o interacción solo en Estado C en F05.

## 8. Actualización F02-B-R1 (2026-12-17)

- Controles <44 px durante la aproximación (escala <1): persiste desde
  F02-B; en F05 escalar desde ≥0,8 o interactuar solo en Estado C.
- La navegación activa de F02-B-R1 es indicativa; la gestión completa de
  foco/estado activo sigue siendo P-08 (F02-D), no darla por resuelta.
