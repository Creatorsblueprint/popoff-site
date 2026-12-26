/* Mobile menu. Without JavaScript the links simply stay visible. */
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
	const toggle = document.querySelector('[data-nav-toggle]');
	const menu = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
	if (!menu) return;

	const setOpen = (open) => {
		toggle.setAttribute('aria-expanded', String(open));
		menu.classList.toggle('is-open', open);
	};

	toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
	menu.addEventListener('click', (event) => {
		if (event.target.closest('a')) setOpen(false);
	});
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
			setOpen(false);
			toggle.focus();
		}
	});
	document.addEventListener('click', (event) => {
		if (!menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
	});
});
