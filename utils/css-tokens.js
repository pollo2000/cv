// utils/css-tokens.js
// Leer tokens desde JS. Los tokens de configuración están registrados con
// @property, así que getComputedStyle devuelve el valor ya computado
// (px para <length>, deg para <angle>, s o ms para <time>).
// Si el token no existe o no se puede leer, se devuelve el valor de respaldo.

const MS_PER_SECOND = 1000

export function readToken(element, name) {
	return getComputedStyle(element).getPropertyValue(name).trim()
}

export function readNumber(element, name, fallback = 0) {
	const value = parseFloat(readToken(element, name))
	return Number.isFinite(value) ? value : fallback
}

// <length> ya computado: siempre px
export const readLength = readNumber

// <angle> ya computado: siempre deg
export const readAngle = readNumber

// <time>: el navegador puede serializar en s o en ms. Devuelve milisegundos.
export function readTime(element, name, fallback = 0) {
	const raw = readToken(element, name)
	const value = parseFloat(raw)
	if (!Number.isFinite(value)) return fallback
	if (raw.endsWith('ms')) return value
	if (raw.endsWith('s')) return value * MS_PER_SECOND
	return value
}
