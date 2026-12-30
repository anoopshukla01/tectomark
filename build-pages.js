/* Builds the website into public/ from src/. Run: npm run build
   - one HTML file per page, each with its own address, title and text for search engines
   - one small script and one small style sheet
   - pictures, fonts, script and styles get a name that changes only when they change,
     so browsers can keep them and never ask again */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), esbuild = require('esbuild');
const at = (...p) => path.join(__dirname, ...p), SITE = 'https://tectomark.online/';
const read = f => fs.readFileSync(at('src', f), 'utf8');
const hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const list = d => fs.readdirSync(at('src', d)).sort();

const box = { setInterval() {}, document: { head: { insertAdjacentHTML() {} } }, console };
box.window = box; vm.createContext(box);
for (const f of ['icons.js', 'pages.js', 'screens.js']) vm.runInContext(read(f), box);
const TM = box.TM;

// pictures and fonts go into one folder named after their contents
const h0 = crypto.createHash('sha256');
for (const d of ['art', 'fonts']) for (const f of list(d)) h0.update(f).update(fs.readFileSync(at('src', d, f)));
const A = 'a/' + h0.digest('hex').slice(0, 8);
fs.rmSync(at('public', 'a'), { recursive: true, force: true });
fs.mkdirSync(at('public', A), { recursive: true });
for (const d of ['art', 'fonts']) for (const f of list(d)) fs.copyFileSync(at('src', d, f), at('public', A, f));
const move = s => s.replace(/(["'(`])\/?assets\/(?!apple|share|icon-|logo\.)/g, `$1/${A}/`).replace(/url\(fonts\//g, `url(/${A}/`);

const min = (code, loader) => esbuild.transformSync(code, { loader, minify: true, target: ['chrome107', 'safari16', 'firefox110'], charset: 'utf8' }).code;
const js = min(['icons.js', 'pages.js', 'screens.js', 'app.js'].map(f => move(read(f))).join('\n;\n'), 'js'), css = min(move(read('style.css')), 'css');
const JS = `a/site-${hash(js)}.js`, CSS = `a/site-${hash(css)}.css`;
fs.writeFileSync(at('public', JS), js); fs.writeFileSync(at('public', CSS), css);

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const link = h => move(h.replace(/href="#([a-z]+)"/g, (m, id) => id === 'top' ? 'href="/"' : id === 'demo' ? 'href="/contact#demo"' : TM.PAGES.includes(id) ? `href="/${id}"` : m));
const once = (h, a, b) => { if (h.split(a).length !== 2) throw new Error('expected once: ' + a); return h.replace(a, () => b) };
const preload = art => [['fira-sans-latin-500-normal.woff2', 'font'], ['fira-sans-latin-400-normal.woff2', 'font'], ...art.map(a => [a + '.webp', 'image'])]
  .map(([f, t]) => `<link rel="preload" href="/${A}/${f}" as="${t}"${t === 'font' ? ' type="font/woff2" crossorigin' : ' fetchpriority="high"'}>`).join('\n');

let base = link(read('site.html'));
base = once(base, '<nav id="ml" aria-label="Our services"></nav>', `<nav id="ml" aria-label="Our services">${TM.S.map(s => `<a href="/${s.id}">${s.n}</a>`).join('')}</nav>`);
base = base.replace(/<script src="\/(icons|pages|screens|app)\.js"><\/script>\s*/g, '');
base = once(base, '<link rel="stylesheet" href="/style.css">', `<link rel="stylesheet" href="/${CSS}">\n<script src="/${JS}" defer></script>`);
base = base.replace(/<link rel="preload" as="image"[^>]*>/, '<!--preload-->').replace(/<!--(?!preload)[\s\S]*?-->/g, '').replace(/\n\s+/g, '\n');
fs.writeFileSync(at('public', 'index.html'), once(base, '<!--preload-->', preload(['calm-base', 'calm-lid'])));

const FIRST = { about: ['nest-n0', 'nest-n1', 'nest-n2'], work: ['lid-base', 'lid-win', 'lid-lid'], contact: ['phone-base', 'phone-obj'] };
for (const id of TM.PAGES) {
  const p = TM.page(id), url = SITE + id;
  const set = (h, re, v) => { if (!re.test(h)) throw new Error('missing ' + re); return h.replace(re, (m, a, b) => a + esc(v) + b) };
  let h = once(base, '<!--preload-->', preload(FIRST[id] || TM.layers(id).map(l => id + '-' + l)));
  h = set(h, /(<title>)[^<]*(<\/title>)/, p.title);
  h = set(h, /(<meta name="description" content=")[^"]*(")/, p.d);
  h = set(h, /(<link rel="canonical" href=")[^"]*(")/, url);
  h = set(h, /(<meta property="og:url" content=")[^"]*(")/, url);
  h = set(h, /(<meta property="og:title" content=")[^"]*(")/, p.title);
  h = set(h, /(<meta property="og:description" content=")[^"]*(")/, p.d);
  h = once(h, '<main id="top">', '<main id="top" hidden>');
  h = once(h, '<main id="page" tabindex="-1" hidden></main>', `<main id="page" tabindex="-1" class="v-${id}">${link(p.html)}</main>`);
  h = once(h, '<html lang="en" data-paths>', `<html lang="en" data-paths data-view="page" style="--pc:${p.s.c};--pt:${p.s.t};--pd:${p.s.d};--pe:${p.s.e}">`);
  // the homepage's own artwork must not slow down an inner page
  h = h.replace(/(<img src="[^"]*calm-(?:base|lid)\.webp")(?! alt="" loading)/g, '$1 loading="lazy"');
  fs.writeFileSync(at('public', id + '.html'), h);
}
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...TM.PAGES].map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${TM.PAGES.length + 1} pages, script ${(js.length / 1024).toFixed(0)} kB, styles ${(css.length / 1024).toFixed(0)} kB`);
