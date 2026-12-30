/* Makes one HTML file per page in public/, so each has its own address, title and text for search engines.
   Edit site.html (the shared page) or public/pages.js (page text), then run: npm run build */
const fs = require('fs'), path = require('path'), vm = require('vm');
const at = (...p) => path.join(__dirname, ...p), SITE = 'https://tectomark.online/';
const box = { setInterval() {}, document: { head: { insertAdjacentHTML() {} } }, console };
box.window = box; vm.createContext(box);
for (const f of ['icons.js', 'pages.js', 'screens.js']) vm.runInContext(fs.readFileSync(at('public', f), 'utf8'), box);
const TM = box.TM, base = fs.readFileSync(at('site.html'), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const link = h => h.replace(/href="#([a-z]+)"/g, (m, id) => id === 'top' ? 'href="/"' : id === 'demo' ? 'href="/contact#demo"' : TM.PAGES.includes(id) ? `href="/${id}"` : m).replace(/src="assets\//g, 'src="/assets/');
const menu = TM.S.map(s => `<a href="/${s.id}">${s.n}</a>`).join('');
const shell = link(base).replace('<nav id="ml" aria-label="Our services"></nav>', `<nav id="ml" aria-label="Our services">${menu}</nav>`);
fs.writeFileSync(at('public', 'index.html'), shell);
for (const id of TM.PAGES) {
  const p = TM.page(id), url = SITE + id;
  const set = (h, re, v) => { if (!re.test(h)) throw new Error('missing ' + re); return h.replace(re, (m, a, b) => a + esc(v) + b) };
  let h = shell;
  h = set(h, /(<title>)[^<]*(<\/title>)/, p.title);
  h = set(h, /(<meta name="description" content=")[^"]*(")/, p.d);
  h = set(h, /(<link rel="canonical" href=")[^"]*(")/, url);
  h = set(h, /(<meta property="og:url" content=")[^"]*(")/, url);
  h = set(h, /(<meta property="og:title" content=")[^"]*(")/, p.title);
  h = set(h, /(<meta property="og:description" content=")[^"]*(")/, p.d);
  h = h.replace('<main id="top">', '<main id="top" hidden>').replace('<main id="page" tabindex="-1" hidden></main>', () => `<main id="page" tabindex="-1" class="v-${id}">${link(p.html)}</main>`);
  h = h.replace('<html lang="en" data-paths>', `<html lang="en" data-paths data-view="page" style="--pc:${p.s.c};--pt:${p.s.t};--pd:${p.s.d};--pe:${p.s.e}">`);
  fs.writeFileSync(at('public', id + '.html'), h);
}
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...TM.PAGES].map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('Built', TM.PAGES.length + 1, 'pages');
