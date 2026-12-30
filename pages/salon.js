/* Salon & spa: bubbly lilac Y2K. Change the hair and the client card remembers it. */
TM.pages.salon = {
screen: ['Every chair, back to back', 'Each service blocks the time it really takes, so a hair colour never runs into the next haircut.'],
css: `
.v-salon{--head:'Bagel Fat One',Gabarito,sans-serif;--hair:#C8102E}.v-salon h1,.v-salon h2,.v-salon h3{font-weight:400;letter-spacing:0}
.v-salon .ph{padding-bottom:0;overflow:hidden}
.sl{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:20px clamp(24px,5vw,80px);align-items:end}
.sl .l{padding-bottom:44px}.sl>svg{width:100%;max-height:68vh;display:block}
.hc{fill:var(--hair);transition:fill .5s}.hs{transition:opacity .2s}
.sw{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 20px}.sw button{width:54px;height:54px;border-radius:50%;border:5px solid #fff;cursor:pointer;transition:transform .25s cubic-bezier(.3,1.8,.5,1)}.sw button[aria-pressed=true]{transform:scale(1.18);box-shadow:0 0 0 4px #2B0F5E}
.ct{display:flex;gap:8px;flex-wrap:wrap}.ct button{border:0;border-radius:99px;min-height:46px;padding:0 21px;font:700 16px "Instrument Sans",sans-serif;background:#fff;color:#2B0F5E;cursor:pointer}.ct [aria-pressed=true]{background:#2B0F5E;color:#fff}
.v-salon .lb2{font:400 21px/1 'Bagel Fat One',Gabarito,sans-serif;display:block;margin-top:26px}.ct{margin-top:12px}
.cd{background:#fff;color:#2B0F5E;border-radius:26px;padding:20px 24px;margin-top:28px}.cd h2{font-size:24px;margin-bottom:8px}.cd dl{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 20px}.cd dd{margin:0;font-weight:700}
.v-salon .pf{background:#FF8DBB}.v-salon .pf h2{color:#2B0F5E}
.bb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:36px}.bb div{background:#fff;color:#2B0F5E;padding:34px 30px 36px;border-radius:44px 44px 44px 8px;transition:transform .35s cubic-bezier(.3,1.7,.5,1)}.bb div:nth-child(even){background:#5B2BBF;color:#fff;border-radius:44px 8px 44px 44px}.bb div:nth-child(3n){border-radius:44px 44px 8px 44px}.bb div:hover{transform:rotate(-1.500deg) scale(1.02)}.bb h3{font-size:26px;margin-bottom:9px}
@media(max-width:860px){.sl{grid-template-columns:minmax(0,1fr)}.sl .l{padding-bottom:0}.bb{grid-template-columns:minmax(0,1fr);gap:14px}.bb div{padding:24px}}@media(min-width:861px) and (max-width:1050px){.bb{grid-template-columns:repeat(2,minmax(0,1fr))}}
/*@@3d*/.v-salon .g3{height:clamp(400px,52vw,720px);margin-top:-30px}.sl{align-items:center}.sl .l{position:relative;z-index:1}
@media(max-width:860px){.v-salon .g3{height:430px;margin-top:0;order:-1}.sl{display:flex;flex-direction:column}.sl .l{width:100%;padding-bottom:36px}.v-salon .ph{padding-top:76px}}@media(max-width:560px){.sw{gap:8px}.sw button{width:46px;height:46px;border-width:4px}}`,
html: `<section class="ph"><div class="in sl"><div class="l"><h1>Remember every head of hair</h1>
 <span class="lb2">Pick a colour</span><div class="sw" id="sw"></div><span class="lb2">Pick a cut</span><div class="ct" id="cuts"></div>
 <div class="cd"><h2>Riya's client card</h2><dl aria-live="polite"><dt>Colour</dt><dd id="c1"></dd><dt>Cut</dt><dd id="c2"></dd><dt>Bill</dt><dd id="c3"></dd><dt>Reminder</dt><dd id="c4"></dd></dl></div></div>
 <canvas class="g3" id="cv" role="img" aria-label="A 3D client whose hair changes with your choice"></canvas></div></section>
<section class="pf"><div class="in"><h2>Glow-up for the whole salon</h2><div class="bb">${[
 ['Client history', 'Colour mix, preferences and products from every visit.'],
 ['Chair calendar', 'Clients pick a stylist and a free time from WhatsApp.'],
 ['Come-back reminders', 'A nudge when roots, nails or a facial are due.'],
 ['Stylist commission', 'Worked out from the bills as they close.'],
 ['Packages', 'Six facials bought, four left. Everybody can see it.'],
 ['Retail shelf', 'Shampoo and serum stock, sold on the same bill.']
].map(f => `<div><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div></div></section>`,
init(el) {
  const q = i => el.querySelector('#' + i), PI = Math.PI, C = [['Cherry red', '#c40a26', 3200], ['Jet black', '#17131f', 1800], ['Copper', '#d8561a', 3000], ['Bubblegum', '#ff4f9a', 3800], ['Ocean blue', '#1a63e8', 3800], ['Honey blonde', '#eeb03a', 3500]], K = [['Long layers', 900, 8], ['Bob', 700, 6], ['Top bun', 500, 2]]; let c = 0, k = 0;
  const Y = 2.2, on = (x, y, d = .012) => [x, Y + y, .95 * Math.sqrt(Math.max(0, 1 - (x / .92) ** 2 - (y / 1.08) ** 2)) + d], H = { tint: 1 };
  const bust = G3.mesh(b => { b.c('#c17f52', .5).sphere(1, { p: [0, Y, 0], s: [.92, 1.08, .95] }, 56); b.lathe([[.34, .4], [.31, .8], [.33, 1.35]], { p: [0, 0, -.06] }); b.c('#5B2BBF', .5).lathe([[0, -1.6], [1.6, -1.6], [1.62, -1.2], [1.59, -.8], [1.5, -.42], [1.36, -.12], [1.16, .12], [.92, .28], [.68, .4], [.5, .5], [.4, .6]], { s: [1, 1, .62] }, 60); b.c('#FF8DBB', .8).torus(.44, .09, { p: [0, .58, -.02], r: [PI / 2 - .1, 0, 0], s: [1, .82, 1] });
    for (const s of [-1, 1]) { b.c('#c17f52', .5).sphere(.2, { p: [s * .92, Y - .08, 0], s: [.6, 1, .8] }); b.c('#ffc83d', .95, { metal: 1 }).torus(.15, .035, { p: [s * .99, Y - .42, .04], r: [0, .5, 0] }); b.c('#2a1409', .7); b.tube(G3.arc(16, t => on(s * (.2 + t * .3), .06 - Math.sin(t * PI) * .075)), .026); for (const f of [.75, .9, 1]) { const p = on(s * (.2 + f * .3), .06 - Math.sin(f * PI) * .075); b.tube([p, [p[0] + s * .07, p[1] - .02 - (1 - f) * .15, p[2] + .035]], .016) } b.tube(G3.arc(12, t => on(s * (.17 + t * .36), .3 + Math.sin(t * PI) * .055)), .034); b.c('#ff7f8f', .35).sphere(.15, { p: on(s * .5, -.2, -.055), s: [1, .72, .5] }) }
    b.c('#b9764a', .5).sphere(.1, { p: on(0, -.12, .01), s: [.95, .85, 1] }); b.c('#d0263f', .85).tube(G3.arc(20, t => on(-.23 + t * .46, -.42 - Math.sin(t * PI) * .1)), .036) });
  const cap = G3.mesh(b => { b.c('#ffffff', .8, H).sphere(1.13, { p: [0, Y + .22, -.2], s: [1, 1, .98] }, 60); b.sphere(1, { p: [-.36, Y + .62, .5], r: [.3, -.35, .62], s: [.6, .19, .33] }, 32); b.sphere(1, { p: [.42, Y + .6, .5], r: [.3, .4, -.66], s: [.52, .17, .31] }, 32); b.sphere(1, { p: [.04, Y + .82, .46], r: [.4, 0, -.12], s: [.56, .16, .34] }, 32) });
  const st = [b => { b.c('#ffffff', .8, H).sphere(1, { p: [0, Y - 1.05, -.62], s: [1.02, 1.55, .5] }, 40); for (const s of [-1, 1]) { b.sphere(1, { p: [s * .96, Y - .75, -.16], r: [0, 0, s * .06], s: [.3, 1.35, .46] }, 32); b.sphere(1, { p: [s * 1.02, Y - 1.35, .04], r: [0, 0, s * -.12], s: [.27, .8, .36] }, 28); b.sphere(1, { p: [s * .9, Y - 1.95, .12], r: [0, 0, s * .3], s: [.25, .42, .3] }, 24) } },
    b => { b.c('#ffffff', .8, H).sphere(1, { p: [0, Y - .3, -.5], s: [1.08, .92, .62] }, 40); for (const s of [-1, 1]) { b.sphere(1, { p: [s * .92, Y - .38, .02], r: [0, 0, s * -.08], s: [.3, .82, .5] }, 32); b.sphere(1, { p: [s * .86, Y - .92, .16], r: [0, 0, s * -.35], s: [.26, .3, .4] }, 26) } },
    b => { b.c('#ffffff', .8, H).sphere(.56, { p: [0, Y + 1.66, -.32], s: [1, .9, 1] }, 40); b.torus(.36, .17, { p: [0, Y + 1.62, -.3], r: [PI / 2 - .15, 0, 0] }); b.torus(.2, .13, { p: [0, Y + 1.98, -.33], r: [PI / 2 - .3, 0, 0] }); b.c('#FF8DBB', .8).torus(.34, .1, { p: [0, Y + 1.27, -.27], r: [PI / 2 - .1, 0, 0] }) }].map(f => G3.mesh(f));
  const comb = G3.mesh(b => { b.c('#ffffff', .9).box(1.5, .26, .12, .055); for (let i = 0; i < 13; i++) b.box(.055, .5, .08, .022, { p: [-.68 + i * .113, -.34, 0] }, 2) }), star = G3.mesh(b => { b.c('#ffffff', .95); for (const r of [0, PI / 2]) b.sphere(1, { r: [0, 0, r], s: [.09, .5, .09] }, 20); b.sphere(.16) });
  let col = G3.lin(C[0][1]), sty = [1, 0, 0], yaw = 0, pit = 0, nod = 0; const m = G3.mood('#C7B2FF');
  const V = G3.view(q('cv'), { fov: 26, eye: [0, 2.4, 13], at: [0, 1.85, 0], floor: false, span: 4, centre: [0, 1.8, 0], sun: [-.6, .9, 1], sunColor: [1.02, .95, .95], sky: m.sky, ground: m.ground, resize: V => G3.fit(V, [0, .05, 1], [0, 1.92, 0], 5, 5.7),
    frame(dt, t, V) { const e = 1 - Math.exp(-dt * 6), g = G3.lin(C[c][1]); col = col.map((x, i) => x + (g[i] - x) * e); yaw += (V.sx * .62 + Math.sin(t * .6) * .1 - yaw) * e; pit += (V.sy * .16 + nod - pit) * e; nod *= Math.exp(-dt * 5); const R = G3.trs([0, Math.sin(t * 1.4) * .025, 0], [pit, yaw, Math.sin(t * .8) * .025]), o = { m: R, tint: col }; V.draw(bust, [0, 0, 0], [0, 0, 0], 1, { m: R }); V.draw(cap, [0, 0, 0], [0, 0, 0], 1, o); sty.forEach((s, i) => { sty[i] += ((i === k ? 1 : 0) - s) * (1 - Math.exp(-dt * 11)); if (sty[i] > .03) { const z = sty[i], y = i === 2 ? 3.6 : 2.1; V.draw(st[i], [0, y * (1 - z), 0], [0, 0, 0], z, o) } });
      V.draw(TM.obj('salon'), [-2.05, 3.35 + Math.sin(t * 1.2) * .12, .3], [.1, .35 + Math.sin(t * .7) * .25, -.25], .55); V.draw(comb, [2.05, 3.5 + Math.sin(t * 1.1 + 2) * .12, .2], [.2, -.4 + Math.sin(t * .8) * .3, .55], .72); [[1.95, .9, .8, .55], [-2.1, 1.15, .6, .7], [1.5, 4.35, -.4, .5]].forEach((p, i) => V.draw(star, [p[0], p[1] + Math.sin(t * 1.5 + i * 2) * .08, p[2]], [0, t * .8 + i, 0], p[3])) } });
  q('sw').innerHTML = C.map((x, i) => `<button type="button" data-i="${i}" aria-label="${x[0]}" style="background:${x[1]}"></button>`).join(''); q('cuts').innerHTML = K.map((x, i) => `<button type="button" data-i="${i}">${x[0]}</button>`).join('');
  const draw = () => { for (const [id, v] of [['sw', c], ['cuts', k]]) [...q(id).children].forEach((b, i) => b.setAttribute('aria-pressed', i === v)); const d = new Date(); d.setDate(d.getDate() + K[k][2] * 7); nod = .22;
    q('c1').textContent = C[c][0]; q('c2').textContent = K[k][0]; q('c3').textContent = TM.inr(C[c][2] + K[k][1]); q('c4').textContent = `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}, on WhatsApp` };
  q('sw').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { c = +b.dataset.i; draw() } }); q('cuts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { k = +b.dataset.i; draw() } });
  draw(); return () => V.destroy();
}};
