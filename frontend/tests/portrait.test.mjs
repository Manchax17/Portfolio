import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const dist = resolve(process.env.PORTFOLIO_DIST || 'dist');
const portrait = '/images/diego-contreras.webp';

for (const [route, lang, alt] of [
	['index.html', 'es', 'Retrato de Diego Alejandro Contreras'],
	['en/index.html', 'en', 'Portrait of Diego Alejandro Contreras'],
]) {
	test(`${lang}: hero includes the local portrait with localized alt and reserved dimensions`, async () => {
		const html = await readFile(join(dist, route), 'utf8');
		const hero = html.match(/<section\b[^>]*\bid="inicio"[^>]*>([\s\S]*?)<\/section>/)?.[1];
		assert.ok(hero, 'hero is present in the static page');
		const images = [...hero.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
		assert.equal(images.length, 1, 'one portrait in the hero, without JavaScript');
		assert.match(images[0], new RegExp(`src="${portrait.replace('.', '\\.')}"`));
		assert.ok(images[0].includes(`alt="${alt}"`));
		assert.match(images[0], /\bwidth="240"/);
		assert.match(images[0], /\bheight="240"/);
		assert.doesNotMatch(images[0], /loading="lazy"|aria-hidden="true"/);
		assert.ok(hero.indexOf(images[0]) < hero.indexOf('<h1'), 'portrait accompanies the introduction');
	});

	test(`${lang}: hero retains the name, workstation, and existing navigation`, async () => {
		const html = await readFile(join(dist, route), 'utf8');
		const hero = html.match(/<section\b[^>]*\bid="inicio"[^>]*>([\s\S]*?)<\/section>/)?.[1];
		assert.ok(hero);
		assert.equal([...hero.matchAll(/<h1\b/g)].length, 1);
		assert.match(hero, /id="inicio-title"[^>]*>.*Diego Alejandro.*Contreras/s);
		assert.match(hero, /<svg\b[^>]*class="studio"[^>]*aria-hidden="true"/);
		for (const href of ['#proyectos', '#sobre-mi', 'https://github.com/Manchax17', 'https://www.linkedin.com/in/diego-contreras-652aa61b7/']) {
			assert.ok(hero.includes(`href="${href}"`), href);
		}
	});
}

test('published portrait is a compact WebP without EXIF or XMP metadata', async () => {
	const bytes = await readFile(join(dist, portrait));
	assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
	assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
	assert.ok(bytes.length < 20 * 1024, 'optimized 240px portrait remains under 20 KiB');
	for (let offset = 12; offset < bytes.length;) {
		const type = bytes.toString('ascii', offset, offset + 4);
		assert.ok(!['EXIF', 'XMP '].includes(type), `no personal ${type} metadata`);
		const length = bytes.readUInt32LE(offset + 4);
		offset += 8 + length + length % 2;
	}
});
