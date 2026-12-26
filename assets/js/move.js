/*
 * Sets --p from 0 to 1 while a [data-move] section travels through the screen.
 * With reduced motion or no JavaScript everything rests in place.
 */
(() => {
	const still = matchMedia('(prefers-reduced-motion: reduce)');
	const parts = [...document.querySelectorAll('[data-move]')];
	let queued = false;

	const draw = () => {
		queued = false;
		const height = window.innerHeight;
		parts.forEach((part) => {
			const box = part.getBoundingClientRect();
			if (box.bottom < -100 || box.top > height + 100) return;
			const progress = (height - box.top) / (height + box.height);
			part.style.setProperty('--p', Math.min(1, Math.max(0, progress)).toFixed(4));
		});
	};
	const queue = () => {
		if (queued || still.matches) return;
		queued = true;
		requestAnimationFrame(draw);
	};
	const reset = () => {
		if (still.matches) parts.forEach((part) => part.style.removeProperty('--p'));
		else queue();
	};

	window.addEventListener('scroll', queue, { passive: true });
	window.addEventListener('resize', queue);
	still.addEventListener('change', reset);
	reset();
})();
