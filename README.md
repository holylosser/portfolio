# Portfolio — "Drawing Set"

A dark, editorial, single-page portfolio. No build step and no dependencies.
Open `index.html` in a browser, or drop the folder onto any static host (Netlify, Vercel, GitHub Pages).

## Files
| File | What it does |
|---|---|
| `index.html` | All content, split into five chapters (`#identity`, `#toolkit`, `#work`, `#process`, `#contact`) |
| `styles.css` | Design tokens at the top (colors, type, spacing), then one block per component and chapter |
| `script.js` | Scroll progress, active chapter, reveals, the toolkit filter, the hero measurement and back-to-top |

## Personalize: search for `EDIT` in index.html
1. Your name: wordmark (header), `<h1>` in the hero, `<title>`, footer
2. Role line + intro paragraph (delete the "Placeholder intro" note)
3. Optional location/availability rows in the title block (commented out)
4. Toolkit tags: your real stack
5. Four projects: title, description, disciplines, year/status (remove the `Placeholder` tag)
6. Email address + social links (or delete the list)

Then delete every `.placeholder-note` line.

## Palette (in `:root`)
- `--ink #0e0e0d`: backgrounds (~65%)
- `--beige #e7dcc8`: Toolkit chapter, pull quote (~20%)
- `--white #f7f5f0`: text (~12%)
- `--blue #9dc6d8`: accent, used only for active states and markers (~3%)

## Accessibility
Skip link, landmark structure, `aria-current` on the chapter index, keyboard-operable filter
(`aria-pressed`), visible focus rings, and `prefers-reduced-motion` support (all motion off).
Content stays fully visible with JavaScript disabled.
