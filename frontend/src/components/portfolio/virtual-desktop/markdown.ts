/* W05 safe Markdown subset renderer (pure): Markdown text -> typed blocks.
   The host builds DOM nodes with textContent from these tokens, so raw
   HTML in the source can never become live markup. Links are accepted
   only for http(s)/mailto/absolute-fragment URLs; any other protocol
   (javascript:, data:, ...) renders as literal text. Supported subset
   (what portfolio files need): # headings, paragraphs, -/* lists,
   fenced code blocks, inline code, bold, italic, links, bare https URLs. */

export interface InlineSegment {
	text: string;
	bold?: boolean;
	italic?: boolean;
	code?: boolean;
	href?: string;
}

export type MarkdownBlock =
	| { type: 'heading'; level: 1 | 2 | 3; segments: InlineSegment[] }
	| { type: 'paragraph'; segments: InlineSegment[] }
	| { type: 'list'; items: InlineSegment[][] }
	| { type: 'code'; text: string };

export const isSafeHref = (href: string): boolean => {
	const value = href.trim();
	if (/^mailto:/i.test(value)) return true;
	if (!/^https?:\/\/[^/?#\s]+/i.test(value)) return false;
	try {
		const url = new URL(value);
		return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
	} catch {
		return false;
	}
};

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const INLINE_LINK_RE = /^\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)/;
const BARE_URL_RE = /https?:\/\/[^\s<>"']+/g;

function pushSegment(segments: InlineSegment[], seg: InlineSegment): void {
	if (!seg.text) return;
	const last = segments[segments.length - 1];
	if (last && !last.href && !last.code && last.bold === seg.bold && last.italic === seg.italic && !seg.href && !seg.code) {
		last.text += seg.text;
		return;
	}
	segments.push(seg);
}

/** Parse inline formatting. `code` segments are never further parsed. */
export function parseInline(text: string): InlineSegment[] {
	const segments: InlineSegment[] = [];
	let i = 0;
	const pushText = (value: string, style: Partial<InlineSegment> = {}) => {
		// Escaped delimiters remain text and cannot participate in link syntax.
		const escaped = /\\([\\`*\[\]()])/.exec(value);
		if (escaped) {
			pushText(value.slice(0, escaped.index), style);
			pushSegment(segments, { text: escaped[1], ...style });
			pushText(value.slice(escaped.index + 2), style);
			return;
		}
		// Bare URLs and links inside plain text.
		let rest = value;
		while (rest.length) {
			const linkMatch = LINK_RE.exec(rest);
			const urlMatch = BARE_URL_RE.exec(rest);
			const urlStart = urlMatch ? urlMatch.index : -1;
			if (linkMatch && (urlStart === -1 || linkMatch.index <= urlStart)) {
				pushSegment(segments, { text: rest.slice(0, linkMatch.index), ...style });
				const [, label, href] = linkMatch;
				if (isSafeHref(href)) {
					pushSegment(segments, { text: label, href: href.trim(), ...style });
				} else {
					pushSegment(segments, { text: linkMatch[0], ...style });
				}
				rest = rest.slice(linkMatch.index + linkMatch[0].length);
				LINK_RE.lastIndex = 0;
				BARE_URL_RE.lastIndex = 0;
				continue;
			}
			if (urlMatch) {
				pushSegment(segments, { text: rest.slice(0, urlMatch.index), ...style });
				pushSegment(segments, isSafeHref(urlMatch[0])
					? { text: urlMatch[0], href: urlMatch[0], ...style }
					: { text: urlMatch[0], ...style });
				rest = rest.slice(urlMatch.index + urlMatch[0].length);
				LINK_RE.lastIndex = 0;
				BARE_URL_RE.lastIndex = 0;
				continue;
			}
			pushSegment(segments, { text: rest, ...style });
			break;
		}
	};

	const findClosing = (marker: string, start: number): number => {
		for (let index = start; index < text.length; index++) {
			const linkStart = text[index] === '\\' && text[index + 1] === '[' ? index + 1 : index;
			const link = text[linkStart] === '[' ? INLINE_LINK_RE.exec(text.slice(linkStart)) : null;
			if (link) {
				index = linkStart + link[0].length - 1;
			} else if (text[index] === '\\' && /[\\`*\[\]()]/.test(text[index + 1] ?? '')) {
				index++;
			} else if (text.startsWith(marker, index)) {
				return index;
			}
		}
		return -1;
	};

	while (i < text.length) {
		const ch = text[i];
		const escapedLink = ch === '\\' && text[i + 1] === '[' ? INLINE_LINK_RE.exec(text.slice(i + 1)) : null;
		if (escapedLink) {
			pushSegment(segments, { text: escapedLink[0].replace(/\\([\\`*\[\]()])/g, '$1') });
			i += escapedLink[0].length + 1;
			continue;
		}
		const link = ch === '[' ? INLINE_LINK_RE.exec(text.slice(i)) : null;
		if (link) {
			const [, label, href] = link;
			pushSegment(segments, isSafeHref(href)
				? { text: label.replace(/\\([\\`*\[\]()])/g, '$1'), href: href.trim() }
				: { text: link[0] });
			i += link[0].length;
			continue;
		}
		if (ch === '\\' && /[\\`*\[\]()]/.test(text[i + 1] ?? '')) {
			pushSegment(segments, { text: text[i + 1] });
			i += 2;
			continue;
		}
		if (ch === '`') {
			const end = text.indexOf('`', i + 1);
			if (end !== -1) {
				pushSegment(segments, { text: text.slice(i + 1, end), code: true });
				i = end + 1;
				continue;
			}
		}
		if (text.startsWith('***', i)) {
			const end = findClosing('***', i + 3);
			if (end !== -1 && end > i + 3) {
				for (const segment of parseInline(text.slice(i + 3, end))) pushSegment(segments, { ...segment, bold: true, italic: true });
				i = end + 3;
				continue;
			}
		}
		if (ch === '*' && text[i + 1] === '*') {
			const end = findClosing('**', i + 2);
			if (end !== -1 && end > i + 2) {
				for (const segment of parseInline(text.slice(i + 2, end))) pushSegment(segments, { ...segment, bold: true });
				i = end + 2;
				continue;
			}
		}
		if (ch === '*') {
			const end = findClosing('*', i + 1);
			if (end !== -1 && end > i + 1) {
				for (const segment of parseInline(text.slice(i + 1, end))) pushSegment(segments, { ...segment, italic: true });
				i = end + 1;
				continue;
			}
		}
		// A bare URL is one token, including any formatting markers in its path.
		let j = i + 1;
		while (j < text.length && !['`', '*', '\\', '['].includes(text[j])) j++;
		BARE_URL_RE.lastIndex = 0;
		const url = BARE_URL_RE.exec(text.slice(i));
		BARE_URL_RE.lastIndex = 0;
		if (url && i + url.index < j) {
			pushText(text.slice(i, i + url.index));
			pushSegment(segments, isSafeHref(url[0]) ? { text: url[0], href: url[0] } : { text: url[0] });
			i += url.index + url[0].length;
		} else {
			pushText(text.slice(i, j));
			i = j;
		}
	}
	return segments;
}

export function renderMarkdownSafe(markdown: string): MarkdownBlock[] {
	const lines = markdown.split('\n');
	const blocks: MarkdownBlock[] = [];
	let paragraph: string[] = [];
	let list: InlineSegment[][] | null = null;

	const flushParagraph = () => {
		if (paragraph.length) {
			blocks.push({ type: 'paragraph', segments: parseInline(paragraph.join(' ')) });
			paragraph = [];
		}
	};
	const flushList = () => {
		if (list) {
			blocks.push({ type: 'list', items: list });
			list = null;
		}
	};

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const trimmed = line.trim();
		if (trimmed.startsWith('```')) {
			flushParagraph();
			flushList();
			const code: string[] = [];
			while (++i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i]);
			blocks.push({ type: 'code', text: code.join('\n') });
			continue;
		}
		const heading = /^(#{1,3})\s+(.*)$/.exec(line.trim());
		if (heading) {
			flushParagraph();
			flushList();
			blocks.push({
				type: 'heading',
				level: heading[1].length as 1 | 2 | 3,
				segments: parseInline(heading[2].trim()),
			});
			continue;
		}
		const item = /^[-*]\s+(.*)$/.exec(line.trim());
		if (item) {
			flushParagraph();
			list ??= [];
			list.push(parseInline(item[1]));
			continue;
		}
		if (trimmed === '') {
			flushParagraph();
			flushList();
			continue;
		}
		flushList();
		paragraph.push(trimmed);
	}
	flushParagraph();
	flushList();
	return blocks;
}
