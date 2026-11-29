# Cadence landing page

A static page: `index.html` plus `assets/`. No framework, no build step, no dependencies.

    node serve.mjs        # preview at http://localhost:4173

- `index.html` holds all the copy. The page opens on a deliberately noisy screen; **Turn it down** (or Esc) sends a wave from the button that turns the popups into dust and uncovers the app. The sections below are scrollable either way.
- `assets/site.css` is the page layout and the opening screen. `assets/site.js` is the noise, the wave and the small live demos.
- `assets/cadence.css` is a copy of `cadence-handoff/screens/cadence.css` (tokens, palettes, components). Copy it again after changing the design system.
- Every "Download" link opens the latest GitHub release page in a new tab. The page also reads the latest version and size from GitHub's public release data.

## The opening screen
- The apps and messages in the popups are made up. Keep it that way: do not name real products.
- Flashing is limited on purpose. Everything that blinks shares one clock, once a second, so it stays well under the three-flashes-a-second limit (WCAG 2.3.1). Do not add a second blink timer.
- With reduced motion on, the popups appear still and the button switches straight to the calm screen.
- Without scripting, or with a link to a section (for example `#get`), the page opens calm.
