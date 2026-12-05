// utils/geometry.js
// Cálculos con rectángulos (DOMRect o cualquier objeto con left/top/width/height)
// y coordenadas de puntero (clientX/clientY). Protegidos contra ancho o alto 0.

const HALF = 0.5

// Punto del puntero relativo a la esquina superior izquierda del rect, en px
export function localPoint(rect, event) {
	return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

// Distancia del puntero al centro del rect, en px
export function offsetFromCenter(rect, event) {
	return {
		x: event.clientX - (rect.left + rect.width * HALF),
		y: event.clientY - (rect.top + rect.height * HALF),
	}
}

// Igual que offsetFromCenter, normalizado a -1…1 (0 si el rect no tiene tamaño)
export function normalizedFromCenter(rect, event) {
	const { x, y } = offsetFromCenter(rect, event)
	const halfW = rect.width * HALF
	const halfH = rect.height * HALF
	return { x: halfW > 0 ? x / halfW : 0, y: halfH > 0 ? y / halfH : 0 }
}

// Centro del rect en coordenadas locales (para eventos de teclado sin puntero)
export function localCenter(rect) {
	return { x: rect.width * HALF, y: rect.height * HALF }
}

// Radio de un círculo con centro en (x, y) que cubre todo el rect: la distancia
// a la esquina más lejana
export function coverRadius(rect, x, y) {
	const dx = Math.max(x, rect.width - x)
	const dy = Math.max(y, rect.height - y)
	return Math.hypot(dx, dy)
}

// Caja cuadrada (posición de su esquina y lado) del círculo con centro en (x, y)
// que cubre todo el rect: lo que necesita un ripple
export function coverCircle(rect, x, y) {
	const radius = coverRadius(rect, x, y)
	return { left: x - radius, top: y - radius, size: radius + radius }
}

export function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max)
}

// Centro del rect en coordenadas del viewport (para originar un efecto en un botón)
export function rectCenter(rect) {
	return { x: rect.left + rect.width * HALF, y: rect.top + rect.height * HALF }
}
