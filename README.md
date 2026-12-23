# yagizdev-portfolio

Yağız Koryürek's portfolio: a static site in English (`/`) and Turkish (`/tr/`),
built from one template. No framework and no dependencies.

## Layout

```
src/template.html      markup for both languages; text is written as {{key}}
src/i18n/en.json       English text
src/i18n/tr.json       Turkish text (same keys as en.json)
src/styles.css         all styles
src/script.js          fonts, menu, filter, scroll reveals, cursor, magnetic buttons, hero canvas
src/originals/         full-size source screenshots; not published
public/                copied to the site as it is (images, video, icons)
build.js               writes dist/, including robots.txt and sitemap.xml
vercel.json            build settings and security headers
```

`dist/` is the build output and is not committed.

## Build and preview

Needs Node.js.

```bash
node build.js
```

```bash
python3 -m http.server -d dist 8000
```

The local preview does not send the headers in `vercel.json`.

The build stops if the two dictionaries have different keys, a placeholder is unknown,
a dictionary key is unused, or the inline script no longer matches the CSP hash in
`vercel.json`.

## Editing

- **Text:** change both `en.json` and `tr.json`.
- **Site address:** `SITE_URL` in `build.js`. Canonical links, `hreflang`, Open Graph URLs,
  `robots.txt` and `sitemap.xml` all come from it.
- **Inline script in `<head>`:** if you change it, put the new hash in `vercel.json`.
  The build error prints it.
- **A new external host** (font, image, script) must also be allowed in the
  `Content-Security-Policy` in `vercel.json`.
- **Share images:** `public/og-en.png` and `public/og-tr.png` are 1200×630 files made by
  hand. Replace them when the name, role or Gapnaut status changes.
- **Project images:** use only real captures of the project they belong to.

## Deployment

Vercel runs `node build.js` and serves `dist/`.
