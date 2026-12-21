# C01 — Interfaz del Codec

**Estado:** Planificado (sin implementar). **Módulo:** C01. **Objetivo:** CodecCommunication.astro dentro del monitor derecho del Hero: marcos rectangulares, retratos izq/dcha, señal, caja de diálogo y controles (llamar/avanzar/repetir/finalizar), estructura accesible (región rotulada, botones con nombre, foco visible) y la ilustración actual como alternativa tras el panel. Sin diálogos definitivos ni audio todavía (siluetas provisionales de desarrollo solo si hacen falta y marcadas como tales).

## Dependencias
- C00 aceptado. Arquitectura general: [C00_CODEC_ARCHITECTURE.md](C00_CODEC_ARCHITECTURE.md).

## Alcance
- CodecCommunication.astro dentro del monitor derecho del Hero: marcos rectangulares, retratos izq/dcha, señal, caja de diálogo y controles (llamar/avanzar/repetir/finalizar), estructura accesible (región rotulada, botones con nombre, foco visible) y la ilustración actual como alternativa tras el panel. Sin diálogos definitivos ni audio todavía (siluetas provisionales de desarrollo solo si hacen falta y marcadas como tales).
- Sin funcionalidades fuera de este módulo; no modificar libros ni escritorios virtuales.

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Sin JS: la ilustración del Hero sigue visible y completa.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión.
- [ ] Sin audio ni animaciones automáticas al cargar; todo nace de una interacción válida.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W07/A02–A04. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/c00-codec-architecture` es solo C00; este módulo abre su propia rama `feature/c01-codec-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
