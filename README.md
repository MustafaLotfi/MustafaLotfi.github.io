# mostafalotfi.github.io

Personal website of **Mostafa Lotfi** — AI / MLOps Engineer.

A hand-written, zero-build static site: no framework, no bundler, no dependencies.
Just `index.html`, one stylesheet, one script and self-hosted fonts + media.

**Live:** https://mustafalotfi.github.io/

---

## Structure

```
.
├── index.html                 Single page: About view + Projects view, project dialog
├── 404.html                   Custom not-found page
├── .nojekyll                  Tell GitHub Pages to serve files as-is (no Jekyll)
├── assets/
│   ├── css/style.css          Design tokens, layout, components, responsive, motion
│   ├── js/main.js             Tabs/router, animations, filters, project data, dialog
│   ├── fonts/                 Instrument Serif, Inter, JetBrains Mono (woff2, OFL)
│   ├── img/                   Optimised WebP covers, animated previews, OG image, icons
│   ├── video/paper-piano.mp4  Compressed demo clip for the Paper-Piano project
│   ├── docs/                  Résumé PDF (download + inline view)
│   └── favicon.svg            Vector favicon
└── README.md
```

## How it works

- **Two tabs, one page.** *About* and *Projects* are two `<section class="view">` blocks.
  `#about` / `#projects` are routed with `history.pushState` + `popstate`, so the back
  and forward buttons work and views are linkable.
- **No-JavaScript fallback.** Both views are present in the HTML and visible without JS;
  the early `html.js` class hides the inactive view only when scripts run.
- **Animation without a library.** CSS transitions/keyframes + a small `IntersectionObserver`
  for scroll reveals and stat count-ups. Everything respects `prefers-reduced-motion`.
- **Hover previews.** Each project card has a still poster plus an animated WebP that is
  loaded and played only when the card is hovered or focus-within.
- **Project details.** Descriptions, highlights, tags and links live in the `PROJECTS`
  object at the top of section 7 in `assets/js/main.js`, rendered into a native `<dialog>`.

## Editing content

| What | Where |
| --- | --- |
| Bio, experience, education, skills | `index.html` (sections inside `#view-about`) |
| Stats numbers | `data-count="…"` attributes in the hero stats band |
| Project cards (title, blurb, tags, stars) | `index.html` (`.project-card` articles) |
| Project detail modal (text, gallery, links) | `PROJECTS` object in `assets/js/main.js` |
| Résumé | replace `assets/docs/Mostafa-Lotfi-Resume.pdf` (and `assets/img/resume-preview.webp`) |
| Colours, type, spacing, radii | CSS custom properties in `:root` at the top of `assets/css/style.css` |
| Social preview image | `assets/img/og-image.jpg` (1200×630) |

## Local preview

Any static file server works:

```sh
uv run python -m http.server 8000 --directory .
# then open http://localhost:8000
```

Serving over http also makes the self-hosted fonts load in every browser
(opening the file directly with `file://` works too, but some browsers block
web fonts on `file://` and fall back to system fonts).

## Deployment

Hosted on **GitHub Pages** from the `main` branch root of
`MustafaLotfi/MustafaLotfi.github.io`. Pushing to `main` publishes automatically:

```sh
git add -A && git commit -m "Update content" && git push
```

## Credits & licences

- Typefaces: [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif),
  [Inter](https://fonts.google.com/specimen/Inter), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)
  — all under the SIL Open Font License 1.1.
- Demo images and clips are from Mostafa Lotfi's own public GitHub repositories.
- Site code and content © Mostafa Lotfi.
