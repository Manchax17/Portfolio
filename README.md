# Hola, soy Diego Alejandro Contreras 👋

### Portafolio interactivo de **Manchax17** — desarrollo web fullstack

<!-- TODO (al desplegar): sustituir el placeholder siguiente por la URL pública
     y este comentario por una captura del Hero, p. ej.:
     ![Portafolio Pink Noir](docs/.../hero.png) -->

> 🌐 **Sitio en vivo:** próximamente. Esta página aún no está desplegada;
> la URL pública aparecerá aquí en cuanto se publique:
> `https://<tu-dominio>` _(placeholder)_

---

Esta no es una página de portafolio al uso: es una **experiencia inmersiva en
una sola página** con estética *Pink Noir* (rosa pastel sobre oscuro, tipografía
monoespaciada y sonido de interfaz opcional) pensada para recorrerse como quien
enciende un ordenador personal… con sakuras.

## Qué vas a encontrar

- **Hero con «Codec»** — una pantalla de llamada pixel-art con dos retratos y un
  diálogo por radio-frecuencia: pulsa «Llamar» y observa la conversación.
- **Escritorio virtual** — la sección «Sobre mí» es un sistema operativo en
  miniatura: ventanas movibles, maximizables, minimizables y acoplables a
  media pantalla (*snap*), menú contextual, bandeja del sistema con reloj,
  calendario y volumen, y modos expandido y pantalla completa.
- **Apps jugables** — una terminal de verdad (bueno, simulada: `ls`, `cat`,
  `tree`, `mkdir`, `touch`, `mv`, `cp`, `rm`…), un explorador de archivos, un
  visor/editor Markdown con pestañas, una mascota virtual (Bit) para alimentar
  y un reproductor de discos simulado.
- **Workspace editable** — crea y edita archivos en un sistema de archivos
  virtual 100 % local: los documentos oficiales están protegidos y tus cambios
  se guardan solo en tu navegador.
- **Proyectos y tecnologías** — el recorrido continúa con el libro de proyectos
  y el de tecnologías, la comunidad destacada y el contacto en el pie de página.

Todo bilingüe (ES/EN), con tema claro/oscuro, navegación por teclado,
respeto a `prefers-reduced-motion` y diseño adaptable a móvil.

## Tecnología

| Capa | Tecnología |
| --- | --- |
| Frontend | Astro + TypeScript + CSS (sin frameworks de UI ni librerías de animación) |
| Backend (en planificación) | Java 25 · Spring Boot 4.2.0 · PostgreSQL (foro/comunidad, fase posterior) |
| Build | npm + Maven Wrapper |

La parte visible hoy es el frontend estático; el backend con foro es una fase
posterior y todavía no está implementado.

## Ejecutar en local

```bash
cd frontend
npm ci
npm run dev        # http://localhost:4321
npm run build      # genera el sitio estático en frontend/dist/
npm run preview    # previsualiza el build
```

## Estructura del repositorio

```text
portfolio/
├── frontend/    # El sitio: Astro + TypeScript (Hero, Codec, Escritorio Virtual…)
├── backend/     # API Spring Boot (reservada para la fase de comunidad/foro)
├── docs/        # Producto, arquitectura y decisiones (ADR)
└── mockups/     # Mockups originales del propietario (no modificar)
```

## Estado

- ✅ Frontend implementado (pendiente de revisión y publicación).
- 🌐 Despliegue público: **pendiente** — placeholder arriba hasta publicar.
- 🔜 Foro/comunidad con backend: planificado, no implementado.

## Contacto

- GitHub: [@Manchax17](https://github.com/Manchax17)
- El formulario de contacto vive en el pie de página del sitio; la dirección de
  destino nunca se expone públicamente (ADR-0015).

## Licencia

Pendiente de decisión; aún no hay archivo `LICENSE`.
