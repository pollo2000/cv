// interactions/copy.js
// [data-copy="texto"]: al pulsar, copia el texto al portapapeles y avisa con un
// toast (data-copy-message, o data-copy-error si el navegador no lo permite).

const SELECTOR = '[data-copy]'

function notify(message, type) {
	if (message) document.dispatchEvent(new CustomEvent('moons:toast', { detail: { message, type } }))
}

export function init(root = document) {
	const buttons = Array.from(root.querySelectorAll(SELECTOR))
	const onClick = async (event) => {
		const button = event.currentTarget
		try {
			await navigator.clipboard.writeText(button.dataset.copy)
			notify(button.dataset.copyMessage, 'success')
		} catch {
			notify(button.dataset.copyError, 'error')
		}
	}
	buttons.forEach((button) => button.addEventListener('click', onClick))
	return () => buttons.forEach((button) => button.removeEventListener('click', onClick))
}
