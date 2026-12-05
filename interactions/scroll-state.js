// interactions/scroll-state.js
// Marca en <html> el estado del scroll para que el CSS reaccione:
//  - data-scroll-state: la interaction está activa (sin JS no se oculta nada);
//  - data-scrolled: se bajó más de --scroll-state-threshold;
//  - data-scroll-direction="up" | "down": la última dirección (con tolerancia
//    --scroll-state-tolerance para no parpadear con el scroll inercial).
// En scroll-state.css: [data-show-on-scroll] aparece al bajar (volver arriba) y
// [data-hide-on-scroll] se esconde al bajar y vuelve al subir (encabezado).

import { onScrollFrame } from '../utils/scroll.js'
import { readLength } from '../utils/css-tokens.js'

export function init() {
	const html = document.documentElement
	const threshold = readLength(html, '--scroll-state-threshold')
	const tolerance = readLength(html, '--scroll-state-tolerance')
	let last = window.scrollY

	html.dataset.scrollState = ''
	const render = () => {
		const y = window.scrollY
		html.toggleAttribute('data-scrolled', y > threshold)
		if (Math.abs(y - last) < tolerance) return
		html.dataset.scrollDirection = y > last ? 'down' : 'up'
		last = y
	}

	const stop = onScrollFrame(render)
	return () => {
		stop()
		delete html.dataset.scrollState
		delete html.dataset.scrollDirection
		html.removeAttribute('data-scrolled')
	}
}
