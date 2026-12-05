// utils/observe.js
// Llama a callback(element) la primera vez que cada elemento entra en pantalla.
// Sin IntersectionObserver, lo llama enseguida para no dejar nada sin mostrar.
// Devuelve la función para dejar de observar.

export function onceVisible(elements, callback, threshold = 0) {
	const list = Array.from(elements)
	if (!('IntersectionObserver' in window)) {
		list.forEach(callback)
		return () => {}
	}
	const observer = new IntersectionObserver((entries) => {
		entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
			observer.unobserve(entry.target)
			callback(entry.target)
		})
	}, { threshold })
	list.forEach((element) => observer.observe(element))
	return () => observer.disconnect()
}
