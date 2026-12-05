// interactions/theme-switch.js
// Familias de tema con modo claro y oscuro, elegibles por el visitante.
//  - <html data-theme-map='{"tokio": ["tokio-dia", "tokio"], …}'>: cada familia
//    con su tema claro y su tema oscuro (los nombres de data-theme).
//    data-theme-default="tokio": la familia si el visitante no eligió ninguna.
//  - [data-theme-option="matcha"]: botones que eligen la familia (aria-pressed).
//  - [data-mode-toggle]: interruptores (role="switch") del modo oscuro (aria-checked).
//  - [data-theme-follow="sakura"]: elementos que muestran esa familia en el modo
//    actual (vistas previas: reciben su propio data-theme).
// Guarda la elección (localStorage "moons:theme" y "moons:mode"); sin modo
// guardado sigue a prefers-color-scheme, también si cambia con la página abierta.
// El cambio se anima con un círculo que crece desde el botón (View Transition,
// theme-switch.css) y actualiza <meta name="theme-color">.
// theme-boot.js aplica lo guardado antes de pintar, para no parpadear.

import { readStored, writeStored } from '../utils/storage.js'
import { withViewTransition } from '../utils/view-transition.js'
import { coverRadius, rectCenter } from '../utils/geometry.js'
import { readToken } from '../utils/css-tokens.js'

const THEME_KEY = 'moons:theme'
const MODE_KEY = 'moons:mode'
const DARK_QUERY = '(prefers-color-scheme: dark)'
const REVEALING = 'is-theme-revealing'

function readMap(html) {
	try {
		return JSON.parse(html.dataset.themeMap || '{}')
	} catch {
		return {}
	}
}

export function init(root = document) {
	const html = document.documentElement
	const map = readMap(html)
	const families = Object.keys(map)
	if (!families.length) return () => {}

	const options = Array.from(root.querySelectorAll('[data-theme-option]'))
	const toggles = Array.from(root.querySelectorAll('[data-mode-toggle]'))
	const followers = Array.from(root.querySelectorAll('[data-theme-follow]'))
	const meta = document.querySelector('meta[name="theme-color"]')
	const darkQuery = window.matchMedia(DARK_QUERY)

	const storedFamily = readStored(THEME_KEY)
	let family = families.includes(storedFamily) ? storedFamily : (html.dataset.themeDefault || families[0])
	let mode = readStored(MODE_KEY) || (darkQuery.matches ? 'dark' : 'light')

	const themeOf = (name) => (map[name] || map[family])[mode === 'dark' ? 1 : 0]

	const apply = () => {
		html.dataset.theme = themeOf(family)
		html.dataset.mode = mode
		options.forEach((option) => option.setAttribute('aria-pressed', String(option.dataset.themeOption === family)))
		toggles.forEach((toggle) => toggle.setAttribute('aria-checked', String(mode === 'dark')))
		followers.forEach((element) => {
			element.dataset.theme = themeOf(element.dataset.themeFollow)
		})
		if (meta) meta.content = readToken(html, '--color-bg')
		document.dispatchEvent(new CustomEvent('moons:themechange', { detail: { family, mode, theme: html.dataset.theme } }))
	}

	// El círculo nace en el puntero o, con teclado, en el centro del botón
	const change = (update, event) => {
		const origin = event && event.detail !== 0 && event.clientX !== undefined
			? { x: event.clientX, y: event.clientY }
			: rectCenter(event.currentTarget.getBoundingClientRect())
		const radius = coverRadius({ width: window.innerWidth, height: window.innerHeight }, origin.x, origin.y)
		html.style.setProperty('--theme-reveal-x', `${origin.x}px`)
		html.style.setProperty('--theme-reveal-y', `${origin.y}px`)
		html.style.setProperty('--theme-reveal-r', `${radius}px`)
		html.classList.add(REVEALING)
		withViewTransition(() => {
			update()
			apply()
		}).then(() => html.classList.remove(REVEALING))
	}

	const onOption = (event) => {
		const next = event.currentTarget.dataset.themeOption
		if (next === family || !map[next]) return
		change(() => {
			family = next
			writeStored(THEME_KEY, family)
		}, event)
	}

	const onToggle = (event) => change(() => {
		mode = mode === 'dark' ? 'light' : 'dark'
		writeStored(MODE_KEY, mode)
	}, event)

	const onSystem = (event) => {
		if (readStored(MODE_KEY)) return
		mode = event.matches ? 'dark' : 'light'
		apply()
	}

	options.forEach((option) => option.addEventListener('click', onOption))
	toggles.forEach((toggle) => toggle.addEventListener('click', onToggle))
	darkQuery.addEventListener('change', onSystem)
	apply()

	return () => {
		options.forEach((option) => option.removeEventListener('click', onOption))
		toggles.forEach((toggle) => toggle.removeEventListener('click', onToggle))
		darkQuery.removeEventListener('change', onSystem)
	}
}
