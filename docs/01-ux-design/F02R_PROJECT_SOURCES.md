# Fuentes verificables para los libros de proyectos y tecnologías

Hay evidencia pública de cuatro proyectos y una imagen reutilizable: **la malla de
GroundSafe en el simulador externo Tinkercad**. No es una captura de la interfaz de
GroundSafe. Para las otras fichas, usar los enlaces de código sin sustituir las
capturas por imágenes ilustrativas.

Los enlaces fijan la revisión consultada. Describen el proyecto, no la contribución
individual, el dominio de una tecnología, un despliegue ni resultados medidos.
El orden de este registro no establece la prioridad editorial.

## GroundSafe Analytics

Analiza mallas de puesta a tierra mediante análisis nodal y métodos iterativos.
El [proyecto y su migración](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/README.md#L1-L6)
sitúan Java y Spring Boot en el historial, no en la implementación actual.

- [API en Python con FastAPI](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/backend/main.py#L10-L19)
  e [interfaz en React y TypeScript con Vite](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/frontend/package.json#L7-L22).
- La [vista de validación](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/frontend/src/views/Validacion/Validacion.tsx#L20-L42)
  compara simuladores. Su [figura](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/frontend/src/views/Validacion/Validacion.tsx#L333-L351)
  identifica Tinkercad como origen. No atribuirle mediciones físicas.

### Imagen para la ficha

[PNG original](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/frontend/public/validacion/tinkercad_3x3.png)
→ [WebP local](../../frontend/public/projects/groundsafe-tinkercad.webp), **832 × 532 px, 54 160 bytes**.
Se obtuvo el PNG por la API de GitHub, se comprobó su identificador de objeto Git
`a2a78917199251bc708afc2c66aa5f6d04434f5b` y se revisó visualmente antes de
convertirlo a WebP sin pérdidas. Sin recortes ni retoques; píxeles RGBA idénticos.

- **Pie sugerido:** Malla 3 × 3 en Tinkercad, referencia de simulación para GroundSafe Analytics.
- **Alt ES:** Malla de resistencias en una placa de prueba conectada a una fuente y a un multímetro virtual en Tinkercad.
- **Alt EN:** Resistor grid on a breadboard connected to a power supply and a virtual multimeter in Tinkercad.

## Pamplona Conecta

[Perfiles, búsqueda de personas, amistades y mensajes](https://github.com/Manchax17/PamplonaConecta/blob/43b4bda747bacd223966986febe8d24db2d2462b/README.md#L1-L9).
[SWI-Prolog sirve la página y la API](https://github.com/Manchax17/PamplonaConecta/blob/43b4bda747bacd223966986febe8d24db2d2462b/backend/servidor.pl#L17-L32).
La persistencia usa una instantánea de Prolog, no un motor SQL. Linux es el entorno
de ejecución documentado; no implica experiencia profesional de administración.

Se renderizaron el [HTML](https://github.com/Manchax17/PamplonaConecta/blob/43b4bda747bacd223966986febe8d24db2d2462b/frontend/index.html#L7-L41)
y los [estilos](https://github.com/Manchax17/PamplonaConecta/blob/43b4bda747bacd223966986febe8d24db2d2462b/frontend/estilos.css)
sin cambios en Chrome 156, a 1080 × 650 px, con perfil temporal nuevo. Se sirvieron
solo esos dos archivos por interceptación local, sin red ni ejecución de scripts.
La portada muestra «Comprobando sesión…» y un aviso de JavaScript. El formulario
está oculto en el HTML. Se descartó la captura en lugar de alterar ese estado.

## TransPamplona (Software1_Buses)

[Base académica para transporte intermunicipal](https://github.com/Manchax17/Software1_Buses/blob/1c6cde3b7ab6930a753df5fd61cf9509b54d65a4/README.md#L1-L5)
con modelos, contratos HTTP y pantallas para viajeros y administración. No es un
sistema operativo de venta de tiquetes ni acredita pagos reales.

- [Python, FastAPI, SQLAlchemy y Alembic](https://github.com/Manchax17/Software1_Buses/blob/1c6cde3b7ab6930a753df5fd61cf9509b54d65a4/backend/pyproject.toml#L9-L15).
- [PostgreSQL 18 con Docker Compose](https://github.com/Manchax17/Software1_Buses/blob/1c6cde3b7ab6930a753df5fd61cf9509b54d65a4/docker-compose.yml#L1-L3) para desarrollo local.
- [React, TypeScript y Vite](https://github.com/Manchax17/Software1_Buses/blob/1c6cde3b7ab6930a753df5fd61cf9509b54d65a4/frontend/package.json#L19-L36).

## Policy Iteration

[Implementación para procesos de decisión de Markov](https://github.com/Manchax17/PolicyIteration/blob/95652fdd394acf2f07f6477da9b167444ca90cf1/README.md#L1-L10).
El [algoritmo en Python con NumPy](https://github.com/Manchax17/PolicyIteration/blob/95652fdd394acf2f07f6477da9b167444ca90cf1/mdp_policy_iteration.py#L1-L94)
alterna evaluación y mejora de la política. La [interfaz de escritorio](https://github.com/Manchax17/PolicyIteration/blob/95652fdd394acf2f07f6477da9b167444ca90cf1/app_gui.py#L1-L5)
usa CustomTkinter. Los archivos están en la raíz de esta revisión, no en el
subdirectorio `PARCIAL/` que menciona el README.

## Recursos que debe facilitar el propietario

Se necesitan capturas autorizadas de la versión indicada o con su revisión de
origen, sin datos de usuarios, credenciales, fotos ni información personal.
No se ejecutaron las aplicaciones ni se inició sesión. Las páginas de entrada de
[GroundSafe](https://github.com/Manchax17/ElectronicCircuits1_NumericAlgorithmsForEngineering/blob/11b58b207ef0557300d82c663e574ccf2c4f0c92/frontend/index.html#L6-L10)
y [TransPamplona](https://github.com/Manchax17/Software1_Buses/blob/1c6cde3b7ab6930a753df5fd61cf9509b54d65a4/frontend/index.html#L12-L16)
solo montan la interfaz mediante JavaScript. Las imágenes sueltas de una portada
no prueban cómo se ve la aplicación.

| Proyecto | Captura solicitada |
| --- | --- |
| GroundSafe Analytics | Vista propia de simulación de la malla 3 × 3, con la configuración visible. |
| Pamplona Conecta | Formulario de acceso ya visible, con campos vacíos y sin autocompletado. |
| TransPamplona | Buscador de viajes del Portal Viajero antes de introducir datos. |
| Policy Iteration | Ventana de escritorio con el modelo de ejemplo y su traza de evaluación. |

Para añadir responsabilidades o resultados se necesita confirmar el aporte
individual y aportar la evidencia correspondiente. Estas imágenes de proyectos
no sustituyen las capturas de revisión del portafolio integrado.
