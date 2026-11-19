---
name: Théo Taburet
description: A personal site where the page is noise until it decodes.
colors:
  ink: "#1a24b0"
  ink-dark: "#ffffff"
  ink-deep: "#10166a"
  ink-deep-dark: "#ffffff"
  pink: "#e8339c"
  pink-text: "#b81c78"
  pink-dark: "#ff7cc6"
  pink-text-dark: "#ff99d4"
  chip-wash: "rgb(26 36 176 / 6%)"
  riso-blue: "#0078bf"
  riso-fluo-pink: "#ff48b0"
  riso-green: "#00a95c"
  riso-orange: "#ff6c2f"
  riso-red: "#f15060"
  riso-federal-blue: "#3d5588"
  paper: "#ecebe7"
  card: "#f5f4f1"
  sidebar-paper: "#e2e1dc"
  hairline: "rgb(26 36 176 / 22%)"
  text: "#1d2033"
  muted: "#555a70"
  paper-line: "rgb(26 36 176 / 7%)"
  night-paper: "#183372"
  night-card: "#1d3a7f"
  night-sidebar: "#132b63"
  night-hairline: "rgb(255 255 255 / 20%)"
  night-text: "#dde4f6"
  night-muted: "#a9b7dd"
  night-sidebar-muted: "#b7c3e4"
  night-pointer-ink: "#ffffff"
typography:
  display:
    fontFamily: "'Schibsted Grotesk', 'Microsoft Yahei', sans-serif"
    fontSize: "clamp(2.4rem, 5.4vw, 4.6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.05em"
  strapline:
    fontFamily: "'Courier Prime', ui-monospace, monospace"
    fontSize: "clamp(0.9rem, 1.15vw, 1.15rem)"
    fontWeight: 400
    lineHeight: 1.3
  headline:
    fontFamily: "'Schibsted Grotesk', 'Microsoft Yahei', sans-serif"
    fontSize: "1.54rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Schibsted Grotesk', 'Microsoft Yahei', sans-serif"
    fontSize: "1.36rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "'Schibsted Grotesk', 'Microsoft Yahei', sans-serif"
    fontSize: "1.03rem"
    fontWeight: 400
    lineHeight: 1.75
  ui:
    fontFamily: "'Schibsted Grotesk', 'Microsoft Yahei', sans-serif"
    fontSize: "0.9rem"
    fontWeight: 600
    lineHeight: 1.5
  label:
    fontFamily: "'Courier Prime', ui-monospace, monospace"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.4
  readout:
    fontFamily: "'Courier Prime', ui-monospace, monospace"
    fontSize: "1.35rem"
    fontWeight: 400
    lineHeight: 1
rounded:
  hairline: "2px"
  sm: "6px"
  panel: "10px"
  pill: "999px"
spacing:
  cell: "10px"
  gutter: "clamp(1.15rem, 4vw, 4.5rem)"
  card-gap: "clamp(1rem, 2.2vw, 1.8rem)"
  section: "clamp(2.5rem, 6vw, 5rem)"
  panel-pad: "1rem"
components:
  link:
    textColor: "{colors.ink}"
  button-commit:
    backgroundColor: "{colors.heading-ink}"
    textColor: "{colors.paper}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 1.1rem"
    height: "2.3rem"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 1.1rem"
    height: "2.3rem"
  choice-pill:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0 0.85rem"
    height: "2.3rem"
  stack-chip:
    backgroundColor: "{colors.chip-wash}"
    textColor: "{colors.chip-ink}"
    rounded: "{rounded.pill}"
    padding: "0.34rem 0.62rem"
  project-card-media:
    rounded: "{rounded.hairline}"
  tool-panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-pad}"
  nav-link-active:
    textColor: "{colors.ink}"
---

# Design System: Théo Taburet

## Overview

**Creative North Star: "Signal in the Noise"**

The site is built the way its owner's work is built: something worth noticing is pulled out of noise. Every page sits on graph paper with a live heat field under it. The field drifts as clouds beneath the masthead, trails the pointer, points it towards links and headings, and goes off as a ring when the page is pressed. The masthead headline is not set; it decodes out of 6px blocks, left to right, the way a payload does. The page is printed like a two-drum riso on grainy grey paper: an ultramarine for nearly everything, a fluo pink for the clouds and for what is active.

Above the field, everything is quiet. Text is set on plain paper, controls are hairline outlines and pills, and depth comes from the field showing through frosted chrome, never from shadows at rest. The noise is the atmosphere, and the content is the signal: the page should always look like the readable thing that has just come out of the static.

The system is built on Chirpy and changes it only through overrides, so the theme's light/dark switch, sidebar and top bar remain its skeleton. It refuses the generic developer-portfolio look: no dark hero, no gradient text, no glassy cards, no glowing buttons.

**Key Characteristics:**
- Graph paper at a 10px pitch behind every page, with a heat field dithered in the blue ink on the same grid.
- Two drums, as on a riso print: an ultramarine for every mark (headings, links, rules, the field), and a fluo pink for the clouds and for what is active. Blue-black for running text.
- A heavy grotesk display (Schibsted Grotesk 800, sentence case, tight) set beside a strapline across a hairline rule.
- Flat paper surfaces, a frosted sidebar and top bar over the field, and blur rather than fade for anything out of focus.
- Motion that tells the story (decode, heat, rolling wheel), always pausable and still under reduced motion.

## Colors

Ink on paper. The owner asked on 2026-11-18 for a cyanotype, paper, dithering and riso direction, after a one-colour résumé printed in ultramarine on grainy grey stock. Everything the site draws or writes as a mark is that ink; running text is a blue-black; the ground is a cool grey sheet with a fractal-noise grain (`--grain`). The figures are the one exception (see Tertiary).

### Primary
- **Ink** (`ink`, dark theme `ink-dark`): headings, links, the site title, the active sidebar entry, rules and hairlines (at 18 to 35%), chips, the graph paper (7%), the pointer, and every dot of the heat field. 9.2:1 on the paper, 8.3:1 on the sidebar. In the dark theme the ink is white (12:1) and the field prints in a pale blue (`#c9d6ff`).
- **Ink Deep** (`ink-deep`, dark theme `ink-deep-dark`): past the field's hottest band, the core of the pointer's heat and the first frames of a ring, nothing else.
- **Pink** (`pink`, `pink-text`, and the dark variants): the second drum, a fluo pink, for what is active: link underlines and links under the pointer, the text selection (30%), the footnote target (18%), the faces' blush and hearts, the CV's dates, and in the field the clouds and where it answers what the pointer is on (see the Field Is Dither Rule). A mark on the paper (3.3:1); as text it is `pink-text` (5.1:1 on the paper, `pink-text-dark` 6.1:1 on the Prussian-blue sheet). The owner chose an orange on 2026-11-18 and swapped it for this pink on 2026-11-19, after seeing the clouds printed in it. It is a shade darker than the figures' Fluo Pink, which stays theirs.
- **Chip Wash** (`chip-wash`): the ink at 6% (10% dark), outlined by it at 25%, for tech chips and the selected state of quiet fills.

### Secondary
- None. Fluo pink is a Figure ink only.

### Tertiary: the figures
The DCT lattice grid (`block-dependency-grid.js`) and the article's figures (`ns.scss`) print in riso inks, because there hue carries meaning: a sign (positive orange, negative blue), a Bayer channel, a lattice. Lattice A is Riso Blue, B Fluo Pink, C Green, D Orange, and Federal Blue marks the hottest point. A photosite prints in the colour of its filter, Riso Red, Green or Blue, and nothing else does. White letters go on the blue only; dark (`#1b1b1e`) on the other three.

**The Four Inks Rule.** Every Figure keeps the four riso inks; the Two Drums stop at its frame. Printed in the two drums (then the Ink and an orange), with tints or dither for the two middle lattices, the figures lost a meaning each: the photosites' colours, two series of the results chart, the orange tint on the dark sheet. Chosen by the owner on 2026-11-18.

### The Press's print
The halftone press on the Projects page is the other exception, because its inks are its subject. Its print shows in the ink set the reader picks, on that set's own paper (off-white for CMYK, cream for the riso sets), and never as a cyanotype. It opens on CMYK: the press's motion is its plates parting, and a single drum would have nothing to part. The site's Ink and Pink are not among its sets: the Ink is no riso drum, and the Pink is a shade off the riso Fluo Pink. The tool panel round it is ordinary site chrome and takes only the site's tokens. Decided on 2026-11-19.

### Neutral
- **Paper** (`paper`, dark theme `night-paper`): the page ground, with the grain on it, shown wherever the field is hidden: the masthead band and the panels.
- **Card** (`card`, dark theme `night-card`): panels and cards, a shade lighter than the sheet.
- **Sidebar Paper** (`sidebar-paper`, dark theme `night-sidebar`): the sidebar tint, hover rows and highlighted backgrounds. On the sidebar and top bar it is laid at 82% over a 9px blur.
- **Text** (`text`, dark theme `night-text`): running copy, a blue-black.
- **Muted** (`muted`, dark theme `night-muted`): captions, notes, environment labels, unchosen chevrons. 5.7:1 on the paper.
- **Sidebar Muted** (dark theme `night-sidebar-muted`): the sidebar's quiet text in the dark theme.
- **Paper Line** (`paper-line`): the graph paper's 1px rules, the ink at 7%: a blueprint grid.

### Named Rules
**The Two Drums Rule.** Outside the figures and the Press's print, a colour on the page is the ink, a tint of it, the pink, or paper. Pink marks what is active, and the clouds; never a whole surface. Photographs at rest are cyanotypes (greys screened over the ink); they take their own colours back on hover. The treatment is applied at display time, so a new photo needs no preparation: the portrait gets it from `site.avatar`, and any other image gets it inside an element with the `.cyanotype` class. There are no emoji.

**The Field Is Dither Rule.** The heat field has no flat colours, only densities of its two inks: a band is 3, 5, 7 or 9 dots out of a 3×3 ordered dither in each cell, and past the last band the ink goes solid and deeper (Ink Deep, or the pink's text shade). It heats A, C, B, D and cools back in the same order. The pointer's trail and a blast are always blue. The clouds print in the pink and go through all nine steps of the dither, 1 dot to 9: round every block of copy they fade out a dot at a time, whole again about twelve squares away, so the copy reads on paper without the clouds stopping at a hard edge (owner, 2026-11-19). Pink also prints where the field answers what the pointer is on: the arrow to a nearby link, a face filling in, the shapes the page asks for (`field:pulse`). Any blue heat laid over a pink cell turns it blue.

**The Negative Rule.** The dark theme is the negative of a cyanotype, not a dimmed page: a Prussian-blue sheet (`night-paper`) printed in white, with the grain in white. Cyanotype pictures keep their deep ink and read as darker windows in it.

**The Both Themes Rule.** Every colour is defined for light and dark, through the same `:root[data-bs-theme]` selectors as the theme plus the `prefers-color-scheme` fallback, and passes WCAG AA in both.

## Typography

**Text Font:** Schibsted Grotesk, one variable file (400 to 800) for every word: 400 for text, 600 for UI, 700 for headings, 800 for the display.
**Data Font:** Courier Prime 400, for data only: dates, numbers, labels, readouts, the strapline, code and what is written inside a figure. Never a sentence.

Both come from Google Fonts in `_includes/metadata-hook.html`, and are defined once in the stylesheet (`$grotesk`, `$typewriter`, and `--typewriter` for `ns.scss`). The theme still declares Lato and Source Sans Pro, but nothing uses them, so their files are never downloaded.

**Character:** The owner's two references, one grotesk and one typewriter. The grotesk is set tight and in the ink for headings, the typewriter as if typed in the margin. Chosen on 2026-11-18.

### Hierarchy
- **Display** (800, `clamp(2.4rem, 5.4vw, 4.6rem)`, line-height 0.92, -0.05em, sentence case, ending on a full stop): the masthead h1 on the wide pages, one per page. Leading under 1 is the point: the lines lock into a slab.
- **Strapline** (typewriter 400, `clamp(0.9rem, 1.15vw, 1.15rem)`, line-height 1.3, as typed, left-aligned): the eyebrow beside the display. It is the same family as the body, uppercase and justified on wide screens so it squares off against the rule.
- **Headline** (700, 1.54rem, -0.02em): section h2s. Chirpy's own underline is removed in the masthead.
- **Title** (700, 1.36rem, -0.02em): h3s in running text.
- **Body** (400, 1.03rem, line-height 1.75): all prose, at most 46rem wide even on the wide pages.
- **UI** (600, 0.9rem): deploy links, panel row names and control labels. Captions and notes beside them drop to 0.8–0.82rem in Muted.
- **Label** (typewriter 400, 0.85rem, as typed): the mood labels, deploy environments (0.85rem), stack chips (0.8rem) and the CV's dates. The article's byline labels are the same at 0.8rem.
- **Readout** (typewriter 400, 1.35rem): a slider's live value, the export summary, and any number that changes as you watch it.

### Named Rules
**The Slab Rule.** The display is Schibsted Grotesk 800 at 0.92 line-height, and nowhere else. A second display-size line on a page breaks the masthead's authority.

**The Measure Rule.** Prose never runs wider than 46rem, whatever the grid around it does.

**The Loaded Weights Rule.** The grotesk is one variable file, 400 to 800; the typewriter is 400 only, so data is never bold.

## Layout

Chirpy's frame (a 260px sidebar, 300px from 1650px, and a 3rem top bar) holds a single column of content. The theme's four different gutters are replaced by one, `clamp(1.15rem, 4vw, 4.5rem)`, and narrower pages hang from the same left edge as wide ones instead of centring, so the text never jumps sideways between pages.

A page opts into the full-width grid with `.wide-page` on its first block. There, the TOC panel goes, the masthead and media run the full column, and prose stays at its 46rem measure. The masthead (`.lede`) is a two-column grid from 62rem (title 1.45fr, strapline column 1fr, gap 1.5rem × 4rem, the strapline column behind a hairline rule) and one column below. It ends with a hairline and `clamp(2.5rem, 6vw, 5rem)` of space.

The article opens on its own title block instead of the masthead: the post title in the grotesk at 700 in the Ink, its description under it in the Ink, then the byline between two hairlines, a grid of columns (Written by, Based on, Affiliations), each label in the typewriter at 0.8rem in Muted over 0.85rem text. It uses a distill.pub grid: a 46rem body, a 17rem margin column for asides, and `l-page` and `l-screen` for wider figures. It collapses to one column below 1200px, where asides follow their paragraph behind a 2px rule.

Project cards auto-fit at 17rem minimum, gap `clamp(1rem, 2.2vw, 1.8rem)`, media at 4:3. The photo wall is CSS columns: 3, then 2 below 56rem, then 1 below 34rem. Each photograph is a cyanotype at rest and takes its own colours back under the pointer or on a tap, while the rest of the wall blurs. Captions, sequence and any other grid wait for the real photographs. The halftone studio puts its panel (19rem) beside the print (up to 46rem) from 1250px, and stacks print, note and panel below that.

The printed CV is one A4 page per language, on the site's paper, grain and grid, edge to edge (13mm by 15mm of margin). A letterhead runs across the top: the portrait (30mm, dithered in the ink), the name in the heaviest grotesk, title and degree in grey, and the contacts on the right with their icons, over an ink rule. Below it, two columns (2:1) past a hairline. The left one is the work (experience, education, volunteering) on a thread of ink, one per section: the dates in the pink typewriter on its left, a dot on it at each title, a tick across it for each point. The right one is skills and projects, with their dates at the end of the line. The screen's introduction stays off paper. Text is 14.5px, whatever fills the page; the page is the CV page printed, never a separate document.

### Named Rules
**The One Edge Rule.** Every page's text starts at the same x at every width. A layout that re-centres or adds a gutter breaks this.

**The Grid Pitch Rule.** Anything drawn in blocks (the field, the pixel faces, the footer's falling blocks) lands on the 10px graph-paper pitch with a 1px gap, so it sits in the paper's own squares. The field and the faces are dithered. The footer's blocks are plain, in the ink and the pink at full and half strength: dithered, one piece could hardly be told from the next (owner, 2026-11-19).

## Elevation & Depth

Flat by default. Surfaces carry no shadow at rest. Depth comes from layering:
- the heat field on the page's background;
- the frosted sidebar and top bar over it (Sidebar Paper at 82%, `blur(9px) saturate(115%)`);
- the masthead's band of plain paper, which hides the field behind the title.

Out-of-focus things are blurred, never faded: a half-transparent photograph reads as a rendering fault, a blurred one as depth of field.

The only shadows built today are functional rings:
- the pointer's 1px halo of the ground colour, which keeps it visible over photographs;
- the 1px inset ring round a chosen pill, which doubles its outline.

Interactive cards and panels may lift on hover. No lift is built yet. When one is, it is a soft shadow tinted with Pointer Ink, it appears only on hover or focus, and it goes away under reduced motion.

Overlays that float over the content in answer to the reader take a soft shadow, because they sit above the page:
- the article's loupe (`0 2px 12px rgb(0 0 0 / 35%)`);
- its note bubble (`0 4px 16px rgb(0 0 0 / 18%)`).

### Named Rules
**The Lift Is a Response Rule.** A shadow is only ever an answer to the reader: a card or panel lifting under the pointer or focus, or an overlay opened over the page. Text, chrome and panels at rest stay flat.

**The Blur Not Fade Rule.** To push a picture back, blur it (3px on the photo wall, 6px plus a 1.15 scale on card media). Text cannot be read blurred, so text that steps back fades instead: the article's inactive steps sit at 35% once their figure is live. Disabled controls fade to 0.6.

## Shapes

There are two families: almost-square for anything that is a picture, and fully round for anything you press or pick.
- **Pictures:** photographs, card media, the halftone canvas, the article's views and the DCT grid's cells take a hairline 2px radius, enough to soften a pixel edge and no more.
- **Containers:** the tool panel has 10px corners. Small boxes take 6px: inset readouts, code in the article's appendix, the scrolling payload.
- **Controls:** every chip, choice and button is a pill (999px).
- **Circles:** the pointer's dot and ring, the step dots and the ink swatches.
- **Glyphs:** chevrons are two 1.5px strokes of a rotated square, drawn in CSS so they follow the text colour.

## Components

### Buttons
Quiet instruments: an outline until something has to be committed.
- **Shape:** pill (999px), at least 2.3rem tall, padded 0 1.1rem.
- **Commit (Next, Save):** filled in Ink, with Paper text at weight 600. The final Save is 2.8rem tall at 1rem.
- **Quiet (Previous, Back):** a hairline outline in Hairline. Back is text plus a chevron, in Muted.
- **Focus:** a 2px Ink outline, offset -2px inside the shape.
- **Busy:** the cursor becomes progress, and a 0.75em ring with an open side turns beside the label (0.8s linear). It holds still under reduced motion.
- **Toggles:** a button that switches something on (`aria-pressed`) takes the chosen ring in Ink while it is on.
- **Everywhere:** the article's figure buttons (Left, Right, Draw again, Copy) are the same quiet pills, not the theme's grey outline.

### Chips
- **Stack chips:** Chip Wash fill, a blue border at 18%, Chip Ink text at 0.78rem, padded 0.34rem × 0.62rem. They list the technology under a project and are never interactive.
- **Deploy links:** not chips. An Ink link at 600 weight, followed by a Muted environment word (production, staging, demo) at 0.82rem.

### Choice pills (radio groups)
- **Style:** a Hairline outline, 2.3rem tall, padded 0 0.85rem. The radio stays in the DOM for keyboard and screen readers, out of sight.
- **Hover:** the outline darkens to Muted (0.15s).
- **Chosen:** the outline goes to Ink, plus a 1px inset ring of the same.
- **Leading swatch:** a choice can carry a small picture of itself: inks overprinted with multiply on their own paper, a format drawn as its sheet's aspect ratio, a colour as a dot.

### Cards / Containers
- **Project card:** media at 4:3 with a 2px corner, a cyanotype at rest (greyscale, contrast 1.15, screened over the ink) and scaled 1.06. It develops into its own colours on hover or focus (transform 0.45s, filter 0.35s). Below the media are a title (an h2 in Lato 400, 1.12rem, because the cards come before the first section heading) and a Muted 0.88rem line. The card is a `div` whose title link stretches over it, because the theme wraps content images in links and nested `<a>`s break the card. On touch screens and under reduced motion the media starts sharp.
- **Tool panel:** Paper ground, a Hairline border and 10px corners. One view at a time shares a single grid cell, so the panel never changes height. The root slides off to the left, a topic in from the right (8%, 0.2s).
- **Panel rows:** a three-column grid (6.5rem name, value, chevron), at least 2.9rem tall, Hairline between rows and Sidebar Paper on hover. The Export row is washed with Chip Wash, its name in Ink and its value in Chip Ink, since muted grey does not read on the wash.

### Inputs / Fields
- **Sliders:** the native range input, `accent-color` set to Ink. The name and the Readout share a line above the track, with a Muted 0.82rem hint below.
- **Colour picker:** the native input, clipped to a 0.9rem circle.
- **File input:** hidden. The print is the drop and paste target, and a row of the panel opens the picker.

### Navigation
- **Sidebar:** Chirpy's, frosted over the field. One left inset runs down the portrait, the menu and the icon row (2.5rem, 3.5rem from 1650px). Entries are the grotesk at 600, at the theme's 90% opacity. The active entry is Ink at full strength on a 7% blue wash, and hover gets the same wash. The colophon sits in the sidebar at 0.68rem as a caption for the icon row.
- **Top bar:** the same frosted panel, run out to both edges of the column. Its contents align with the text column from 850px. At the right are the theme switch (a 2px-pixel sun or moon, 18px, showing the mode it switches to), the motion pause and the FR/EN switch, which is text (0.8rem, 700, 0.04em tracking) because a flag is a country and not a language. They step aside when the phone search opens.
- **Mobile:** below 850px the theme's drawer menu. The top bar sits above the masthead band so the menu and search stay tappable.

### Signature: the heat field and graph paper
A fixed canvas behind everything, at a 10px pitch with a 1px gap. It is laid over CSS graph paper whose rules are Paper Line, so every cell lands in a square. The field shows:
- clouds that scatter in under the header (1.6s), thin out raggedly below it and fade out round the copy;
- a trail behind the pointer, which grows an arrow when it comes within 140px of a link, a project card or a heading;
- a ring after a press, sized by how long it was held (a tap is a ripple, two seconds fill the screen).

Its settings stand as built (bands of 3, 5, 7 and 9 dots, the clouds, the grain at 13%, the graph paper at 7%), and are tuned by eye only if something bothers the owner (2026-11-19).

The field is painted by the GPU, so the clouds drift smoothly instead of in steps: thirty frames a second while they are all that moves, the screen's rate while the visitor is doing something, and still on touch screens. Chosen by the owner on 2026-11-19, after five steps a second read as a stutter. Without WebGL there is no field, only the graph paper.

Anything marked `data-quiet` keeps the field out from under it. Use it on every figure that is read by hovering. The clouds and a press's ring both go round the blocks of copy (`.content > *`) instead of through them; only the pointer's trail crosses text.

### Social images and favicon
The Open Graph images (Projects, the article) and the default preview (the portrait) are cyanotypes, the same treatment as on screen: greys screened over the Ink, lights left as Paper, at 1200 × 630. A script makes them once from their source pictures; none is drawn by hand. The favicon is the site's mark, the About page's happy pixel face (13 × 13 squares) in the Ink on Paper, each square on whole pixels at every size.

### Signature: the headline decode
The masthead h1 is the real text throughout. A mask of 6px blocks uncovers it left to right over 1150ms, with a flicker of noise running ahead of the front. Under reduced motion or when paused it is simply there.

### Signature: the pointer
A 7px dot and a 34px trailing ring in the Ink (Pointer Ink in the dark theme), each with a 1px halo of the ground. It changes with what it is over:
- **Link:** the ring opens to 54px and the dot shrinks to 4px.
- **Text:** the dot becomes a 2px × 22px caret and the ring disappears.
- **Bicycles (`wheel`):** a 52px rim with sixteen spokes that rolls by the distance travelled.
- **Steganography (`grain`):** a dotted ring that scatters grain into the field.
- **diapason (`fork`):** a humming tuning fork that pulses the field.

It is never shown for coarse pointers or under reduced motion, and the real cursor is hidden only once the replacement is on screen.

### Signature: pixel faces and the falling blocks
The About page's pair of 13 × 13 faces are drawn as ink only. They take the field's colour as the pointer comes near, blink on independent clocks, blush in Pink and send up hearts. Above the copyright line, tetromino blocks fall into a well on the same lattice, plain, in four shades (the ink and the pink, each full and at half strength); a completed line flashes in the pink's text shade for a moment. They fall a square at a time, as in the game, so they always sit in the paper's squares (owner, 2026-11-19).

## Do's and Don'ts

### Do:
- **Do** draw every new mark in the ink or a tint of it (the Two Drums Rule); a figure whose hues carry meaning takes the riso inks.
- **Do** keep the grain on every sheet of paper the field does not cover (`background-image: var(--grain)`).
- **Do** give controls a Hairline outline and a pill shape, and reserve fills for the one button that commits.
- **Do** keep prose at a 46rem measure on every page, wide or not.
- **Do** open every tab page with the masthead: the grotesk slab, the strapline beside it, the rule under it. The article is the one page without it, since it opens with its own distill.pub-style title and byline.
- **Do** define each colour in both themes through the theme's own `data-bs-theme` selectors and the `prefers-color-scheme` fallback, and check AA (the accent is 5.5:1 light, 6.7:1 dark).
- **Do** snap anything drawn in blocks to the 10px graph-paper pitch with a 1px gap.
- **Do** mark hover-read figures `data-quiet` so the field stays out from under them.
- **Do** blur rather than fade to push a picture back.
- **Do** give every animation a still state under `prefers-reduced-motion` and under the pause button, and never hide readable text while waiting for a script.

### Don't:
- **Don't** build the generic developer portfolio: no dark hero, no gradient text, no glassy cards, no glowing buttons.
- **Don't** fill a button with blue.
- **Don't** shadow text, chrome or panels at rest. A lift answers hover or focus, on interactive cards and panels only.
- **Don't** use the figures' riso inks as UI colours, category tags or decoration outside a figure.
- **Don't** round photographs or card media past 2px.
- **Don't** use a flag to stand for a language.
- **Don't** set a second display-size line on a page, or Schibsted Grotesk at a weight that isn't loaded.
