// interactions/parallax.js
// [data-parallax]: el elemento se desplaza en vertical más lento (o más rápido)
// que el scroll. Velocidad por instancia con --parallax-speed (negativa = al revés).
// La posición base se mide sin el desplazamiento (al iniciar y en resize):
// durante el scroll no se lee el layout. Apagado con prefers-reduced-motion.

import { prefersReducedMotion, onReducedMotionChange } from '../utils/motion.js'
import { distanceToViewportCenter, onScrollFrame } from '../utils/scroll.js'
import { readNumber } from '../utils/css-tokens.js'

const SELECTOR = '[data-parallax]'

export function init(root = document) {
	const elements = Array.from(root.querySelectorAll(SELECTOR))
	if (!elements.length) return () => {}
	let items = []
	let stopScroll = null

	const measure = () => {
		items = elements.map((element) => {
			element.style.removeProperty('--parallax-y')
			const rect = element.getBoundingClientRect()
			return { element, top: rect.top + window.scrollY, height: rect.height, speed: readNumber(element, '--parallax-speed') }
		})
	}

	const render = () => {
		items.forEach(({ element, top, height, speed }) => {
			const distance = distanceToViewportCenter(top - window.scrollY, height, window.innerHeight)
			element.style.setProperty('--parallax-y', `${-distance * speed}px`)
		})
	}

	const start = () => {
		if (stopScroll || prefersReducedMotion()) return
		measure()
		stopScroll = onScrollFrame(render)
		window.addEventListener('resize', measure)
	}

	const stop = () => {
		stopScroll?.()
		stopScroll = null
		window.removeEventListener('resize', measure)
		elements.forEach((element) => element.style.removeProperty('--parallax-y'))
	}

	start()
	const stopListening = onReducedMotionChange((reduced) => (reduced ? stop() : start()))
	return () => {
		stopListening()
		stop()
	}
}
