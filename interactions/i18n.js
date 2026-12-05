// interactions/i18n.js
// Cambia el idioma de toda la página sin recargar.
//  - El idioma original es el del HTML (<html lang>); sus textos son los del
//    propio HTML, así que la página funciona completa sin JS.
//  - Los demás idiomas viven en diccionarios JSON: <html data-i18n-src="i18n/{lang}.json">.
//  - [data-i18n="hero.title"]: el contenido del elemento (admite HTML del diccionario).
//  - [data-i18n-attr="aria-label:nav.menu; content:meta.description"]: atributos.
//    Un valor que en el diccionario es una lista se guarda como JSON (typewriter).
//  - [data-lang-option="en"]: botones para elegir (aria-pressed). Si están dentro
//    de [data-lang-switch], ese contenedor recibe --segmented-index.
// Recuerda la elección (localStorage "moons:lang"); la primera vez usa el idioma
// del navegador si está entre las opciones. El cambio se anima con una View
// Transition (i18n.css) y avisa con el evento "moons:langchange" en document.
// Debe iniciarse ANTES que las interactions que reescriben texto (split-text).

import { readStored, writeStored } from '../utils/storage.js'
import { withViewTransition } from '../utils/view-transition.js'

const STORAGE_KEY = 'moons:lang'
const SWAPPING = 'is-i18n-swapping'
const PENDING = 'is-i18n-pending'

function parsePairs(element) {
	return element.dataset.i18nAttr.split(';')
		.map((pair) => pair.split(':').map((part) => part.trim()))
		.filter(([name, key]) => name && key)
}

function lookup(dictionary, key) {
	return key.split('.').reduce((node, part) => node?.[part], dictionary)
}

export function init(root = document) {
	const html = document.documentElement
	const baseLang = html.lang
	const source = html.dataset.i18nSrc
	const texts = Array.from(root.querySelectorAll('[data-i18n]'), (element) => ({ element, original: element.innerHTML }))
	const attrs = Array.from(root.querySelectorAll('[data-i18n-attr]'), (element) => ({
		element,
		pairs: parsePairs(element).map(([name, key]) => ({ name, key, original: element.getAttribute(name) })),
	}))
	const options = Array.from(root.querySelectorAll('[data-lang-option]'))
	const dictionaries = new Map()
	let current = baseLang

	const load = async (lang) => {
		if (lang === baseLang) return null
		if (!dictionaries.has(lang)) {
			const response = await fetch(source.replace('{lang}', lang))
			if (!response.ok) throw new Error(`i18n: ${lang}`)
			dictionaries.set(lang, await response.json())
		}
		return dictionaries.get(lang)
	}

	const markOptions = (lang) => {
		options.forEach((option) => option.setAttribute('aria-pressed', String(option.dataset.langOption === lang)))
		root.querySelectorAll('[data-lang-switch]').forEach((group) => {
			const own = options.filter((option) => group.contains(option))
			const index = own.findIndex((option) => option.dataset.langOption === lang)
			if (index >= 0) group.style.setProperty('--segmented-index', index)
		})
	}

	const apply = (lang, dictionary) => {
		texts.forEach(({ element, original }) => {
			const value = dictionary ? lookup(dictionary, element.dataset.i18n) : original
			if (typeof value === 'string' && element.innerHTML !== value) element.innerHTML = value
		})
		attrs.forEach(({ element, pairs }) => pairs.forEach(({ name, key, original }) => {
			const value = dictionary ? lookup(dictionary, key) : original
			if (value === undefined || value === null) return
			element.setAttribute(name, typeof value === 'string' ? value : JSON.stringify(value))
		}))
		html.lang = lang
		markOptions(lang)
		current = lang
		document.dispatchEvent(new CustomEvent('moons:langchange', { detail: { lang } }))
	}

	const setLang = async (lang, animate) => {
		if (lang === current) {
			html.classList.remove(PENDING)
			markOptions(lang)
			return
		}
		let dictionary
		try {
			dictionary = await load(lang)
		} catch {
			html.classList.remove(PENDING)
			return
		}
		writeStored(STORAGE_KEY, lang)
		if (!animate) {
			apply(lang, dictionary)
			html.classList.remove(PENDING)
			return
		}
		html.classList.add(SWAPPING)
		await withViewTransition(() => apply(lang, dictionary))
		html.classList.remove(SWAPPING)
	}

	const onClick = (event) => setLang(event.currentTarget.dataset.langOption, true)
	options.forEach((option) => option.addEventListener('click', onClick))

	const offered = options.map((option) => option.dataset.langOption)
	const browser = (navigator.language || '').slice(0, offered[0]?.length || 0)
	const stored = readStored(STORAGE_KEY)
	const initial = stored || (offered.includes(browser) ? browser : baseLang)
	setLang(initial, false)

	return () => {
		options.forEach((option) => option.removeEventListener('click', onClick))
		apply(baseLang, null)
	}
}
