// main.js
// Punto de entrada del portafolio: activa las interactions del kit.
// Cada una exporta init(root = document) y devuelve su destroy().
// Orden: i18n primero (guarda los textos originales) y split-text después
// (reescribe los títulos en letras); el resto no depende del orden.

import { init as initI18n } from './interactions/i18n.js'
import { init as initThemeSwitch } from './interactions/theme-switch.js'
import { init as initSplitText } from './interactions/split-text.js'
import { init as initAppear } from './interactions/appear.js'
import { init as initTilt } from './interactions/tilt.js'
import { init as initSpotlight } from './interactions/spotlight.js'
import { init as initMagnetic } from './interactions/magnetic.js'
import { init as initPress } from './interactions/press.js'
import { init as initParallax } from './interactions/parallax.js'
import { init as initScrollProgress } from './interactions/scroll-progress.js'
import { init as initScrollState } from './interactions/scroll-state.js'
import { init as initScrollspy } from './interactions/scrollspy.js'
import { init as initCounter } from './interactions/counter.js'
import { init as initTypewriter } from './interactions/typewriter.js'
import { init as initCursor } from './interactions/cursor.js'
import { init as initFilter } from './interactions/filter.js'
import { init as initToast } from './interactions/toast.js'
import { init as initCopy } from './interactions/copy.js'
import { init as initMailtoForm } from './interactions/mailto-form.js'
import { init as initPrint } from './interactions/print.js'
import { init as initTouchNote } from './interactions/touch-note.js'

;[
	initI18n,
	initThemeSwitch,
	initSplitText,
	initAppear,
	initTilt,
	initSpotlight,
	initMagnetic,
	initPress,
	initParallax,
	initScrollProgress,
	initScrollState,
	initScrollspy,
	initCounter,
	initTypewriter,
	initCursor,
	initFilter,
	initToast,
	initCopy,
	initMailtoForm,
	initPrint,
	initTouchNote,
].forEach((init) => init())
