# A00 — Documentación y Diseño

**Estado:** Ejecutado (este documento y el roadmap). **Objetivo:** planificar la fase de accesorios sin implementar nada.

## Inspección acotada realizada
- Estructura real: `PortfolioPage` monta Hero (`#inicio`) → `PortfolioDesktop` (banda `#sobre-mi` con `.pn-desktop`: intro + monitor) → `Books` (`#proyectos`, `#tecnologias`). La ubicación natural sin romper secciones es **dentro de `#sobre-mi`, tras `.pn-desktop`** (ver README).
- Infra reutilizable: tokens M01 (`motion.css`), reveal M05 (`data-reveal`), panel de preferencias M04-R1 (`PortfolioSettings.astro` + `settings.ts` + `PREFERENCE_KEYS`), copy ES/EN en `copy.ts`, persistencia `vf-*` en localStorage.

## Alcance
- Este roadmap (A00–A06), arquitectura propuesta y decisiones pendientes.
## Exclusiones
- Sin código de componentes, sin cambios de diseño, sin tocar módulos M01–M06 ya aprobados.

## Criterios de aceptación
- [x] Roadmap A00–A06 con dependencias, orden y prompts por módulo.
- [x] Ubicación documentada con alternativa descartada y decisión pendiente del propietario.
- [x] Mascota y reproductor especificados con límites explícitos (sin muerte, sin audio real, sonidos activados por defecto (25%, sin autoplay)).
- [x] Sin cambios de código (solo documentación).
