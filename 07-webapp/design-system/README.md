# Primero AI — starter tokens

Generated from **https://primero.com/** (homepage, EN) on **2026-12-02**.

## Files

| File | Purpose |
| --- | --- |
| `tokens.css` | Ready-to-import CSS custom properties (colors, type, spacing, layout, radii, motion). |
| `tokens.json` | Same values as JSON for token pipelines / design tools. |
| `../.extract-design-system/raw.json` | Raw automated extraction. |
| `../.extract-design-system/normalized.json` | Normalized automated extraction. |
| `../DESIGN.md` | Full design-system notes, component recipes, page blueprint, and motion rules. |

## How this was made

The automated extractor (`extract-design-system` 0.1.11 / dembrandt) detected only one dominant
palette colour (`rgb(11, 18, 32)`) because the site paints almost everything through CSS custom
properties and full-bleed imagery. Its automatic palette is therefore incomplete.

The values in `tokens.css` / `tokens.json` were transcribed from the site's own compiled CSS
variables and selectors, then cross-checked against the extraction. They are a **starter**, not
a complete component library.

## Usage

```css
@import "./design-system/tokens.css";
```

```html
<body data-surface="sky"> … </body>
<!-- or -->
<section data-surface="paper"> … </section>
```

The `data-surface` contexts switch `--pw-on*` and `--pw-on-bg` the same way the source site does.

## Fonts

Not bundled. Load **Rethink Sans** (variable, 400–800) yourself, e.g. via Google Fonts or a
self-hosted woff2. **Space Mono** is only needed for data/numeric UI.

## Caveats

- Homepage only; product/about/careers pages may add patterns.
- The site is heavily animated; tokens cover timing but not the scroll choreography.
- Some secondary text in the source (`--pw-cloud-dim` on sky, `--pw-ink-2` on paper) falls below
  4.5:1 for normal-size text. See the accessibility section of `DESIGN.md` before shipping.
- Do not copy the site's `user-select: none`; keep text selectable.
