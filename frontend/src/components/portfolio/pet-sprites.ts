/* A02 VirtualPet sprites: original pixel-art maps (12x11) rendered as inline
   SVG rects. '.' = empty. Palette is Pink Noir; 'Z' floats only when resting. */
export type PetSprite =
	| 'normal'
	| 'happy'
	| 'hungry'
	| 'dirty'
	| 'sleeping'
	| 'eat'
	| 'play'
	| 'clean';

const PALETTE: Record<string, string> = {
	K: '#40222f',
	B: '#f4bcd6',
	b: '#e58bb4',
	E: '#40222f',
	M: '#8a3a5c',
	W: '#fff6fa',
	Z: '#c2255c',
};

const BASE = [
	'.....KK.....',
	'....KBBK....',
	'...KBBBBK...',
	'..KBBBBBBK..',
	'.KBBBBBBBBK.',
	'.KBEEBBEEBK.',
	'.KBBBBBBBBK.',
	'.KBBBMMBBBK.',
	'..KBBBBBBK..',
	'..KbbKKbbK..',
	'...K....K...',
];

const withRows = (edits: Record<number, string>): string[] =>
	BASE.map((row, i) => edits[i] ?? row);

export const SPRITES: Record<PetSprite, string[]> = {
	normal: BASE,
	happy: withRows({
		5: '.KBBKKBBKKK.',
		6: '.KBBBBBBBBK.',
		7: '.KBBMMMMBBK.',
		8: '..KBBBBBBK..',
	}),
	hungry: withRows({
		5: '.KBEEBBEEBK.',
		7: '.KBBMBMBBBK.',
	}),
	dirty: withRows({
		3: '..KBBbBBBK..',
		5: '.KBEEBBEEBK.',
		6: '.KBBbBBBBbK.',
		7: '.KBBBBBBMBK.',
		8: '..KbBBBBBK..',
	}),
	sleeping: withRows({
		5: '.KBBBBBBBBK.',
		6: '.KBEEBBEEBK.',
		7: '.KBBBBBBBBK.',
		8: '..KBBBMBBK..',
	}),
	eat: withRows({
		5: '.KBEEBBEEBK.',
		7: '.KBBMMMMBBK.',
		8: '..KBBMMBBK..',
	}),
	play: withRows({
		4: '.KBBBBBBBBKZ',
		5: '.KBBKKBBKKZK',
		7: '.KBBMMMMBBK.',
	}),
	clean: withRows({
		3: '..KBBBBBBKW.',
		4: '.KWBBBBBBBK.',
		5: '.KBEEBBEEWK.',
		6: '.KBBBBBBBBK.',
		7: '.KBBBMMBBBK.',
		8: 'KWKBBBBBBK..',
	}),
};

/** Sleeping adds floating Z pixels above the head in a wider canvas. */
export const spriteSvg = (sprite: PetSprite): string => {
	const rows = SPRITES[sprite];
	const width = Math.max(...rows.map(r => r.length));
	const height = rows.length;
	const rects: string[] = [];
	rows.forEach((row, y) => {
		[...row].forEach((ch, x) => {
			const fill = PALETTE[ch];
			if (fill) rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`);
		});
	});
	return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects.join('')}</svg>`;
};
