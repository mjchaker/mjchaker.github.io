# mjchaker.github.io

My personal landing page — software projects, bio, and contact. Live at
**https://mjchaker.github.io**.

A self-contained static site: no build step, no dependencies. GitHub Pages
publishes the repo root automatically on every push to `main` (the `.nojekyll`
file skips Jekyll processing so files are served as-is).

## Structure

- `index.html` — all content and structure
- `mixing.html` — mixing and mastering services page; has its own styles and fonts
- `styles.css` — theming (dark/light), layout, animations
- `script.js` — theme toggle, scroll-reveal, scrollspy, mobile Popover nav,
  card spotlight, copy-email helper, and party mode (the Konami code)
- `hero.js` — live hydrogen-orbital field, the `mj-scheme` REPL (a small Scheme
  with exact bignums and proper tail calls — type `(help)`), the scrambling
  "currently" line, and the count-up stats
- `assets/favicon/` — favicon set; `assets/images/` — photos;
  `assets/documents/` — résumé PDF
- `google1a83046248a4a128.html`, `verification/`, `.well-known/` — Google and
  Bluesky site-verification files (don't delete)

## Updating content

- **Projects** — cards live in `index.html`; keep the `PROJECTS` table in
  `hero.js` (what `(projects)` / `(describe 'x)` return) and the project count
  in the stats strip in sync.
- **Résumé** — replace `assets/documents/MohamadChakerCV.pdf`.
- **Cache-busting** — bump the `?v=` query on `styles.css` / `script.js` /
  `hero.js` when changing them.

Previous blog posts and the earlier Jekyll site are preserved in git history.

## Local preview

Open `index.html` in a browser — that's it.
