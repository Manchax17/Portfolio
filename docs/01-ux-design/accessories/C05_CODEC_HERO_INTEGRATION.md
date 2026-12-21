# C05 — Perspectivas independientes del Hero

**Estado:** candidato implementado y verificado automáticamente; pendiente de revisión visual y funcional del propietario. Se continúa en la PR #41, sin fusión automática ni cierre declarado. C04 (audio Codec) permanece planificado.

## Decisión arquitectónica

La propuesta anterior de superponer el Codec sobre el polígono `pn-screen` queda sustituida. `CodecCommunication.astro` y `Workstation.astro` son alternativas hermanas en la región derecha del Hero; el Codec es rectangular y el SVG conserva su monitor y mini-terminal. En móvil la perspectiva seleccionada aparece debajo de la presentación. Sin JavaScript se muestra la ilustración original.

Con JavaScript ambas perspectivas reservan el mismo espacio para evitar saltos al alternar. Esto deja espacio vacío debajo de la ilustración en móvil: es una concesión visual pendiente de revisión del propietario.

## Selector y sesión

El selector local ES/EN queda fuera de ambas perspectivas. Codec es la opción predeterminada con JavaScript; una elección explícita se guarda en `vf-hero-perspective`. `getHeroPerspective`, `applyHeroPerspective` y el evento `heroperspectivechange` son el contrato para una futura integración A05/W08. El reset existente elimina la clave y vuelve al valor predeterminado; `storage` propaga cambios entre pestañas.

Existe una sola instancia de sesión y un único planificador: al ocultar Codec se detiene, conservando línea y caracteres; vuelve a funcionar cuando la perspectiva, el viewport y la pestaña lo permiten. No se inicia una llamada automáticamente. C04 deberá cancelar sonidos pendientes al ocultar y evitar repeticiones al regresar, reutilizando el motor compartido; no se ha implementado audio Codec.

## Evidencia automática del candidato

El parent verificó que el build estático ES/EN en `/tmp/c05-hero-v3.sFPmLkpU/dist` corresponde al código fuente y compiló correctamente. Con ese build, `node frontend/scripts/check-hero-experience-browser.mjs /tmp/c05-hero-v3.sFPmLkpU/dist` dio **28/28** al reproducirlo el parent. Comprueba exclusión, selector, persistencia, reset, foco, temas, móvil, reduced-motion, fallback sin JavaScript y consola, entre otros comportamientos.

- En 1440 y 390 px, ES y EN, las posiciones del selector, región, presentación izquierda y siguiente sección fueron idénticas antes, inmediatamente después y tras el cambio (tolerancia de 2 px). Se observaron pequeñas entradas de layout shift durante la interacción; **no** constituyen una medición de CLS de toda la sesión.
- La instrumentación identifica intervalos del bundle Codec: durante seis alternancias observó como máximo uno activo al estar visible y cero al ocultarse, conservando texto y hablante; se emitió un solo evento de conexión. Dos pestañas reales del mismo perfil sincronizaron elección y reset sin recarga; también se probó el cambio local con almacenamiento denegado.
- Las regresiones de navegador ejecutadas por el agente sobre ese build dieron C01 **10/10**, C02 **12/12** y C03 **15/15**. Pasaron además los checks puros de diálogo, retratos, motor de audio compartido y gestor de ventanas. Esto no verifica audio Codec: C04 no está implementado.

## Capturas y revisión pendiente

Las capturas locales `final-01..08` están en `docs/01-ux-design/evidence/c05-hero-perspectives/`: escritorio claro Codec e ilustración; escritorio oscuro ilustración, Codec y conversación activa; móvil oscuro Codec e ilustración en ES y Codec en EN. **Aún no están aprobadas por el propietario.**

- [ ] Revisión visual y funcional manual del propietario, incluido el espacio reservado en móvil.
- [ ] Validación manual de accesibilidad, contraste, lector de pantalla y uso táctil en dispositivo físico.
- [ ] Escucha real cuando corresponda; no hay audio Codec implementado que validar ahora.
- [ ] Seguimientos de rendimiento y lifecycle en A06/M06.

No se adelanta la reorganización global A05/W08. La documentación histórica de C01 conserva sus comprobaciones originales como contexto, no como requisito vigente.
