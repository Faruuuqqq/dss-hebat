# Primero AI — DESIGN.md

**Source:** [https://primero.com/](https://primero.com/) · homepage, English
**Extracted:** 2 December 2026
**Starter tokens:** [`design-system/tokens.css`](design-system/tokens.css) · [`design-system/tokens.json`](design-system/tokens.json)
**Scope:** homepage only. Product, about, careers, and industry pages may add patterns.

---

## 1. What this brand is

Primero AI sells **“Sovereign AI for the Latin American enterprise”**: it puts large companies’
first AI use cases into production, on their own data and inside their own systems.

The site does not look like a SaaS dashboard. It looks like an **institutional annual report
directed like a film**: one vast blue sky, real Latin American landscapes, oversized quiet
typography, hairline UI, and product demos that feel like physical objects.

**Five words:** editorial · spacious · confident · warm · precise.

**Reference points:** private-bank annual report, Swiss editorial grid, film title sequence,
climate-tech photography. Not: cyberpunk, gradient SaaS, AI robots, purple.

---

## 2. Design principles

1. **One field, one idea.** A section owns one large colour field. No decorative gradients.
2. **Photography carries the emotion.** UI stays quiet so the landscape can be the hero.
3. **Extreme type scale.** 68px headline next to 11px kicker. The contrast is the design.
4. **Hairlines, not shadows.** Borders are 1px and barely visible; depth comes from colour fields.
5. **Motion tells the story.** Scroll reveals the argument; it never decorates idle elements.
6. **Specific words and real numbers.** “37% lower cost per location”, “in weeks”, “20 organizations”.

---

## 3. Colour

The site has **two main worlds plus one dark panel**:

| World | Background | Text | Used by |
| --- | --- | --- | --- |
| **Sky** | `--pw-sky` `#0062d3` | `--pw-cloud` `#f3f6fb` | Hero, statement, footer, step card 1 |
| **Paper** | `--pw-paper` `#f3f4f6` | `--pw-ink` `#0b1220` | Platform, how-we-work, industries, case study, press |
| **Ink** | `--pw-ink` `#0b1220` | `--pw-cloud` | Trust panel, step card 2 |

### 3.1 Primitives

| Token | Value | Use |
| --- | --- | --- |
| `--pw-sky` | `#0062d3` | Primary brand field |
| `--pw-sky-deep` | `#00479c` | Deeper sky, pressed states |
| `--pw-footer-sky` | `#0065cc` | Footer (one step lighter than hero) |
| `--pw-cloud` | `#f3f6fb` | Text on sky; primary button surface |
| `--pw-cloud-dim` | `rgb(243 246 251 / .76)` | Secondary text on sky |
| `--pw-cloud-faint` | `rgb(243 246 251 / .5)` | Captions, inactive marks |
| `--pw-hairline-inverse` | `rgb(243 246 251 / .26)` | Borders on sky/ink |
| `--pw-grass` | `#e4c45c` | Rare signal colour: live dots only |
| `--pw-paper` | `#f3f4f6` | Light sheet surface |
| `--pw-surface` | `#ffffff` | Cards on paper |
| `--pw-surface-sunk` | `#e6e8ec` | Product-visual wells |
| `--pw-ink` | `#0b1220` | Text on paper; dark panels |
| `--pw-ink-2` | `rgb(11 18 32 / .55)` | Secondary text on paper |
| `--pw-ink-3` | `rgb(11 18 32 / .12)` | Borders/dividers on paper |
| `--pw-ink-idle` | `rgb(11 18 32 / .22)` | Inactive list items |
| `--pw-hairline` | `rgb(11 18 32 / .06)` | Card outline |
| `--pw-accent` | `#026dcc` | Links, small labels, illustration strokes |
| `--pw-accent-tint` | `rgb(0 98 211 / .08)` | Pill backgrounds |
| `--pw-accent-ink` | `#0b3f86` | Text on accent tint |
| `--pw-frost-rest` | `rgb(10 10 10 / .4)` | Glass nav / floating controls |
| `--pw-frost-hover` | `rgb(10 10 10 / .68)` | Glass hover |
| `--pw-frost-dense` | `rgb(10 10 10 / .82)` | Dense glass |

### 3.2 Industry and semantic colours

| Group | Tokens |
| --- | --- |
| Industry areas | `--pw-area-sky-bg #dfe8f4` / `--pw-area-sky #2c5a9c` · `--pw-area-earth-bg #f0e5dc` / `--pw-area-earth #7c4a30` · `--pw-area-teal-bg #dcebeb` / `--pw-area-teal #2c636d` |
| Success | `#147c73`, bg `#e1ede7`, text `#2a6253` |
| Warning | `#b18410`, bg `#f3e9cb`, text `#6e5420` |
| Error | `#b54861`, bg `#f3e2e2`, text `#8a3a41` |
| Info | bg `#e4f2fe`, text `#005eb1` |
| macOS window dots | close `#ff5f57`, minimise `#febc2e`, maximise `#28c840` |

### 3.3 Rules

- **Never** put ink text on sky or cloud text on paper. Switch the surface, not the text.
- The primary CTA is **solid cloud** at rest. On sky/ink, a glass shell + cloud fill layer can be
  used for the entrance/hover effect: `rgb(243 246 251 / .09)` + 20px blur + inset hairline.
- Accent blue is for **small** things inside paper: links, labels, line illustrations. Do not use it
  as a large field; the large field is sky.
- Grass yellow is a **status signal** only (live dot, 7px). Less than 1% of the page.
- Gradients are allowed only as **photographic scrims** (bottom-up dark gradient under white text).
- Logos are always monochrome masks at 72–78% opacity. Never full-colour partner logos.

**Contrast notes:** cloud on sky = 5.26:1, ink on paper = 17:1. Secondary colours are intentionally
soft: `--pw-cloud-dim` composited on sky ≈ 3.7:1 and `--pw-ink-2` on paper ≈ 4.0:1. Use them for
large or non-essential text only; for essential 16px copy, darken to `--pw-ink` or ~90% cloud.

---

## 4. Typography

**Primary:** `Rethink Sans` — variable humanist grotesk, 400–800. It is the only voice; the site
uses 400 for almost every headline and 500/600 for UI and inline emphasis.

**Data:** `Space Mono`, only for numeric/data UI. The marketing page mostly uses Rethink with
`font-variant-numeric: tabular-nums`.

**Fallback:** `system-ui, sans-serif`. Root size: `clamp(16px, calc(6.4px + .6667vw), 18px)`.

### 4.1 Scale

| Token | CSS | px at 16 root | Use |
| --- | --- | --- | --- |
| `--pw-display-xl` | `clamp(2.625rem, 6vw, 6.5rem)` | 42 → 104 | Biggest interior-page display |
| `--pw-display-l` | `clamp(2.125rem, 5.4vw, 5.5rem)` | 34 → 88 | Alternate display |
| Hero H1 (home) | `clamp(2.4rem, calc(2.9vw + 26px), 6.4rem)` | 38 → 102 | Centered homepage headline, line-height `.94` |
| `--pw-title-xl` | `clamp(2.25rem, 4.6vw, 4.25rem)` | 36 → 68 | Interior page H1 / fallback |
| `--pw-statement` | `clamp(1.75rem, 3.35vw, 3.5rem)` | 28 → 56 | Manifesto / statement |
| `--pw-title-l` | `clamp(1.875rem, 3.3vw, 3rem)` | 30 → 48 | Section headings, footer statement |
| `--pw-title-ml` | `clamp(1.375rem, 1.9vw, 1.875rem)` | 22 → 30 | Case headline, press title, step H3 |
| `--pw-title-m` | `1.375rem` | 22 | Section labels (“Case study”) |
| `--pw-title-s` | `1.25rem` | 20 | Small headlines, card titles |
| `--pw-body-l` | `1.0625rem` | 17 | Hero lede, intro copy |
| `--pw-body` | `1rem` | 16 | Default body, step copy |
| `--pw-body-s` | `.9375rem` | 15 | Card body, small buttons |
| `--pw-ui` | `.96875rem` | 15.5 | Nav, language, small controls |
| `--pw-caption` | `.8125rem` | 13 | Captions, logo-cloud label |
| `--pw-kicker` | `.6875rem` | 11 | Uppercase kickers, eyebrow labels |

**Leading:** hero H1 `0.94` · display `0.98` · title `1.04` · body `1.5` · hero lede `1.35`.
**Tracking:** display `-0.035em` · titles `-0.02em` / `-0.03em` · kicker `+0.12em` · body `0`.
**Weights:** 400 for display, 500 for navigation/labels, 600 for buttons and inline emphasis.
Do not use 700/800; the site never gets that loud.

### 4.2 Typesetting rules

- **Sentence case.** Uppercase only for 11px kickers and 12px legal text.
- Keep headline measures short: 16–22ch for display, 34ch for card copy, 40ch for lede, 52ch body.
- Balance headlines (`text-wrap: balance`) and pretty-set paragraphs (`text-wrap: pretty`).
- **Signature indent:** default page headers (`.pw-frase`) indent by 2 grid columns on desktop.
  The homepage hero resets that indent to 0. Use the indent on interior page headers.
- Numbers are tabular; percentages and currency use a real number, not a word.
- Do not underline headlines. Underline only links, with the animated rule described below.

---

## 5. Layout and grid

| Token | Value |
| --- | --- |
| Columns | 12 |
| Max width | `1920px` |
| Column gap | `24px` |
| Gutter | `20px` mobile / `40px` ≥901px |
| Edge | `max(gutter, (100vw - 1920px) / 2)` |
| Section rhythm | `clamp(80px, 7.7vw, 128px)` |
| Block rhythm | `clamp(48px, 5vw, 84px)` |

**Container:** max-width `calc(1920px + 2 × gutter)`, centred, with `padding-inline: gutter`.
Do not centre body copy inside editorial sections. The homepage hero, the statement, and the logo
strip are the deliberate exceptions.

### 5.1 Asymmetric splits

The site rarely uses 50/50. Reuse these ratios:

| Section | Split |
| --- | --- |
| Hero copy | centred single column; headline + lede + CTAs stacked, max 25–40rem |
| Platform | `4 cols` sub + index / `8 cols` product cards |
| Trust panel | `5 cols` headline + CTA / `7 cols` 2×2 stats |
| Case study | `.85fr` text / `1.5fr` visual |
| Footer | `.9fr` statement / `2.1fr` link columns |
| Industries | `1.25fr` index / `1fr` photo card |
| Steps | three equal columns, 12–18px gap |

### 5.2 Breakpoints

- **900px** is the primary switch: multi-column becomes one column, pinned hero becomes simplified.
- **1023px** controls the nav’s frosted background.
- **640px** handles small cards and compact case-study layout.
- On mobile, body copy stays 16px; headings use the low end of the clamp.

---

## 6. Shape, elevation, texture

| Token | Value | Used by |
| --- | --- | --- |
| `--pw-r-scene` | `4px` | Product visual inner frame |
| `--pw-r-control` | `18px` | Buttons, inputs, photo cards, contact window |
| `--pw-r-card` | `30px` | Step cards, press cards, trust panel, case card |
| `--pw-r-sheet` | `40px` | Light sheet corners; footer overlap uses 48px |
| `--pw-r-pill` | `999px` | Pills, language chip |

**Squircle:** where `corner-shape: superellipse(2)` is supported, elements tagged with the
squircle class use `border-radius: calc(18px × 1.8)` and `corner-shape: superellipse(1.8)`.
Icon chips use ×1.26. Fallback is a normal 18px radius; never fake it with clip-path.

**Elevation:** the site avoids drop shadows. Use `box-shadow: inset 0 0 0 1px` for outlines.
Floating layers use a double hairline instead of a blurred shadow:

```css
box-shadow:
  inset 0 0 0 .5px rgb(255 255 255 / .7),
  0 0 0 .5px rgb(0 0 0 / .14);
```

If a modal needs more separation, add one soft ambient shadow; never stack multiple drop shadows.

**Texture:**
- **Film grain** on hero media: 6% opacity, `mix-blend-mode: overlay`, 128px tile, 1s stepped jitter.
- **Paper dots:** 24px grid, 0.8px ink dots at 16%, revealed only in a radial spotlight following
  the cursor. Do not print the whole grid.
- **Dark panel dots:** 14px grid, 8% cloud dots on ink.
- **Product visuals:** 32px graph-paper grid on the sunk surface.
- **Dithered sky:** the footer paints the hero landscape as an ordered-dither/pixelated canvas
  (`image-rendering: pixelated`), not as a smooth photo. It reads as coarse blue pixels, with the
  landscape dissolving into the field.

---

## 7. Components

### 7.1 Navbar

- Fixed, full width, 68px tinted band + 56px content row. Logo is 26px tall, left edge.
- Right side: **Platform · Industries · Company** (15.5px / 500), language selector, “Contact us”.
- Over the hero it is transparent (`bare`). After scrolling it gets
  `color-mix(in srgb, surface 84%, transparent)` + 14px backdrop blur.
- It switches to ink text over the paper sheet, and hides on scroll-down / returns on scroll-up.
- Logo hover: each wordmark letter flips vertically with a 28ms stagger. Keep this subtle.
- Dropdown: full-width panel clipped from the top, content right-aligned in a 600px column.
  Rows are min 44px tall with 16px / 500 labels, 8px apart, separated by hairlines; a section
  kicker (11px uppercase) sits above. Hovering a row fades a full-screen scene photo behind the
  nav at ~30% ink tint.
- Mobile: “Menu / Close” text toggle; no hamburger icon.

### 7.2 Buttons

```css
height: 48px;              /* 40px for small */
padding: 0 22px;           /* 16px for small */
border-radius: 18px;       /* squircle where supported */
font: 600 15px/1 var(--pw-font);
gap: 10px;
```

| Variant | Surface | Text | Notes |
| --- | --- | --- | --- |
| `primary` | cloud | ink | Solid at rest; hover to pure white |
| `primary fill` | glass `#f3f6fb17` + 20px blur + 1px `#f3f6fb38` under a cloud fill layer | cloud | Entrance/hover fill expands from the cursor; hero rests as solid cloud |
| `line` | transparent + inset 1px ink 35% | ink | On sky: cloud 60% border |
| `dark` | ink | white | Hover `#2f3a52` |
| `ghost` | transparent, no border | cloud | Border appears on hover |

**Icon chip:** 33.6px square, radius 12.6px, ink background, white 16px icon. Buttons with an icon
get only 7px right padding. On hover the arrow rotates 45° (up-right → right). Text links with an
arrow translate it 3px.

### 7.3 Underline link

1.5px rule, 5px below the text, `scaleX(0)` origin right; hover/focus expands from the left over
0.6s. Use for nav items, footer links, inline links, and “See more”.

### 7.4 Logo marquee

A single row of masked client logos at 72% cloud, gap `clamp(60px, 7.5vw, 120px)`, with a
left/right fade mask. Duplicate the set for a seamless loop. Label above, 13px in soft cloud
(60%, wrapper opacity 85%):
“More than 20 organizations already work with Primero”.

### 7.5 Product visual / Primia window

Product demos appear in two forms. Both are animated UI, never static screenshots:

1. **Edge-to-edge scene** (homepage platform cards): a 16:10 well on a 32px graph-paper grid,
   rounded 18px, showing a dotted data map, then a landscape strip along the bottom.
2. **macOS-like window** (deeper product views):
   - window radius 18px, inner scene radius 4px, double-hairline outer edge;
   - 3 traffic-light dots, 11px, 7px gap, top-left; hovering the group reveals an × on the red dot;
   - neutral `#eeeff2` titlebar with 16px blur and a centred product name (12px / 500);
   - the window is draggable (`grab` / `grabbing` cursor);
   - content shows tables, charts, agents, forms.

Use 16:10 aspect and max-height `calc(100svh - 300px)`. On paper, the window sits on the
`--pw-surface-sunk` well.

### 7.6 Three step cards

| Card | Background | Text |
| --- | --- | --- |
| 01 Assessment | `--pw-sky` | cloud |
| 02 Build | `--pw-ink` | cloud |
| 03 Impact | `--pw-surface` | ink |

- Equal 3-up grid, gap 12–18px, radius 30px, padding 24–40px.
- Big number `01.` top-right, 15px / 500, 70% opacity.
- Custom line icon ~88–104px, 2.6px stroke, round caps; sits at the top-left.
- Title 22–30px / 400 pinned to the bottom; body 16px at 78% opacity, max 34ch.
- Section is sticky/pinned on desktop: heading remains, cards enter in a 110–140ms stagger.

### 7.7 Industry index

- Left: label “We work with the operations of every industry.” 16px / 500 / ink-2.
- Then a large typographic list, 30–50px / 500, line-height 1.12, tracking -0.035em.
- Inactive items are ink at 26%; active is 100% ink. Slash separators at 12% ink.
- Right: photo card 300–380px tall, radius 18px, with a bottom-up dark gradient and a white
  caption. Hovering/focusing an industry crossfades the photo and caption in 120–250ms.
- On touch, the first item is active and tapping selects; never require hover.

### 7.8 Case study card

- White feature card on paper, radius 30px, inset hairline, padding 20–32px.
- Split `.85fr / 1.5fr`: text left, visual right (or above on mobile).
- Label “Case study” 22px / 400 / ink-2 above the card.
- Headline 22–30px / 600, tight tracking; body 15px / ink-2; small line button.
- Visual is a 21:8–21:10 paper-grey panel containing a photo card (location + day), a big
  `-37%` number, “cost per location”, and two secondary stats (`$48.9K → $30.8K` weekly cost,
  `+2.3 pts` reviews), max 384px tall.

### 7.9 Trust panel

- Full-width ink panel, radius 30px, padding `1.3 × clamp(40px, 5.5vw, 88px)`.
- Dot grid 14px at 8% cloud.
- Left 5 cols: huge “We raised US$16M …” statement (30–48px), then a solid cloud CTA.
- Right 7 cols: 2×2 stats. Each has a 52px animated line icon, a 20px / 500 label, and 16px body.
- Stats: Backed by (investor logo wall), Regional presence (>20 enterprises + client logos),
  Proven experience, Security and trust (SOC 2 popover with 4 controls).
- Popover: white 22rem card, radius 18px, one row per control, opens upward with 0.96→1 scale.

### 7.10 Press cards

- 4-up grid, min-height 320px, gap 12px, radius 30px, white.
- Top area 128px: monochrome press logo, centred, max 60% width (80% for wide marks).
- Source name 16–22px / 600 next to the logo.
- Headline 20px / 400, ink; arrow bottom-right 18px.
- Hover/focus: outline strengthens to 32% ink; the arrow slides out top-right and a second arrow
  enters from bottom-left. No lift, no scale.

### 7.11 Footer

- Blue `#0065cc`, min-height `100svh`, tucked under the paper sheet by `-48px`; the paper sheet
  itself carries the 40px rounded bottom corners.
- Background is a **dithered/pixelated version of the hero landscape**; it dissolves into the blue
  field, so the top of the footer reads as sky made of pixels.
- Top padding `clamp(180px, 27vw, 420px)` so the sky breathes before the content.
- Left: “Tell us what your team wants to solve.” 30–48px, max 16ch, + solid cloud Contact button.
- Right: 4 groups in a **2×2 grid** — Platform/Company left, Industries/Contact right. Group
  headings 13px / 500 / 50% cloud; links 16px, 10px gaps.
- Bottom bar: uppercase 12px / 0.06em tracking, 35% cloud rule above, © + Privacy/Terms.
- The 404 link is a hidden easter egg; keep it small and `nofollow`.

### 7.12 Contact sheet

- Fixed overlay, dim `rgb(11 18 32 / .38)`, panel inset 12px on the right.
- Panel width `min(36rem, calc(100vw - 24px))`, background `#eeeff2`, radius 18px.
- Opens with scale `0.1 → 1` from the trigger over 0.6s; closes back to the trigger.
- Heading: “Let’s talk about your operations.”
- Fields: Name, Last name, Work email, Company, Role, Phone, LinkedIn, Message. Phone/role/LinkedIn
  are behind “Add phone, role or LinkedIn” (progressive disclosure).
- Submit is a dark ink button; success state replaces the form with a 3-step timeline:
  Received → With our team → We write back.

### 7.13 Custom cursor (desktop only)

A 44px ring follows the pointer with a 0.35s lag; it becomes a dot over links and an outline over
media. Disable it on touch, keyboard focus, and `prefers-reduced-motion`. It is an enhancement,
never the only affordance.

---

## 8. Homepage blueprint

| # | Section | Surface | Layout | Content |
| --- | --- | --- | --- | --- |
| 1 | Hero | Sky + full-bleed landscape | Centred stack | H1, lede, Contact + How we work, client marquee |
| 2 | Statement | Sky | Centred, max 18em | “We bring our platform and team…” |
| 3 | Platform | Paper sheet | 4-col sub / 8-col cards | “Connected systems…” + 4 Primia cards |
| 4 | How we work | Paper | 3 cards | Assessment / Build / Impact |
| 5 | Industries | Paper | 1.25fr index / 1fr photo | 7 industries, one photo card |
| 6 | Case study | Paper | Feature card | Sede Café, 37% lower cost |
| 7 | Trust & press | Ink panel + paper | 5/7 panel, 4 press cards | $16M raise, backing, security, press |
| 8 | Footer | Sky | .9fr statement / 2.1fr links | Contact statement + sitemap |

The homepage hero is a **centred composition**: H1, lede, then the CTA row, distributed vertically
with flex spacers; the client marquee sits at the bottom. Do not split it into left/right columns.

The **paper sheet overlaps the sky by 100svh** and rises with a subtle “peek” bounce as it enters.
This is the signature transition between the hero film and the editorial body.

### 8.1 Copy deck (visible on the homepage)

**Hero**
> Sovereign AI for the  
> Latin American enterprise
>
> We work with large enterprises to put their first AI use case into production in weeks, on their
> data and with their team's permissions.
>
> Contact us · How we work
>
> More than 20 organizations already work with Primero

**Statement**
> We bring our platform and team to **each company** and build on **its systems** so that **its
> people** can do more. This is how **world-class AI** is deployed.

**Platform**
> Connected systems.  
> Your own context.  
> AI workflows in production.
>
> Primia, our platform, has four parts that work on top of your systems.

| Product | Headline | Body |
| --- | --- | --- |
| Ontology | Every piece of data knows where it comes from | The rulebook of your business: it understands every process and every data source. |
| Business Intelligence | Decisions that don’t wait for the report | Answers from your organization’s live data: every decision traceable to its source. |
| Agents | They do the whole task and flag what they corrected | They do each task inside the processes and systems you use today, and keep a record of every correction. |
| Internal Apps | Your everyday tool | Custom applications for each team, built on your organization’s data. |

**How we work**
> A dedicated team works alongside you, from identifying opportunities to delivering results.
>
> 01. Assessment — We identify the areas and processes where AI can create the most value for your business.
> 02. Build — We design and build custom solutions, integrated directly into your systems.
> 03. Impact — We measure each solution in your operation against how the work was done before.

**Industries**
> We work with the operations of every industry.

Consumer Goods · Financial Services · Retail · Insurance · Manufacturing · Public Sector · Real Estate

**Case study**
> Sede Café increased its operational efficiency: 37% lower cost per location.
>
> Shifts built around each hour's demand. Measured in 5 of its 58 coffee shops against others with
> a similar profile.
>
> View case study

**Trust**
> We raised US$16M to bring AI to Latin America's large enterprises.
>
> Backed by · Regional presence · Proven experience · Security and trust
>
> SOC 2 and three more controls

**Press**
> In the press
>
> Reuters · Forbes Argentina · Milenio · El Economista

**Footer**
> Tell us what your team wants to solve.
>
> Contact us
>
> Platform · Industries · Company · Contact
>
> © 2026 Primero AI · Privacy · Terms

---

## 9. Motion

### 9.1 Tokens

```css
--pw-ease: cubic-bezier(.16, 1, .3, 1);   /* expo-out, for entrances */
--pw-ease-ui: cubic-bezier(.2, 0, 0, 1);  /* UI state changes */
--pw-dur-quick: .15s;
--pw-dur-base: .35s;
--pw-dur-slow: .6s;
--pw-dur-reveal: 1.1s;
```

### 9.2 Patterns

| Pattern | Spec |
| --- | --- |
| Generic reveal | opacity 0→1 + translateY 24–56px→0, `--pw-dur-slow`, stagger 90–140ms |
| Hero intro | 8×8 ordered dither, 6px cells, blue `#0064ca`, 280ms in / 240ms out; then photo and copy |
| Hero copy | H1 fades at 0.1s, lede at 0.3s, CTAs at 0.42s; 0.9–1.1s, 18px rise |
| Pinned hero | 194svh scroll; media scales/translates slowly, copy fades, paper sheet rises over it |
| Logo flip | each letter translateY 62px, 28ms stagger, `--pw-dur-slow` |
| Underline | scaleX 0→1 from left, 0.6s; exit to the right |
| Button arrow | rotate 45° or translate 3px, 0.35s |
| Industry swap | photo crossfade 0.12s, caption 0.25s, no slide |
| Nav | frost fades in 0.35s; hides down in 0.3s, returns in 0.7s |
| Page transition | old page fades out 0.26s after a 0.15s delay; new page appears instantly |
| Language curtain | same blue dither curtain as the intro, 280ms in / 240ms out |

**Rules:** one primary motion per viewport; no bounce, no elastic, no infinite decorative loops
except the logo marquee, the 7px live dot, and the tiny “How we work” arrow. Everything must
collapse to a static layout under `prefers-reduced-motion: reduce`.

---

## 10. Photography and assets

- **Hero:** golden-hour green/gold hills under an ultramarine sky, a single tree on the ridge.
  The top third is empty sky for the nav and the headline. Shoot wide (158:100); deliver 1440 and
  2000px. The hero is a film: 1920 terrain footage, muted, HEVC + AVC, with a phone cut.
- **Industries:** real operations, natural light, warm neutrals: factory floor, bank façade,
  retail aisle, street, production line, public plaza, balcony. No stock “smiling team at laptop”.
- **Product:** custom animated UI inside a macOS window. Show the actual work (reconciliation,
  shifts, invoices), not abstract dashboards. Use ink, cloud, accent blue; no neon.
- **People:** the about page uses founder portraits; on the homepage people appear only inside
  product scenes/illustrations. Keep photography human and specific, never global-corporate.
- **Logos:** client/investor/press marks are monochrome masks. On sky use cloud; on paper use ink.
  Set `opacity: .72–.78`, never full saturation.
- **Icons:** custom line drawings, 24px viewBox, 2–2.6px stroke, round caps/joins. Some are animated
  line constructions (steps, trust stats); keep them monochrome.
- **No:** 3D robots, neural-network blobs, purple gradients, glassmorphism cards on every surface,
  emoji, clip-art.

---

## 11. Voice and copy

**Voice:** first-person plural, calm, specific, outcome-first. It sounds like a partner who has
already done the work, not a vendor pitching a future.

**Patterns**
- “We [do the work] so that [the client] can [outcome].”
- Lead with the number: “37% lower cost per location.”
- Name the constraint: “on their data and with their team's permissions.”
- Short sentences. One idea per line. No exclamation marks.
- Sentence case. Capitalise product names (Primia, Ontology, Agents, Business Intelligence).
- English/Spanish/Portuguese are first-class; the PT site lives on `primeiro-ai.com`.

**Avoid:** “revolutionize”, “unlock”, “seamless”, “supercharge”, “game-changing”, “AI-powered”
as a modifier, jargon without a concrete example.

**CTAs:** Contact us · How we work · View case study · Request an assessment · See more.

---

## 12. Accessibility and performance

- **Focus:** 2px cloud ring, 3px offset, 6px radius; on paper use ink. Never remove focus styles.
- **Hover information** must also appear on focus and tap (industry captions, security popover,
  nav scenes).
- **ARIA:** icon-only buttons need labels; canvas animations need `role="img"` + a text summary;
  the marquee is decorative and should be hidden from assistive tech if duplicated.
- **Reduced motion:** set durations to 1ms, disable the grain, intro dither, pinned hero, and
  scroll choreography; keep all content visible.
- **Text selection:** the source sets `user-select: none` globally. Do not copy that; keep content
  selectable.
- **Contrast:** body text uses full cloud/ink. If you use secondary tokens for essential copy,
  raise them to ≥4.5:1 (≈90% cloud on sky; ≈60–65% ink on paper).
- **Media:** preload the hero poster and font; lazy-load below-the-fold photos; serve responsive
  `srcset`; keep the hero video `muted`, `playsinline`, and user-initiated.
- **Language:** set `lang` on each locale; provide `hreflang` for EN/ES/PT.

---

## 13. Do / Don't

**Do**
- Let one huge image and one huge sentence carry the section.
- Use sky as a field, paper as a sheet, ink as a panel.
- Keep UI at 15–16px and let headlines jump to 48–68px.
- Use 1px hairlines, 18/30/40px radii, and real squircles where supported.
- Use real numbers, real systems, real operations.
- Animate entrances once; let the page settle.

**Don't**
- Don't add a dark-mode toggle; “dark” is the sky world.
- Don't put cards on every section or wrap everything in glass.
- Don't use more than one accent per screen.
- Don't use 700/800 weights, all-caps headlines, or centred paragraphs.
- Don't use generic AI imagery, purple gradients, or floating 3D shapes.
- Don't animate on hover-only; provide focus/tap equivalents.
- Don't copy the site's `user-select: none` or its soft secondary text for critical copy.

---

## 14. Starter files

- [`design-system/tokens.css`](design-system/tokens.css) — import directly.
- [`design-system/tokens.json`](design-system/tokens.json) — same values for a token pipeline.
- [`design-system/README.md`](design-system/README.md) — provenance, usage, caveats.
- `.extract-design-system/raw.json` and `normalized.json` — automated extraction evidence.

> **Caveat:** this document describes the homepage. The automated extractor saw only one palette
> colour because Primero paints through CSS variables and full-bleed imagery; the curated tokens
> above were transcribed from the compiled stylesheet and should be treated as a starter, not a
> complete component library. Verify against the live site before shipping.
