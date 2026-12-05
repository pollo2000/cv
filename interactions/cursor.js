// interactions/cursor.js
// [data-cursor] en <body>: un punto y un anillo siguen al puntero (el cursor del
// sistema se conserva). El anillo llega con retraso (--cursor-smoothing), crece
// sobre enlaces y botones, se encoge al hacer clic y, sobre un elemento con
// data-cursor-label="Ver", muestra ese texto.
// Solo con puntero preciso y sin prefers-reduced-motion (escuchando cambios).

import { prefersReducedMotion, onReducedMotionChange } from '../utils/motion.js'
import { lerp } from '../utils/easing.js'
import { readNumber } from '../utils/css-tokens.js'

const INTERACTIVE = 'a, button, [role="switch"], label, input, textarea, select, [data-cursor-label]'
const FINE_QUERY = '(pointer: fine)'

function create() {
	const cursor = document.createElement('div')
	cursor.className = 'cursor is-hidden'
	cursor.setAttribute('aria-hidden', 'true')
	const dot = document.createElement('span')
	dot.className = 'cursor__dot'
	const ring = document.createElement('span')
	ring.className = 'cursor__ring'
	const label = document.createElement('span')
	label.className = 'cursor__label'
	ring.append(label)
	cursor.append(dot, ring)
	document.body.append(cursor)
	return { cursor, dot, ring, label }
}

function start() {
	const parts = create()
	const smoothing = readNumber(parts.cursor, '--cursor-smoothing')
	const target = { x: 0, y: 0 }
	const ring = { x: 0, y: 0 }
	let frame = 0

	const loop = () => {
		ring.x = lerp(ring.x, target.x, smoothing)
		ring.y = lerp(ring.y, target.y, smoothing)
		parts.ring.style.setProperty('--cursor-ring-x', `${ring.x}px`)
		parts.ring.style.setProperty('--cursor-ring-y', `${ring.y}px`)
		frame = Math.hypot(target.x - ring.x, target.y - ring.y) < 1 ? 0 : requestAnimationFrame(loop)
	}

	const onMove = (event) => {
		if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
		target.x = event.clientX
		target.y = event.clientY
		parts.dot.style.setProperty('--cursor-dot-x', `${target.x}px`)
		parts.dot.style.setProperty('--cursor-dot-y', `${target.y}px`)
		if (parts.cursor.classList.contains('is-hidden')) {
			ring.x = target.x
			ring.y = target.y
			parts.cursor.classList.remove('is-hidden')
		}
		if (!frame) frame = requestAnimationFrame(loop)
	}

	const onOver = (event) => {
		const element = event.target.closest?.(INTERACTIVE)
		const labelled = event.target.closest?.('[data-cursor-label]')
		parts.cursor.classList.toggle('is-hovering', Boolean(element))
		parts.cursor.classList.toggle('is-labeled', Boolean(labelled))
		parts.label.textContent = labelled ? labelled.dataset.cursorLabel : ''
	}

	const onDown = () => parts.cursor.classList.add('is-pressed')
	const onUp = () => parts.cursor.classList.remove('is-pressed')
	const onLeave = () => parts.cursor.classList.add('is-hidden')

	window.addEventListener('pointermove', onMove, { passive: true })
	document.addEventListener('pointerover', onOver)
	window.addEventListener('pointerdown', onDown)
	window.addEventListener('pointerup', onUp)
	document.documentElement.addEventListener('pointerleave', onLeave)

	return () => {
		cancelAnimationFrame(frame)
		window.removeEventListener('pointermove', onMove)
		document.removeEventListener('pointerover', onOver)
		window.removeEventListener('pointerdown', onDown)
		window.removeEventListener('pointerup', onUp)
		document.documentElement.removeEventListener('pointerleave', onLeave)
		parts.cursor.remove()
	}
}

export function init(root = document) {
	if (!root.querySelector('[data-cursor]') && !document.body.hasAttribute('data-cursor')) return () => {}
	const fine = window.matchMedia(FINE_QUERY)
	let stop = null
	const update = () => {
		const wanted = fine.matches && !prefersReducedMotion()
		if (wanted && !stop) stop = start()
		if (!wanted && stop) {
			stop()
			stop = null
		}
	}
	update()
	fine.addEventListener('change', update)
	const stopListening = onReducedMotionChange(update)
	return () => {
		fine.removeEventListener('change', update)
		stopListening()
		stop?.()
	}
}
