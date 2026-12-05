// utils/easing.js
// Curvas de animación para lo que se anima desde JS (contadores, scroll).
// Reciben t en 0…1 y devuelven el avance en 0…1.

const CUBIC = 3
const EXPO_BASE = 2
const EXPO_SCALE = 10

export function easeOutCubic(t) {
	return 1 - (1 - t) ** CUBIC
}

export function easeOutExpo(t) {
	return t >= 1 ? 1 : 1 - EXPO_BASE ** (-EXPO_SCALE * t)
}

// Interpolación lineal de a hacia b
export function lerp(a, b, t) {
	return a + (b - a) * t
}
