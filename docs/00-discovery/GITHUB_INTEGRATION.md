# Integración con GitHub

## 1. Objetivo

Generar de forma programática recursos SVG para el perfil de GitHub
(`Manchax17/Manchax17`) a partir de los mismos datos profesionales y tokens de
diseño del portafolio, manteniendo coherencia visual, reproducibilidad y
permisos mínimos. Las variantes claro/oscuro deben reflejar la dirección pastel
confirmada en ADR-0014; el contenido del README de perfil es preliminar y
requiere aprobación del propietario antes de publicarse.

> **Fase 00 no modifica el repositorio de perfil ni crea workflows.** Esta
> integración se implementa en F15 (generador) y F16 (automatización).

## 2. Repositorios

| Repositorio | Rol |
| --- | --- |
| `Manchax17/Portfolio` | Proyecto principal: sitio, backend, contenido, generador, workflows |
| `Manchax17/Manchax17` | Repositorio de perfil; consumidor de SVG generados |

El repositorio de perfil conserva su función. No se asume que su rama principal
sea `main` sin verificarlo en F16.

## 3. Fuente de datos compartida

- El contenido profesional (perfil, proyectos, tecnologías, experiencia) y los
  design tokens son la única fuente de verdad.
- El generador **no** mantiene listas duplicadas de tecnologías o proyectos.
- Los datos deben estar validados antes de generar.
- Los tokens de color/tipografía se exportan en un formato consumible por Node
  (por ejemplo, JSON generado desde la fuente de tokens) para evitar valores
  duplicados entre CSS y SVG.

Flujo:

```mermaid
flowchart LR
    content["content/ + design tokens"]
    validate["Validación de esquema"]
    generator["Generador SVG (Node/TS)"]
    light["SVG claro"]
    dark["SVG oscuro"]
    snapshots["Pruebas snapshot / determinismo"]
    actions["GitHub Actions"]
    profile["Manchax17/Manchax17"]

    content --> validate
    validate --> generator
    generator --> light
    generator --> dark
    light --> snapshots
    dark --> snapshots
    snapshots --> actions
    actions -->|"Commit/PR con permisos mínimos"| profile
```

## 4. Recursos SVG previstos

| Recurso | Prioridad | Contenido |
| --- | --- | --- |
| Banner profesional | Must (F15) | Nombre, rol, propuesta breve |
| Presentación | Should | Resumen y enlaces |
| Tecnologías | Should | Categorías y tecnologías con evidencia |
| Proyectos destacados | Should | Proyectos ordenados por relevancia |
| Estadísticas verificables | Could | Solo datos obtenidos de fuentes autorizadas |
| Diagramas | Could | Arquitectura o flujos reales |
| Variantes claro/oscuro | Must | Ambos temas para cada recurso publicado |

### 4.1. Reglas de contenido

- No inventar métricas, contribuciones, lenguajes ni estadísticas.
- Si se usan estadísticas de GitHub, obtenerlas de la API con autorización y
  mostrar fecha de actualización.
- Si la API falla o no hay token, omitir el dato; no rellenar con valores falsos.
- Los enlaces deben ser reales y verificables.
- No incluir datos personales sensibles.

### 4.2. Restricciones de GitHub

- GitHub renderiza SVG en un contexto restringido: sin JavaScript, sin recursos
  externos, sin fuentes remotas.
- Usar fuentes del sistema con fallbacks o convertir texto a trazados si se
  necesita consistencia (evaluar peso y accesibilidad).
- Animaciones SVG (SMIL/CSS) limitadas; no depender de ellas para comunicar
  información.
- GitHub no permite controlar `prefers-reduced-motion` dentro del SVG de forma
  fiable; ofrecer variante estática o animación mínima y no esencial.
- Usar `<picture>` con `prefers-color-scheme` para servir variante clara/oscura.
- Incluir texto alternativo en el Markdown que referencia el SVG.
- Evitar SVG gigantes; optimizar con SVGO y presupuesto de tamaño.

## 5. Generador

- Implementado en Node.js/TypeScript dentro del monorepo (ubicación a decidir
  en F15, por ejemplo `tools/svg-generator/` o script del frontend).
- Sin framework de renderizado pesado salvo justificación.
- Plantillas SVG deterministas; sin timestamps volátiles ni aleatoriedad.
- Orden estable de proyectos/tecnologías.
- Redondeo numérico fijo para evitar diffs.
- Salida en un directorio versionado o artefacto de build (a decidir).
- Pruebas:
  - Validación XML/SVG.
  - Snapshot por recurso y tema.
  - Comprobación de que no hay recursos externos.
  - Comprobación de tamaño.
  - Comprobación de que los datos provienen de la fuente central.

## 6. Automatización con GitHub Actions (F16)

### 6.1. Disparadores

- `workflow_dispatch` manual.
- `schedule` (por ejemplo semanal) para estadísticas si se usan.
- `push` a la rama principal cuando cambie contenido/tokens/generador.

### 6.2. Pasos

1. Checkout del repositorio principal.
2. Configurar Node fijado.
3. Instalar dependencias con `npm ci`.
4. Validar contenido y generar SVG.
5. Ejecutar pruebas de determinismo y tamaño.
6. Si hay cambios, abrir PR o commit al repositorio de perfil según decisión.

### 6.3. Permisos y secretos

- `permissions: contents: read` por defecto en el workflow.
- Acceso de escritura al repositorio de perfil mediante:
  - **Preferido:** GitHub App instalada solo en `Manchax17/Manchax17` con
    permiso `Contents: write`.
  - **Alternativa:** fine-grained PAT limitado a ese repositorio y permiso de
    contenido.
- Guardar credenciales en GitHub Actions Secrets/Environments, nunca en el
  código.
- No imprimir tokens; enmascarar secretos.
- Proteger la rama del perfil y revisar cambios antes de publicar (si se usa
  PR).
- Pinear actions por SHA y revisar actualizaciones.

### 6.4. Límites de API

- GitHub API autenticada: límite típico de 5.000 requests/hora; verificar el
  límite real y usar caché/ETag.
- No consultar la API en cada request del sitio.
- Si se supera el límite o falla la API, el workflow debe fallar de forma segura
  sin publicar datos parciales.
- Respetar la licencia y condiciones de la API.

## 7. Seguridad

- Sin secretos en SVG, logs o commits.
- Sin HTML/JS no confiable dentro del SVG.
- Validar y escapar textos provenientes de datos.
- Sin URLs `javascript:` ni recursos remotos.
- Revisar dependencias del generador.
- El workflow principal no tiene permisos de escritura sobre el repositorio
  principal salvo los necesarios.
- No permitir que un PR externo ejecute el paso de publicación con secretos.

## 8. Reproducibilidad y mantenimiento

- Versiones fijadas (Node, dependencias, actions).
- Misma entrada → mismo SVG.
- Tests que fallen ante cambios inesperados.
- Documentar cómo regenerar localmente.
- No editar SVG generados a mano.
- Revisar diseño cuando cambien los tokens.

## 9. Fases

| Fase | Entregable | Criterio de salida |
| --- | --- | --- |
| F15 | Generador y variantes claro/oscuro | SVG válidos, deterministas, derivados de la fuente central |
| F16 | GitHub Actions y publicación en perfil | Workflow con permisos mínimos, ejecución manual/programada y logs sin secretos |

## 10. Criterios de aceptación

- [ ] Los SVG se generan desde la fuente central, sin listas duplicadas.
- [ ] Existen variantes clara y oscura.
- [ ] La salida es determinista (dos ejecuciones sin cambios = sin diff).
- [ ] No hay JavaScript ni recursos externos en los SVG.
- [ ] Los SVG tienen tamaño razonable y texto alternativo en el README.
- [ ] No se publican métricas no verificables.
- [ ] Los permisos del workflow son mínimos y los secretos están protegidos.
- [ ] El repositorio de perfil no se modifica en Fase 00.
- [ ] Errores de API/validación no publican resultados parciales.

## 11. Decisiones pendientes

- Ubicación del generador y lenguaje final (Node/TS vs script Java).
- Conjunto final de recursos SVG.
- Uso o no de estadísticas de GitHub y qué métricas.
- Publicación directa vs pull request en el repositorio de perfil.
- GitHub App vs fine-grained PAT.
- Frecuencia del workflow.
- Animaciones permitidas en SVG.
- Estrategia de fuentes (sistema vs trazados).
