const motion = window.matchMedia('(min-width: 701px) and (prefers-reduced-motion: no-preference)');

const STRIP_ATTRS = ['id', 'tabindex', 'type', 'disabled', 'aria-current', 'aria-label', 'aria-labelledby'];

function cloneSheetVisual(sheet: HTMLElement, height: number): HTMLElement {
	const clone = sheet.cloneNode(true) as HTMLElement;
	// Each face retains its own spread's geometry, even when adjacent entries differ in height.
	clone.style.height = `${height}px`;
	for (const el of Array.from(clone.querySelectorAll<HTMLElement>('a, button'))) {
		const span = document.createElement('span');
		if (el.className) span.className = el.className;
		while (el.firstChild) span.appendChild(el.firstChild);
		el.replaceWith(span);
	}
	for (const node of [clone, ...Array.from(clone.querySelectorAll<HTMLElement>('*'))]) {
		for (const attr of STRIP_ATTRS) node.removeAttribute(attr);
	}
	return clone;
}

export function initBook(root: HTMLElement) {
	const frame = root.querySelector<HTMLElement>('[data-bk-frame]')!;
	const pages = Array.from(frame.querySelectorAll<HTMLElement>('[data-bk-spread]'));
	const controls = root.querySelector<HTMLElement>('.bk-controls')!;
	const previous = controls.querySelector<HTMLButtonElement>('[data-bk-prev]')!;
	const next = controls.querySelector<HTMLButtonElement>('[data-bk-next]')!;
	const index = Array.from(controls.querySelectorAll('a'));
	const status = root.querySelector<HTMLElement>('.bk-live')!;
	const underlay = frame.querySelector<HTMLElement>('.bk-underlay')!;
	const leaf = frame.querySelector<HTMLElement>('.bk-leaf')!;
	const frontFace = leaf.querySelector<HTMLElement>('.bk-leaf__face--front')!;
	const backFace = leaf.querySelector<HTMLElement>('.bk-leaf__face--back')!;
	const directory = root.querySelector('details')!;
	let current = 0;
	let turn: Animation | undefined;

	function cleanupTurn() {
		turn?.cancel();
		turn = undefined;
		frame.removeAttribute('data-turn-cover');
		frame.style.minHeight = '';
		pages.forEach(page => { page.inert = false; });
		underlay.hidden = true;
		underlay.removeAttribute('data-side');
		underlay.replaceChildren();
		leaf.hidden = true;
		leaf.style.removeProperty('--bk-turn-shade');
		frontFace.replaceChildren();
		backFace.replaceChildren();
	}

	// The 3D leaf carries sanitized visual halves of the real pages so ink and paper turn as one.
	function show(position: number, animate: boolean) {
		const previousPage = pages[current];
		const forward = position > current;
		const shouldAnimate = animate && motion.matches && position !== current;
		const fromHeight = shouldAnimate ? previousPage.getBoundingClientRect().height : 0;

		cleanupTurn();
		if (previousPage.contains(document.activeElement)) frame.focus({ preventScroll: true });
		current = position;

		pages.forEach((page, i) => {
			page.hidden = i !== current;
			if (i === current) index[i].setAttribute('aria-current', 'page');
			else index[i].removeAttribute('aria-current');
		});
		previous.setAttribute('aria-disabled', String(current === 0));
		next.setAttribute('aria-disabled', String(current === pages.length - 1));
		status.textContent = `${current + 1} / ${pages.length} — ${index[current].title}`;

		if (shouldAnimate) {
			const nextPage = pages[current];
			const toHeight = nextPage.getBoundingClientRect().height;
			// The destination is selected immediately, but its links are not yet exposed.
			nextPage.inert = true;
			if (fromHeight > toHeight) frame.style.minHeight = `${fromHeight}px`;

			const fromLeft = previousPage.querySelector<HTMLElement>('.bk-sheet--left')!;
			const fromRight = previousPage.querySelector<HTMLElement>('.bk-sheet--right')!;
			const toLeft = nextPage.querySelector<HTMLElement>('.bk-sheet--left')!;
			const toRight = nextPage.querySelector<HTMLElement>('.bk-sheet--right')!;

			if (forward) {
				frame.dataset.turnCover = 'left';
				underlay.dataset.side = 'left';
				underlay.append(cloneSheetVisual(fromLeft, fromHeight));
				frontFace.append(cloneSheetVisual(fromRight, fromHeight));
				backFace.append(cloneSheetVisual(toLeft, toHeight));
			} else {
				frame.dataset.turnCover = 'right';
				underlay.dataset.side = 'right';
				underlay.append(cloneSheetVisual(fromRight, fromHeight));
				frontFace.append(cloneSheetVisual(toRight, toHeight));
				backFace.append(cloneSheetVisual(fromLeft, fromHeight));
			}

			underlay.hidden = false;
			leaf.hidden = false;

			const activeTurn = leaf.animate(
				[
					{ transform: 'rotateY(0deg)', '--bk-turn-shade': 0 },
					{ '--bk-turn-shade': 0.9, offset: 0.45 },
					{ '--bk-turn-shade': 0.9, offset: 0.55 },
					{ transform: 'rotateY(-180deg)', '--bk-turn-shade': 0 },
				],
				{
					duration: 460,
					easing: 'cubic-bezier(0.4, 0.05, 0.3, 1)',
					direction: forward ? 'normal' : 'reverse',
				}
			);
			turn = activeTurn;
			activeTurn.finished
				.then(() => {
					if (turn === activeTurn) cleanupTurn();
				})
				.catch(() => {});
		}
	}

	function go(position: number) {
		if (position === current || !pages[position]) return;
		show(position, true);
		// Preserve control focus and scroll during rapid paging. Native links still
		// use hashchange; pushState does not fire that event.
		history.pushState(history.state, '', '#' + pages[current].id);
		root.dispatchEvent(new CustomEvent('bookchange', { bubbles: true }));
	}

	function readFragment() {
		const position = pages.findIndex(page => '#' + page.id === location.hash);
		if (position >= 0) {
			show(position, false);
			const page = pages[position];
			page.focus({ preventScroll: true });
			// The browser cannot scroll to a previously hidden fragment itself.
			page.scrollIntoView({ block: 'start', behavior: 'instant' });
		} else if (!location.hash || location.hash === '#' + root.id) {
			show(0, false);
		}
	}

	previous.addEventListener('click', () => go(current - 1));
	next.addEventListener('click', () => go(current + 1));
	index.forEach((link, i) => link.addEventListener('click', event => {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		go(i);
	}));
	directory.addEventListener('click', event => {
		if (event.target instanceof HTMLAnchorElement) directory.open = false;
	});
	frame.addEventListener('keydown', event => {
		if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
		const destination: Record<string, number> = {
			ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: pages.length - 1,
		};
		if (Object.hasOwn(destination, event.key)) {
			event.preventDefault();
			go(destination[event.key]);
		}
	});

	let origin: Touch | undefined;
	frame.addEventListener('touchstart', event => {
		origin = event.touches.length === 1 ? event.touches[0] : undefined;
	}, { passive: true });
	frame.addEventListener('touchcancel', () => { origin = undefined; });
	frame.addEventListener('touchend', event => {
		if (!origin) return;
		const end = event.changedTouches[0];
		const dx = end.clientX - origin.clientX;
		const dy = end.clientY - origin.clientY;
		origin = undefined;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(current + Math.sign(-dx));
	}, { passive: true });

	motion.addEventListener('change', () => cleanupTurn());
	window.addEventListener('hashchange', readFragment);
	frame.tabIndex = 0;
	controls.hidden = false;
	root.dataset.ready = 'true';
	show(0, false);
	readFragment();
}
