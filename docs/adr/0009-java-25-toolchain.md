# ADR-0009 — Fijar JDK 25 LTS como toolchain

- **Estado:** Proposed
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0003, CURRENT_STATE, TECHNOLOGY_EVALUATION

## Contexto

El POM declara `<java.version>25</java.version>`, pero la máquina de desarrollo
tiene OpenJDK 27.0.1.1 y no hay JDK 25 instalado. El backend no se compiló en
Fase 00 porque faltan dependencias en la caché local. Usar una versión distinta
a la declarada introduce diferencias de reproducibilidad y soporte.

## Decisión

- Fijar JDK 25 LTS como versión de desarrollo, CI y producción.
- Instalar JDK 25 en la máquina de desarrollo y documentarlo en `AGENTS.md` y
  en el README.
- Usar la misma versión en CI (GitHub Actions) y en la imagen Docker del
  backend.
- No usar JDK 27 para builds reproducibles ni para producción.
- Si se necesita compatibilidad temporal, compilar con `--release 25` y
  validar el runtime, pero no como situación permanente.

## Consecuencias

### Positivas

- Coincide con la declaración del POM.
- Reduce riesgos de incompatibilidad con Spring Boot 4.2.0.
- Builds y ejecución reproducibles.

### Negativas / costes

- Requiere instalar/descargar JDK 25 en la máquina local.
- Hay que actualizar CI y la imagen base.

### Neutrales

- La decisión de JDK 27 vs 25 no se toma en Fase 00; se recomienda 25.

## Alternativas consideradas

- **Usar JDK 27:** ya instalado, pero no declarado ni verificado con Spring Boot
  4.2.0.
- **Actualizar el POM a Java 27:** cambio de versión no justificado y fuera del
  alcance de Fase 00.
- **Usar JDK 17:** no cumple el nivel declarado (25).

## Referencias

- `backend/pom.xml`, `CURRENT_STATE.md`, `TECHNOLOGY_EVALUATION.md`
