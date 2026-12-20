/* W03 content adapter: builds the initial virtual tree from the existing
   public portfolio sources only — copy.ts (immersive files) and
   bookContent.ts (real projects) — so nothing is duplicated by hand and
   ES/EN come from the same localized data as the page. */
import { getExperimentCopy, type ExperimentLang } from '../../../experiments/visual-foundation/copy.ts';
import { getBooks } from '../../portfolio/bookContent.ts';
import {
	createVirtualFileSystem,
	type VirtualFileSystem,
	type VirtualNodeSpec,
} from './virtual-fs.ts';

const file = (name: string, content: string): VirtualNodeSpec => ({ type: 'file', name, content });

/** Markdown for a copy.ts immersive file ({heading, body[]}). */
const fromCopyFile = (heading: string, body: readonly string[]): string =>
	[`# ${heading}`, '', ...body].join('\n') + '\n';

export function buildPortfolioTreeSpec(lang: ExperimentLang): VirtualNodeSpec[] {
	const t = getExperimentCopy(lang);
	const im = t.immersive;
	const books = getBooks(lang);
	const projectsBook = books.books.find(b => b.key === 'projects');
	const projectFiles: VirtualNodeSpec[] = (projectsBook?.pages ?? []).map(project => {
		const lines = [
			`# ${project.title}`,
			'',
			project.summary,
			'',
			`## ${t.nav.technologies}`,
			'',
			...project.stack.map(tool => `- ${tool}`),
			'',
			`- README: ${project.readme}`,
			`- ${project.detail}: ${project.href}`,
		];
		return file(`${project.slug}.md`, lines.join('\n') + '\n');
	});

	const about = [
		fromCopyFile(im.files.about.heading, im.files.about.body).trimEnd(),
		'',
		`${t.nameFirst} ${t.nameLast} (${t.alias})`,
		'',
		im.stack,
	].join('\n') + '\n';

	const technologies = [
		fromCopyFile(im.files.technologies.heading, im.files.technologies.body).trimEnd(),
		'',
		im.stack,
	].join('\n') + '\n';

	return [
		{
			type: 'directory',
			name: 'home',
			children: [
				{
					type: 'directory',
					name: 'manchax17',
					children: [
						file('about.md', about),
						file('trayectoria.md', fromCopyFile(im.files.trayectoria.heading, im.files.trayectoria.body)),
						file('technologies.md', technologies),
						{ type: 'directory', name: 'projects', children: projectFiles },
					],
				},
			],
		},
	];
}

export function buildPortfolioVirtualFileSystem(lang: ExperimentLang): VirtualFileSystem {
	return createVirtualFileSystem(buildPortfolioTreeSpec(lang));
}

export interface FastfetchBaseInfo {
	name: string;
	alias: string;
	role: string;
	stack: string;
}

/** Real professional data for fastfetch (W04), from the same copy source. */
export function getFastfetchBaseInfo(lang: ExperimentLang): FastfetchBaseInfo {
	const t = getExperimentCopy(lang);
	return {
		name: `${t.nameFirst} ${t.nameLast.replace(/\.$/, '')}`,
		alias: t.alias,
		role: t.role,
		stack: t.immersive.stack,
	};
}
