# C02 — Retratos animados

**Estado:** Planificado (sin implementar). **Módulo:** C02. **Objetivo:** Contrato de recursos con el propietario (rutas exactas aprobadas; sin recorrer Descargas ni versionar fotos originales): derivados pixelados monocromos UNKNOWN/MANCHAX17 con estados idle/talk-01/talk-02/blink/smile en lienzo/encuadre comunes, manifiesto codec-assets.ts, tinte claro/oscuro por tokens CSS y selección de frame desde codec-animation.ts sincronizada con la escritura. WebP independientes recomendados; sprite sheet solo si se entrega alineada.

## Dependencias
- C00, C01. Bloquea el cierre hasta disponer de retratos aprobados. Arquitectura general: [C00_CODEC_ARCHITECTURE.md](C00_CODEC_ARCHITECTURE.md).

## Alcance
- Contrato de recursos con el propietario (rutas exactas aprobadas; sin recorrer Descargas ni versionar fotos originales): derivados pixelados monocromos UNKNOWN/MANCHAX17 con estados idle/talk-01/talk-02/blink/smile en lienzo/encuadre comunes, manifiesto codec-assets.ts, tinte claro/oscuro por tokens CSS y selección de frame desde codec-animation.ts sincronizada con la escritura. WebP independientes recomendados; sprite sheet solo si se entrega alineada.
- Sin funcionalidades fuera de este módulo; no modificar libros ni escritorios virtuales.

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Sin JS: la ilustración del Hero sigue visible y completa.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión.
- [ ] Sin audio ni animaciones automáticas al cargar; todo nace de una interacción válida.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W07/A02–A04. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/c00-codec-architecture` es solo C00; este módulo abre su propia rama `feature/c02-codec-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
