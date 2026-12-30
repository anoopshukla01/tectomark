/* Cafe & restaurant: pink-and-cherry diner. Tap the menu, watch the ticket print. */
TM.pages.cafe = {
screen: ['Front of house, back of house', 'Waiters, QR orders and the kitchen share one queue. A dish moves from new to cooking to ready, and the floor sees it straight away.'],
css: `
.v-cafe{--head:Shrikhand,Gabarito,serif}.v-cafe h1,.v-cafe h2,.v-cafe h3{font-weight:400}
.v-cafe .ph{padding-bottom:0}
.dn{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:32px clamp(28px,5vw,72px);align-items:end}
.mb{background:#8E0F24;color:#FFE6EC;border-radius:28px 28px 0 0;padding:26px clamp(16px,2.400vw,32px) 34px;margin-top:32px}
.mb button{display:flex;width:100%;gap:10px;align-items:baseline;background:none;border:0;color:inherit;font:600 clamp(18px,1.700vw,22px)/1.2 "Instrument Sans",sans-serif;min-height:52px;padding:8px 0;cursor:pointer;text-align:left}
.mb button i{flex:1;border-bottom:3px dotted #f08ea3;transform:translateY(-4px)}.mb button:hover{color:#FFC94D}.mb button:active{transform:scale(.985)}
.mb h2{font-size:27px;margin-bottom:8px}
.kt{position:relative;padding-top:26px;min-height:440px;align-self:stretch;display:flex;flex-direction:column}
.kt::before{content:"";position:absolute;top:14px;left:-10px;right:-10px;height:16px;border-radius:8px;background:#8E0F24}
.tk{background:#fff;color:#07080A;padding:26px 22px 20px;position:relative;transform-origin:50% 0;animation:sway 3.6s ease-in-out infinite alternate;font-variant-numeric:tabular-nums}@keyframes sway{from{transform:rotate(-.9deg)}to{transform:rotate(.9deg)}}
.tk h3{font-size:30px;color:#C3142D}.tk ul{list-style:none;margin:12px 0;padding:8px 0;border-block:2px dashed #d9a3ae;min-height:84px}
.tk li{display:flex;justify-content:space-between;gap:12px;padding:5px 0;animation:inn .3s cubic-bezier(.3,1.5,.5,1)}@keyframes inn{from{transform:translateY(-14px);opacity:0}}
.tk .t{display:flex;justify-content:space-between;font:700 25px/1.3 Gabarito,sans-serif}.tk .btn{width:100%;margin-top:14px;background:#C3142D;color:#fff}
.stp{position:absolute;right:16px;top:64px;border:5px solid #C3142D;color:#C3142D;border-radius:12px;padding:4px 18px;font:400 40px/1.2 Shrikhand,serif;transform:rotate(-14deg);animation:st .3s cubic-bezier(.4,0,.6,1);background:#fff}@keyframes st{from{transform:rotate(-14deg) scale(2.400);opacity:0}}
.chk{height:44px;background:conic-gradient(#C3142D 25%,#fff 0 50%,#C3142D 0 75%,#fff 0) 0 0/44px 44px}
.v-cafe .pf h2{color:#C3142D;text-align:center}.mn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px clamp(32px,6vw,96px);margin-top:40px}
.mn h3{font-size:28px;color:#8E0F24;margin-bottom:6px}
@media(max-width:860px){.dn,.mn{grid-template-columns:minmax(0,1fr)}.mb{border-radius:28px}.kt{min-height:0;padding-bottom:34px}.mn{gap:26px}}
/*@@3d*/.dn{align-items:start}.kt{min-height:0;padding-top:0;display:block}.kt::before{display:none}.v-cafe .g3{height:clamp(330px,38vw,520px);margin-top:-34px;cursor:grab;touch-action:pan-y}.tk{animation:none;border-radius:18px 18px 0 0;padding-bottom:26px}.kt .tip{position:absolute;left:0;right:0;top:-6px;text-align:center;margin:0;font-weight:700}.tk ul{min-height:52px;max-height:190px;overflow-y:auto}.stp{top:18px}
@media(max-width:860px){.dn{display:flex;flex-direction:column;align-items:stretch;gap:0}.dn>div,.kt{display:contents}.v-cafe .g3{order:1;margin-top:0;height:300px}.kt .tip{position:static;order:2}.mb{order:3;margin-top:14px}.tk{order:4;border-radius:18px;margin-block:20px 34px}}`,
html: `<section class="ph"><div class="in dn">
 <div><h1>Everyone's hungry. Nobody's shouting.</h1><p class="lead" style="margin-top:18px">Tap a few dishes and watch them land on table 4.</p>
 <div class="mb"><h2>Today's menu</h2><div id="mi"></div></div></div>
 <div class="kt"><canvas class="g3" id="cv" role="img" aria-label="Table 4 in 3D, with the dishes ordered so far"></canvas><p class="tip" id="kn" aria-live="polite">On the table: 2 dishes</p><div class="tk"><h3>Table 4</h3><ul id="ol" tabindex="0" aria-label="Order"></ul><div class="t"><span>Total</span><span id="ot"></span></div><button class="btn" id="pay" type="button">Pay by UPI</button><div class="stp" id="stp" hidden>Paid</div></div></div>
</div></section><div class="chk"></div>
<section class="pf"><div class="in"><h2>What's on the menu for you</h2><div class="mn">${[
 ['QR ordering', 'Guests scan, order and pay from the table. The same menu works for takeaway.'],
 ['Kitchen queue', 'Orders arrive in sequence with notes such as less spicy or no onion.'],
 ['Split and merge bills', 'Six friends, six payments. Or two tables on one bill.'],
 ['Stock by recipe', 'Each dosa sold takes its batter out of stock, so you know when to reorder.'],
 ['Regulars and points', 'Know who comes every Sunday and give them a reason to keep coming.'],
 ['Zero-chaos closing', 'Cash, UPI and card totals are ready when the shutter comes down.']
].map(f => `<div><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div></div></section>`,
init(el) {
  const q = i => el.querySelector('#' + i), PI = Math.PI, M = [['Masala dosa', 120], ['Veg thali', 180], ['Masala fries', 110], ['Cold coffee', 90], ['Mango lassi', 70], ['Brownie', 130]];
  const plate = (b, c = '#ffffff', x = {}) => b.c(c, .9, x).lathe([[0, 0], [.5, 0], [.84, .09], [.88, .13], [.84, .13], [.5, .045], [0, .045]]), bowl = (b, x, z, c, f, m = {}) => { b.c(c, .9, m).lathe([[0, .05], [.13, .05], [.22, .2], [.21, .22], [.18, .2]], { p: [x, 0, z] }, 24); b.c(f, .7).lathe([[.19, .165], [0, .17]], { p: [x, 0, z] }, 24) };
  const F = [
    b => { plate(b); b.c('#e0912f', .55).tube(G3.arc(20, t => [-1.02 + t * 2.04, .27 + Math.sin(t * PI) * .05, .12 - Math.sin(t * PI) * .1]), .205, {}, 20); b.c('#b5641b', .5).tube([[-.9, .47, .1], [0, .52, .02], [.9, .47, .1]], .02); bowl(b, -.3, -.42, '#ffffff', '#6cbf5a'); bowl(b, .28, -.42, '#ffffff', '#f06a2a') },
    b => { b.c('#dfe3ea', .92, { metal: 1 }).lathe([[0, 0], [.88, 0], [.95, .05], [.96, .16], [.92, .16], [.9, .05], [0, .04]], {}, 56); [['#e8a51c', -.5, -.3], ['#c23a1b', -.12, -.55], ['#5aa845', .34, -.48], ['#f7ead0', .6, -.1]].forEach(k => bowl(b, k[1], k[2], '#dfe3ea', k[0], { metal: 1 })); b.c('#ffffff', .3).sphere(.32, { p: [-.4, .06, .32], s: [1, .62, 1] }); b.c('#e2b272', .3).cyl(.36, .04, { p: [.26, .08, .36], r: [.06, 0, .05] }, .015); b.c('#d29a55', .3).cyl(.35, .04, { p: [.32, .12, .4], r: [-.05, 0, -.04] }, .015) },
    b => { b.c('#C3142D', .75).lathe([[0, 0], [.27, 0], [.4, .62], [.37, .62], [.25, .05], [0, .05]], { s: [1, 1, .72] }, 40); b.c('#ffffff', .7).cyl(.17, .02, { p: [0, .33, .262], r: [PI / 2 - .2, 0, 0] }, .008); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .03 + (i % 6) * .05; b.c(i % 3 ? '#ffc63a' : '#f2ab21', .45).box(.075, .72, .075, .018, { p: [Math.cos(a) * r * 1.1, .58 + (i % 4) * .06, Math.sin(a) * r * .8], r: [Math.sin(a) * .22, a, -Math.cos(a) * .26] }, 2) } },
    b => { b.c('#a86a3c', .95).lathe([[0, 0], [.24, 0], [.27, .03], [.37, .95], [.36, 1.02], [0, 1]]); b.c('#f7efe2', .95).lathe([[.345, .72], [.375, 1.02], [.36, 1.1], [.34, 1.08]]); b.c('#fff7ea', .5).sphere(.33, { p: [0, 1.02, 0], s: [1, .62, 1] }); b.sphere(.2, { p: [.04, 1.24, 0], s: [1, .75, 1] }); b.c('#5a2c12', .7).tube(G3.arc(30, t => [Math.cos(t * 13) * (.3 - t * .22), 1.13 + t * .24, Math.sin(t * 13) * (.3 - t * .22)]), .022); b.c('#C3142D', .85).tube([[-.05, 1, -.1], [.2, 1.75, -.2]], .042); b.sphere(.085, { p: [.06, 1.44, .02] }) },
    b => { b.c('#b8623a', .3).lathe([[0, 0], [.22, 0], [.26, .03], [.25, .2], [.38, .76], [.36, .8], [.33, .76], [.3, .62], [0, .62]]); b.c('#ffc23d', .75).lathe([[.33, .7], [0, .72]]); b.c('#fff3d6', .5).sphere(.2, { p: [0, .7, 0], s: [1, .4, 1] }); for (let i = 0; i < 9; i++) b.c(i % 2 ? '#6d9b2f' : '#d9441f', .4).sphere(.028, { p: [Math.cos(i * 2.3) * .13, .775, Math.sin(i * 2.3) * .13] }, 8) },
    b => { plate(b, '#ffd6e1'); b.c('#3a1a0e', .55).box(.72, .34, .62, .06, { p: [-.12, .22, 0], r: [0, .3, 0] }); b.c('#5a2c18', .8).box(.7, .05, .6, .024, { p: [-.12, .4, 0], r: [0, .3, 0] }); b.c('#fff6e6', .5).sphere(.27, { p: [-.1, .62, 0] }); b.c('#2a0f07', .92).sphere(.275, { p: [-.1, .67, 0], s: [1, .72, 1] }); b.c('#C3142D', .97).sphere(.085, { p: [-.08, .92, 0] }); b.c('#2f7d32', .5).tube([[-.08, .97, 0], [-.02, 1.12, .02]], .012); b.c('#e5383b', .8).sphere(.1, { p: [.5, .13, .2], s: [1, 1.2, 1] }) }
  ].map(f => G3.mesh(f));
  const tab = G3.mesh(b => { b.c('#fff3f6', .93).lathe([[0, -.22], [2.6, -.22], [2.9, -.14], [2.94, -.06], [2.9, 0], [0, 0]], {}, 80); b.c('#C3142D', .92).torus(2.93, .075, { p: [0, -.09, 0], r: [PI / 2, 0, 0] }, 2 * PI, 90, 14); b.c('#ffb8cb', .6).lathe([[2.1, .004], [0, .004]], {}, 70); b.c('#fff3f6', .8).lathe([[1.98, .008], [0, .008]], {}, 70); b.c('#d5d9e2', .93, { metal: 1 }).lathe([[0, -2.5], [1.2, -2.5], [1.25, -2.42], [.3, -2.2], [.16, -1.8], [.16, -.4], [.6, -.22]]) });
  const slot = i => i < 3 ? [Math.cos(i * 2.09 + .5) * .98, Math.sin(i * 2.09 + .5) * .98] : [Math.cos(i * 1.047 + .1) * 2.03, Math.sin(i * 1.047 + .1) * 2.03];
  let o = {}, to = 0, it = [], ang = .3, spin = 0, drag = null, wob = 0, wv = 0; const md = G3.mood('#FFB8CB');
  const V = G3.view(q('cv'), { fov: 27, eye: [0, 6, 9], at: [0, .05, 0], span: 4.6, floorY: -2.5, fade: 5.5, shadow: .28, sway: 1.4, sky: md.sky, ground: md.ground, sun: [-.3, 1, .35], resize: V => G3.fit(V, [0, .66, .78], [0, -.1, 0], 6.3, 4.7),
    frame(dt, t, V) { if (!drag) { spin += ((TM.calm() ? 0 : .22) - spin) * (1 - Math.exp(-dt * 1.6)); ang += spin * dt } wv += (-wob * 160 - wv * 9) * dt; wob += wv * dt; V.draw(tab, [0, wob * .3, 0], [wob * .12, ang, wob * .1]);
      it = it.filter(x => !(x.go && x.s < .02)); it.forEach(x => { if (x.go) { x.s += (0 - x.s) * (1 - Math.exp(-dt * 9)); x.y += dt * 5 } else { x.v -= 30 * dt; x.y += x.v * dt; if (x.y < 0) { x.y = 0; if (x.v < -1.6) { wv += x.v * .13; x.sq = -x.v * .02; x.v *= -.32 } else x.v = 0 } x.s += (1 - x.s) * (1 - Math.exp(-dt * 12)) } x.sq *= Math.exp(-dt * 11); const p = slot(x.k), c = Math.cos(ang), s = Math.sin(ang); V.draw(F[x.i], [p[0] * c + p[1] * s, x.y + wob * .3, -p[0] * s + p[1] * c], [0, ang + x.r, 0], [x.s * (1 + x.sq), x.s * (1 - x.sq), x.s * (1 + x.sq)]) }) } });
  const cv = q('cv'); cv.addEventListener('pointerdown', e => { drag = e.clientX }); const mv = e => { if (drag !== null) { const d = (e.clientX - drag) * .008; drag = e.clientX; ang += d; spin = d * 50 } }, up = () => { drag = null }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const add = i => { o[i] = Math.min(9, (o[i] || 0) + 1); for (let k = 0; k < 9; k++) if (!it.some(x => x.k === k && !x.go)) { it.push({ i, k, y: TM.calm() ? 0 : 3.4, v: 0, s: TM.calm() ? 1 : .3, sq: 0, r: k * 1.3, go: 0 }); break } };
  q('mi').innerHTML = M.map((m, i) => `<button type="button" data-i="${i}"><span>${m[0]}</span><i></i><span>₹${m[1]}</span></button>`).join('');
  const draw = () => { const k = Object.keys(o), n = k.reduce((a, i) => a + o[i], 0); q('ol').innerHTML = k.map(i => `<li><span>${o[i]} × ${M[i][0]}</span><span>₹${o[i] * M[i][1]}</span></li>`).join('') || '<li>Tap a dish to start an order</li>'; q('ot').textContent = TM.inr(k.reduce((a, i) => a + o[i] * M[i][1], 0)); q('kn').textContent = n ? `On the table: ${n} dish${n > 1 ? 'es' : ''}` : 'Table 4 is free'; q('pay').disabled = !n };
  const clear = () => { clearTimeout(to); to = 0; o = {}; it.forEach(x => { x.go = 1 }); q('stp').hidden = true; draw() };
  q('mi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (to) clear(); add(+b.dataset.i); draw() });
  q('pay').addEventListener('click', () => { if (to) return; q('stp').hidden = false; q('kn').textContent = 'Bill sent on WhatsApp. Table 4 is free again.'; it.forEach(x => { x.go = 1 }); to = setTimeout(clear, 2600) });
  add(0); add(3); draw(); return () => { clearTimeout(to); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); V.destroy() };
}};
