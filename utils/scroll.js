// utils/scroll.js
// Medidas del scroll y un suscriptor que agrupa scroll y resize en un solo
// requestAnimationFrame por cuadro (nunca trabaja más de una vez por frame).

const HALF = 0.5

function clamp01(value) {
	return Math.min(Math.max(value, 0), 1)
}

// Avance del scroll de la página: 0 arriba, 1 al final
export function pageProgress() {
	const max = document.documentElement.scrollHeight - window.innerHeight
	return max > 0 ? clamp01(window.scrollY / max) : 0
}

// Cuánto del elemento ya pasó por una línea horizontal del viewport (fracción
// de su alto, 0…1). line es la posición de la línea (0 arriba, 1 abajo).
export function viewportProgress(rect, viewportHeight, line = HALF) {
	if (rect.height <= 0) return 0
	return clamp01((viewportHeight * line - rect.top) / rect.height)
}

// Distancia en px del centro del elemento al centro del viewport (+ abajo, − arriba)
export function distanceToViewportCenter(top, height, viewportHeight) {
	return top + height * HALF - viewportHeight * HALF
}

// true si ya no se puede bajar más
export function isAtPageEnd() {
	return Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight
}

// callback() una vez por frame mientras hay scroll o resize, y una vez al empezar.
// Devuelve la función para dejar de escuchar.
export function onScrollFrame(callback) {
	let frame = 0
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(() => {
			frame = 0
			callback()
		})
	}
	window.addEventListener('scroll', schedule, { passive: true })
	window.addEventListener('resize', schedule)
	schedule()
	return () => {
		cancelAnimationFrame(frame)
		window.removeEventListener('scroll', schedule)
		window.removeEventListener('resize', schedule)
	}
}
