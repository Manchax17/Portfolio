# ADR-0004 — PostgreSQL y Flyway como persistencia

- **Estado:** Accepted (heredada de la inicialización); versión de PostgreSQL
  pendiente
- **Fecha:** 2026-12-15
- **Decisores:** Propietario del proyecto
- **Relacionados:** ADR-0003, ADR-0006, DATA_MODEL

## Contexto

El POM incluye `spring-boot-starter-data-jpa`, `spring-boot-starter-flyway`,
`flyway-database-postgresql`, el driver PostgreSQL y Testcontainers con
`postgres:latest`. No hay configuración de datasource ni migraciones.

El dominio previsto (usuarios, roles, posts, comentarios, reacciones, reportes,
moderación, auditoría) tiene relaciones claras y volumen moderado.

## Decisión

- Usar PostgreSQL como única base de datos.
- Gestionar el esquema con Flyway y migraciones SQL versionadas.
- Usar Spring Data JPA para el dominio y SQL explícito cuando aporte claridad.
- Fijar una versión concreta de PostgreSQL en desarrollo, test y producción
  (evitar `latest`); decisión de versión exacta en F04/F10.
- No usar `ddl-auto=update/create` en entornos compartidos.
- No introducir Redis, MongoDB ni brokers sin necesidad demostrable.

## Consecuencias

### Positivas

- Integridad relacional y transacciones ACID.
- Flyway ya está integrado con Spring Boot.
- Testcontainers permite pruebas de integración reales.
- Un solo motor que operar y respaldar.

### Negativas / costes

- Requiere operar backups, restauración y actualizaciones de versión.
- `postgres:latest` actual debe corregirse para reproducibilidad.
- Las pruebas de integración requieren Docker e imagen.

### Neutrales

- El contenido profesional no se almacena en PostgreSQL (ver ADR-0005).

## Alternativas consideradas

- **MySQL/MariaDB:** válido, pero cambiar sin motivo no aporta.
- **MongoDB:** peor encaje para relaciones y moderación.
- **H2 en producción:** no apto.
- **Liquibase:** alternativa; Flyway ya está declarado y es suficiente.

## Referencias

- `backend/pom.xml`, `TestcontainersConfiguration.java`,
  `DATA_MODEL.md`, `DEPLOYMENT_STRATEGY.md`
