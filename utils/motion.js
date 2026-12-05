// utils/motion.js
// prefers-reduced-motion observable: las interactions deben reaccionar cuando
// el usuario cambia la preferencia con la página abierta, no solo al cargar.

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotion() {
	return window.matchMedia(REDUCED_QUERY).matches
}

// Llama a callback(reduced) cada vez que cambia la preferencia.
// Devuelve la función para dejar de escuchar.
export function onReducedMotionChange(callback) {
	const query = window.matchMedia(REDUCED_QUERY)
	const handler = (event) => callback(event.matches)
	query.addEventListener('change', handler)
	return () => query.removeEventListener('change', handler)
}

// Puntero preciso (mouse, lápiz): los efectos de hover no tienen sentido en touch
export function isFinePointer(event) {
	return event.pointerType === 'mouse' || event.pointerType === 'pen'
}
