# portfolio-test

Static portfolio in English (`/`) and Turkish (`/tr/`).

## Edit

- Markup: `src/template.html` — text is written as `{{key}}`
- Text: `src/i18n/en.json`, `src/i18n/tr.json` (same keys in both)
- Styles and behaviour: `src/styles.css`, `src/script.js`
- Files served as they are: `public/`
- Site address: `SITE_URL` in `build.js`

## Build

Needs Node.js; there are no dependencies.

```bash
node build.js
```

The result is in `dist/` (not committed). Vercel runs the same command (see `vercel.json`).
The build stops if the two dictionaries differ, a placeholder is unknown, or the inline
script no longer matches the CSP hash in `vercel.json`.

To look at it locally (without the `vercel.json` headers):

```bash
python3 -m http.server -d dist 8000
```
