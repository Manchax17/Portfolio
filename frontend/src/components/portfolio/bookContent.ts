// Evidence, revisions and image provenance: docs/01-ux-design/F02R_PROJECT_SOURCES.md.
type Language = 'es' | 'en';

export function getBooks(lang: Language) {
	const text = (es: string, en: string) => lang === 'es' ? es : en;
	const source = (repo: string, revision: string) => `https://github.com/Manchax17/${repo}/blob/${revision}/`;
	const ground = source('ElectronicCircuits1_NumericAlgorithmsForEngineering', '11b58b207ef0557300d82c663e574ccf2c4f0c92');
	const social = source('PamplonaConecta', '43b4bda747bacd223966986febe8d24db2d2462b');
	const buses = source('Software1_Buses', '1c6cde3b7ab6930a753df5fd61cf9509b54d65a4');
	const policy = source('PolicyIteration', '95652fdd394acf2f07f6477da9b167444ca90cf1');

	const projects = [
		{
			slug: 'groundsafe-analytics', order: 10, title: 'GroundSafe Analytics',
			summary: text('Analiza mallas de puesta a tierra con métodos iterativos y compara el análisis nodal con otras simulaciones.',
				'Analyses grounding grids using iterative methods and compares the nodal analysis with other simulations.'),
			stack: ['Python', 'FastAPI', 'React', 'TypeScript'],
			readme: ground + 'README.md',
			detail: text('Validación', 'Validation'), href: ground + 'frontend/src/views/Validacion/Validacion.tsx#L333-L351',
			image: {
				src: '/projects/groundsafe-tinkercad.webp', width: 832, height: 532,
				alt: text('Malla de resistencias en una placa de prueba conectada a una fuente y a un multímetro virtual en Tinkercad.',
					'Resistor grid on a breadboard connected to a power supply and a virtual multimeter in Tinkercad.'),
				caption: text('Malla 3 × 3 en Tinkercad · Simulación de referencia', '3 × 3 grid in Tinkercad · Reference simulation'),
			},
		},
		{
			slug: 'pamplona-conecta', order: 20, title: 'Pamplona Conecta',
			summary: text('Red social para buscar personas, crear perfiles y enviar mensajes. Un servidor Prolog entrega tanto la página como la API.',
				'A social network for finding people, creating profiles and sending messages. One Prolog server serves both the site and the API.'),
			stack: ['SWI-Prolog', 'HTML', 'CSS', 'Linux'],
			readme: social + 'README.md',
			detail: text('Servidor', 'Server'), href: social + 'backend/servidor.pl#L17-L32',
			diagram: {
				title: text('Servicio y persistencia', 'Service and persistence'),
				steps: [['HTTP', 'HTML + API'], ['SWI-Prolog', 'servidor.pl'], [text('Datos', 'Data'), text('Instantánea Prolog', 'Prolog snapshot')]],
			},
		},
		{
			slug: 'transpamplona', order: 30, title: 'TransPamplona',
			summary: text('Proyecto académico de transporte intermunicipal. Define modelos, contratos HTTP y vistas para viajeros y administración.',
				'An academic intercity transport project with data models, HTTP contracts and views for travellers and administrators.'),
			stack: ['React', 'FastAPI', 'PostgreSQL'],
			readme: buses + 'README.md',
			detail: text('Dependencias', 'Dependencies'), href: buses + 'backend/pyproject.toml#L9-L15',
			diagram: {
				title: text('Arquitectura local', 'Local architecture'),
				steps: [[text('Interfaz', 'Interface'), 'React + TypeScript'], ['API', 'FastAPI + SQLAlchemy'], ['Docker Compose', 'PostgreSQL 18']],
			},
		},
		{
			slug: 'policy-iteration', order: 40, title: 'Policy Iteration',
			summary: text('Resuelve procesos de decisión de Markov. Alterna la evaluación y la mejora de una política en una aplicación de escritorio.',
				'Solves Markov decision processes. A desktop application alternates between evaluating and improving a policy.'),
			stack: ['Python', 'NumPy', 'CustomTkinter'],
			readme: policy + 'README.md',
			detail: text('Algoritmo', 'Algorithm'), href: policy + 'mdp_policy_iteration.py#L1-L94',
			diagram: {
				title: text('Iteración de políticas', 'Policy iteration'),
				steps: [['π', text('Política actual', 'Current policy')], ['V(π)', text('Evaluación', 'Evaluation')], ['π′', text('Mejora', 'Improvement')]],
			},
		},
	] as const;

	function example(slug: typeof projects[number]['slug'], description: string) {
		const project = projects.find(item => item.slug === slug)!;
		return { title: project.title, href: `#bk-projects-${slug}`, description };
	}

	const categories = [
		{
			slug: 'languages', title: text('Lenguajes', 'Languages'),
			summary: text('Cálculo numérico, interfaces para la web y programación lógica.', 'Numerical computing, web interfaces and logic programming.'),
			tools: ['Python', 'TypeScript', 'Prolog'],
			examples: [
				example('groundsafe-analytics', text('Python y TypeScript', 'Python and TypeScript')),
				example('pamplona-conecta', text('Servidor en Prolog', 'Prolog server')),
				example('policy-iteration', text('Algoritmo en Python', 'Python algorithm')),
			],
		},
		{
			slug: 'frameworks', title: text('Frameworks y bibliotecas', 'Frameworks and libraries'),
			summary: text('La API de cálculo y la interfaz web se construyen por separado.', 'The computation API and the web interface are built separately.'),
			tools: ['FastAPI', 'React', 'NumPy'],
			examples: [
				example('groundsafe-analytics', 'FastAPI + React'),
				example('transpamplona', 'FastAPI + React'),
				example('policy-iteration', text('Cálculo con NumPy', 'Computation with NumPy')),
			],
		},
		{
			slug: 'databases', title: text('Bases de datos', 'Databases'),
			summary: text('Del modelo de Python a las tablas de una base relacional.', 'From the Python model to tables in a relational database.'),
			tools: ['PostgreSQL', 'SQLAlchemy'],
			examples: [example('transpamplona', text('PostgreSQL 18 en desarrollo local y SQLAlchemy en el backend.', 'PostgreSQL 18 for local development and SQLAlchemy in the backend.'))],
		},
		{
			slug: 'infrastructure', title: text('Infraestructura', 'Infrastructure'),
			summary: text('La configuración local de la base de datos se describe junto al código.', 'The local database configuration lives alongside the code.'),
			tools: ['Docker Compose'],
			examples: [example('transpamplona', text('Docker Compose define el servicio de PostgreSQL para desarrollo.', 'Docker Compose defines the PostgreSQL development service.'))],
		},
		{
			slug: 'tools', title: text('Herramientas', 'Tools'),
			summary: text('Construcción del frontend y migraciones del modelo de datos.', 'Frontend builds and data model migrations.'),
			tools: ['Vite', 'Alembic'],
			examples: [
				example('groundsafe-analytics', text('Vite para React y TypeScript', 'Vite for React and TypeScript')),
				example('transpamplona', text('Vite para la interfaz y Alembic para las migraciones.', 'Vite for the interface and Alembic for migrations.')),
			],
		},
		{
			slug: 'operating-systems', title: text('Sistemas operativos', 'Operating systems'),
			summary: text('El entorno de ejecución de una aplicación web escrita en Prolog.', 'The runtime environment for a web application written in Prolog.'),
			tools: ['Linux'],
			examples: [example('pamplona-conecta', text('El proyecto documenta cómo ejecutar el servidor SWI-Prolog en Linux.', 'The project documents running the SWI-Prolog server on Linux.'))],
		},
		{
			slug: 'engineering', title: text('Ingeniería', 'Engineering'),
			summary: text('Simulación de circuitos y análisis nodal de mallas resistivas.', 'Circuit simulation and nodal analysis of resistor grids.'),
			tools: ['Tinkercad'],
			examples: [example('groundsafe-analytics', text('La malla de Tinkercad sirve como referencia para comparar simulaciones.', 'The Tinkercad grid provides a reference for comparing simulations.'))],
		},
	];

	return {
		books: [
			{
				key: 'projects', id: 'proyectos', number: '03', label: text('Proyectos', 'Projects'),
				title: text('Proyectos destacados', 'Featured projects'),
				intro: text('Del análisis de circuitos a las redes sociales: explora el problema y el código de cada proyecto.',
					'From circuit analysis to social networks, explore the problem and the code behind each project.'),
				index: text('Todos los proyectos', 'All projects'),
				pages: [...projects].sort((a, b) => a.order - b.order),
			},
			{
				key: 'technologies', id: 'tecnologias', number: '04', label: text('Tecnologías', 'Technologies'),
				title: text('Mi stack y herramientas', 'My stack and tools'),
				intro: text('Lenguajes y herramientas en contexto, con enlaces a los proyectos que los utilizan.',
					'Languages and tools in context, with links to the projects that use them.'),
				index: text('Todas las categorías', 'All categories'),
				pages: categories,
			},
		],
		project: text('Proyecto', 'Project'),
		related: text('En proyectos', 'In practice'),
		diagram: text('Esquema', 'Diagram'),
		prev: text('Anterior', 'Previous'), next: text('Siguiente', 'Next'),
		keys: text('Usa las flechas izquierda y derecha, Inicio o Fin.', 'Use the left and right arrows, Home or End.'),
	};
}
