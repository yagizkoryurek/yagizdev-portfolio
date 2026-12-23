// Builds dist/ from src/ and public/. No dependencies: run `node build.js`.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// The only place the site address is written. Must end with "/".
const SITE_URL = 'https://yagizdev-portfolio-fwr2.vercel.app/';

const LANGS = [
  { lang: 'en', dir: '',    ogLocale: 'en_US', ogImage: 'og-image.png',
    other: { lang: 'tr', path: '/tr/', text: 'TR', label: 'TR — Türkçe sürüme geç' } },
  { lang: 'tr', dir: 'tr/', ogLocale: 'tr_TR', ogImage: 'og-image.png',
    other: { lang: 'en', path: '/', text: 'EN', label: 'EN — Switch to English' } }
];

const root = __dirname;
const out = path.join(root, 'dist');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, text) => {
  fs.mkdirSync(path.dirname(path.join(out, p)), { recursive: true });
  fs.writeFileSync(path.join(out, p), text);
};
const fail = (message) => { console.error('Build failed: ' + message); process.exit(1); };

const template = read('src/template.html');
const dicts = Object.fromEntries(LANGS.map((l) => [l.lang, JSON.parse(read(`src/i18n/${l.lang}.json`))]));

const keys = Object.keys(dicts.en).sort().join();
for (const l of LANGS) {
  if (Object.keys(dicts[l.lang]).sort().join() !== keys) fail(`src/i18n/${l.lang}.json does not have the same keys as en.json`);
}

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
fs.copyFileSync(path.join(root, 'src/styles.css'), path.join(out, 'styles.css'));
fs.copyFileSync(path.join(root, 'src/script.js'), path.join(out, 'script.js'));

const csp = read('vercel.json');
const used = new Set();

for (const l of LANGS) {
  const dict = dicts[l.lang];
  const values = {
    ...dict,
    lang: l.lang,
    siteUrl: SITE_URL,
    pageUrl: SITE_URL + l.dir,
    ogLocale: l.ogLocale,
    ogLocaleOther: LANGS.find((x) => x.lang === l.other.lang).ogLocale,
    ogImage: l.ogImage,
    otherLang: l.other.lang,
    otherPath: l.other.path,
    switchText: l.other.text,
    switchLabel: l.other.label,
    filterCountInitial: dict.filterCount.replace('{shown}', '5').replace('{total}', '5')
  };
  // Dictionary values are trusted HTML fragments written for this site; keep quotes out of attributes.
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) fail(`unknown placeholder {{${key}}}`);
    used.add(key);
    return values[key];
  });

  // The CSP allows inline scripts by hash only, so a changed boot script must not ship silently.
  for (const [, body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const hash = 'sha256-' + crypto.createHash('sha256').update(body).digest('base64');
    if (!csp.includes(hash)) fail(`inline script changed; put '${hash}' in vercel.json script-src`);
  }
  write(l.dir + 'index.html', html);
}

const unused = Object.keys(dicts.en).filter((k) => !used.has(k));
if (unused.length) fail('unused dictionary keys: ' + unused.join(', '));

write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);

const alternates = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.lang}" href="${SITE_URL + l.dir}"/>`)
  .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}"/>`).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((l) => `  <url>\n    <loc>${SITE_URL + l.dir}</loc>\n${alternates}\n  </url>`).join('\n')}
</urlset>
`);

console.log('Built dist/: ' + LANGS.map((l) => '/' + l.dir).join(' '));
