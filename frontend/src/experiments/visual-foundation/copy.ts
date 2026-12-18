export type ExperimentLang = 'es' | 'en';

export const experimentCopy = {
	es: {
		locale: 'es',
		metaTitle: 'F02-A · Fundamentos visuales · Manchax17',
		metaDescription:
			'Prototipo experimental de dirección visual del portafolio de Diego Alejandro Contreras (Manchax17).',
		skip: 'Saltar al contenido',
		noscript:
			'JavaScript está desactivado. Se aplica el tema del sistema y el selector de tema no está disponible.',
		navLabel: 'Navegación principal',
		nav: {
			home: 'Inicio',
			about: 'Sobre mí',
			projects: 'Proyectos',
			technologies: 'Tecnologías',
			community: 'Comunidad',
		},
		themeLabel: 'Tema',
		themeSystem: 'Sistema',
		themeLight: 'Claro',
		themeDark: 'Oscuro',
		langLabel: 'Idioma',
		contact: 'Contacto',
		railLabel: 'Secciones de la portada',
		rail: ['Portada', 'Sobre mí', 'Proyectos', 'Tecnologías', 'Comunidad'],
		eyebrow: 'Hola, soy',
		nameFirst: 'Diego Alejandro',
		nameLast: 'Contreras.',
		alias: '@Manchax17',
		role: 'Fullstack Developer',
		lede:
			'Desarrollador fullstack. Construyo software, exploro arquitecturas y diseño experiencias interactivas con criterio editorial.',
		explore: 'Explorar proyectos',
		about: 'Sobre mí',
		socialLabel: 'Enlaces profesionales',
		github: 'GitHub',
		linkedin: 'LinkedIn',
		prototype: 'F02-A · Prototipo visual',
		heroNote: 'Composición experimental. No es el producto definitivo.',
		sceneLabel:
			'Escritorio ilustrado con monitor, terminal narrativa, planta y paisaje nocturno.',
		componentsLink: 'Abrir superficie de componentes',
		backToHero: 'Volver al Hero experimental',
		lab: {
			eyebrow: 'Superficie de evaluación',
			title: 'Fundamentos visuales',
			intro:
				'Muestras internas para comparar tipografía, jerarquía, color, superficies, foco y comportamiento responsive. No es el Design System definitivo de F03.',
			typeTitle: 'Tipografía',
			typeIntro:
				'Dos direcciones editoriales con fuentes del sistema, sin descargar familias externas. La elección final queda para F03.',
			typeSans: 'Sans editorial',
			typeSansNote: 'Sistema · títulos de alto impacto',
			typeSerif: 'Serif editorial',
			typeSerifNote: 'Sistema · lectura y acentos narrativos',
			typeDisplay: 'La ingeniería también se lee.',
			typeHeading: 'Jerarquía de sección',
			typeBody:
				'El texto principal debe sostener la lectura durante párrafos largos. Una composición clara, un ritmo amplio y un contraste controlado importan más que el efecto visual.',
			typeMono: 'manchax17@portfolio:~ $ whoami',
			buttonsTitle: 'Botones',
			buttonsIntro:
				'Estados normal, hover, foco y deshabilitado. El foco no depende solo del color y conserva un anillo visible.',
			primary: 'Primario',
			secondary: 'Secundario',
			ghost: 'Terciario',
			disabled: 'Deshabilitado',
			iconButton: 'Icono con nombre accesible',
			linksTitle: 'Enlaces',
			linksIntro:
				'Enlaces internos, externos y dentro de texto. Los externos se identifican con un indicador visual y texto accesible.',
			inlineLink: 'Enlace dentro de un párrafo',
			externalLink: 'Enlace externo',
			surfacesTitle: 'Superficies',
			surfacesIntro:
				'Tres niveles de elevación por tono y borde, sin glow ni glassmorphism.',
			surfaceBase: 'Superficie base',
			surfaceBaseText: 'Contenedor de contenido y páginas de libro.',
			surfaceElevated: 'Superficie elevada',
			surfaceElevatedText: 'Diálogos, ventanas y elementos enfocados.',
			surfaceInset: 'Superficie sutil',
			surfaceInsetText: 'Metadatos, campos y separadores.',
			bordersTitle: 'Bordes y foco',
			bordersIntro:
				'El borde decorativo y el borde interactivo no comparten el mismo valor. El foco usa un anillo de 2 px con separación.',
			borderDecorative: 'Borde decorativo',
			borderInteractive: 'Borde interactivo',
			focusDemo: 'Botón para probar el foco',
			spacingTitle: 'Espaciados',
			spacingIntro: 'Escala base de 4 px usada en esta composición.',
			backgroundsTitle: 'Fondos ambientales',
			backgroundsIntro:
				'Atmósfera pastel estática, con retícula y paisaje. Sin partículas ni animación continua en esta entrega.',
			backgroundAmbient: 'Ambiente con retícula',
			backgroundLandscape: 'Paisaje de cierre',
			themesTitle: 'Comparación de temas',
			themesIntro:
				'El mismo componente en claro y oscuro. Cambian superficies y luminosidad; no la jerarquía ni la identidad.',
			light: 'Claro',
			dark: 'Oscuro',
			i18nTitle: 'Internacionalización',
			i18nIntro:
				'La composición admite español e inglés. Esta comparación usa contenido estático; la estrategia definitiva se decidirá con Astro en F03/F09.',
			spanish: 'Español',
			english: 'English',
			spanishExplore: 'Explorar proyectos',
			englishExplore: 'Explore projects',
			surfaceLabel: 'Superficie',
			longCopy:
				'Una descripción profesional breve debe seguir siendo clara cuando el texto crece. El diseño reserva espacio y permite que los encabezados y botones se adapten sin romper la jerarquía.',
			shortCopy:
				'A concise professional description should remain clear when text grows. The layout reserves space and lets headings and buttons adapt without breaking hierarchy.',
			a11yTitle: 'Accesibilidad',
			a11yIntro:
				'Comprobaciones visuales incluidas en el prototipo. Las pruebas reales se registran en el informe F02-A.',
			a11yItems: [
				'Enlace para saltar al contenido.',
				'Foco visible en controles y enlaces.',
				'Semántica de encabezados y regiones.',
				'Navegación por teclado sin trampas.',
				'Movimiento reducido respetado.',
				'Objetivos táctiles principales de 44 px; enlaces de idioma con 24 px mínimos.',
			],
		},
		footer: {
			tagline: 'Portafolio de Ingeniería de Sistemas',
			navTitle: 'Navegación',
			moreTitle: 'Más',
			connectTitle: 'Conecta',
			contactNote:
				'El canal seguro de contacto se definirá en una fase posterior. Este prototipo no expone ningún email.',
		},
	},
	en: {
		locale: 'en',
		metaTitle: 'F02-A · Visual Foundation · Manchax17',
		metaDescription:
			'Experimental visual direction prototype for Diego Alejandro Contreras (Manchax17).',
		skip: 'Skip to content',
		noscript:
			'JavaScript is disabled. The system theme is applied and the theme selector is unavailable.',
		navLabel: 'Main navigation',
		nav: {
			home: 'Home',
			about: 'About',
			projects: 'Projects',
			technologies: 'Technologies',
			community: 'Community',
		},
		themeLabel: 'Theme',
		themeSystem: 'System',
		themeLight: 'Light',
		themeDark: 'Dark',
		langLabel: 'Language',
		contact: 'Contact',
		railLabel: 'Home sections',
		rail: ['Home', 'About', 'Projects', 'Technologies', 'Community'],
		eyebrow: 'Hi, I am',
		nameFirst: 'Diego Alejandro',
		nameLast: 'Contreras.',
		alias: '@Manchax17',
		role: 'Fullstack Developer',
		lede:
			'Fullstack developer. I build software, explore architectures and design interactive experiences with an editorial eye.',
		explore: 'Explore projects',
		about: 'About me',
		socialLabel: 'Professional links',
		github: 'GitHub',
		linkedin: 'LinkedIn',
		prototype: 'F02-A · Visual prototype',
		heroNote: 'Experimental composition. Not the final product.',
		sceneLabel:
			'Illustrated desk with a monitor, narrative terminal, plant and night landscape.',
		componentsLink: 'Open component surface',
		backToHero: 'Back to the experimental hero',
		lab: {
			eyebrow: 'Evaluation surface',
			title: 'Visual foundations',
			intro:
				'Internal samples to compare typography, hierarchy, color, surfaces, focus and responsive behaviour. This is not the final F03 Design System.',
			typeTitle: 'Typography',
			typeIntro:
				'Two editorial directions using system fonts, without downloading external families. The final choice belongs to F03.',
			typeSans: 'Editorial sans',
			typeSansNote: 'System · high-impact headings',
			typeSerif: 'Editorial serif',
			typeSerifNote: 'System · reading and narrative accents',
			typeDisplay: 'Engineering can be read, too.',
			typeHeading: 'Section hierarchy',
			typeBody:
				'Primary text must support reading across long paragraphs. A clear composition, generous rhythm and controlled contrast matter more than the visual effect.',
			typeMono: 'manchax17@portfolio:~ $ whoami',
			buttonsTitle: 'Buttons',
			buttonsIntro:
				'Normal, hover, focus and disabled states. Focus does not rely on color alone and keeps a visible ring.',
			primary: 'Primary',
			secondary: 'Secondary',
			ghost: 'Tertiary',
			disabled: 'Disabled',
			iconButton: 'Icon button with accessible name',
			linksTitle: 'Links',
			linksIntro:
				'Internal, external and in-text links. External links are identified with a visual indicator and accessible text.',
			inlineLink: 'Link inside a paragraph',
			externalLink: 'External link',
			surfacesTitle: 'Surfaces',
			surfacesIntro:
				'Three elevation levels through tone and border, without glow or glassmorphism.',
			surfaceBase: 'Base surface',
			surfaceBaseText: 'Content container and book pages.',
			surfaceElevated: 'Elevated surface',
			surfaceElevatedText: 'Dialogs, windows and focused elements.',
			surfaceInset: 'Subtle surface',
			surfaceInsetText: 'Metadata, fields and separators.',
			bordersTitle: 'Borders and focus',
			bordersIntro:
				'Decorative and interactive borders do not share the same value. Focus uses a 2 px ring with offset.',
			borderDecorative: 'Decorative border',
			borderInteractive: 'Interactive border',
			focusDemo: 'Button to test focus',
			spacingTitle: 'Spacing',
			spacingIntro: '4 px base scale used in this composition.',
			backgroundsTitle: 'Ambient backgrounds',
			backgroundsIntro:
				'Static pastel atmosphere with a grid and landscape. No particles or continuous animation in this delivery.',
			backgroundAmbient: 'Ambient with grid',
			backgroundLandscape: 'Closing landscape',
			themesTitle: 'Theme comparison',
			themesIntro:
				'The same component in light and dark. Surfaces and luminosity change; hierarchy and identity do not.',
			light: 'Light',
			dark: 'Dark',
			i18nTitle: 'Internationalization',
			i18nIntro:
				'The composition supports Spanish and English. This comparison uses static content; the final Astro strategy will be decided in F03/F09.',
			spanish: 'Español',
			english: 'English',
			spanishExplore: 'Explorar proyectos',
			englishExplore: 'Explore projects',
			surfaceLabel: 'Surface',
			longCopy:
				'Una descripción profesional breve debe seguir siendo clara cuando el texto crece. El diseño reserva espacio y permite que los encabezados y botones se adapten sin romper la jerarquía.',
			shortCopy:
				'A concise professional description should remain clear when text grows. The layout reserves space and lets headings and buttons adapt without breaking hierarchy.',
			a11yTitle: 'Accessibility',
			a11yIntro:
				'Visual checks included in the prototype. Real tests are recorded in the F02-A report.',
			a11yItems: [
				'Skip-to-content link.',
				'Visible focus on controls and links.',
				'Heading and landmark semantics.',
				'Keyboard navigation without traps.',
				'Reduced motion respected.',
				'Primary touch targets of 44 px; language links with a 24 px minimum.',
			],
		},
		footer: {
			tagline: 'Systems Engineering Portfolio',
			navTitle: 'Navigation',
			moreTitle: 'More',
			connectTitle: 'Connect',
			contactNote:
				'The secure contact channel will be defined in a later phase. This prototype does not expose any email.',
		},
	},
} as const;

export function getExperimentCopy(lang: ExperimentLang) {
	return experimentCopy[lang];
}
