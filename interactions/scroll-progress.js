// interactions/scroll-progress.js
// [data-scroll-progress="page"]: escribe en el elemento --scroll-progress (0…1)
// con el avance del scroll de toda la página (barra de lectura).
// [data-scroll-progress] (sin valor): el avance del propio elemento al cruzar la
// mitad del viewport (por ejemplo, la línea de una .timeline que se llena).

import { pageProgress, viewportProgress, onScrollFrame } from '../utils/scroll.js'

const SELECTOR = '[data-scroll-progress]'

export function init(root = document) {
	const elements = Array.from(root.querySelectorAll(SELECTOR))
	if (!elements.length) return () => {}

	const render = () => {
		elements.forEach((element) => {
			const value = element.dataset.scrollProgress === 'page'
				? pageProgress()
				: viewportProgress(element.getBoundingClientRect(), window.innerHeight)
			element.style.setProperty('--scroll-progress', value)
		})
	}

	const stop = onScrollFrame(render)
	return () => {
		stop()
		elements.forEach((element) => element.style.removeProperty('--scroll-progress'))
	}
}
