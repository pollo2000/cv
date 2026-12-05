// interactions/scrollspy.js
// [data-scrollspy]: dentro de ese contenedor, el enlace a la sección que se está
// leyendo recibe aria-current="true". Activa es la última sección cuyo borde
// superior ya pasó la línea --scrollspy-line (fracción del alto del viewport);
// al llegar al final de la página, la última.

import { isAtPageEnd, onScrollFrame } from '../utils/scroll.js'
import { readNumber } from '../utils/css-tokens.js'

const SELECTOR = '[data-scrollspy]'

function attach(nav) {
	const links = Array.from(nav.querySelectorAll('a[href^="#"]'))
		.map((link) => ({ link, section: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
		.filter(({ section }) => section)
	if (!links.length) return () => {}
	let active = null

	const render = () => {
		const line = window.innerHeight * readNumber(nav, '--scrollspy-line')
		let current = null
		if (isAtPageEnd()) current = links.at(-1)
		else links.forEach((item) => {
			if (item.section.getBoundingClientRect().top <= line) current = item
		})
		if (current === active) return
		active?.link.removeAttribute('aria-current')
		current?.link.setAttribute('aria-current', 'true')
		active = current
	}

	const stop = onScrollFrame(render)
	return () => {
		stop()
		active?.link.removeAttribute('aria-current')
	}
}

export function init(root = document) {
	const destroyers = Array.from(root.querySelectorAll(SELECTOR), attach)
	return () => destroyers.forEach((destroy) => destroy())
}
