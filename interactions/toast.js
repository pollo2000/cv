// interactions/toast.js
// Muestra avisos en [data-toast-region] (aria-live). Cualquier pieza los pide
// sin importar este módulo, con un evento:
//   document.dispatchEvent(new CustomEvent('moons:toast', { detail: { message, type } }))
// type: "success" (palomita) o "error" (alerta). Cada aviso dura --toast-duration.
// Desde un módulo también se puede usar la función toast(message, type).

import { readTime } from '../utils/css-tokens.js'

const EVENT = 'moons:toast'
const SVG_NS = 'http://www.w3.org/2000/svg'
const ICONS = {
	success: 'M5 12.5l4.5 4.5L19 7.5',
	error: 'M12 8v5m0 3.5v.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
}

export function toast(message, type = 'success') {
	document.dispatchEvent(new CustomEvent(EVENT, { detail: { message, type } }))
}

function icon(type) {
	const svg = document.createElementNS(SVG_NS, 'svg')
	svg.setAttribute('class', 'toast__icon')
	svg.setAttribute('viewBox', '0 0 24 24')
	svg.setAttribute('aria-hidden', 'true')
	const path = document.createElementNS(SVG_NS, 'path')
	path.setAttribute('d', ICONS[type] || ICONS.success)
	svg.append(path)
	return svg
}

export function init(root = document) {
	const region = root.querySelector('[data-toast-region]')
	if (!region) return () => {}
	const timers = new Set()

	const show = (event) => {
		const { message, type } = event.detail || {}
		if (!message) return
		const item = document.createElement('p')
		item.className = `toast toast--${type || 'success'}`
		const text = document.createElement('span')
		text.textContent = message
		item.append(icon(type), text)
		region.append(item)
		const leave = setTimeout(() => {
			item.classList.add('is-leaving')
			item.addEventListener('transitionend', () => item.remove(), { once: true })
			const fallback = setTimeout(() => item.remove(), readTime(region, '--toast-duration'))
			timers.add(fallback)
		}, readTime(region, '--toast-duration'))
		timers.add(leave)
	}

	document.addEventListener(EVENT, show)
	return () => {
		document.removeEventListener(EVENT, show)
		timers.forEach((timer) => clearTimeout(timer))
		region.replaceChildren()
	}
}
