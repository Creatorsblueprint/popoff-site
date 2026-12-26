/*
 * Moves the 2.5D layers by setting --dx and --dy (-1 to 1) on each scene.
 * With a mouse they follow the pointer; on touch screens they follow the scroll.
 * Visitors who prefer reduced motion keep the still view.
 */
(() => {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const clamp = (value) => Math.max(-1, Math.min(1, value));
	const set = (scene, x, y) => {
		scene.style.setProperty('--dx', x.toFixed(3));
		scene.style.setProperty('--dy', y.toFixed(3));
	};

	if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
		document.querySelectorAll('[data-depth]').forEach((scene) => {
			let frame = 0;
			const queue = (x, y) => {
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(() => set(scene, x, y));
			};
			scene.addEventListener('pointermove', (event) => {
				const box = scene.getBoundingClientRect();
				queue(clamp(((event.clientX - box.left) / box.width) * 2 - 1), clamp(((event.clientY - box.top) / box.height) * 2 - 1));
			});
			scene.addEventListener('pointerleave', () => queue(0, 0));
		});
		return;
	}

	// Touch: 1 as a scene enters at the bottom, 0 in the middle, -1 as it leaves at the top.
	const visible = new Set();
	let queued = false;
	const update = () => {
		queued = false;
		const half = window.innerHeight / 2;
		const moves = [...visible].map((scene) => {
			const box = scene.getBoundingClientRect();
			return [scene, clamp((box.top + box.height / 2 - half) / (half + box.height / 2))];
		});
		moves.forEach(([scene, progress]) => set(scene, progress, progress));
	};
	const queue = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	};
	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => visible[entry.isIntersecting ? 'add' : 'delete'](entry.target));
		queue();
	});

	document.querySelectorAll('[data-depth], [data-depth-scroll]').forEach((scene) => observer.observe(scene));
	window.addEventListener('scroll', queue, { passive: true });
	window.addEventListener('resize', queue);
})();
