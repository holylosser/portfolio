# Haroon Shahid · Developer Portfolio

A single-page portfolio in a dark, editorial "drawing set" style.
**No build step and no dependencies.** Double-click `index.html`, or drop the folder onto Netlify, Vercel or GitHub Pages.

## Chapters
01 Identity · 02 Toolkit · 03 Skills · 04 Process · 05 Contact

## Effects (plain-JS versions of React Bits components, reactbits.dev)
| Effect | Where |
|---|---|
| Loader (terminal `npm run build` + DecryptedText + counter) | Page load. Click or press any key to skip |
| TextPressure | Hero name: letters thin out and widen near the cursor (or your finger) |
| DotGrid | Hero background: dots push away from the cursor, and a click sends a shockwave |
| RotatingText | "Developer building ___" |
| SplitText | Every chapter headline |
| DecryptedText | Chapter labels, sheet details, header chapter name |
| ScrollVelocity | The big marquee bands: speed and skew follow scroll speed |
| SpotlightCard | The toolkit table: light follows the cursor |
| CircularText | Rotating ring around the `<HS/>` core in the diagram |
| CountUp | Tool and layer counts (read from the table, so they're always accurate) |
| FlowingMenu | Skills rows: a band slides in from the edge you enter |
| ScrollReveal | Process quote: words sharpen as you scroll |
| ShinyText | "building" in the contact headline |
| Magnet | Buttons lean toward the cursor |
| TargetCursor | Drafting-bracket cursor that locks onto links and tiles (mouse only) |
| ClickSpark | Blue sparks on every click |
| Noise | Film-grain overlay |

All effects turn off under `prefers-reduced-motion`, and all content stays visible with JavaScript disabled.

## Edit before publishing (search `EDIT` in index.html)
1. **Toolkit tiles:** your real stack. `data-group` must be `frontend`, `backend`, `data` or `ops`. Counts update automatically.
2. **Skills rows:** text, tags and the marquee words.
3. **Email:** `your@email.com` (placeholder). Then delete the placeholder note.
4. **Social links:** the footer `href="#"` links.

## Palette (`:root` in styles.css)
`--ink #0e0e0d` (~65%) · `--beige #e7dcc8` (~20%) · `--white #f7f5f0` (~12%) · `--blue #9dc6d8` (accent, ~3%)
