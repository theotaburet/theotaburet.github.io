# theotaburet.github.io

Personal site, built with [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy).
Pushing to `main` builds and deploys via GitHub Actions; no local toolchain needed.

## Where things live

| What | File |
|---|---|
| Site title, tagline, avatar, social links | `_config.yml` |
| Colours and custom CSS | `assets/css/jekyll-theme-chirpy.scss` |
| Sidebar contact icons | `_data/contact.yml` |
| Landing page (served at `/`) | `index.md` |
| CV | `_tabs/cv.md` |
| Publications | `_tabs/publications.md` |
| Projects | `_tabs/projects.md` |
| French versions of all four | `fr/` |
| Language switch | `assets/js/lang-switch.js` |
| CV PDFs | printed from the CV pages, see [The CV and its PDFs](#the-cv-and-its-pdfs) |
| Images | `assets/img/` |

Nav order is the `order:` field in each tab's front matter: cv 2, publications 3,
projects 4, photos 5. The About page is not a tab;
it is `index.md` and the sidebar reaches it through the built-in Home entry.

## Writing a post

Copy `_drafts/template.md` to `_posts/YYYY-MM-DD-some-slug.md` and edit it. The
template documents the front matter and the Chirpy-specific markdown (callouts,
maths, image options). Files in `_drafts/` are never published.

Posts are reachable from **Archives**, **Categories**, and **Tags**, which are out
of the menu until there is a post to list: bring them back with the first one,
`git checkout 2168e73 -- _tabs/archives.md _tabs/categories.md _tabs/tags.md`.
There is no blog index at `/` because that slot is the About page. See below.

## Restoring a blog home page

`/` currently serves `index.md`, the About page. To hand the root back to the post
feed, change its front matter to `layout: home` and move the prose into
`_tabs/about.md` with `icon: fas fa-info-circle` and `order: 1`.

`paginate: 10` is still set in `_config.yml`, so pagination resumes on its own.

## The CV and its PDFs

The PDFs are not files you edit: they are the CV pages, printed. On every push
to `main`, the Actions build runs `tools/cv-pdf.sh`, which prints `/cv/` to
`assets/pdf/CV_TABURET_Theo_English.pdf` and `/fr/cv/` to
`CV_TABURET_Theo_French.pdf`. They are not in git. To change a PDF, change its
page; the screen and the paper then always say the same thing.

| To change | Edit |
|---|---|
| Entries, skills, projects (English) | `_tabs/cv.md` |
| The same, in French | `fr/cv.md` (a separate translation: edit both) |
| Name, email, GitHub, LinkedIn, ORCID | `social:` in `_config.yml` |
| Title and PhD lines under the name, the contact list | `_includes/cv-print-head.html` |
| The photo | `avatar:` in `_config.yml`. Any photo works: it is cropped square and dithered in the ink at print time, and made a cyanotype on screen |
| Sizes, spacing, columns | the `@media print` section of `assets/css/jekyll-theme-chirpy.scss` |

### How a CV page is written

```markdown
<div class="cv-main" markdown="1">        ← left column, the thread

## Experience

### Data Scientist <span class="when">2024–</span>

**[Ezako](https://www.ezako.com/)**, Antibes

- one point, one tick on the thread
- another

</div>
<div class="cv-side" markdown="1">        ← right column

## Skills

Machine learning
: Deep learning, detection, segmentation
{: .cv-skills}

</div>
```

- `### Title <span class="when">…</span>`: a dot on the thread, the dates in
  pink on its left. The date column holds 9 characters (`2021–2023`,
  `En poste`); anything longer runs off the left edge.
- The line under the title is the place: bold name, then the town in grey.
- Bullets become ticks on the thread; a plain paragraph has none.
- In the right column, `### Title <span class="when">…</span>` puts the dates
  at the end of the line instead.
- Icons are Font Awesome: `<i class="fab fa-github" aria-hidden="true"></i>`,
  `fas fa-globe`, `fas fa-play`, `fab fa-instagram`.
- The intro at the top of the page (`.lede`) shows on screen only, never on
  paper.

### Checking it still fits on one page

```bash
export PATH="/opt/homebrew/opt/ruby@3.4/bin:$PATH"
JEKYLL_ENV=production bundle exec jekyll b
tools/cv-pdf.sh
open _site/assets/pdf/CV_TABURET_Theo_French.pdf _site/assets/pdf/CV_TABURET_Theo_English.pdf
```

If a page spills onto a second sheet, shorten a line first. Failing that, in
the `@media print` section of the stylesheet:

- `font-size: 14.5px; /* one A4 page */` sets the size of all the CV's text;
- `.cv-print-photo` sets the photo (30mm);
- `grid-template-columns: minmax(0, 2fr) minmax(0, 1fr)` shares the width
  between the columns;
- `body { padding: 13mm 15mm }` is the page margin.

### A one-off PDF, without touching the site

Open the CV page (locally or on the live site), print it with Cmd+P, and choose
"Save as PDF", margins "None", and "Background graphics" ticked. The page is
printed through the same rules. To change the text for that PDF only, before
printing, run `document.designMode = "on"` in the browser console: you can
then type into the page directly. Nothing is saved; reload to get it back.

## Social images and favicons

The link previews (`assets/img/og/`) are cyanotypes and the favicons
(`assets/img/favicons/`) the About page's happy face, both made by
`swift tools/make-images.swift`, run from the repository's root. It reads the
ink and the paper from the stylesheet and the face from `_includes/smiley.html`,
and the previews' pictures from `tools/og-src/` (the portrait from
`assets/img/prof_pic.jpg`). To change a preview, replace its picture there and
run it again; commit what it writes.

## Previewing locally (optional)

Needs Ruby 3.x; the macOS system Ruby (2.6) is too old.

```bash
brew install rbenv && rbenv install 3.4.1 && rbenv local 3.4.1
bundle install
bundle exec jekyll s
```

Not required: the Actions build is the source of truth and takes ~40s.

## Colours

`assets/css/jekyll-theme-chirpy.scss` overrides Chirpy's palette. The site is
printed like a two-drum riso: an ultramarine ink (`$ink-light`, white
`$ink-dark` in the dark theme) for nearly every mark, and a fluo pink (`$pink`,
`$pink-text` where it is text, and their `-dark` versions) for the clouds and what is active,
on a grey paper (`$paper`, Prussian blue `$paper-dark` in the dark theme).
Photographs at rest are cyanotypes (`$cyanotype`). The figures keep their four riso inks
(`--riso-*`) and the halftone press prints in the inks its reader picks. DESIGN.md says where each
colour goes and why. Every colour is defined once, in that stylesheet;
scripts read it from there, so change it in that one place.

The overrides mirror Chirpy's own `:root[data-bs-theme=…]` selectors so the
light/dark toggle keeps working in both directions. Each colour is checked against
WCAG AA on its paper (the ink 9.2:1, the pink as text 5.1:1, both higher in the
dark theme); if you change one, re-check.

Two helper classes are defined there: `.stack` for the tech chips under a project,
and `.deploys` for a project's live links.

## The DCT lattice figure

`assets/js/block-dependency-grid.js` renders the interactive grid on the Projects
page. Plain JS, no dependencies. It looks for `<div id="dct-grid"></div>` and does
nothing if that element is absent.

The div carries `data-quiet`: the background field (`heat.js`) leaves alone
anything so marked, with no trail, no ring and no flash under it, so a figure
you read by hovering stays readable. Put it on any figure that works that way.

## The natural steganography article

A long, animated article on the TIFS paper, laid out after distill.pub:
`_posts/2026-10-05-natural-steganography-jpeg.md`, served at
`/posts/natural-steganography-jpeg/`. Projects, Publications (both languages)
and `llms.txt` link to it.

- `ns: true` in its front matter loads `assets/css/ns.css`, D3 and GSAP with
  ScrollTrigger from jsDelivr (pinned, with SRI hashes, in
  `_includes/metadata-hook.html`), and `assets/js/ns/article.js`.
- The page is a normal post made full width by `.wide-page` (on its byline).
  `ns.scss` lays a grid over `.content`: any direct child is in the text
  column unless it carries `l-page` (text and margin), `l-gutter` (the
  margin, for asides) or `l-screen` (the whole width). Figure captions are
  numbered by CSS.
- A pinned figure is a `<section class="ns-scrolly l-page" data-fig="NAME">`
  holding a `<figure class="ns-fig" data-quiet>` (a `.ns-canvas` and a
  `figcaption`) and one `.ns-step` per state. `assets/js/ns/fig-NAME.js`
  draws into the canvas and exports
  `mount(el, ctx) → { steps, show(step, animate), redraw() }`; `article.js`
  loads it as it comes near, drives it from the step in view and adds the
  strip of steps under it.
- `assets/js/ns/maths.js` holds the maths (the photosites-to-DCT matrix,
  covariance, conditioning, the quantised PMF, the sequential draw). It is
  checked against the paper's own code:

      uv run --with numpy --with scipy python tools/ns-reference.py   # once, writes tools/ns-reference.json
      node tools/ns-check.mjs

- Citations are `{% include ns-cite.html key="…" %}`, numbered by their rank
  in `_data/ns-refs.yml`, which is kept in the order the text first cites
  them; `_includes/ns-appendix.html` lists the same entries. Kramdown notes
  and citations open in a bubble (`assets/js/ns/notes.js`).
- `fig-block.js` draws its block in `assets/js/ns/block-worker.js`, off the
  page's thread.

`tools/page-check.mjs` checks the article's page, text, citations and figures;
it fails if the article is not served.

## French pages

`fr/` holds a hand-written translation of each of the four pages. Nothing links the
two versions automatically: edit a page and its counterpart stays as it was.

Each French page carries `lang: fr-FR` in its front matter. Chirpy reads `page.lang`
for the `<html lang>` attribute and for its own UI strings, so those pages also get
the French theme chrome from `_data/locales/fr-FR.yml` in the gem.

`assets/js/lang-switch.js` does two things: it puts the FR/EN button in the sidebar,
and on French pages it repoints the sidebar tabs at their French counterparts, since
Chirpy renders the tab list from `_tabs/` on every page. Both read the same `PAIRS`
map at the top of the file; add a page there or it gets neither.

The script is loaded through `_includes/metadata-hook.html`, an empty placeholder
Chirpy provides for exactly this, so no theme file is forked and gem upgrades apply
cleanly. The cost is that the French sidebar is built client side: with JavaScript
off, a French page shows the English tabs. The links still work.

Categories, Tags and Archives are English only and stay pointed at the English
pages.
