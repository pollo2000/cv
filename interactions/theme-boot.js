// interactions/theme-boot.js
// ÚNICO script clásico del kit (sin type="module"): va en el <head>, después de
// las hojas de estilo, y se ejecuta antes de pintar. Aplica el tema, el modo y
// el aviso de idioma guardados para que la página no parpadee con los de por
// defecto mientras cargan los módulos (theme-switch.js e i18n.js hacen el resto).
// No exporta nada; si algo falla, la página queda con los valores del HTML.
(function () {
	var html = document.documentElement
	try {
		var map = JSON.parse(html.getAttribute('data-theme-map') || '{}')
		var family = window.localStorage.getItem('moons:theme')
		var mode = window.localStorage.getItem('moons:mode')
		var lang = window.localStorage.getItem('moons:lang')
		if (!map[family]) family = html.getAttribute('data-theme-default')
		if (!mode) mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
		if (map[family]) html.setAttribute('data-theme', map[family][mode === 'dark' ? 1 : 0])
		html.setAttribute('data-mode', mode)
		if (lang && lang !== html.lang) html.classList.add('is-i18n-pending')
	} catch (error) {
		// Sin almacenamiento o con un mapa inválido: valores del HTML
	}
})()
