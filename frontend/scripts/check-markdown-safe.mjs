/** Parser-only W05 security checks. Run: node frontend/scripts/check-markdown-safe.mjs */
import assert from 'node:assert/strict';
import { renderMarkdownSafe, parseInline, isSafeHref } from '../src/components/portfolio/virtual-desktop/markdown.ts';

let failures = 0;
let checks = 0;
const check = (name, run) => {
	checks++;
	try {
		run();
		console.log(`PASS  ${name}`);
	} catch (error) {
		failures++;
		console.log(`FAIL  ${name}\n${error.stack}`);
	}
};
const text = segments => segments.map(segment => segment.text).join('');
const links = segments => segments.filter(segment => segment.href);

check('headings levels 1–3 and paragraphs', () => {
	assert.deepEqual(renderMarkdownSafe('# One\n## Two\n### Three\n\nFirst line\nsecond line'), [
		{ type: 'heading', level: 1, segments: [{ text: 'One' }] },
		{ type: 'heading', level: 2, segments: [{ text: 'Two' }] },
		{ type: 'heading', level: 3, segments: [{ text: 'Three' }] },
		{ type: 'paragraph', segments: [{ text: 'First line second line' }] },
	]);
});
check('dash and star list items', () => {
	assert.deepEqual(renderMarkdownSafe('- one\n* two'), [
		{ type: 'list', items: [[{ text: 'one' }], [{ text: 'two' }]] },
	]);
});
check('bold, italic and inline code', () => {
	assert.deepEqual(parseInline('a **bold** *italic* `code`'), [
		{ text: 'a ' }, { text: 'bold', bold: true }, { text: ' ' },
		{ text: 'italic', italic: true }, { text: ' ' }, { text: 'code', code: true },
	]);
});
check('fenced code is literal, including markup and URLs', () => {
	const source = '<script>alert(1)</script>\n[x](javascript:evil) https://example.com **bold**';
	assert.deepEqual(renderMarkdownSafe(`\`\`\`js\n${source}\n\`\`\``), [{ type: 'code', text: source }]);
});
check('inline code never parses markup or URLs', () => {
	assert.deepEqual(parseInline('`<img src=x> https://example.com **x**`'), [
		{ text: '<img src=x> https://example.com **x**', code: true },
	]);
});
for (const url of ['http://example.com/a', 'https://example.com/a?x=1&y=2']) {
	check(`safe link ${url}`, () => {
		assert.equal(isSafeHref(url), true);
		assert.deepEqual(parseInline(`[label](${url})`), [{ text: 'label', href: url }]);
		assert.deepEqual(parseInline(url), [{ text: url, href: url }]);
	});
}
for (const url of ['javascript:alert(1)', 'JaVaScRiPt:evil', 'data:text/html;base64,PHNjcmlwdD4=', 'vbscript:evil', 'file:///etc/passwd', 'ftp://example.com', '//example.com', '/path', '#section']) {
	check(`reject unsafe or unsupported link ${url}`, () => {
		assert.equal(isSafeHref(url), false);
		const input = `[label](${url})`;
		const result = parseInline(input);
		assert.equal(text(result), input);
		assert.deepEqual(links(result), []);
	});
}
check('HTML and entities remain literal text, not interpreted or escaped twice', () => {
	const input = '<script>alert(1)</script> <img src=x onerror=alert(1)> &lt;b&gt; & "quoted"';
	assert.deepEqual(renderMarkdownSafe(input), [{ type: 'paragraph', segments: [{ text: input }] }]);
});
check('image syntax cannot emit an image or remote resource block', () => {
	const result = renderMarkdownSafe('![alt](https://example.com/image.png)');
	assert.deepEqual(result, [{ type: 'paragraph', segments: [{ text: '!' }, { text: 'alt', href: 'https://example.com/image.png' }] }]);
});
check('unclosed fence keeps remaining content literal', () => {
	assert.deepEqual(renderMarkdownSafe('```\n<script>\nhttps://example.com'), [
		{ type: 'code', text: '<script>\nhttps://example.com' },
	]);
});
check('unmatched inline delimiters and malformed link remain literal', () => {
	for (const input of ['unclosed `code', 'unclosed *italic', '[label](javascript:evil', '[label]()', '#### not a heading']) {
		const result = renderMarkdownSafe(input);
		assert.equal(result.length, 1);
		assert.equal(result[0].type, 'paragraph');
		assert.equal(text(result[0].segments), input);
		assert.deepEqual(links(result[0].segments), []);
	}
});
check('empty and whitespace-only input has no blocks', () => {
	assert.deepEqual(renderMarkdownSafe(''), []);
	assert.deepEqual(renderMarkdownSafe(' \n\t\n'), []);
});
check('backslash-escaped markdown delimiters remain literal', () => {
	const input = String.raw`\*literal\*`;
	const result = parseInline(input);
	assert.equal(text(result), '*literal*');
	assert.ok(result.every(segment => !segment.italic && !segment.bold));
});

check('escaped backslash, non-delimiter and trailing backslash', () => {
	assert.equal(text(parseInline('a\\\\b\\q\\')), 'a\\b\\q\\');
	assert.deepEqual(parseInline(String.raw`\\*bold*`), [{ text: '\\' }, { text: 'bold', italic: true }]);
});
check('escaped inline markers and escaped closing markers', () => {
	assert.deepEqual(parseInline('\\`code\\` \\*\\*bold\\*\\*'), [{ text: '`code` **bold**' }]);
	assert.deepEqual(parseInline(String.raw`*a\*b*`), [{ text: 'a*b', italic: true }]);
	assert.deepEqual(parseInline(String.raw`**a\*b**`), [{ text: 'a*b', bold: true }]);
});
check('escaped link delimiters do not create links; adjacent links remain safe', () => {
	assert.deepEqual(parseInline(String.raw`\[label](javascript:evil)`), [{ text: '[label](javascript:evil)' }]);
	assert.deepEqual(parseInline(String.raw`\* [safe](https://example.com) [bad](javascript:evil)`), [
		{ text: '* ' }, { text: 'safe', href: 'https://example.com' }, { text: ' [bad](javascript:evil)' },
	]);
});

check('escaped opening bracket keeps entire link syntax literal', () => {
	assert.deepEqual(parseInline(String.raw`\[label](https://example.com)`), [{ text: '[label](https://example.com)' }]);
	assert.deepEqual(parseInline(String.raw`*\[label](https://example.com)*`), [{ text: '[label](https://example.com)', italic: true }]);
});
check('escaped closing bracket in link label', () => {
	assert.deepEqual(parseInline(String.raw`[a\]b](https://example.com)`), [{ text: 'a]b', href: 'https://example.com' }]);
	assert.deepEqual(parseInline(String.raw`*[a\]b](https://example.com)*`), [{ text: 'a]b', href: 'https://example.com', italic: true }]);
});
check('asterisks in safe link destinations remain in href', () => {
	assert.deepEqual(parseInline('[x](https://example.com/a*b)'), [{ text: 'x', href: 'https://example.com/a*b' }]);
	assert.deepEqual(parseInline('*[x](https://example.com/a*b)*'), [{ text: 'x', href: 'https://example.com/a*b', italic: true }]);
});
check('combined bold and italic markers', () => {
	assert.deepEqual(parseInline('***word***'), [{ text: 'word', bold: true, italic: true }]);
});
check('HTTP URLs require valid hostnames', () => {
	for (const href of ['https://', 'http://', 'https:///']) assert.equal(isSafeHref(href), false);
	assert.deepEqual(parseInline('[x](https://)'), [{ text: '[x](https://)' }]);
	assert.equal(isSafeHref('https://example.com/a'), true);
});

check('bare HTTP URLs retain asterisks in text and href', () => {
	for (const url of ['https://example.com/a*b*c', 'http://example.com/a*b*c']) {
		assert.deepEqual(parseInline(url), [{ text: url, href: url }]);
	}
});
check('bare URLs preserve adjacent formatting', () => {
	const url = 'https://example.com/a*b*c';
	assert.deepEqual(parseInline(`*before* ${url} **after**`), [
		{ text: 'before', italic: true }, { text: ' ' }, { text: url, href: url },
		{ text: ' ' }, { text: 'after', bold: true },
	]);
});
check('unsafe bare protocols and invalid HTTP URLs do not become links', () => {
	for (const input of ['javascript:evil', 'data:text/html,evil', 'ftp://example.com/a*b*c', 'https://']) {
		assert.deepEqual(links(parseInline(input)), []);
	}
});

console.log(`\n${checks - failures}/${checks} PASS${failures ? `; ${failures} FAILURE(S)` : ''}`);
process.exitCode = failures ? 1 : 0;
