// interactions/appear.js
// [data-appear] (sin valor): oculta los elementos que están fuera de la pantalla
// al cargar y los muestra cuando entran con el scroll (IntersectionObserver).
// Lo que ya se ve al cargar no se toca, para no ocultar contenido ya pintado.
// [data-appear="intro"] es solo CSS: aquí se ignora.
// Con prefers-reduced-motion no oculta nada; si cambia, muestra lo pendiente.

import { prefersReducedMotion, onReducedMotionChange } from '../utils/motion.js'
import { readNumber } from '../utils/css-tokens.js'

const SELECTOR = '[data-appear]:not([data-appear="intro"])'
const PENDING = 'is-appear-pending'

export function init(root = document) {
	const elements = Array.from(root.querySelectorAll(SELECTOR))
	const scope = root === document ? document.documentElement : root
	let observer = null

	const show = (element) => {
		element.classList.remove(PENDING)
		observer?.unobserve(element)
	}

	const start = () => {
		if (prefersReducedMotion() || !('IntersectionObserver' in window)) return
		const threshold = readNumber(scope, '--appear-threshold')
		observer = new IntersectionObserver((entries) => {
			entries.filter((entry) => entry.isIntersecting).forEach((entry) => show(entry.target))
		}, { threshold })

		elements.forEach((element) => {
			if (element.getBoundingClientRect().top < window.innerHeight) return
			element.classList.add(PENDING)
			observer.observe(element)
		})
	}

	const stop = () => {
		observer?.disconnect()
		observer = null
		elements.forEach((element) => element.classList.remove(PENDING))
	}

	start()
	const stopListening = onReducedMotionChange((reduced) => {
		if (reduced) stop()
	})

	return () => {
		stopListening()
		stop()
	}
}
