/*
 * Easter eggs. Decoration only: nothing here is needed to use the page.
 * - Click a solid star and it pops. Pop five different ones for a star shower.
 * - Type "popoff" anywhere for the same shower.
 * - Pass over the sunglasses in the hero and they glint (CSS only).
 * With reduced motion the stars stay still and only the message shows.
 */
(() => {
	const goal = 5;
	const still = matchMedia('(prefers-reduced-motion: reduce)');
	const shape = document.querySelector('.pe-star__front');
	const colours = ['#ff85ac', '#900524', '#ffffff', '#ffc2d6'];
	const found = new Set();
	if (!shape) return;

	const note = document.createElement('p');
	note.className = 'pe-egg-note';
	note.setAttribute('role', 'status');
	document.querySelector('.home--e').append(note);
	let timer = 0;
	const say = (text, time = 1800) => {
		note.textContent = text;
		note.classList.add('is-on');
		clearTimeout(timer);
		timer = setTimeout(() => note.classList.remove('is-on'), time);
	};

	// Each flight is [x, y, dx, dy, size, delay, duration].
	const fly = (flights) => {
		if (still.matches) return;
		const layer = document.createElement('div');
		layer.className = 'pe-egg-layer';
		layer.setAttribute('aria-hidden', 'true');
		document.body.append(layer);
		Promise.all(flights.map(([x, y, dx, dy, size, delay, duration], i) => {
			const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
			svg.setAttribute('viewBox', '0 0 200 200');
			svg.append(shape.cloneNode());
			svg.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;color:${colours[i % colours.length]}`;
			layer.append(svg);
			return svg.animate([
				{ transform: 'scale(0.3)', opacity: 1 },
				{ transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) rotate(160deg)`, opacity: 1, offset: 0.6 },
				{ transform: `translate(${dx}px, ${dy}px) rotate(280deg) scale(0.4)`, opacity: 0 },
			], { delay, duration, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)', fill: 'both' }).finished;
		})).finally(() => layer.remove());
	};
	const pop = (x, y) => fly(Array.from({ length: 12 }, (_, i) => {
		const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
		const reach = 70 + Math.random() * 90;
		return [x, y, Math.cos(angle) * reach, Math.sin(angle) * reach + 30, 14 + Math.random() * 20, 0, 800 + Math.random() * 400];
	}));
	const shower = () => {
		fly(Array.from({ length: 44 }, () => [Math.random() * innerWidth, -40, (Math.random() - 0.5) * 160, innerHeight * (0.7 + Math.random() * 0.4), 18 + Math.random() * 38, Math.random() * 1100, 1600 + Math.random() * 1200]));
		say('You really popped off.', 3600);
	};

	document.addEventListener('click', (event) => {
		const star = event.target.closest('.pe-star');
		if (!star) return;
		pop(event.clientX, event.clientY);
		if (!still.matches) star.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 0.92 }, { scale: 1 }], { duration: 450, easing: 'ease-out' });
		found.add(star);
		if (found.size >= goal) {
			found.clear();
			shower();
		} else {
			say(`${found.size} of ${goal} stars found`);
		}
	});

	// Other scripts can use the same message and shower.
	document.addEventListener('popoff:say', (event) => say(event.detail, 2600));
	document.addEventListener('popoff:shower', shower);

	let typed = '';
	document.addEventListener('keydown', (event) => {
		if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
		typed = (typed + event.key.toLowerCase()).slice(-6);
		if (typed === 'popoff') shower();
	});
})();
