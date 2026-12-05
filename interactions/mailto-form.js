// interactions/mailto-form.js
// form[data-mailto="correo@dominio"]: valida el formulario y abre el cliente de
// correo del visitante con el mensaje ya escrito (sin servidor).
//  - Campos: name="name", name="email", name="subject" (opcional), name="message".
//  - data-error-message / data-success-message: textos del toast.
//  - El form lleva novalidate: mientras haya errores tiene .is-submitted y los
//    campos inválidos se marcan (mailto-form.css); el foco va al primero.

const SELECTOR = 'form[data-mailto]'

function notify(message, type) {
	if (message) document.dispatchEvent(new CustomEvent('moons:toast', { detail: { message, type } }))
}

function attach(form) {
	const onSubmit = (event) => {
		event.preventDefault()
		if (!form.checkValidity()) {
			form.classList.add('is-submitted')
			form.querySelector(':invalid')?.focus()
			notify(form.dataset.errorMessage, 'error')
			return
		}
		const data = new FormData(form)
		const subject = data.get('subject') || `${data.get('name')}`
		const body = `${data.get('message')}\n\n— ${data.get('name')} <${data.get('email')}>`
		// En otra pestaña: si el correo se abre en un cliente web, la página no se cierra
		window.open(`mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank', 'noopener')
		notify(form.dataset.successMessage, 'success')
		form.classList.remove('is-submitted')
		form.reset()
	}
	form.setAttribute('novalidate', '')
	form.addEventListener('submit', onSubmit)
	return () => {
		form.removeEventListener('submit', onSubmit)
		form.removeAttribute('novalidate')
	}
}

export function init(root = document) {
	const destroyers = Array.from(root.querySelectorAll(SELECTOR), attach)
	return () => destroyers.forEach((destroy) => destroy())
}
