// utils/view-transition.js
// Ejecuta update() dentro de una View Transition si el navegador la tiene y el
// usuario no pidió menos movimiento; si no, la ejecuta directo.
// Devuelve una promesa que se cumple cuando termina la animación (o enseguida).

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

export function canTransition() {
	return typeof document.startViewTransition === 'function' && !window.matchMedia(REDUCED_QUERY).matches
}

export function withViewTransition(update) {
	if (!canTransition()) {
		update()
		return Promise.resolve()
	}
	const transition = document.startViewTransition(update)
	return transition.finished.catch(() => {})
}
