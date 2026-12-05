// interactions/counter.js
// [data-counter]: cuenta desde 0 hasta el número escrito en el elemento cuando
// entra en pantalla. data-counter="12.5" fija el valor (si no, se lee el texto);
// conserva los decimales que tenga. Duración: --counter-duration.
// Sin JS (o con prefers-reduced-motion) se ve el número final.

import { prefersReducedMotion } from '../utils/motion.js'
import { onceVisible } from '../utils/observe.js'
import { easeOutExpo } from '../utils/easing.js'
import { readTime } from '../utils/css-tokens.js'

const SELECTOR = '[data-counter]'

function parse(element) {
	const raw = (element.dataset.counter || element.textContent).trim()
	const value = parseFloat(raw)
	const decimals = (raw.split('.')[1] || '').length
	return Number.isFinite(value) ? { value, decimals } : null
}

export function init(root = document) {
	if (prefersReducedMotion()) return () => {}
	const items = Array.from(root.querySelectorAll(SELECTOR))
		.map((element) => ({ element, target: parse(element), final: element.textContent }))
		.filter(({ target }) => target)
	const frames = new Set()

	const format = ({ decimals }, value) => new Intl.NumberFormat(document.documentElement.lang, {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	}).format(value)

	items.forEach(({ element, target }) => {
		element.textContent = format(target, 0)
	})

	const run = (element) => {
		const item = items.find((entry) => entry.element === element)
		const duration = readTime(element, '--counter-duration')
		const start = performance.now()
		const step = (now) => {
			const t = duration > 0 ? Math.min((now - start) / duration, 1) : 1
			element.textContent = format(item.target, item.target.value * easeOutExpo(t))
			if (t < 1) {
				const id = requestAnimationFrame(step)
				frames.add(id)
			} else element.textContent = item.final
		}
		frames.add(requestAnimationFrame(step))
	}

	const stop = onceVisible(items.map(({ element }) => element), run)
	return () => {
		stop()
		frames.forEach((id) => cancelAnimationFrame(id))
		items.forEach(({ element, final }) => {
			element.textContent = final
		})
	}
}
