// interactions/spotlight.js
// [data-spotlight]: escribe la posición del puntero en --spotlight-x/-y y
// agrega .is-lit mientras el puntero está encima. Solo punteros precisos.
// El rect se mide en pointerenter y se invalida con scroll o resize.

import { isFinePointer } from '../utils/motion.js'
import { localPoint } from '../utils/geometry.js'

const SELECTOR = '[data-spotlight]'

function attach(element) {
	let rect = null
	let point = null
	let frame = 0

	const invalidate = () => {
		rect = null
	}

	const render = () => {
		frame = 0
		if (!point) return
		element.style.setProperty('--spotlight-x', `${point.x}px`)
		element.style.setProperty('--spotlight-y', `${point.y}px`)
	}

	const onEnter = (event) => {
		if (!isFinePointer(event)) return
		rect = element.getBoundingClientRect()
		window.addEventListener('scroll', invalidate, { passive: true })
		window.addEventListener('resize', invalidate)
	}

	const onMove = (event) => {
		if (!isFinePointer(event)) return
		if (!rect) rect = element.getBoundingClientRect()
		point = localPoint(rect, event)
		element.classList.add('is-lit')
		if (!frame) frame = requestAnimationFrame(render)
	}

	const reset = () => {
		cancelAnimationFrame(frame)
		frame = 0
		point = null
		rect = null
		element.classList.remove('is-lit')
		window.removeEventListener('scroll', invalidate)
		window.removeEventListener('resize', invalidate)
	}

	element.addEventListener('pointerenter', onEnter)
	element.addEventListener('pointermove', onMove)
	element.addEventListener('pointerleave', reset)

	return () => {
		reset()
		element.removeEventListener('pointerenter', onEnter)
		element.removeEventListener('pointermove', onMove)
		element.removeEventListener('pointerleave', reset)
		element.style.removeProperty('--spotlight-x')
		element.style.removeProperty('--spotlight-y')
	}
}

export function init(root = document) {
	const destroyers = Array.from(root.querySelectorAll(SELECTOR), attach)
	return () => destroyers.forEach((destroy) => destroy())
}
