# Portafolio · Roy Luna

Portafolio y CV de una sola página, hecho con **moons-web-kit**. HTML, CSS y JS puros: sin Node, sin build, sin dependencias.

## Ver en local

Los módulos ES y el diccionario de idiomas necesitan un servidor:

```bash
python -m http.server 8000
# abrir http://localhost:8000/index.html
```

## Qué demuestra

- **Dos idiomas** (español/inglés) sin recargar: el español vive en el HTML y el inglés en `i18n/en.json`. La elección se recuerda.
- **Seis familias de color con modo claro y oscuro** (12 paletas con contraste AA): selector en la barra (popover nativo) y tarjetas en la sección «Temas», que son temas anidados reales. Cada tema tiene además su propia escala de radios (`--radius-*` y `--radius-control-round` en `themes/*/tokens.css`), así que botones, tarjetas y campos cambian de forma.
- **Animación en todo**: letras que entran en cascada, apariciones al hacer scroll (subir, de lado, zoom, giro 3D), parallax, typewriter, tarjetas que se inclinan e iluminan, botones magnéticos con onda, cursor que sigue al puntero, barra de progreso, filtro de proyectos con View Transition y encabezado que se esconde al bajar.
- **CV en PDF**: el botón «Descargar CV (PDF)» baja `docs/roy-luna-cv.pdf`; para actualizarlo, reemplaza ese archivo.
- Todo respeta `prefers-reduced-motion`, funciona con teclado y sin JS se ve completo (en español).
- **Móvil**: los hover viven en `@media (hover: hover)`; en táctil, `interactions/touch.css` da el equivalente al tocar y `touch-note` muestra un aviso que se puede cerrar para los efectos que solo responden al mouse.

## Estructura

```
index.html          la página (contenido en español)
main.js             activa las interactions (i18n antes que split-text)
i18n/en.json        textos en inglés (mismas claves que data-i18n del HTML)
images/             favicon e imágenes de los proyectos
scripts/check.py    copia del validador del kit: python scripts/check.py
moons.css, tokens/, themes/, base/, components/, interactions/, sections/, utils/
                    copia de moons-web-kit (con cambios propios de este sitio: hover, radios por tema,
                    touch-note, touch.css, cursor y cv-block): pásalos al kit si los quieres allá
```

## Cambiar el contenido

1. **Textos**: en `index.html` (español) y la misma clave en `i18n/en.json` (inglés).
2. **Contacto**: el correo aparece en los enlaces `mailto:`, en `data-copy` del botón de copiar, en `data-mailto` del formulario y en `contact.copyError` de `en.json`.
3. **Proyectos**: para agregar un enlace al código o a la demo, pon un `div.project-card__links` con un `a.button.button--sm` (la clave `projects.code` ya existe en `en.json`).
4. **CV**: idiomas (`--meter-value` de 0 a 1 y `aria-valuenow`), lenguajes (puntos con `is-on`), experiencia, educación, certificaciones e intereses en la sección `#cv`.
5. **Textos nuevos**: agrega `data-i18n="seccion.clave"` (o `data-i18n-attr="aria-label:seccion.clave"`) y la traducción en `en.json`.

Antes de publicar: `python scripts/check.py` debe terminar sin errores.
