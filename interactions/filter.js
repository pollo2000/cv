// interactions/filter.js
// [data-filter-group]: botones [data-filter="web"] (o "*" para todos, con
// aria-pressed) muestran solo los [data-filter-tags="web diseño"] del grupo.
// Los elementos se reacomodan con una View Transition; sin soporte, los que
// vuelven a aparecer entran con .is-filter-entering.
// [data-filter-status="Mostrando {n} proyectos"]: texto (aria-live) con el
// total visible; se actualiza también si cambia el atributo (i18n.js).

import { withViewTransition, canTransition } from '../utils/view-transition.js'

const SELECTOR = '[data-filter-group]'
const ENTERING = 'is-filter-entering'

function attach(group) {
	const buttons = Array.from(group.querySelectorAll('[data-filter]'))
	const items = Array.from(group.querySelectorAll('[data-filter-tags]'))
	const status = group.querySelector('[data-filter-status]')
	let value = buttons.find((button) => button.getAttribute('aria-pressed') === 'true')?.dataset.filter || '*'

	const matches = (item) => value === '*' || item.dataset.filterTags.split(' ').includes(value)

	const renderStatus = () => {
		if (!status) return
		const count = items.filter((item) => !item.hidden).length
		status.textContent = status.dataset.filterStatus.replace('{n}', count)
	}

	const update = () => {
		items.forEach((item) => {
			const show = matches(item)
			if (show && item.hidden && !canTransition()) {
				item.classList.add(ENTERING)
				item.addEventListener('animationend', () => item.classList.remove(ENTERING), { once: true })
			}
			item.hidden = !show
		})
		buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === value)))
		renderStatus()
	}

	const onClick = (event) => {
		const next = event.currentTarget.dataset.filter
		if (next === value) return
		value = next
		items.forEach((item, index) => {
			item.style.viewTransitionName = `filter-item-${index}`
		})
		withViewTransition(update).then(() => items.forEach((item) => item.style.removeProperty('view-transition-name')))
	}

	buttons.forEach((button) => button.addEventListener('click', onClick))
	const observer = status ? new MutationObserver(renderStatus) : null
	observer?.observe(status, { attributes: true, attributeFilter: ['data-filter-status'] })
	update()

	return () => {
		observer?.disconnect()
		buttons.forEach((button) => button.removeEventListener('click', onClick))
		items.forEach((item) => {
			item.hidden = false
		})
	}
}

export function init(root = document) {
	const destroyers = Array.from(root.querySelectorAll(SELECTOR), attach)
	return () => destroyers.forEach((destroy) => destroy())
}
