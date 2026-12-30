/* Gym: raw steel and competition-plate colours. Sell plans to load the bar. */
TM.pages.gym = {
screen: ['Know who showed up', 'Attendance by hour shows when to add a trainer and when to run an offer. Plans about to end are listed before they lapse.'],
css: `
.v-gym{--head:'Rubik Mono One',Gabarito,sans-serif}.v-gym h1,.v-gym h2,.v-gym h3{font-weight:400;letter-spacing:-.055em}
.v-gym .ph{padding-bottom:0}.v-gym .ph h1{font-size:clamp(33px,7.300vw,104px);line-height:.98}.v-gym h2{font-size:clamp(26px,4vw,50px)}
.gm{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px 40px;align-items:end;margin-top:20px}
.rig{position:relative;height:clamp(210px,27vw,350px);margin-top:20px;overflow:hidden;border-bottom:16px solid #0A0A0A}
.bar2{position:absolute;left:0;right:0;top:50%;height:clamp(12px,1.500vw,20px);transform:translateY(-50%);background:linear-gradient(#fff,#8f959b)}
.grp{position:absolute;top:50%;left:50%;width:clamp(120px,30vw,430px);height:clamp(12px,1.500vw,20px);transform:translate(-50%,-50%);background:repeating-linear-gradient(55deg,#6d7379 0 3px,#a4aab0 3px 6px)}
.sd{position:absolute;top:0;bottom:0;display:flex;align-items:center;gap:5px}.sd.r{left:calc(50% + clamp(66px,15.500vw,222px))}.sd.l{right:calc(50% + clamp(66px,15.500vw,222px));flex-direction:row-reverse}.sd::before{content:"";width:12px;height:52px;background:#0A0A0A;border-radius:3px}
.sd i{width:clamp(17px,2.900vw,42px);border-radius:7px;box-shadow:inset -7px 0 0 rgba(0,0,0,.2),inset 5px 0 0 rgba(255,255,255,.25);animation:pr .4s cubic-bezier(.3,1.3,.5,1)}.sd.l i{animation-name:pl2}@keyframes pr{from{transform:translateX(60vw)}}@keyframes pl2{from{transform:translateX(-60vw)}}
.pls{background:#0A0A0A;color:#fff;padding:20px 0 26px}.pls .in{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.pls button{border:0;border-radius:8px;min-height:88px;padding:12px 16px;cursor:pointer;text-align:left;font:700 clamp(16px,1.500vw,19px)/1.300 "Instrument Sans",sans-serif;color:#0A0A0A}.pls button span{display:block;font-weight:500;font-size:15px}.pls button:active{transform:scale(.97)}
.sb2{background:#0A0A0A;color:#fff;padding-bottom:12px}.sb2 b{letter-spacing:-.05em;font-size:clamp(16px,2.600vw,32px);white-space:nowrap}
.gl2{margin-top:36px;border-top:10px solid #0A0A0A}.gl2 div{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:6px 40px;align-items:center;padding:20px 0;border-bottom:4px solid #0A0A0A;position:relative;transition:padding .25s}.gl2 h3{font-size:clamp(20px,3.300vw,42px)}
.gl2 div::before{content:"";position:absolute;inset:0 auto 0 -100vw;width:0;background:#E10600;transition:width .3s}.gl2 div>*{position:relative}
@media(hover:hover){.gl2 div:hover{padding-left:26px}.gl2 div:hover::before{width:calc(100vw + 12px)}}
@media(max-width:760px){.gl2 div{grid-template-columns:minmax(0,1fr)}.pls .in{gap:8px}.pls button{padding:10px;font-size:15px}.pls button span{font-size:14px}}
/*@@3d*/.v-gym .g3{height:clamp(280px,34vw,500px);margin-top:clamp(-40px,-2vw,0px)}`,
html: `<section class="ph"><div class="in" style="position:relative;z-index:1"><h1>Never skip renewal day</h1><div class="gm"><p class="lead">Sell a plan and load the bar. Longer plans weigh more.</p></div></div>
 <canvas class="g3" id="cv" role="img" aria-label="3D barbell loaded with one plate per plan sold"></canvas>
 <div class="sb2"><div class="in"><div class="out"><div><b id="gk"></b>on the bar</div><div><b id="gn"></b>plans sold</div><div><b id="gc"></b>collected</div></div></div></div>
 <div class="pls"><div class="in"><button type="button" data-p="0" style="background:#FFD23F">Monthly<span>₹1,500</span></button><button type="button" data-p="1" style="background:#5c9dff">Quarterly<span>₹4,000</span></button><button type="button" data-p="2" style="background:#FF5B4D">Yearly<span>₹14,000</span></button></div></div></section>
<section class="pf"><div class="in"><h2>Heavy lifting, done</h2><div class="gl2">${[
 ['Renewals', 'Members get a reminder before the plan ends, not a week after.'],
 ['Attendance', 'QR or phone number at the door. No register, no queue.'],
 ['Trainers', 'Personal training sessions, batches and commission in one schedule.'],
 ['Dues', 'See who has paid part of the fee and send the balance link.'],
 ['Freeze', 'Pause a plan for travel or injury, and the end date moves by itself.'],
 ['Progress', 'Weight, measurements and workout plans on the member\'s profile.']
].map(f => `<div><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div></div></section>`,
init(el) {
  const q = i => el.querySelector('#' + i), PI = Math.PI, P = [[15, 1500, '#ffc400', .86, .22], [20, 4000, '#1f63f0', 1.02, .28], [25, 14000, '#dc0a0a', 1.16, .34]]; let on = [], n = 2, c = 18000, wob = 0, wv = 0, old = [];
  const X = { r: [0, 0, PI / 2] }, bar = G3.mesh(b => { b.c('#d7dbe0', .86, { metal: 1 }).cyl(.075, 3.5, X, .01); b.c('#8d949c', .35, { metal: .8 }); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) b.cyl(.079, .022, { p: [s * (.35 + i * .042), 0, 0], r: X.r }, .004, .079, 18); for (const s of [-1, 1]) { b.c('#e6e9ed', .92, { metal: 1 }).cyl(.19, .16, { p: [s * 1.78, 0, 0], r: X.r }, .03); b.cyl(.125, 3.5, { p: [s * 3.5, 0, 0], r: X.r }, .015); b.c('#0A0A0A', .6).cyl(.128, .03, { p: [s * 5.24, 0, 0], r: X.r }, .01) } });
  const rack = G3.mesh(b => { for (const s of [-1, 1]) { b.c('#17191d', .55).box(.3, 3.5, .34, .05, { p: [s * 1.32, 1.75, -.42] }); b.box(.34, .14, 2.3, .05, { p: [s * 1.32, .07, -.2] }); b.c('#dc0a0a', .7).box(.34, .3, .5, .05, { p: [s * 1.32, 1.98, -.12] }); b.box(.34, .34, .08, .03, { p: [s * 1.32, 2.17, .14] }); b.c('#8d949c', .8, { metal: 1 }); for (let i = 0; i < 11; i++) b.cyl(.035, .02, { p: [s * 1.32, .45 + i * .27, -.24], r: [PI / 2, 0, 0] }, .004, .035, 12) } b.c('#17191d', .55).box(2.9, .24, .24, .05, { p: [0, 3.4, -.42] }); b.c('#2b2f36', .25).box(12.5, .1, 4.2, .04, { p: [0, -.05, 0] }); b.c('#c48a52', .5, { kind: 7 }).box(4.4, .02, 4, .008, { p: [0, .008, 0] }) });
  const plate = P.map(p => G3.mesh(b => { const R = p[3], t = p[4] / 2; b.c('#ffffff', .72, { tint: 1 }).lathe([[.14, -t * .8], [.3, -t * .8], [.34, -t * .5], [R * .78, -t * .5], [R * .84, -t], [R - .05, -t], [R, -t + .05], [R, t - .05], [R - .05, t], [R * .84, t], [R * .78, t * .5], [.34, t * .5], [.3, t * .8], [.14, t * .8]], X, 72); b.c('#eef1f4', .92, { metal: 1 }).lathe([[.135, -t * .85], [.25, -t * .85], [.25, t * .85], [.135, t * .85]], X, 40); b.c('#ffffff', .6); for (const s of [-1, 1]) for (const a of [0, PI]) b.torus(R * .62, .018, { p: [s * t * .52, 0, 0], r: [0, PI / 2, 0], s: [1, 1, .4] }, 1.1, 20, 6) })), tint = P.map(p => G3.lin(p[2]));
  const m = G3.mood('#D5D8DB'), off = k => 1.92 + on.slice(0, k).reduce((a, x) => a + P[x.p][4] + .02, 0) + P[on[k].p][4] / 2, add = (p, i) => { on.push({ p, x: i ? off(on.length - 0) : 9, v: 0, hit: i }) };
  const push = (p, x = 9) => { on.push({ p, x, v: 0, hit: 0, r: Math.random() * 6 }) };
  const V = G3.view(q('cv'), { fov: 24, eye: [3, 3.4, 15], at: [0, 1.75, 0], span: 6.8, centre: [0, 1.4, 0], sway: 6, fade: 12, shadow: .55, sun: [-.45, 1, .7], sky: m.sky, ground: m.ground, resize: V => G3.fit(V, [.3, .17, .93], [0, 1.72, 0], V.a < 1.3 ? 9 : 11.4, 4.5),
    frame(dt, t, V) { wv += (-wob * 210 - wv * 6) * dt; wob += wv * dt; const kg = on.reduce((a, x) => a + P[x.p][0], 0), y = 2.24 + wob, B = G3.trs([0, y, 0], [t * 0, 0, 0]); V.draw(rack, [0, 0, 0]); V.draw(bar, [0, y, 0]);
      on.forEach((x, k) => { const g = off(k), d = Math.min(dt, .03); x.v += ((g - x.x) * 95 - x.v * 11) * d; x.x += x.v * d; if (x.x < g) { x.x = g; if (!x.hit) { wv -= P[x.p][0] * .035; x.hit = 1 } x.v = Math.abs(x.v) * .15 } for (const s of [-1, 1]) V.draw(plate[x.p], [s * x.x, y - (x.x - 1.9) * kg * .00012, 0], [x.r + x.x * .5, s < 0 ? PI : 0, 0], 1, { tint: tint[x.p] }) });
      old = old.filter(x => x.y > -1 && x.t < 2.4); old.forEach(x => { x.t += dt; x.x += dt * 7; x.vy -= 14 * dt; x.y = Math.max(P[x.p][3], x.y + x.vy * dt); if (x.y === P[x.p][3]) x.vy *= -.4; for (const s of [-1, 1]) V.draw(plate[x.p], [s * x.x, x.y, 0], [0, 0, -s * x.t * 1.2], 1, { tint: tint[x.p] }) }) } });
  const nums = () => { q('gk').textContent = 20 + 2 * on.reduce((a, x) => a + P[x.p][0], 0) + ' kg'; q('gn').textContent = n; q('gc').textContent = TM.inr(c) };
  push(2, 6); push(1, 9); nums();
  el.querySelector('.pls').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p; n++; c += P[p][1]; if (on.length >= 7) { old.push(...on.map(x => ({ p: x.p, x: x.x, y: 2.24, vy: 2, t: 0 }))); on = [] } push(p); nums() });
  return () => V.destroy();
}};
