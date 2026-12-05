// interactions/magnetic.js
// [data-magnetic]: desplaza el elemento hacia el puntero, proporcional a la
// distancia al centro (--magnetic-strength) y limitado a --magnetic-max-offset.
// Config y rect se leen en pointerenter; se invalidan con scroll o resize.
// Solo punteros precisos; se desactiva con prefers-reduced-motion (escuchando cambios).

import { isFinePointer, prefersReducedMotion, onReducedMotionChange } from '../utils/motion.js'
import { offsetFromCenter, clamp } from '../utils/geometry.js'
import { readNumber, readLength } from '../utils/css-tokens.js'

const SELECTOR = '[data-magnetic]'

function attach(element, isReduced) {
	let rect = null
	let strength = 0
	let maxOffset = 0
	let target = null
	let frame = 0

	const invalidate = () => {
		rect = null
	}

	const measure = () => {
		rect = element.getBoundingClientRect()
		strength = readNumber(element, '--magnetic-strength')
		maxOffset = readLength(element, '--magnetic-max-offset')
	}

	const render = () => {
		frame = 0
		if (!target) return
		element.style.setProperty('--magnetic-x', `${target.x}px`)
		element.style.setProperty('--magnetic-y', `${target.y}px`)
	}

	const reset = () => {
		cancelAnimationFrame(frame)
		frame = 0
		target = null
		rect = null
		element.classList.remove('is-attracted')
		element.style.removeProperty('--magnetic-x')
		element.style.removeProperty('--magnetic-y')
		window.removeEventListener('scroll', invalidate)
		window.removeEventListener('resize', invalidate)
	}

	const onEnter = (event) => {
		if (!isFinePointer(event) || isReduced()) return
		measure()
		window.addEventListener('scroll', invalidate, { passive: true })
		window.addEventListener('resize', invalidate)
	}

	const onMove = (event) => {
		if (!isFinePointer(event) || isReduced()) return
		if (!rect) measure()
		const offset = offsetFromCenter(rect, event)
		target = {
			x: clamp(offset.x * strength, -maxOffset, maxOffset),
			y: clamp(offset.y * strength, -maxOffset, maxOffset),
		}
		element.classList.add('is-attracted')
		if (!frame) frame = requestAnimationFrame(render)
	}

	element.addEventListener('pointerenter', onEnter)
	element.addEventListener('pointermove', onMove)
	element.addEventListener('pointerleave', reset)

	return {
		reset,
		destroy() {
			reset()
			element.removeEventListener('pointerenter', onEnter)
			element.removeEventListener('pointermove', onMove)
			element.removeEventListener('pointerleave', reset)
		},
	}
}

export function init(root = document) {
	let reduced = prefersReducedMotion()
	const instances = Array.from(root.querySelectorAll(SELECTOR), (element) => attach(element, () => reduced))

	const stopListening = onReducedMotionChange((value) => {
		reduced = value
		if (reduced) instances.forEach((instance) => instance.reset())
	})

	return () => {
		stopListening()
		instances.forEach((instance) => instance.destroy())
	}
}
