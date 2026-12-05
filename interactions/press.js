// interactions/press.js
// [data-press]: crea un <span class="press__ripple"> en el punto del pointerdown
// (mouse, touch o lápiz) o en el centro si se activa con teclado (click con
// detail 0). La onda se elimina al terminar su animación.
// Con prefers-reduced-motion no se dibuja (escuchando cambios).

import { prefersReducedMotion, onReducedMotionChange } from '../utils/motion.js'
import { localPoint, localCenter, coverCircle } from '../utils/geometry.js'

const SELECTOR = '[data-press]'

function ripple(element, point, rect) {
	const box = coverCircle(rect, point.x, point.y)
	const span = document.createElement('span')
	span.className = 'press__ripple'
	span.setAttribute('aria-hidden', 'true')
	span.style.setProperty('--press-left', `${box.left}px`)
	span.style.setProperty('--press-top', `${box.top}px`)
	span.style.setProperty('--press-size', `${box.size}px`)
	span.addEventListener('animationend', () => span.remove(), { once: true })
	element.append(span)
}

function attach(element, isReduced) {
	const isDisabled = () => element.matches(':disabled, [aria-disabled="true"]')

	const onPointerDown = (event) => {
		if (isReduced() || isDisabled() || event.button > 0) return
		const rect = element.getBoundingClientRect()
		ripple(element, localPoint(rect, event), rect)
	}

	// Enter o espacio: el navegador dispara click con detail 0
	const onClick = (event) => {
		if (event.detail !== 0 || isReduced() || isDisabled()) return
		const rect = element.getBoundingClientRect()
		ripple(element, localCenter(rect), rect)
	}

	element.addEventListener('pointerdown', onPointerDown)
	element.addEventListener('click', onClick)

	return () => {
		element.removeEventListener('pointerdown', onPointerDown)
		element.removeEventListener('click', onClick)
		element.querySelectorAll('.press__ripple').forEach((span) => span.remove())
	}
}

export function init(root = document) {
	let reduced = prefersReducedMotion()
	const destroyers = Array.from(root.querySelectorAll(SELECTOR), (element) => attach(element, () => reduced))
	const stopListening = onReducedMotionChange((value) => {
		reduced = value
	})

	return () => {
		stopListening()
		destroyers.forEach((destroy) => destroy())
	}
}
