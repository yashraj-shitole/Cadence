# Cadence landing page

A static page: `index.html` plus `assets/`. No framework, no build step, no dependencies.

    node serve.mjs        # preview at http://localhost:4173

- `index.html` holds all the copy. The page opens on a deliberately noisy screen; **Turn it down** (or Esc) sends a wave from the button that turns the popups into dust and uncovers the app. Until then the page is exactly one screen tall and cannot be scrolled; the rest of the site appears once the wave has finished.
- `assets/site.css` is the page layout and the opening screen. `assets/site.js` is the noise, the wave and the small live demos.
- `assets/cadence.css` is a copy of `cadence-handoff/screens/cadence.css` (tokens, palettes, components). Copy it again after changing the design system.
- Every "Download" link opens the latest GitHub release page in a new tab. The page also reads the latest version and size from GitHub's public release data.

## The opening screen
- The apps and messages in the popups are made up. Keep it that way: do not name real products.
- Flashing is limited on purpose. Everything that blinks shares one clock, once a second, so it stays well under the three-flashes-a-second limit (WCAG 2.3.1). Do not add a second blink timer.
- With reduced motion on, the popups appear still and the button switches straight to the calm screen.
- Without scripting, or with a link to a section (for example `#get`), the page opens calm.
- The loud screen cannot scroll, so everything on it must fit short windows. Check a landscape phone after changing its copy.

## Weak devices
`site.js` picks a level (`high`, `mid`, `low`) from cores, memory and data saver, and steps down if the loud screen itself stutters. The level sets the number of popups and specks and the canvas size; `low` also drops the popup shadows, the buzzing and all live blur. The level is on `<html data-tier>`.
