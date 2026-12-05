// interactions/print.js
// [data-print="#cv"]: imprime (o guarda como PDF) solo esa parte de la página.
// Mientras se imprime, <html> recibe data-print-target y la sección elegida
// .is-print-target (print.css oculta las demás [data-print-section]).
// <html data-print-theme="cappuccino">: tema claro para el papel; se restaura después.

const SELECTOR = '[data-print]'
const TARGET = 'is-print-target'

export function init(root = document) {
	const html = document.documentElement
	const buttons = Array.from(root.querySelectorAll(SELECTOR))
	let target = null
	let previousTheme = null

	const before = () => {
		if (html.dataset.printTheme) {
			previousTheme = html.dataset.theme
			html.dataset.theme = html.dataset.printTheme
		}
	}

	const after = () => {
		if (previousTheme) html.dataset.theme = previousTheme
		previousTheme = null
		target?.classList.remove(TARGET)
		target = null
		delete html.dataset.printTarget
	}

	const onClick = (event) => {
		target = document.querySelector(event.currentTarget.dataset.print)
		if (target) {
			target.classList.add(TARGET)
			html.dataset.printTarget = ''
		}
		window.print()
	}

	buttons.forEach((button) => button.addEventListener('click', onClick))
	window.addEventListener('beforeprint', before)
	window.addEventListener('afterprint', after)
	return () => {
		buttons.forEach((button) => button.removeEventListener('click', onClick))
		window.removeEventListener('beforeprint', before)
		window.removeEventListener('afterprint', after)
		after()
	}
}
