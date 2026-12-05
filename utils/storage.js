// utils/storage.js
// localStorage que nunca rompe la página: en modo privado, con el almacenamiento
// bloqueado o lleno, leer devuelve el respaldo y guardar no hace nada.

export function readStored(key, fallback = null) {
	try {
		const value = window.localStorage.getItem(key)
		return value === null ? fallback : value
	} catch {
		return fallback
	}
}

export function writeStored(key, value) {
	try {
		window.localStorage.setItem(key, value)
	} catch {
		// Sin almacenamiento: la preferencia dura lo que dure la página
	}
}
