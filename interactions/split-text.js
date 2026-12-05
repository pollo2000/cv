// interactions/split-text.js
// [data-split]: parte el texto del elemento en letras (agrupadas por palabra)
// que entran una tras otra cuando el elemento aparece en pantalla.
// Accesible: el texto original queda en un .visually-hidden y las letras van
// en un envoltorio aria-hidden. Si el contenido cambia (i18n.js reemplaza el
// texto), se vuelve a partir y a animar.
// Debe iniciarse DESPUÉS de i18n.js, para que este guarde el texto original.

import { prefersReducedMotion } from '../utils/motion.js'
import { onceVisible } from '../utils/observe.js'

const SELECTOR = '[data-split]'
const VISIBLE = 'is-split-visible'

function sourceText(element) {
	const hidden = element.querySelector(':scope > .visually-hidden')
	return (hidden ? hidden.textContent : element.textContent).replace(/\s+/g, ' ').trim()
}

function build(element) {
	const text = sourceText(element)
	const sr = document.createElement('span')
	sr.className = 'visually-hidden'
	sr.textContent = text
	const visual = document.createElement('span')
	visual.setAttribute('aria-hidden', 'true')
	let index = 0
	text.split(' ').forEach((word, position) => {
		if (position > 0) visual.append(' ')
		const wordSpan = document.createElement('span')
		wordSpan.className = 'split__word'
		Array.from(word).forEach((char) => {
			const charSpan = document.createElement('span')
			charSpan.className = 'split__char'
			charSpan.textContent = char
			charSpan.style.setProperty('--split-index', index)
			index += 1
			wordSpan.append(charSpan)
		})
		visual.append(wordSpan)
	})
	element.replaceChildren(sr, visual)
}

function attach(element) {
	const observer = new MutationObserver(() => {
		observer.disconnect()
		element.classList.remove(VISIBLE)
		build(element)
		requestAnimationFrame(() => requestAnimationFrame(() => element.classList.add(VISIBLE)))
		observer.observe(element, { childList: true })
	})
	build(element)
	observer.observe(element, { childList: true })
	return () => observer.disconnect()
}

export function init(root = document) {
	if (prefersReducedMotion()) return () => {}
	const elements = Array.from(root.querySelectorAll(SELECTOR))
	const destroyers = elements.map(attach)
	elements.forEach((element) => element.classList.add('is-split'))
	const stop = onceVisible(elements, (element) => element.classList.add(VISIBLE))
	return () => {
		stop()
		destroyers.forEach((destroy) => destroy())
		elements.forEach((element) => {
			element.classList.remove('is-split', VISIBLE)
			element.textContent = sourceText(element)
		})
	}
}
