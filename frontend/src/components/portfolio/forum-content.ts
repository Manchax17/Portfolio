/* Forum section (Fase Comunidad): presentation of the upcoming forum module.
   Comments below are illustrative examples for the approved layout — the real
   threads arrive with the Spring Boot backend; nothing here is user data. */

export interface ForumComment {
	author: string;
	handle: string;
	initials: string;
	time: string;
	text: string;
	replies: number;
	likes: number;
}

export interface ForumCopy {
	title: string;
	intro: string;
	badge: string;
	viewMore: string;
	viewMoreInfo: string;
	infoTitle: string;
	infoIntro: string;
	infoItems: string[];
	infoNote: string;
	repliesLabel: string;
	likesLabel: string;
	fullForum: string;
	signIn: string;
	signOut: string;
	composeLabel: string;
	composePlaceholder: string;
	publish: string;
	reply: string;
	sendReply: string;
	emptyComments: string;
	backHome: string;
	allLang: string;
	sortLabel: string;
	sortRecent: string;
	sortTop: string;
	sortDiscussed: string;
	searchLabel: string;
	searchPlaceholder: string;
	searchButton: string;
	noResults: string;
	backendDown: string;
	backendDownNote: string;
	comments: ForumComment[];
}

const es: ForumCopy = {
	title: 'El foro',
	intro:
		'Un espacio para conversar sobre los proyectos, las tecnologías y las decisiones detrás de este portafolio. Publica, responde y vota; cada comentario guarda su idioma y se puede filtrar.',
	badge: 'Vista previa · comentarios de ejemplo',
	viewMore: 'Ver más comentarios',
	viewMoreInfo: 'Más información del foro',
	infoTitle: 'Acerca de este foro',
	infoIntro: 'Qué encontrarás aquí cuando la comunidad esté activa:',
	infoItems: [
		'Hilos por proyecto: preguntas y comentarios sobre cada trabajo del portafolio.',
		'Conversaciones de tecnología: Astro, TypeScript, Java y Spring Boot, sin prisa y con calma.',
		'Formato común de foro: autor, hora, respuestas e hilos anidados.',
		'Moderación amable: respeto, nada de spam y enlaces con contexto.',
	],
	infoNote: 'El backend del foro ya está implementado en el proyecto; la versión interactiva (publicar, responder y dar me gusta) se activará al desplegarlo y configurar el acceso con Google. Mientras tanto, esto es la vista previa del diseño.',
	repliesLabel: 'respuestas',
	likesLabel: 'me gusta',
	fullForum: 'Ver foro completo',
	signIn: 'Iniciar sesión con Google',
	signOut: 'Cerrar sesión',
	composeLabel: 'Tu comentario',
	composePlaceholder: 'Escribe un comentario sobre el portafolio…',
	publish: 'Publicar comentario',
	reply: 'Responder',
	sendReply: 'Enviar respuesta',
	emptyComments: 'Todavía no hay comentarios. ¡Sé la primera persona en escribir!',
	backHome: 'Volver al portafolio',
	allLang: 'Todos',
	sortLabel: 'Ordenar',
	sortRecent: 'Más recientes',
	sortTop: 'Más votados',
	sortDiscussed: 'Más comentados',
	searchLabel: 'Buscar',
	searchPlaceholder: 'Buscar en los comentarios…',
	searchButton: 'Buscar',
	noResults: 'Ningún comentario coincide con el filtro.',
	backendDown: 'El foro no está disponible ahora mismo.',
	backendDownNote: 'El servidor de comentarios no responde. El resto del portafolio sigue funcionando con normalidad.',
	comments: [
		{
			author: 'Visitante curioso',
			handle: '@curioso_dev',
			initials: 'VC',
			time: 'hace 2 h',
			text: 'Acabo de descubrir el escritorio virtual y no me lo esperaba: arrastrar las ventanas y hacer snap a media pantalla desde el navegador es un detalle precioso.',
			replies: 4,
			likes: 12,
		},
		{
			author: 'Amante del terminal',
			handle: '@cli_fan',
			initials: 'AT',
			time: 'hace 5 h',
			text: 'La terminal con `mkdir`, `touch` y `reset-ws` me ha ganado. Es justo el tipo de juguete que un portafolio debería tener.',
			replies: 7,
			likes: 19,
		},
		{
			author: 'Pink Noir fan',
			handle: '@pastel_os',
			initials: 'PN',
			time: 'ayer',
			text: 'La paleta rosa pastel con el fondo oscuro está muy bien resuelta, y que todo funcione con teclado es un plus enorme.',
			replies: 3,
			likes: 9,
		},
		{
			author: 'Lector de documentación',
			handle: '@docs_first',
			initials: 'LD',
			time: 'hace 2 días',
			text: 'Me gusta que los documentos oficiales estén protegidos y que lo que editas sea tu copia local. Nada se rompe por tocar.',
			replies: 5,
			likes: 14,
		},
		{
			author: 'Móvil primero',
			handle: '@responsive_r',
			initials: 'MP',
			time: 'hace 3 días',
			text: 'Probado en el móvil: la taskbar no desborda y el botón de configuración se encuentra a la primera. Bien hecho.',
			replies: 2,
			likes: 8,
		},
		{
			author: 'Retro gamer',
			handle: '@pixel_arcade',
			initials: 'RG',
			time: 'hace 4 días',
			text: 'El Codec del hero es otro nivel. «Llamar» y que empiece la conversación por radio… quiero una segunda escena.',
			replies: 6,
			likes: 21,
		},
		{
			author: 'Aprendiz de Java',
			handle: '@spring_newbie',
			initials: 'AJ',
			time: 'hace 5 días',
			text: 'Cuando abra el foro de verdad, ¿habrá hilo para dudas de Spring Boot? Este sería el sitio perfecto para resolverlas charlando.',
			replies: 9,
			likes: 17,
		},
	],
};

const en: ForumCopy = {
	title: 'The forum',
	intro:
		'A space to talk about the projects, the technologies and the decisions behind this portfolio. Post, reply and vote; every comment keeps its language and can be filtered.',
	badge: 'Preview · sample comments',
	viewMore: 'See more comments',
	viewMoreInfo: 'More about this forum',
	infoTitle: 'About this forum',
	infoIntro: 'What you will find here once the community is live:',
	infoItems: [
		'Threads per project: questions and comments on each portfolio piece.',
		'Technology conversations: Astro, TypeScript, Java and Spring Boot, unhurried.',
		'A common forum format: author, time, replies and nested threads.',
		'Friendly moderation: respect, no spam, and links with context.',
	],
	infoNote: 'The forum backend is already implemented in this project; the interactive version (posting, replying and liking) will activate when it is deployed and Google sign-in is configured. Until then, this is the design preview.',
	repliesLabel: 'replies',
	likesLabel: 'likes',
	fullForum: 'See the full forum',
	signIn: 'Sign in with Google',
	signOut: 'Sign out',
	composeLabel: 'Your comment',
	composePlaceholder: 'Write a comment about this portfolio…',
	publish: 'Post comment',
	reply: 'Reply',
	sendReply: 'Send reply',
	emptyComments: 'No comments yet. Be the first to write one!',
	backHome: 'Back to the portfolio',
	allLang: 'All',
	sortLabel: 'Sort',
	sortRecent: 'Most recent',
	sortTop: 'Top voted',
	sortDiscussed: 'Most discussed',
	searchLabel: 'Search',
	searchPlaceholder: 'Search comments…',
	searchButton: 'Search',
	noResults: 'No comment matches the filter.',
	backendDown: 'The forum is not available right now.',
	backendDownNote: 'The comments server is not responding. The rest of the portfolio keeps working as usual.',
	comments: [
		{
			author: 'Curious visitor',
			handle: '@curioso_dev',
			initials: 'CV',
			time: '2 h ago',
			text: 'I just discovered the virtual desktop and did not expect it: dragging windows and snapping them to half-screen in the browser is a lovely touch.',
			replies: 4,
			likes: 12,
		},
		{
			author: 'Terminal lover',
			handle: '@cli_fan',
			initials: 'TL',
			time: '5 h ago',
			text: 'The terminal with `mkdir`, `touch` and `reset-ws` won me over. Exactly the kind of toy a portfolio should have.',
			replies: 7,
			likes: 19,
		},
		{
			author: 'Pink Noir fan',
			handle: '@pastel_os',
			initials: 'PN',
			time: 'yesterday',
			text: 'The pastel-pink palette over the dark background is really well done, and everything working from the keyboard is a huge plus.',
			replies: 3,
			likes: 9,
		},
		{
			author: 'Documentation reader',
			handle: '@docs_first',
			initials: 'DR',
			time: '2 days ago',
			text: 'I like that official documents are protected and what you edit is your local copy. Nothing breaks by touching things.',
			replies: 5,
			likes: 14,
		},
		{
			author: 'Mobile first',
			handle: '@responsive_r',
			initials: 'MF',
			time: '3 days ago',
			text: 'Tested on mobile: the taskbar does not overflow and the settings button is found at first glance. Well done.',
			replies: 2,
			likes: 8,
		},
		{
			author: 'Retro gamer',
			handle: '@pixel_arcade',
			initials: 'RG',
			time: '4 days ago',
			text: 'The Codec in the hero is on another level. Pressing “Call” and the radio conversation starting… I want a second scene.',
			replies: 6,
			likes: 21,
		},
		{
			author: 'Java learner',
			handle: '@spring_newbie',
			initials: 'JL',
			time: '5 days ago',
			text: 'When the forum really opens, will there be a thread for Spring Boot questions? This would be the perfect place to solve them by chatting.',
			replies: 9,
			likes: 17,
		},
	],
};

export function getForumCopy(lang: 'es' | 'en'): ForumCopy {
	return lang === 'en' ? en : es;
}
