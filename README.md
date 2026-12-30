# mostafalotfi.github.io

Personal website of **Mostafa Lotfi** — AI / MLOps Engineer.

A hand-written, zero-build static site: no framework, no bundler, no dependencies.
Just `index.html`, one stylesheet, one small script, and self-hosted fonts + media.

**Live:** https://mustafalotfi.github.io/

---

## Structure

```
.
├── index.html                 5 views: About, Projects, Courses, Articles, Contact
├── 404.html                   Custom not-found page
├── robots.txt / sitemap.xml   Search-engine basics
├── .nojekyll                  Tell GitHub Pages to serve files as-is (no Jekyll)
├── assets/
│   ├── css/style.css          Tokens, layout, components, responsive, motion
│   ├── js/main.js             Hash router, copy-email button, video dialog, footer year
│   ├── fonts/                 Instrument Serif (regular + italic), Inter variable
│   ├── img/                   Covers, portrait, OG image, icons
│   ├── video/paper-piano.mp4  Demo clip for Paper-Piano
│   ├── docs/                  Résumé PDF
│   └── favicon.svg            Vector favicon
└── README.md
```

## How it works

- **Five tabs, one page.** About, Projects, Courses, Articles and Contact are five
  `<section class="view">` blocks. `#about`, `#projects`, `#courses`, `#articles` and
  `#contact` are routed with `history.pushState` + `popstate`, so the back and forward
  buttons work and every view is linkable. `#about` is the default.
- **No-JavaScript fallback.** All views are in the HTML and visible without JS; the early
  `html.js` class hides the inactive views only when scripts run.
- **Paper-Piano demo.** "Watch demo" opens the MP4 in a native `<dialog>` (Escape / backdrop
  / close button); without `<dialog>` support the link simply opens the video file.
- **Copy email.** The Contact button uses `navigator.clipboard` with a
  `document.execCommand('copy')` fallback and an inline status message.
- **Motion.** One short fade when a view changes, a hairline under the header on scroll,
  and small hover transitions — all disabled under `prefers-reduced-motion`.

## Editing content

| What | Where |
| --- | --- |
| Bio, experience, education, skills | `index.html` → `#view-about` |
| Hero stats | `index.html` → `.stats` in `#view-about` |
| Project cards (title, blurb, tags, stars) | `index.html` → `.cards` in `#view-projects` |
| Contributions list | `index.html` → "Contributions" block in `#view-projects` |
| Course info + video lectures | `index.html` → `#view-courses` |
| Articles | `index.html` → `#view-articles` (see below) |
| Email address | `index.html` → `#view-contact` (link + `data-copy`), hero and footer links |
| Résumé | replace `assets/docs/Mostafa-Lotfi-Resume.pdf` |
| Colours, type, spacing | CSS custom properties in `:root` at the top of `assets/css/style.css` |
| Social preview image | `assets/img/og-image.jpg` (1200×630) |

### Publishing an article

In `index.html`, inside `#view-articles`, replace the `<div class="empty">…</div>` block
with one `<article class="post">` per entry (newest first, wrapped in `<div class="posts">`
if you add more than one):

```html
<div class="posts">
  <article class="post">
    <p class="post-meta"><time datetime="2026-01-15">Jan 15, 2026</time> · LinkedIn</p>
    <h2 class="post-title">
      <a href="https://www.linkedin.com/posts/..." target="_blank" rel="noopener">
        Post title <span class="arr" aria-hidden="true">↗</span>
      </a>
    </h2>
    <p>One or two sentences about the post.</p>
  </article>
</div>
```

### Adding course videos

In `index.html`, inside `#view-courses`, replace the `<div class="note">…</div>` block under
"Video lectures" with a list — one `<li>` per session, newest or first-to-last as you prefer:

```html
<ol class="lectures">
  <li>
    <a href="https://www.youtube.com/watch?v=VIDEO_ID" target="_blank" rel="noopener">
      Session 1 — Title <span class="arr" aria-hidden="true">↗</span>
    </a>
    <span>12 min</span>
  </li>
</ol>
```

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

- Typefaces: [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) and
  [Inter](https://fonts.google.com/specimen/Inter) — both under the SIL Open Font License 1.1.
- Demo images and clips are from Mostafa Lotfi's own public GitHub repositories.
- Site code and content © Mostafa Lotfi.
