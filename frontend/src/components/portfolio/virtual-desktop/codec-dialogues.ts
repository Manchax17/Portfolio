/* C03 Codec dialogues: original ES/EN content, built from the same public
   portfolio sources as the rest of the site (copy.ts + bookContent.ts) so
   names/projects are never invented. Content only — no logic, no DOM. */
import { getExperimentCopy, type ExperimentLang } from '../../../experiments/visual-foundation/copy.ts';
import { getBooks } from '../../portfolio/bookContent.ts';
import type { CodecCharacter } from './codec-assets.ts';

export interface CodecLine {
	/** Stable line id (e.g. 'welcome-01'). */
	id: string;
	speaker: CodecCharacter;
	text: string;
}

export interface CodecDialogue {
	/** Stable conversation id. */
	id: string;
	lines: CodecLine[];
}

/** First (and currently only) conversation: the welcome call. */
export function getWelcomeDialogue(lang: ExperimentLang): CodecDialogue {
	const t = getExperimentCopy(lang);
	const es = lang === 'es';
	const projectsBook = getBooks(lang).books.find(b => b.key === 'projects');
	const titles = (projectsBook?.pages ?? []).map(p => p.title);
	const projectList = titles.length
		? titles.join(es ? ', ' : ', ')
		: t.immersive.files.projects.body[0];

	const line = (n: number, speaker: CodecCharacter, esText: string, enText: string): CodecLine => ({
		id: `welcome-${String(n).padStart(2, '0')}`,
		speaker,
		text: es ? esText : enText,
	});

	return {
		id: 'welcome',
		lines: [
			line(1, 'unknown',
				'Manchax17, ¿me recibes? Hemos detectado un nuevo visitante.',
				'Manchax17, do you read me? We have detected a new visitor.'),
			line(2, 'manchax17',
				'Te recibo. Parece que ha encontrado mi portafolio.',
				'I read you. It looks like they found my portfolio.'),
			line(3, 'unknown',
				'¿Qué encontrará dentro de este sistema?',
				'What will they find inside this system?'),
			line(4, 'manchax17',
				es
					? `Mis proyectos —${projectList}—, las tecnologías con las que trabajo y experiencias interactivas como los escritorios virtuales de esta misma página.`
					: `My projects —${projectList}—, the technologies I work with, and interactive experiences like the virtual desktops on this very page.`,
				es
					? `Mis proyectos —${projectList}—, las tecnologías con las que trabajo y experiencias interactivas como los escritorios virtuales de esta misma página.`
					: `My projects —${projectList}—, the technologies I work with, and interactive experiences like the virtual desktops on this very page.`),
			line(5, 'unknown',
				'Entendido. Dejemos que explore el sistema.',
				'Understood. Let them explore the system.'),
			line(6, 'manchax17',
				'Adelante. Bienvenido a Pink Noir.',
				'Go ahead. Welcome to Pink Noir.'),
		],
	};
}

/** Registry of available conversations (extensible without touching the session). */
export function getCodecDialogues(lang: ExperimentLang): CodecDialogue[] {
	return [getWelcomeDialogue(lang)];
}
