# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, confirmed. None was named the single primary one; they are listed in the order the owner gave them.

- **Employers and recruiters** hiring for ML or data science roles, checking Théo out after a CV, a LinkedIn message or an interview invite.
- **Technical peers**: engineers and researchers who come for the work itself, such as the natural steganography explainer, the halftone press or the code.
- **Friends and the curious**: the site is also a personal home that happens to be public.

## Product Purpose

Théo Taburet's personal site: current work as a data scientist at Ezako (Antibes), CV, publications, projects, a long interactive explainer of the PhD's main paper, and photographs.

A visit succeeds when either:

- the visitor **tries a project** (diapason, Ravitools, the CMYK halftone press, Boomerang, the steganography article), or
- an employer **gets in touch** about a job or an interview: an email, or the CV opened with a role in mind.

Freelance or consulting work was offered as a goal and not chosen.

## Positioning

*Drawn from the site's own copy; not yet confirmed as a separate answer.*

- **The work is the proof.** The projects run in the page instead of being described: a live WebGL halftone press, a clickable DCT lattice figure, and a distill.pub-style scrolling explainer of the TIFS paper. A CV can only claim this kind of craft.
- **One thread through research, job and side projects**: detection (a sound in hours of underwater recordings, a drifting sensor, a retouched patch), and making a group of people share something at the same time and place (diapason, the bike treasure hunts).

## Operating Context

- Jekyll with `jekyll-theme-chirpy`, on GitHub Pages. A push to `main` builds and deploys through GitHub Actions. CI runs htmlproofer, and the CV PDFs are printed at build time by `tools/cv-pdf.sh`.
- Pages: About (`index.md`, served at `/`), CV, Publications, Projects and Photos (tabs in `_tabs/`), plus one long post, `_posts/2026-10-05-natural-steganography-jpeg.md`. French counterparts live in `fr/`.
- Visitors arrive from a CV, LinkedIn, Google Scholar, ORCID, GitHub or search. `llms.txt` summarises the site for language models. Pages carry JSON-LD, Open Graph images (`assets/img/og/`) and Google verification.
- Site checks: `tools/page-check.mjs` and `tools/animation-check.js`, run against a local serve.

## Capabilities and Constraints

- **Stay on Chirpy.** Customise only through overrides (`assets/css/jekyll-theme-chirpy.scss`) and the theme's hooks (`_includes/metadata-hook.html`). No theme file is forked, so gem upgrades keep applying cleanly.
- **English and French in parity.** Every page has a hand-written French counterpart, and a change goes into both. A new page must be added to the `PAIRS` map in `assets/js/lang-switch.js`.
- Interactive pieces are plain JS with no build step:
  - the CMYK and Riso halftone press (WebGL; photo upload, GIF and MP4 export, all in the browser, and the photo never leaves it);
  - the DCT lattice grid;
  - the article figures (D3 and GSAP from jsDelivr, pinned with SRI, loaded only when the front matter sets `ns: true`);
  - the background field `heat.js`, which leaves anything marked `data-quiet` alone.
- Facts still open:
  - the Ezako start year is not on the site yet;
  - the Photos page is placeholders, kept out of search with `noindex` and out of the sitemap;
  - Archives, Categories and Tags are out of the menu.

## Brand Commitments

- Name: **Théo Taburet**. Tagline: "Data Scientist · PhD in Applied Mathematics".
- **Voice (binding):** first person, plain and concrete, the way Théo would say it out loud. Real numbers, the occasional dry joke ("Hopeless at: Stopping before the 200th kilometre."), no marketing language. The owner rejected the earlier copy as sounding written by an LLM, so avoid its tells: slogan headlines ("I teach machines to notice what's off."), "it's not X, it's Y", lists of three poetic examples after a colon, personified objects ("a press that can't hold still"), italic taglines under headings, and one-line punchline paragraphs. Page headlines are plain and end on a full stop: "Hi, I'm Théo.", "Projects.", "Publications."
- Existing assets:
  - profile photos `assets/img/prof_pic.jpg` and `prof_pic_color.jpg`;
  - project images in `assets/img/projects/`;
  - the smiley include `_includes/smiley.html`.

## Evidence on Hand

- Publications in IEEE TIFS (vol. 16, 2020), ACM IH&MMSec and ICDAR, plus the 2024 Python notebooks for the TIFS paper. Also on Google Scholar and ORCID.
- Figures from the paper itself: about 2 bits per non-zero AC coefficient at JPEG quality 100, with a detector error P_E ≥ 40% (Table I).
- Live work:
  - diapason.fm (production) and diapason.studio (staging);
  - the Ravitools demo at `/Ravitools/` and its GitHub source;
  - the halftone and Boomerang on the Projects page.
- Career: Ezako, since 2025; postdoc at Université de La Rochelle (L3i, with Yooz), 2021–2024; PhD at École Centrale de Lille, 2017–2020.
- **None of these exist, so none may be invented:** testimonials, user or usage numbers for diapason or Ravitools, client lists, real photographs (until the owner adds them), the Ezako start year.

## Product Principles

1. **Show it running before describing it.** A project earns its place by being usable or watchable in the page.
2. **Serve the recruiter quickly without losing the peer.** Role, contact and CV are always one step away. The maths, measurements and code are there for whoever keeps reading.
3. **Every claim can be checked.** Numbers come from the paper, the code or a measurement, and they link to DOIs, demos and sources.
4. **Two languages, one site.** A change is not done until English and French both carry it.
5. **Personal, not corporate.** Bikes, photographs and humour belong here. They are part of who the friends and the curious came to see.

## Accessibility & Inclusion

- WCAG AA contrast in both the light and dark themes.
- `prefers-reduced-motion` is respected: autoplaying video and animated figures hold still.
- Content stays readable without JavaScript, and interactive figures add to the text rather than replace it. Known gap: the French sidebar is built client side, so with JS off, French pages show the English tabs.
- Usable on a phone by tapping, not merely free of horizontal overflow.
