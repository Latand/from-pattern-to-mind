# From Pattern to Mind

Essays and an interactive concept map on how structure becomes stable, alive, felt, and selected.

- `index.html` — the main essay and map.
- `emergent-laws/` — [All physical laws are emergent](https://latand.github.io/from-pattern-to-mind/emergent-laws/) with an interactive square lattice. Switch between spins, particles and the boundary. Use `?lang=uk`, `?lang=ru` or `?lang=en` to link to a translation.
- `fptm-assets/` — diagram-section background images (WebP).
- `gen_diagram.py` — regenerates the inline SVG concept map.
- `en.json`, `uk.json`, `ru.json` — all page text per language; `diagram.json` — map labels.
- `build_i18n.py` — writes the JSON text into both HTML pages and `i18n.js`. Edit the JSON, then run `python3 build_i18n.py`.
- `test_revision.py` — checks key parity, HTML fragments, sources and build reproducibility. Run `python3 test_revision.py`.
- `node test_ice.js` checks the spin counts, charge at each site and the flux across the boundary.
