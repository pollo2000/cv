// interactions/touch-note.js
// [data-touch-note]: aviso que empieza con hidden. Si el visitante no lo cerró
// antes, se muestra (el CSS solo lo pinta en dispositivos sin hover). El botón
// [data-touch-note-close] lo esconde y lo recuerda en localStorage.

import { readStored, writeStored } from '../utils/storage.js'

const SELECTOR = '[data-touch-note]'
const CLOSE = '[data-touch-note-close]'
const STORAGE_KEY = 'moons-touch-note'
const DISMISSED = 'closed'

export function init(root = document) {
	const notes = Array.from(root.querySelectorAll(SELECTOR))
	const cleanups = notes.map((note) => {
		if (readStored(STORAGE_KEY) === DISMISSED) return () => {}
		note.hidden = false
		const button = note.querySelector(CLOSE)
		const onClose = () => {
			note.hidden = true
			writeStored(STORAGE_KEY, DISMISSED)
		}
		button?.addEventListener('click', onClose)
		return () => button?.removeEventListener('click', onClose)
	})
	return () => cleanups.forEach((cleanup) => cleanup())
}
