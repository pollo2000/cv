// interactions/tilt.js
// [data-tilt]: el elemento se inclina en 3D hacia el puntero.
// [data-tilt="glare"]: además, un brillo sigue al puntero.
// Contrato del kit: init(root) → destroy(). Pointer events, solo punteros
// precisos; config (--tilt-max-rotation, --tilt-scale) y rect se leen en
// pointerenter (antes de inclinar) y se invalidan con scroll o resize.
// Se desactiva con prefers-reduced-motion, escuchando cambios.

import { isFinePointer, prefersReducedMotion, onReducedMotionChange } from '../utils/motion.js'
import { normalizedFromCenter, localPoint } from '../utils/geometry.js'
import { readNumber, readAngle } from '../utils/css-tokens.js'

const SELECTOR = '[data-tilt]'
const ACTIVE = 'is-tilting'

function attach(element, isReduced) {
	let rect = null
	let maxRotation = 0
	let scale = 1
	let pointer = null
	let frame = 0

	const invalidate = () => {
		rect = null
	}

	const measure = () => {
		rect = element.getBoundingClientRect()
		maxRotation = readAngle(element, '--tilt-max-rotation')
		scale = readNumber(element, '--tilt-scale', 1)
	}

	const render = () => {
		frame = 0
		if (!pointer || !rect) return
		const { x, y } = normalizedFromCenter(rect, pointer)
		const local = localPoint(rect, pointer)
		element.style.setProperty('--tilt-current-scale', scale)
		element.style.setProperty('--tilt-rot-x', `${-y * maxRotation}deg`)
		element.style.setProperty('--tilt-rot-y', `${x * maxRotation}deg`)
		element.style.setProperty('--tilt-glare-x', `${local.x}px`)
		element.style.setProperty('--tilt-glare-y', `${local.y}px`)
		element.classList.add(ACTIVE)
	}

	const reset = () => {
		cancelAnimationFrame(frame)
		frame = 0
		pointer = null
		rect = null
		element.classList.remove(ACTIVE)
		;['--tilt-current-scale', '--tilt-rot-x', '--tilt-rot-y', '--tilt-glare-x', '--tilt-glare-y']
			.forEach((name) => element.style.removeProperty(name))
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
		pointer = { clientX: event.clientX, clientY: event.clientY }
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
