// interactions/typewriter.js
// [data-typewriter='["Frase uno", "Frase dos"]']: escribe cada frase letra por
// letra, la sostiene y la borra, en bucle. Velocidades: --typewriter-type,
// --typewriter-delete y --typewriter-hold.
// Si el atributo cambia (por ejemplo, i18n.js al cambiar de idioma) vuelve a
// empezar con las frases nuevas. Con prefers-reduced-motion cambia de frase sin
// escribir. El elemento debe ser aria-hidden y tener al lado el texto completo
// para lectores de pantalla (.visually-hidden).

import { prefersReducedMotion } from '../utils/motion.js'
import { readTime } from '../utils/css-tokens.js'

const SELECTOR = '[data-typewriter]'

function phrasesOf(element) {
	try {
		const list = JSON.parse(element.dataset.typewriter)
		return Array.isArray(list) ? list.map(String).filter(Boolean) : []
	} catch {
		return []
	}
}

function attach(element) {
	let timer = 0
	let phrases = []
	let index = 0
	let length = 0
	let deleting = false

	const config = () => ({
		type: readTime(element, '--typewriter-type'),
		erase: readTime(element, '--typewriter-delete'),
		hold: readTime(element, '--typewriter-hold'),
	})

	const tick = () => {
		const { type, erase, hold } = config()
		const phrase = phrases[index]
		if (prefersReducedMotion()) {
			element.textContent = phrase
			index = (index + 1) % phrases.length
			timer = setTimeout(tick, hold)
			return
		}
		length += deleting ? -1 : 1
		element.textContent = phrase.slice(0, length)
		let delay = deleting ? erase : type
		if (!deleting && length >= phrase.length) {
			deleting = true
			delay = hold
		} else if (deleting && length <= 0) {
			deleting = false
			index = (index + 1) % phrases.length
			delay = type
		}
		timer = setTimeout(tick, delay)
	}

	const restart = () => {
		clearTimeout(timer)
		phrases = phrasesOf(element)
		index = 0
		length = 0
		deleting = false
		if (!phrases.length) return
		element.textContent = ''
		tick()
	}

	const observer = new MutationObserver(restart)
	observer.observe(element, { attributes: true, attributeFilter: ['data-typewriter'] })
	restart()

	return () => {
		clearTimeout(timer)
		observer.disconnect()
		element.textContent = phrases[0] || ''
	}
}

export function init(root = document) {
	const destroyers = Array.from(root.querySelectorAll(SELECTOR), attach)
	return () => destroyers.forEach((destroy) => destroy())
}
