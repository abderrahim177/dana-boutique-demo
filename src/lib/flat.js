// A 1x1 PNG of the exact colour, inlined as a data URI and used as a
// background-image. Force-dark engines rewrite background-color and gradients,
// but they skip raster images, so a surface painted with one keeps the colour it
// was designed with. Generated from the sampled hexes; nothing is picked by eye.
const FLAT = {
  '#3a1b2d': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mOwktYFAAEVAIPUJR7wAAAAAElFTkSuQmCC',
  '#442d21': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mNw0VUEAAFLAJPCx+iiAAAAAElFTkSuQmCC',
  '#452237': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mNwVTIHAAFOAJ/STu2HAAAAAElFTkSuQmCC',
  '#492c1f': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mPw1JEHAAFWAJWvKbqpAAAAAElFTkSuQmCC',
  '#550d17': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mMI5RUHAAE0AHrM36aOAAAAAElFTkSuQmCC',
  '#57111d': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mMIF5QFAAFIAIb72Nr3AAAAAElFTkSuQmCC',
  '#7b2516': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mOoVhUDAAHVALemZrOqAAAAAElFTkSuQmCC',
  '#937b75': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mOYXF0KAAMoAYT4on05AAAAAElFTkSuQmCC',
  '#a30b4b': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mNYzO0NAAJOAPoI1QgVAAAAAElFTkSuQmCC',
  '#a5401e': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mNY6iAHAAKRAQT+ViK+AAAAAElFTkSuQmCC',
  '#a67956': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mNYVhkGAAM+AXZdO79aAAAAAElFTkSuQmCC',
  '#b67c7a': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mPYVlMFAAOYAa2Rdc0CAAAAAElFTkSuQmCC',
  '#ba1151': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mPYJRgIAAKlAR0WVssGAAAAAElFTkSuQmCC',
  '#c8ae90': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mM4sW4CAARIAgf7l4AHAAAAAElFTkSuQmCC',
  '#e2bdbc': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mN4tHcPAATgAlwI78MDAAAAAElFTkSuQmCC',
  '#e8dfcb': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mN4cf80AAVFApODOf5kAAAAAElFTkSuQmCC',
  '#eae6df': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mN49ew+AAVtArA33LZbAAAAAElFTkSuQmCC',
  '#eecece': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mN4d+4cAAU4AosgRYSXAAAAAElFTkSuQmCC',
  '#f7f5e8': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mP4/vUFAAW7AtUkxFhkAAAAAElFTkSuQmCC',
}

export function flatImage(hex) {
  return FLAT[String(hex).toLowerCase()] || ''
}

// A short label painted into an SVG image rather than as text colour, for the
// same reason: an image is the one carrier a force-dark engine leaves alone, so
// the letter cannot be flipped to a colour that disappears against its chip.
export function inkImage(text, colour = '#0d2015') {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">` +
    `<text x="32" y="44" text-anchor="middle" dominant-baseline="middle" ` +
    `font-family="Poppins, Helvetica, Arial, sans-serif" font-size="40" font-weight="500" ` +
    `fill="${colour}">${text}</text></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
