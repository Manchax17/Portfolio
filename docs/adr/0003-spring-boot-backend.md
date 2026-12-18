# ADR-0003 — Backend con Spring Boot y Maven

- **Estado:** Accepted (heredada de la inicialización)
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0001, ADR-0004, ADR-0006, ADR-0009

## Contexto

`backend/` fue generado con Spring Initializr:

- Java 25 (`<java.version>`).
- Spring Boot 4.2.0 (parent).
- Maven Wrapper 3.10.2, `distributionType=only-script`.
- `groupId dev.manchax17`, `artifactId portfolio-api`, versión `0.0.1-SNAPSHOT`.
- Dependencias: Web MVC, Data JPA, Flyway (+ PostgreSQL), Security OAuth2
  Client, Validation, Actuator, PostgreSQL driver y módulos de test
  (incluidos Testcontainers).

No hay código de negocio ni configuración de datasource/seguridad/migraciones.
La compilación no se verificó en Fase 00 porque las dependencias no están en la
caché local.

## Decisión

- Mantener Java 25 + Spring Boot 4.2.0 + Maven Wrapper.
- Construir un backend propio para la comunidad y las integraciones.
- Usar Actuator para salud/observabilidad y Validation para entrada.
- No añadir dependencias (OpenAPI, Lombok, MapStruct, etc.) sin justificación y
  autorización.

## Consecuencias

### Positivas

- Stack maduro y demandado, alineado con el objetivo de demostrar ingeniería.
- Spring Security, JPA, Flyway y Testcontainers ya disponibles.
- Un solo artefacto desplegable.

### Negativas / costes

- Mayor consumo de recursos que un backend ligero (relevante para hosting
  económico).
- Requiere fijar JDK 25 y descargar dependencias para verificar el build.
- La versión 4.2.0 y sus starters de test deben validarse en ejecución.

### Neutrales

- El metadato del POM está vacío (name, description, licenses, developers);
  completar en F04/F10.

## Alternativas consideradas

- **Quarkus/Micronaut:** menor consumo, pero cambio de stack sin necesidad.
- **Node/NestJS:** unificar lenguaje, pero se pierde la demostración Java y el
  backend ya está inicializado.
- **Go:** eficiente, pero reescritura total y menor encaje con JPA/Flyway.

## Referencias

- `backend/pom.xml`, `.mvn/wrapper/maven-wrapper.properties`,
  `CURRENT_STATE.md`, `TECHNOLOGY_EVALUATION.md`
