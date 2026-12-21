# C04 — Audio del Codec

**Estado:** Planificado (sin implementar). **Módulo:** C04. **Objetivo:** Efectos originales codec.* (llamada, conexión, escritura por interlocutor, avance, desconexión) en audio.ts: categoría codec existente, clave vf-sound-codec activada por defecto con toggle siguiendo el patrón de preferencias, solo tras gesto válido, respetando volumen global y límite de voces; nunca por tecla de escritura continua ni al cargar. Sin ficheros de audio externos.

## Dependencias
- C00, C03 (eventos de sesión). Arquitectura general: [C00_CODEC_ARCHITECTURE.md](C00_CODEC_ARCHITECTURE.md).

## Alcance
- Efectos originales codec.* (llamada, conexión, escritura por interlocutor, avance, desconexión) en audio.ts: categoría codec existente, clave vf-sound-codec activada por defecto con toggle siguiendo el patrón de preferencias, solo tras gesto válido, respetando volumen global y límite de voces; nunca por tecla de escritura continua ni al cargar. Sin ficheros de audio externos.
- Sin funcionalidades fuera de este módulo; no modificar libros ni escritorios virtuales.

## Criterios de aceptación verificables
- [ ] Alcance anterior funciona en ES/EN, claro/oscuro, teclado y móvil 390px según aplique al módulo.
- [ ] Sin JS: la ilustración del Hero sigue visible y completa.
- [ ] Cero errores nuevos de consola; presupuestos de rendimiento de AGENTS.md sin regresión.
- [ ] Sin audio ni animaciones automáticas al cargar; todo nace de una interacción válida.

## Pruebas
Build (`cd frontend && npm run build`), checks puros del módulo cuando haya lógica en `.ts` (patrón `frontend/scripts/check-*.mjs`), validación CDP cuando aplique y regresión W01–W07/A02–A04. Revisión visual y lector de pantalla reales quedan para A06/M06 con el propietario.

## Estrategia Git
Rama `docs/c00-codec-architecture` es solo C00; este módulo abre su propia rama `feature/c04-codec-<slug>` desde `develop` actualizado, PR hacia `develop`, sin fusionar sin revisión del propietario.

## Definición de terminado
Criterios marcados con evidencia (comando/check), build verde y checkpoint privado actualizado. Sin evidencia, el estado sigue «en curso».
