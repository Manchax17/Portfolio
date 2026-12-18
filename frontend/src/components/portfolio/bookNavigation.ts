const motion = window.matchMedia('(min-width: 701px) and (prefers-reduced-motion: no-preference)');

export function initBook(root: HTMLElement) {
	const frame = root.querySelector<HTMLElement>('[data-bk-frame]')!;
	const pages = Array.from(frame.querySelectorAll<HTMLElement>('[data-bk-spread]'));
	const controls = root.querySelector<HTMLElement>('.bk-controls')!;
	const previous = controls.querySelector<HTMLButtonElement>('[data-bk-prev]')!;
	const next = controls.querySelector<HTMLButtonElement>('[data-bk-next]')!;
	const index = Array.from(controls.querySelectorAll('a'));
	const status = root.querySelector<HTMLElement>('.bk-live')!;
	const leaf = frame.querySelector<HTMLElement>('.bk-leaf')!;
	const directory = root.querySelector('details')!;
	let current = 0;
	let turn: Animation | undefined;

	// The turn illustrates a committed change. It never owns state or copies the DOM.
	function show(position: number, animate: boolean) {
		const forward = position > current;
		if (pages[current].contains(document.activeElement)) frame.focus({ preventScroll: true });
		current = position;
		pages.forEach((page, i) => {
			page.hidden = i !== current;
			if (i === current) index[i].setAttribute('aria-current', 'page');
			else index[i].removeAttribute('aria-current');
		});
		previous.setAttribute('aria-disabled', String(current === 0));
		next.setAttribute('aria-disabled', String(current === pages.length - 1));
		status.textContent = `${current + 1} / ${pages.length} — ${index[current].title}`;

		turn?.cancel();
		if (animate && motion.matches) {
			turn = leaf.animate([
				{ transform: 'rotateY(0deg)', opacity: 0 },
				{ opacity: 1, offset: 0.15 },
				{ opacity: 1, offset: 0.7 },
				{ transform: 'rotateY(-180deg)', opacity: 0 },
			], { duration: 360, easing: 'ease-in-out', direction: forward ? 'normal' : 'reverse' });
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

	motion.addEventListener('change', () => turn?.cancel());
	window.addEventListener('hashchange', readFragment);
	frame.tabIndex = 0;
	controls.hidden = false;
	root.dataset.ready = 'true';
	show(0, false);
	readFragment();
}
