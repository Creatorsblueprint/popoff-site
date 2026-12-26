/*
 * Question page: a light that follows the pointer, the light switch and sending the form.
 * Easter eggs: the stars hidden in the dark, the switch, and asking "???".
 */
(() => {
	const page = document.querySelector('.pk');
	const say = (text) => document.dispatchEvent(new CustomEvent('popoff:say', { detail: text }));

	const photos = [...document.querySelectorAll('[data-dim]')];
	let frame = 0;
	addEventListener('pointermove', (event) => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => photos.forEach((photo) => {
			const box = photo.getBoundingClientRect();
			photo.style.setProperty('--lx', `${event.clientX - box.left}px`);
			photo.style.setProperty('--ly', `${event.clientY - box.top}px`);
		}));
	}, { passive: true });

	const lamp = document.querySelector('[data-lamp]');
	lamp.hidden = false;
	lamp.addEventListener('click', () => {
		const lit = page.classList.toggle('is-lit');
		lamp.setAttribute('aria-pressed', String(lit));
		say(lit ? 'Oh no, we can see you.' : 'Phew. You’re a stranger again.');
	});

	const form = document.querySelector('[data-ask]');
	const sent = document.querySelector('[data-sent]');
	const error = form.querySelector('[data-error]');
	const button = form.querySelector('[type="submit"]');
	const question = form.elements.question;

	form.querySelectorAll('[data-idea]').forEach((idea) => idea.addEventListener('click', () => {
		question.value = idea.textContent;
		question.focus();
	}));
	question.addEventListener('input', (event) => {
		if (event.data === '?' && question.value.endsWith('???')) say('Okay, okay, we’re listening.');
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		error.textContent = '';
		if (!question.value.trim()) {
			error.textContent = 'Type a question first.';
			question.focus();
			return;
		}
		if (!form.getAttribute('action')) {
			error.textContent = 'This form isn’t connected to an inbox yet, so nothing was sent.';
			return;
		}
		button.disabled = true;
		try {
			const response = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(20000) });
			const result = await response.json();
			if (!result.ok) throw new Error('Not saved');
			form.reset();
			form.hidden = true;
			sent.hidden = false;
			sent.focus();
			document.dispatchEvent(new CustomEvent('popoff:shower'));
		} catch {
			error.textContent = `That didn’t send. Your question is still here, so try again or email ${form.dataset.email}.`;
		} finally {
			button.disabled = false;
		}
	});
	sent.querySelector('[data-again]').addEventListener('click', () => {
		sent.hidden = true;
		form.hidden = false;
		question.focus();
	});
})();
