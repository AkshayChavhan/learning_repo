# HTML & CSS: Interview Revision

Everything worth recalling before an HTML/CSS interview, basic to advanced.
**One line:** HTML gives meaning and structure, CSS decides how boxes look and where they go.

## 🗺️ Map
```text
       HTML                    CSS RULES                 BOXES
         \                         \                        \
 doctype ─\          specificity ───\        box-sizing ─────\
 semantics ─\         cascade/@layer ─\       margin collapse ─\
 forms, a11y ─\        inheritance ────\       BFC, display ────\
 SEO, media ───\        units, vars ────\       containing block ─\
                \                        \                         \
 ───────────────────────────────────────────────────────────────────►  HTML + CSS
                /                        /                         /
 flexbox ──────/       media queries ───/       reflow/repaint ───/
 grid ────────/        container q. ───/        transforms ──────/
 position ───/         clamp, images ─/         CLS, fonts ─────/
 stacking ──/          dark mode ────/          BEM, modules ──/
           /                        /                         /
       LAYOUT                  RESPONSIVE               PERF + ARCHITECTURE
```

| # | Topic | # | Topic |
|---|---|---|---|
| 1 | [Page skeleton](#1--page-skeleton) | 13 | [Positioning](#13--positioning) |
| 2 | [Elements and attributes](#2--elements-and-attributes) | 14 | [Stacking context](#14--z-index-and-stacking-context) |
| 3 | [Semantic HTML](#3--semantic-html) | 15 | [Flexbox](#15--flexbox) |
| 4 | [Forms](#4--forms) | 16 | [Grid](#16--grid) |
| 5 | [Accessibility](#5--accessibility) | 17 | [Centering and patterns](#17--centering-and-layout-patterns) |
| 6 | [Media, scripts, storage](#6--images-scripts-resource-hints) | 18 | [Responsive](#18--responsive-design) |
| 7 | [Selectors](#7--selectors-and-pseudos) | 19 | [Container queries](#19--container-queries) |
| 8 | [Cascade and specificity](#8--cascade-specificity-inheritance) | 20 | [Custom properties](#20--custom-properties-and-theming) |
| 9 | [Units](#9--units-and-sizing) | 21 | [Transitions, animations](#21--transitions-and-animations) |
| 10 | [Box model](#10--box-model-and-margin-collapse) | 22 | [Rendering and performance](#22--rendering-and-performance) |
| 11 | [Display, hiding, overflow](#11--display-hiding-overflow) | 23 | [Architecture](#23--css-architecture) |
| 12 | [BFC](#12--block-formatting-context-bfc) | 24 | [Modern CSS](#24--modern-css-worth-naming) |

Then: [questions](#-output--coding-questions) · [Q&A](#-interview-qa) · [traps](#️-traps) · [checklist](#-last-5-minutes-checklist)

## ⚡ 10-minute revision
1. `<!DOCTYPE html>` switches the browser to **standards mode**. Without it: quirks mode.
2. **Semantic tags** help screen readers, SEO and maintenance. A `div` says nothing.
3. Use a real `<button>` for actions, `<a href>` for navigation. Focus and keyboard come free.
4. Every input needs a **label**. A placeholder is not a label.
5. `alt` describes the image. Decorative image: `alt=""`.
6. `defer` = run after parsing, in order. `async` = run when ready, any order.
7. Cascade order: **origin + importance → layers → specificity → scoping proximity → source order** (inline styles beat selectors before layers).
8. Specificity is (ID, class, type). Columns **never carry over**. `:where()` is 0.
9. `:is()`, `:not()`, `:has()` take the **highest** specificity in their argument list.
10. **Unlayered** normal styles beat all layers. `!important` **reverses** layer order.
11. `content-box` adds padding and border to width. `border-box` includes them.
12. Vertical block margins **collapse** to the larger one. Not in flex or grid.
13. A **BFC** contains floats and stops parent-child margin collapse. Use `display: flow-root`.
14. `absolute` uses the nearest **positioned** ancestor's **padding box** (or one with a transform).
15. A `transform` or `filter` ancestor also captures `fixed` children.
16. `sticky` **keeps its space**, needs an inset, and is limited by its parent and scroll container.
17. `z-index` competes only **inside its stacking context**. `opacity < 1` and `transform` create one.
18. Flex = 1D, content-first. Grid = 2D, layout-first.
19. `flex: 1` = `1 1 0%` (equal). `flex: auto` = `1 1 auto` (content-weighted).
20. Flex items have `min-width: auto`. Use `min-width: 0` to let them shrink below content.
21. `1fr` = `minmax(auto, 1fr)`. Use `minmax(0, 1fr)` for truly equal tracks.
22. `auto-fill` keeps empty tracks, `auto-fit` collapses them.
23. `rem` = root font size. `em` = own font size (for `font-size`: the parent's).
24. Mobile-first = base styles + `min-width` queries. **Viewport meta tag** is required.
25. Animate `transform` and `opacity`. They can skip layout and paint.

## 1. 🔥 Page skeleton
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page title</title>
  <meta name="description" content="Search snippet">
  <link rel="stylesheet" href="style.css">
  <script src="app.js" defer></script>
</head>
<body> <header></header> <main></main> <footer></footer> </body>
</html>
```
| Line | Why |
|---|---|
| doctype | standards mode |
| `lang` | pronunciation, translation, hyphenation |
| `charset` | correct characters; must be in the first 1024 bytes |
| `viewport` | without it mobile lays out at about **980px** and zooms out |
| `title` | tab, bookmarks, search result |

- `<head>` = metadata. `<body>` = content.
- Browsers **repair** bad HTML silently: `<p>a<div>b</div></p>` becomes `<p>a</p><div>b</div><p></p>`.

## 2. ⭐ Elements and attributes
| | Block | Inline | Inline-block |
|---|---|---|---|
| New line | ✅ | ❌ | ❌ |
| Width | fills container | content | content, or set |
| `width` / `height` | ✅ | ❌ | ✅ |
| Vertical margin | ✅ | ❌ no effect | ✅ |
| Vertical padding | ✅ | painted, but **does not push lines** | ✅ |
| Examples | `div p h1 section` | `span a strong em` | `button input` |

| Pair | Difference |
|---|---|
| `strong` / `b` | importance vs only visual attention |
| `em` / `i` | stress emphasis vs alternate voice or term |
| `div` / `span` | generic block vs generic inline |
| `src` / `href` | embed the resource vs link to it |
| `class` / `id` | reusable vs unique in the document |
| `ul` / `ol` / `dl` | unordered / ordered / term + description |

- **Void elements** (`img br input hr meta link`) have no closing tag. A trailing `/` is ignored.
- `data-*` stores custom data: `data-user-id` → `el.dataset.userId`.
- **Boolean attributes:** presence = true. `disabled="false"` is still **disabled**.
- `target="_blank"` now implies `noopener`. Write `rel="noopener"` for old browsers.

## 3. 🔥 Semantic HTML
```text
 <body>
 ├── <header>  logo, <nav>
 ├── <main>              one visible per page
 │    ├── <article>      makes sense alone (post, card)
 │    │    └── <section> themed group, with a heading
 │    └── <aside>        related side content
 └── <footer>
```
| Tag | Use |
|---|---|
| `article` vs `section` | standalone, syndicatable vs a themed part of something |
| `figure` + `figcaption` | media with caption |
| `time datetime` | machine-readable date |
| `details` + `summary` | native accordion |
| `dialog` | native modal; `showModal()` gives focus handling, Esc, `::backdrop`, top layer |

**Why semantics:** landmarks for screen readers, SEO signals, built-in keyboard behavior, readable code.
**Headings:** do not skip levels. One `h1` is the convention. Choose by structure, not size.

## 4. 🔥 Forms
```html
<form action="/signup" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required
         aria-describedby="email-err">
  <p id="email-err" role="alert"></p>
  <button type="submit">Sign up</button>
</form>
```
| Point | Detail |
|---|---|
| `name` | without it the field is **not submitted** |
| `button` default | `type="submit"` inside a form. Use `type="button"` otherwise |
| GET vs POST | query string, bookmarkable vs body, changes state |
| `disabled` vs `readonly` | not submitted, not focusable vs submitted, focusable |
| File upload | `method="post" enctype="multipart/form-data"` |
| Validation attributes | `required minlength maxlength min max step pattern` |
| JS validation API | `checkValidity()`, `setCustomValidity()`, `:user-invalid` |

`type="email"` checks the format only. Client validation is UX: **always validate on the server**.

## 5. 🔥 Accessibility
| Need | Do |
|---|---|
| Name | visible `label`, text, `alt`; `aria-label` only when no text |
| Keyboard | native elements, logical DOM order, skip link |
| Focus | never bare `outline: none`; style `:focus-visible` |
| Contrast (WCAG AA) | **4.5:1** text, **3:1** large text and UI parts |
| Motion | `prefers-reduced-motion` |
| Dynamic updates | `aria-live="polite"`, `role="status"` / `alert` |
| Zoom | never `user-scalable=no`; use `rem` |

`tabindex`: `0` = natural order, `-1` = script focus only, positive = avoid.

| Hide from | Method |
|---|---|
| everyone | `display: none`, `visibility: hidden`, `hidden` |
| screen readers only | `aria-hidden="true"` (never on focusable content) |
| sight only | `.sr-only` (clipped, 1px, absolute) |
| interaction | `inert` |

- **First rule of ARIA:** prefer a native element. ARIA adds meaning, **no behavior**.
- `order`, `row-reverse` and grid placement change the visual order, **not** the tab or reading order.

## 6. ⭐ Images, scripts, resource hints
```text
            parse HTML ───────────────────────────►
 <script>   ██ pause ─ download ─ run ██ continue
 async      download in parallel ── runs when ready (may interrupt) ── any order
 defer      download in parallel ── runs after parsing, before DOMContentLoaded ── in order
 module     deferred by default
```
```html
<img src="a-800.jpg" srcset="a-400.jpg 400w, a-800.jpg 800w"
     sizes="(min-width: 60rem) 50vw, 100vw"
     width="800" height="450" loading="lazy" alt="Team at a desk">
```
| Tool | For |
|---|---|
| `srcset` + `sizes` | same image, right resolution; browser chooses |
| `<picture>` | art direction or format fallback (AVIF → WebP → JPG) |
| `width` + `height` | reserves the ratio, prevents **CLS** |
| `loading="lazy"` | below the fold only; not the hero (LCP) image |
| `fetchpriority="high"` | LCP image |
| `preload` / `prefetch` | needed now / maybe next page |

- **Storage:** cookie (about 4 KB, sent with requests), `localStorage` (about 5 MB, kept), `sessionStorage` (per tab).
- **SVG vs canvas:** SVG is DOM, scalable and accessible; canvas is pixels, fast for many objects.

## 7. ⭐ Selectors and pseudos
| Selector | Matches |
|---|---|
| `A B` / `A > B` | descendant / direct child |
| `A + B` / `A ~ B` | next sibling / any later sibling |
| `.a.b` / `.a .b` | same element / nested |
| `[type="x"]` `^=` `$=` `*=` | equals, starts, ends, contains |
| `:nth-child(2)` | 2nd child, **if** it also matches the selector before it |
| `:nth-of-type(2)` | 2nd sibling **of its tag** |
| `:nth-child(2 of .x)` | 2nd child among those matching `.x` |
| `:is()` / `:where()` | either; `:where` has zero specificity |
| `:has()` | parent/relational: `form:has(:user-invalid)` |
| `:focus-visible` / `:focus-within` | focus needing a ring / focus inside |
| `::before` `::after` | generated boxes; need `content`, even `""` |
| `::placeholder` `::selection` `::marker` `::backdrop` | parts of elements |

- Pseudo-**class** (`:`) = state. Pseudo-**element** (`::`) = a part.
- `::before` does not render on **replaced elements** such as `img`. It is not in the DOM.
- Link order: **LVHA** (`:link :visited :hover :active`), same specificity so order matters.

## 8. 🔥 Cascade, specificity, inheritance
```text
 1 origin + importance   transition > !important (UA > user > author) > animation > normal (author > user > UA)
 2 inline style          beats normal author rules
 3 @layer                later wins; unlayered beats all
 4 specificity           (ID, class/attr/pseudo-class, type/pseudo-element)
 5 @scope proximity      closer scope root wins
 6 source order          last one wins
```
| Selector | Score |
|---|---|
| `*`, `:where(#a)` | 0,0,0 |
| `p`, `::before` | 0,0,1 |
| `.card`, `[type]`, `:hover` | 0,1,0 |
| `a:hover` | 0,1,1 |
| `.card .title` | 0,2,0 |
| `#hero p.intro` | 1,1,1 |
| `:is(#hero, .card) p` | 1,0,1 |

- **20 classes never beat 1 ID.** Order in the `class` attribute does not matter, order in CSS does.
- **Combinators and `*` add nothing.** Native nesting `&` scores like `:is()` of the parent list.

```css
@layer reset, vendor, components, utilities;   /* declare order FIRST */
@import url("lib.css") layer(vendor);          /* only @layer statements may come before @import */
```
A **new** layer created later than this list goes **last**, so it wins. Name vendor layers early.

**Inherited:** `color font-* line-height text-align visibility cursor list-style`, custom properties. **Not:** box, border, background, position, display.

**Keywords:** `inherit` = parent's · `initial` = spec default · `unset` = inherit if inheritable, else initial · `revert` = previous origin · `revert-layer` = previous layer.

An **inherited** value always loses to any direct rule, even `*`.

## 9. 🔥 Units and sizing
| Unit | Relative to | Use |
|---|---|---|
| `px` | CSS pixel | borders, shadows |
| `rem` | root font size | type, spacing |
| `em` | own font size (in `font-size`: parent's). **Compounds** | padding that scales with text |
| `%` | depends: width → containing block width | fluid widths |
| `vw` `vh` | viewport (`vh` ignores mobile toolbar changes) | full-screen |
| `svh` `lvh` `dvh` | small, large, **dynamic** viewport | mobile heights |
| `ch` | width of `0` | line length (`65ch`) |
| `fr` | leftover grid space | tracks |
| `cqi` | 1% of container inline size | container queries |

- **Padding and margin in %**, even top and bottom, use the containing block's **width**.
- `height: 100%` needs a **definite** parent height.
- `max-width` beats `width`; **`min-width` beats both**.
- `min-content` / `max-content` / `fit-content` = longest word / no wrapping / fits, capped.
- `line-height: 1.5` is inherited as a **factor**; `1.5em` is inherited as a fixed length.
- `clamp(1rem, 0.5rem + 2vw, 2rem)` = min, preferred, max. Keep a `rem` part so zoom works.

## 10. 🔥 Box model and margin collapse
```text
 ┌────────────── margin (transparent) ─────────────┐
 │ ┌──────────── border ─────────────────────────┐ │
 │ │ ┌────────── padding (has background) ─────┐ │ │
 │ │ │              content                    │ │ │
 │ │ └─────────────────────────────────────────┘ │ │
 │ └─────────────────────────────────────────────┘ │
 └─────────────────────────────────────────────────┘
```
| `width:300; padding:20; border:2` | Rendered width | Content width |
|---|---|---|
| `content-box` | **344** | 300 |
| `border-box` | **300** | 256 |

```css
*, *::before, *::after { box-sizing: border-box; }
```
**Margin collapse** (vertical, block layout only)

| Case | Result |
|---|---|
| siblings 32 + 16 | 32 |
| 30 and −10 | 20 (largest positive + most negative) |
| parent + first/last child, nothing between | child margin leaks **outside** the parent |
| empty block | its own top and bottom collapse |

**Prevented by:** flex/grid items, floats, absolute, inline-block, parent padding/border, parent BFC.
`overflow: hidden` on a box stops collapse with its **children**, not with its **siblings**.

**Outline** sits outside the border and takes no space. Margin can be negative, padding cannot.

## 11. 🔥 Display, hiding, overflow
| | Space | Clickable | Screen reader | Transitions |
|---|---|---|---|---|
| `display: none` | ❌ | ❌ | ❌ | discrete only |
| `visibility: hidden` | ✅ | ❌ | ❌ | flips at an end |
| `opacity: 0` | ✅ | ✅ | ✅ | smooth |

- A `visibility: visible` child of a hidden parent **shows**. Not possible with `display: none`.
- **Blockification:** flex/grid items and absolute or floated elements become block-level.
- `display: contents` removes the box, keeps the children.

**overflow:** `visible` spills · `hidden` clips but script can scroll · `auto`/`scroll` add bars · `clip` clips with **no scroll container** (safe for sticky).
```css
.one-line { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
```
Inline-block and inline images leave gaps: whitespace between, and baseline space under images (`display: block`).

## 12. ⭐ Block Formatting Context (BFC)
An isolated layout area. Inside and outside floats and margins do not mix.

- **Created by:** root, `display: flow-root`, `overflow` other than `visible`/`clip`, float, absolute/fixed, inline-block, table cell, flex/grid **items**, `contain: layout`.
- **Effects:** contains floats, stops parent-child margin collapse, sits beside floats instead of under them.

Flex and grid **containers** create their own formatting contexts (FFC, GFC), with similar isolation.
`flow-root` is the side-effect-free choice. The old way was clearfix: `.x::after{content:"";display:block;clear:both}`.

## 13. 🔥 Positioning
| | In flow | Keeps space | Reference | On scroll |
|---|---|---|---|---|
| `static` | ✅ | ✅ | none, insets ignored | moves |
| `relative` | ✅ | ✅ | itself | moves |
| `absolute` | ❌ | ❌ | nearest positioned ancestor (padding box), else initial containing block | with it |
| `fixed` | ❌ | ❌ | viewport, **unless** a transformed/filtered ancestor | stays |
| `sticky` | ✅ | ✅ | nearest scroll container, inside its parent | sticks at threshold |

```text
 sticky:  parent top ┌────────┐  normal → reaches top: 0 → stuck ──► stops at parent bottom
```
| Sticky not working? | Fix |
|---|---|
| no `top`/`bottom`/`left`/`right` | add one |
| ancestor `overflow: hidden/auto/scroll` | remove it or use `clip` |
| parent no taller than the item | make the parent taller |
| stretched flex/grid item | `align-self: start` |

- `inset: 0` = all four. `absolute` + `inset: 10px` + auto size = stretch to fill.
- **Containing block makers** for `fixed`/`absolute`: `transform`, `perspective`, `filter`, `backdrop-filter`, `will-change` of those, `contain: paint`.

## 14. 🔥 z-index and stacking context
```text
 paint order inside one context (bottom → top)
 background → z<0 → blocks → floats → inline → z:auto/0 and positioned → z>0
```
**Created by:** root · `relative`/`absolute` + `z-index` not `auto` · `fixed`, `sticky` (always) · flex/grid item + `z-index` · `opacity < 1`, `transform`, `filter`, `clip-path`, `mask`, `mix-blend-mode` · `contain: paint`, `will-change` · **`isolation: isolate`** (the clean way).

**Why `z-index: 9999` fails:** the child is stuck in its parent's context. The parent's level decides.
`z-index` works on positioned elements **and flex/grid items**. `dialog.showModal()` and popovers use the **top layer**, above all.

## 15. 🔥 Flexbox
```text
 row:     main ───────────►      column:  main │   cross ───►
          cross │                              ▼
                ▼
 justify-content = MAIN axis       align-items = CROSS axis
```
| Container | Values |
|---|---|
| `flex-direction` | `row` (default) `column` `*-reverse` |
| `justify-content` | `flex-start center flex-end space-between space-around space-evenly` |
| `align-items` | `stretch` (default) `center flex-start flex-end baseline` |
| `flex-wrap` | `nowrap` (default) `wrap` |
| `align-content` | lines, only when wrapping |
| `gap` | spacing between items |

| Item | Meaning |
|---|---|
| `flex-grow` (0) | share of **free** space |
| `flex-shrink` (1) | share of overflow, weighted by `shrink × basis` |
| `flex-basis` (auto) | starting main size; beats `width` unless `auto` |
| `align-self`, `order` | own cross alignment, visual order |

| Shorthand | Expands |
|---|---|
| `flex: 1` | `1 1 0%` |
| `flex: auto` | `1 1 auto` |
| `flex: none` | `0 0 auto` |
| `flex: initial` | `0 1 auto` (default) |

```text
 grow:   600px, bases 100 + 200, grow 1:2  → free 300 → 200 and 400
 shrink: 300px, bases 200 + 200, shrink 1:3 → over 100 → 175 and 125
 shrink: 300px, bases 300 + 100, shrink 1:1 → over 100 → 225 and 75   (weighted by basis)
```
`justify-self`, `justify-items` do **nothing** in flex. So `place-items: center` centers the cross axis only.

## 16. 🔥 Grid
| Container | Meaning |
|---|---|
| `grid-template-columns/rows` | explicit tracks |
| `grid-template-areas` | named map |
| `grid-auto-rows/columns` | implicit track size |
| `grid-auto-flow: dense` | fills holes (visual order may change) |
| `justify-items` / `align-items` | items in cells: inline / block axis |
| `justify-content` / `align-content` | whole grid in the container |
| `place-*` | `align` then `justify` |

| Item | |
|---|---|
| `grid-column: 1 / -1` | full width (explicit lines) |
| `grid-column: span 2` | two tracks |
| `grid-area: 1/1/3/3` | row-start/col-start/row-end/col-end |

```css
.page {
  display: grid; min-height: 100dvh;
  grid-template: auto 1fr auto / 240px minmax(0, 1fr);
  grid-template-areas: "head head" "side main" "foot foot";
}
.cards { display: grid; gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); }
```
| 1000px, 2 items, `minmax(200px,1fr)`, no gap | Item width |
|---|---|
| `auto-fill` | **200** (empty tracks stay) |
| `auto-fit` | **500** (empty tracks collapse) |

- `fr` is computed **after** fixed tracks and gaps: 600px, three `1fr`, gap 30 → 180 each.
- **Subgrid** lets nested items share the parent's tracks.

| | Flexbox | Grid |
|---|---|---|
| Dimension | 1D | 2D |
| Driven by | content | tracks |
| Best for | navbars, toolbars, centering | page layout, card grids |
| Overlap | awkward | same cell |

## 17. 🔥 Centering and layout patterns
| Goal | CSS |
|---|---|
| Center both (grid) | `display: grid; place-items: center` |
| Center both (flex) | `display: flex; justify-content: center; align-items: center` |
| Center absolute | `position: absolute; inset: 0; margin: auto` + size, or `top/left: 50%` + `translate: -50% -50%` |
| Block horizontally | `width` + `margin-inline: auto` |
| Sticky footer | body: column flex, `min-height: 100dvh`; main: `flex: 1` |
| Card footer down | column flex; footer `margin-top: auto` |
| Sidebar + fluid | `flex: 0 0 280px` + `flex: 1; min-width: 0` |
| Ratio box | `aspect-ratio: 16 / 9` |

## 18. 🔥 Responsive design
```css
.grid { display: grid; grid-template-columns: 1fr; }                    /* mobile base */
@media (width >= 40rem) { .grid { grid-template-columns: 1fr 1fr; } }   /* same as min-width */
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
```
**Mobile-first:** `min-width`, add as space grows. **Desktop-first:** `max-width`, undo as space shrinks.

- Toolkit: viewport meta, fluid grid, `clamp()`, `max-width: 100%` images, `srcset`, container queries.
- Non-matching media stylesheets are **still downloaded**, at low priority.
- Useful features: `prefers-color-scheme`, `hover`, `pointer`, `orientation`, `print`.

## 19. ⭐ Container queries
```css
.wrap { container: card / inline-size; }
@container card (min-width: 400px) { .card { flex-direction: row; } }
```
**Media** query = viewport or device, for page layout and preferences. **Container** query = an ancestor's size, for reusable components.
An element **cannot query itself** for size: its size would depend on its own style (circular).
`inline-size` containment means content no longer affects the container's width.

## 20. ⭐ Custom properties and theming
```css
:root { color-scheme: light dark; --bg: #fff; --text: #0f172a; }
[data-theme="dark"] { color-scheme: dark; --bg: #0f172a; --text: #f1f5f9; }
body { background: var(--bg); color: var(--text, black); }
```
| | CSS variable | Sass variable |
|---|---|---|
| Exists | at run time | at compile time |
| Cascades, JS access | ✅ | ❌ |
| Works inside `@media` conditions | ❌ | ✅ |

- JS: `el.style.setProperty('--bg', 'red')`, `getComputedStyle(el).getPropertyValue('--bg')`.
- **Invalid at computed time:** `color: red; color: var(--x)` with `--x: 20px` gives the **inherited** color, not red.
- The `var()` fallback is used when the variable is **missing**, not when it has the wrong type.
- `@property` gives a type, so a variable can be animated.
- **No theme flash:** set `data-theme` in a small blocking `<head>` script, before paint. A React effect is too late.

## 21. ⭐ Transitions and animations
| | Transition | Animation |
|---|---|---|
| Trigger | state change | runs when applied |
| Steps | start and end | many keyframes |
| Loop | ❌ | ✅ |

```css
.btn { transition: transform 200ms ease; }
.btn:hover { transform: translateY(-2px); }
@keyframes spin { to { rotate: 360deg; } }
.loader { animation: spin 1s linear infinite; }
```
- `animation-fill-mode`: `forwards` keeps the end, `backwards` applies the start during delay.
- `transform` does not affect layout: neighbors do not move.
- `auto` heights: animate `grid-template-rows: 0fr → 1fr`, or `interpolate-size` where supported.

## 22. 🔥 Rendering and performance
```text
 HTML → DOM ─┐
             ├─► Render tree ─► Layout (reflow) ─► Paint ─► Composite
 CSS → CSSOM ┘   (no display:none)
```
| Change | Runs | Cost |
|---|---|---|
| `width height margin top font-size` | layout + paint + composite | high |
| `color background box-shadow visibility` | paint + composite | medium |
| `transform opacity` (own layer) | composite | low |

- CSS is **render-blocking**. A plain script is **parser-blocking** and waits for earlier CSS.
- **Layout thrashing:** writing styles, then reading `offsetHeight` in a loop. Batch reads, then writes.
- `will-change` costs memory. Add briefly. `contain` and `content-visibility: auto` limit work.
- Selectors match **right to left**, but selector cost is rarely the bottleneck.

| Core Web Vital | Good | CSS/HTML help |
|---|---|---|
| **LCP** | ≤ 2.5 s | preload hero, critical CSS, not lazy |
| **INP** | ≤ 200 ms | less layout work, short tasks |
| **CLS** | ≤ 0.1 | image dimensions, reserved space, font metrics |

**font-display:** `block` = invisible text up to about 3 s (**FOIT**) · `swap` = fallback first, swap later (**FOUT**) · `optional` = may skip the font.

## 23. ⭐ CSS architecture
| Approach | Idea | Cost |
|---|---|---|
| **BEM** `.card__title--big` | flat, single class | long names |
| **CSS Modules** | hashed class names per file | build step |
| **Tailwind** (utility) | compose in markup | busy markup |
| **CSS-in-JS** | styles in components | runtime cost (unless compiled) |
| **Sass** | nesting, mixins, loops | compile step |

Reset = remove browser styles. **Normalize** = make them consistent.

## 24. 💡 Modern CSS worth naming
- Nesting, `@scope`, `:has()`, `@supports`, `subgrid`, logical properties (`margin-inline`) for RTL.
- Color: `color-mix()`, `oklch()`, `light-dark()`.
- Check support first: view transitions, scroll-driven animations, anchor positioning, popover.

## 🧩 Output / coding questions
| # | Question | Answer and why |
|---|---|---|
| 1 | `.blue{color:blue} .red{color:red}` on `class="red blue"` | **red**: same specificity, later CSS rule wins |
| 2 | `:is(#x, .a) span` vs `.a .b.c.d` on the same span, no `#x` on the page | First: `:is()` takes the ID's specificity |
| 3 | `@layer a { #t {color:red} }` and unlayered `.t {color:blue}` | **blue**: unlayered wins before specificity |
| 4 | Same property `!important` in layer 1, layer 2, unlayered | **Layer 1**: important reverses the order |
| 5 | Nested `font-size: 1.5em` twice from 16px | **36px**: em compounds |
| 6 | Parent 400px wide, child `padding-top: 10%` | **40px**: percent of width |
| 7 | `h2, p#A, p#B`: `p:nth-child(2)` and `p:nth-of-type(2)` | **A** and **B**: child index vs tag index |
| 8 | Parent (`opacity:.99`) holds `z-index:9999`; its sibling is absolute `z-index:1` | Sibling on top: the child is trapped in the parent's context |
| 9 | Flex 200px; `flex:1` item contains a 300px box | **300px**, overflows: `min-width: auto`. Set `min-width: 0` |
| 10 | Grid 300px, `1fr 1fr`, first cell has a 250px box | **250 / 50**; `minmax(0,1fr)` gives 150 / 150 |
| 11 | `width:500; max-width:200; min-width:300` | **300px**: min wins |
| 12 | Parent `line-height:1.5em` at 16px, child 40px text | **24px**, cramped; unitless 1.5 gives 60px |
| 13 | Two inline-blocks of `width:50%` with whitespace between | They **wrap**: the space takes width |
| 14 | Child `margin-top:40px`, plain parent | The **parent** moves down: margins collapse |

**15. Triangle, and three-line clamp**

```css
.tri { width: 0; height: 0; border: 20px solid transparent; border-bottom-color: red; border-top: 0; }
.clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
```

## 🎯 Interview Q&A
### Basic
1. **What does the doctype do?** It puts the browser in standards mode. Without it, quirks mode emulates old layout bugs.
2. **What is semantic HTML?** Using tags for meaning. It helps accessibility, SEO and maintenance.
3. **Block vs inline?** Block starts a new line and fills the width. Inline flows in text and ignores width and height.
4. **Margin vs padding?** Margin is space outside the border, padding is inside and shows the background.
5. **Explain the box model.** Content, padding, border, margin. With border-box, width includes padding and border.
6. **Why the viewport meta tag?** Without it phones lay out at a desktop-like width and zoom out, so media queries don't help.
7. **`display:none` vs `visibility:hidden` vs `opacity:0`?** The first removes the box, the second keeps the space, the third also stays clickable.
8. **What is `alt` for?** It is the text alternative for screen readers and failed images. Decorative images get an empty alt.
9. **px vs em vs rem?** px is fixed, em follows its own font size and compounds, rem follows the root.
10. **Pseudo-class vs pseudo-element?** A pseudo-class is a state like `:hover`. A pseudo-element is a part like `::before`.
### Intermediate
11. **How is specificity calculated?** Compare IDs, then classes, then types, with no carry-over. Inline and `!important` are decided earlier.
12. **What is the cascade?** The process choosing one value: origin and importance, inline, layers, specificity, scope, then order.
13. **What is margin collapse?** Adjacent vertical block margins merge to the larger. Flex, grid, padding, borders or a BFC stop it.
14. **What is a BFC?** An isolated block layout area. It contains floats and stops parent-child margin collapse.
15. **relative vs absolute vs fixed vs sticky?** Relative keeps its space; absolute uses the positioned ancestor; fixed uses the viewport; sticky is in flow until it sticks.
16. **Why is my absolute element in the wrong place?** No positioned ancestor, so it uses the initial containing block. Add `position: relative` to the parent.
17. **Why is sticky not working?** Missing inset, an ancestor with overflow, or a parent with no room to scroll.
18. **Why does z-index not work?** Not positioned or a flex/grid item, or trapped in a lower stacking context.
19. **Flexbox vs Grid?** Flex for one dimension led by content. Grid for rows and columns together. I use both.
20. **`flex: 1` vs `flex: auto`?** Basis zero so equal sharing, versus basis auto so bigger content gets more.
21. **`auto-fill` vs `auto-fit`?** Fill keeps empty tracks; fit collapses them so items stretch.
22. **async vs defer?** Both download in parallel. Defer runs in order after parsing, async runs as soon as ready.
23. **How do you center a div?** Grid with `place-items: center`, or flex with both alignments centered.
24. **Why label every input?** Screen readers announce it, and clicking it focuses the field. Placeholders vanish while typing.
25. **CSS variables vs Sass variables?** CSS ones live at run time, cascade and can be changed by JS. Sass ones are compiled away.
### Advanced
26. **Describe the rendering pipeline.** DOM plus CSSOM make the render tree, then layout, paint and composite.
27. **Reflow vs repaint?** Reflow recalculates geometry and may spread. Repaint redraws pixels only.
28. **Why animate transform and opacity?** On their own layer they need only compositing, which can run off the main thread.
29. **What is layout thrashing?** Alternating DOM writes and layout reads forces repeated synchronous layout. Batch them.
30. **What creates a stacking context?** Positioned plus z-index, fixed, sticky, opacity below 1, transform, filter, isolation and more.
31. **What does `@layer` solve?** It makes priority explicit, so later layers win without specificity fights.
32. **`:is()` vs `:where()`?** Same matching. `:is()` takes its highest argument's specificity, `:where()` is zero.
33. **Why can `position: fixed` move with its parent?** A transform or filter ancestor becomes its containing block.
34. **Container vs media query?** A container query reacts to a parent's size, so components are reusable. Media reacts to the viewport or device.
35. **How do you reduce CLS?** Set image dimensions, reserve space for ads and embeds, and match fallback font metrics.
36. **How would you do dark mode?** Semantic color variables, a `data-theme` override, system default, and an early script to avoid a flash.
37. **How do you make a modal accessible?** Use `dialog` with `showModal()`, give it a name, support Esc, and return focus on close.
38. **When is ARIA right?** When no native element fits. Then I also must add keyboard behavior and state.
39. **Why do flex items overflow?** Their automatic minimum size is the content size. `min-width: 0` fixes it.

## ⚠️ Traps
| Wrong belief | Truth |
|---|---|
| `!important` beats everything | Running transitions and stronger important origins beat it |
| 11 classes beat an ID | Never |
| `fixed` is always the viewport | Not under a transform or filter |
| `sticky` takes no space | It does |
| `z-index` needs `position` | Flex/grid items work too |
| `place-items: center` centers a flex child fully | Cross axis only |
| `overflow: hidden` stops sibling collapse | Only with its children |
| `1fr` columns are always equal | Content minimum can break it |
| `em` is the parent's size | Only for `font-size`; else its own |
| Non-matching media CSS isn't downloaded | It is, at low priority |
| `disabled="false"` enables | Presence means disabled |
| HTML comments work inside a tag | They break the markup |
| `aria-*` makes a div a button | Adds meaning, not keyboard behavior |

## ✅ Last-5-minutes checklist
Can you explain, out loud:
- [ ] The head of a page, line by line?
- [ ] Semantic landmarks, and `article` vs `section`?
- [ ] Labels, focus, contrast, and the first rule of ARIA?
- [ ] `async` vs `defer`, and `srcset` vs `picture`?
- [ ] The cascade order, specificity, `:is` vs `:where`, `@layer`?
- [ ] `border-box`, margin collapse, BFC?
- [ ] Five positions with space and reference?
- [ ] Why `z-index: 9999` can lose?
- [ ] Flex axes, `flex: 1`, the shrink calculation, `min-width: 0`?
- [ ] `fr`, `minmax`, `auto-fit` vs `auto-fill`, Flex vs Grid?
- [ ] em, rem, %, dvh, `clamp()`?
- [ ] Mobile-first, media vs container queries?
- [ ] Reflow vs repaint vs composite, and LCP, INP, CLS?
- [ ] Dark mode without a flash?
- [ ] Three ways to center?
