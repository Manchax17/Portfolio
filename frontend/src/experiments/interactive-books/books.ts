import type { ExperimentLang } from '../visual-foundation/copy';

const copy = {
	es: {
		metaTitle: 'Proyectos y tecnologías · Manchax17',
		metaDescription: 'Explora los proyectos de software, sus repositorios y las tecnologías que utilizan.',
		backToImmersive: 'Volver a la portada',
	},
	en: {
		metaTitle: 'Projects and technologies · Manchax17',
		metaDescription: 'Explore software projects, their repositories and the technologies behind them.',
		backToImmersive: 'Back to the home page',
	},
};

export function getBooksCopy(lang: ExperimentLang) {
	return copy[lang];
}
