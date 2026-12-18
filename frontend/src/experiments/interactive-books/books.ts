import type { ExperimentLang } from '../visual-foundation/copy';

/**
 * Experimental book content (F02-C / P-04).
 * Projects and technologies are PROVISIONAL placeholders: no real projects,
 * metrics or captures exist yet. Real, owner-approved content arrives in F09.
 */
export interface ProjectSpread {
	id: string;
	order: number;
	kicker: string;
	title: string;
	summary: string;
	problem: string;
	tech: string[];
	techNote: string;
	links: { label: string; href: string }[];
	visualTitle: string;
	visualCaption: string;
}

export interface TechCategory {
	id: string;
	order: number;
	name: string;
	description: string;
	itemsNote: string;
	projectsNote: string;
}

export interface BooksCopy {
	metaTitle: string;
	metaDescription: string;
	badge: string;
	introKicker: string;
	introTitle: string;
	introText: string;
	backToImmersive: string;
	books: {
		projects: {
			kicker: string;
			title: string;
			intro: string;
			problemLabel: string;
			techLabel: string;
			linksLabel: string;
			visualPending: string;
			spreads: ProjectSpread[];
		};
		technologies: {
			kicker: string;
			title: string;
			intro: string;
			categoryLabel: string;
			spreads: TechCategory[];
		};
	};
	controls: {
		prev: string;
		next: string;
		indexLabel: string;
		positionLabel: (current: number, total: number) => string;
		keyboardHint: string;
	};
}

const GITHUB = 'https://github.com/Manchax17';

export const booksCopy: Record<ExperimentLang, BooksCopy> = {
	es: {
		metaTitle: 'F02-C · Libros interactivos · Manchax17',
		metaDescription:
			'Prototipo experimental F02-C: Project Book y Technology Book del portafolio de Manchax17.',
		badge: 'F02-C · Prototipo de libros',
		introKicker: 'Colecciones interactivas',
		introTitle: 'Dos libros, un mismo motor.',
		introText:
			'El Project Book y el Technology Book comparten navegación, teclado, deep links y transición de página. El contenido es provisional y está identificado como tal: los proyectos y tecnologías reales se documentan con evidencia en F09.',
		backToImmersive: 'Volver a la experiencia inmersiva (F02-B)',
		books: {
			projects: {
				kicker: 'Project Book',
				title: 'Proyectos',
				intro: 'Doble página en escritorio: ficha editorial a la izquierda, evidencia visual a la derecha.',
				problemLabel: 'Problema que resuelve',
				techLabel: 'Tecnologías',
				linksLabel: 'Enlaces',
				visualPending: 'Captura real pendiente (F09)',
				spreads: [1, 2, 3, 4].map((n) => ({
					id: `proyecto-${n}`,
					order: n,
					kicker: `Proyecto 0${n} · provisional`,
					title: `Proyecto 0${n} — maqueta editorial`,
					summary:
						'Espacio experimental para validar la composición del libro. Este texto no describe un proyecto real.',
					problem:
						'Se sustituirá por el problema real que el proyecto resuelva, con decisiones técnicas verificables.',
					tech: ['Por documentar'],
					techNote: 'Tecnologías reales con evidencia: F09.',
					links: [{ label: 'GitHub (perfil confirmado)', href: GITHUB }],
					visualTitle: `Vista del proyecto 0${n}`,
					visualCaption: 'Captura real pendiente de F09. No se muestra ninguna aplicación inventada.',
				})),
			},
			technologies: {
				kicker: 'Technology Book',
				title: 'Tecnologías',
				intro:
					'Categorías reordenables enlazables a proyectos reales. Sin barras de progreso ni porcentajes de dominio.',
				categoryLabel: 'Categoría',
				spreads: [
					['lenguajes', 'Lenguajes de programación', 'Lenguajes evidenciados en proyectos reales, con enlaces a cada caso.'],
					['frameworks', 'Frameworks y bibliotecas', 'Frameworks y librerías usadas en proyectos documentados.'],
					['bases-de-datos', 'Bases de datos', 'Motores de datos y modelos usados con evidencia.'],
					['arquitectura', 'Arquitectura de software', 'Patrones y decisiones de arquitectura documentadas por proyecto.'],
					['infraestructura', 'Infraestructura y despliegue', 'Despliegue y operación evidenciados en proyectos reales.'],
					['herramientas', 'Herramientas de desarrollo', 'Herramientas de trabajo verificables en el flujo de cada proyecto.'],
					['sistemas', 'Sistemas operativos', 'Entornos de trabajo y despliegue utilizados.'],
					['calidad', 'Pruebas y calidad de software', 'Pruebas, CI y criterios de calidad aplicados con evidencia.'],
				].map(([id, name, description], i) => ({
					id,
					order: i + 1,
					name,
					description,
					itemsNote: 'Tecnologías concretas por documentar en F09, enlazadas a proyectos reales.',
					projectsNote: 'Proyectos relacionados: se enlazarán desde el Project Book cuando exista contenido aprobado (F09).',
				})),
			},
		},
		controls: {
			prev: 'Anterior',
			next: 'Siguiente',
			indexLabel: 'Índice del libro',
			positionLabel: (c, t) => `Página ${c} de ${t}`,
			keyboardHint: 'Usa ← →, Inicio y Fin dentro del libro, o los botones.',
		},
	},
	en: {
		metaTitle: 'F02-C · Interactive books · Manchax17',
		metaDescription: 'Experimental F02-C prototype: Project Book and Technology Book of the Manchax17 portfolio.',
		badge: 'F02-C · Books prototype',
		introKicker: 'Interactive collections',
		introTitle: 'Two books, one engine.',
		introText:
			'The Project Book and the Technology Book share navigation, keyboard support, deep links and page transitions. Content is provisional and labelled as such: real projects and technologies are documented with evidence in F09.',
		backToImmersive: 'Back to the immersive experience (F02-B)',
		books: {
			projects: {
				kicker: 'Project Book',
				title: 'Projects',
				intro: 'Double page on desktop: editorial sheet on the left, visual evidence on the right.',
				problemLabel: 'Problem it solves',
				techLabel: 'Technologies',
				linksLabel: 'Links',
				visualPending: 'Real screenshot pending (F09)',
				spreads: [1, 2, 3, 4].map((n) => ({
					id: `project-${n}`,
					order: n,
					kicker: `Project 0${n} · provisional`,
					title: `Project 0${n} — editorial mock-up`,
					summary: 'Experimental space to validate the book composition. This text does not describe a real project.',
					problem: 'It will be replaced by the real problem the project solves, with verifiable technical decisions.',
					tech: ['To be documented'],
					techNote: 'Real technologies with evidence: F09.',
					links: [{ label: 'GitHub (confirmed profile)', href: GITHUB }],
					visualTitle: `View of project 0${n}`,
					visualCaption: 'Real screenshot pending from F09. No invented application is shown.',
				})),
			},
			technologies: {
				kicker: 'Technology Book',
				title: 'Technologies',
				intro: 'Reorderable categories linkable to real projects. No progress bars or domain percentages.',
				categoryLabel: 'Category',
				spreads: [
					['languages', 'Programming languages', 'Languages evidenced in real projects, linked to each case.'],
					['frameworks', 'Frameworks and libraries', 'Frameworks and libraries used in documented projects.'],
					['databases', 'Database systems', 'Data engines and models used with evidence.'],
					['architecture', 'Software architecture', 'Patterns and architecture decisions documented per project.'],
					['infrastructure', 'Infrastructure and deployment', 'Deployment and operation evidenced in real projects.'],
					['tooling', 'Development tools', 'Work tools verifiable in each project workflow.'],
					['operating-systems', 'Operating systems', 'Work and deployment environments used.'],
					['quality', 'Testing and software quality', 'Tests, CI and quality criteria applied with evidence.'],
				].map(([id, name, description], i) => ({
					id,
					order: i + 1,
					name,
					description,
					itemsNote: 'Concrete technologies to be documented in F09, linked to real projects.',
					projectsNote: 'Related projects: linked from the Project Book once approved content exists (F09).',
				})),
			},
		},
		controls: {
			prev: 'Previous',
			next: 'Next',
			indexLabel: 'Book index',
			positionLabel: (c, t) => `Page ${c} of ${t}`,
			keyboardHint: 'Use ← →, Home and End inside the book, or the buttons.',
		},
	},
};

export function getBooksCopy(lang: ExperimentLang): BooksCopy {
	return booksCopy[lang];
}
