# C05 — Integración final en el Hero

**Estado:** Planificado (sin implementar). **Módulo:** C05. **Objetivo:** Ajuste fino del encaje del panel sobre la pantalla del monitor (clip-path al polígono pn-screen, responsive 320/390/1440), temas Pink Noir claro/oscuro con contraste validado, reduced-motion, fallback sin JS (ilustración), preferencia codec activada por defecto preparada para A05/W08 sin reorganizar el menú global, y revisión de originalidad (sin assets/texto/sonido de MGS) con regresión completa W01-W07/A02-A04.

## Dependencias
- C01–C04 y retratos de C02 aprobados. Arquitectura general: [C00_CODEC_ARCHITECTURE.md](C00_CODEC_ARCHITECTURE.md).

## Alcance
- Ajuste fino del encaje del panel sobre la pantalla del monitor (clip-path al polígono pn-screen, responsive 320/390/1440), temas Pink Noir claro/oscuro con contraste validado, reduced-motion, fallback sin JS (ilustración), preferencia codec activada por defecto preparada para A05/W08 sin reorganizar el menú global, y revisión de originalidad (sin assets/texto/sonido de MGS) con regresión completa W01-W07/A02-A04.
- Sin funcionalidades fuera de este módulo; no modificar libros ni escritorios virtuales.

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Sin JS: la ilustración del Hero sigue visible y completa.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión.
- [ ] Sin audio ni animaciones automáticas al cargar; todo nace de una interacción válida.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W07/A02–A04. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/c00-codec-architecture` es solo C00; este módulo abre su propia rama `feature/c05-codec-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
