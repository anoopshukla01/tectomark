/* Home page in 3D: one object on a plinth in the hero, which turns as the page scrolls. */
TM.home3d = (H, first) => {
const { stage, S } = H;
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), pl = hex => G3.lin(hex).map(x => Math.min(1, x * 1.5 + .03));
const plinth = G3.mesh(b => b.c('#ffffff', .35, { tint: 1 }).lathe([[0, -.24], [1.68, -.24], [1.72, -.2], [1.72, -.05], [1.67, 0], [0, 0]], {}, 120)), ring = G3.mesh(b => b.c('#FFC83D', .8, { em: .25 }).torus(1.735, .028, { p: [0, -.125, 0], r: [Math.PI / 2, 0, 0] }, 6.2832, 120, 10));
/* two small pieces per step: mesh, x, y, z, size, turn */
const EXTRA = { tm: [['site', -1.7, 2.12, .3, .33, .5], ['bill', 1.86, .72, .7, .34, -.5]], ads: [['heart', 1.66, 2.3, .2, .4, -.35], ['heart', -1.74, 1.72, .5, .25, .4]], grow: [['coin', -1.62, 2.1, .3, .4, .5], ['chat', 1.88, 1.0, .6, .34, -.35]] };
let now = first, next = -1, s = 0, spin = 0, vel = 0, drag = null, mood = G3.mood(S[first].bg), tgt = mood, tint = pl(S[first].bg), tt = tint, roll = 0;
H.show = i => { next = i; tgt = G3.mood(S[i].bg); tt = pl(S[i].bg) };
const back = t => { const u = t - 1; return 1 + 2.1 * u * u * u + 1.1 * u * u };
const build = () => { stage.querySelector('canvas')?.remove(); const cv = document.createElement('canvas'); stage.append(cv); return G3.view(cv, { fov: 24, eye: [0, 3, 12], at: [0, .8, 0], sun: [-.55, 1, .62], shadow: .34, fade: 5.4, span: 3.2, centre: [0, .6, 0], sway: .7, floorY: -.24, resize: V => G3.fit(V, [0, .27, 1], [0, 1, 0], 4.5, 3.7),
  frame(dt, t, V) {
    const calm = TM.calm(), k = 1 - Math.exp(-dt * 5);
    if (calm) { if (next >= 0) { now = next; next = -1 } s = 1; mood = tgt; tint = tt }
    else { mood = { sky: mix(mood.sky, tgt.sky, k), ground: mix(mood.ground, tgt.ground, k) }; tint = mix(tint, tt, k);
      if (next >= 0) { s -= dt * 5.5; if (s <= 0) { s = 0; now = next; next = -1; spin = -1.5; vel = 0 } } else s = Math.min(1, s + dt * 1.9);
      if (!drag) { vel *= Math.exp(-dt * 2.4); spin += vel * dt; spin += (Math.round(spin / 6.2832) * 6.2832 - spin) * (1 - Math.exp(-dt * (Math.abs(vel) < 1.5 ? 2.6 : 0))) } }
    V.lazy = next < 0 && s >= 1 && !drag && Math.abs(vel) < .05 && Math.abs((H.turn || 0) - roll) < .01; V.sky = mood.sky; V.ground = mood.ground;
    roll += ((H.turn || 0) - roll) * (calm ? 1 : k); const id = S[now].id, [hb, , ry] = TM.pose[id], z = Math.max(.001, (next >= 0 ? s : back(s)) * (id === 'tm' ? 1.27 : 1.42));
    V.draw(plinth, [0, 0, 0], [0, 0, 0], 1, { tint }); V.draw(ring, [0, 0, 0], [0, 0, 0]);
    const out = calm ? 1 : next >= 0 ? s : Math.max(0, Math.min(1, s * 1.7 - .7)); if (out > .01) EXTRA[id].forEach((e, i) => { const q = (next >= 0 ? out : back(out)) * e[4]; V.draw(TM.obj(e[0]), [e[1] * (.55 + .45 * out), e[2] + Math.sin(t * .9 + i * 2.4) * .07 - roll * (i ? .5 : .85), e[3]], [Math.sin(t * .6 + i) * .1, e[5] + spin * .4 + Math.sin(t * .7 + i * 1.7) * .22, Math.sin(t * .8 + i * 3) * .07], q, { noShadow: 1 }) });
    if (s > .01) V.draw(TM.obj(id), [0, hb * z, 0], [0, ry + spin + roll + Math.sin(t * .55) * .22, 0], z);
  } }) };
build(); H.redo = build;
stage.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, t: performance.now() }; vel = 0; stage.setPointerCapture?.(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault() });
stage.addEventListener('pointermove', e => { if (!drag) return; const n = performance.now(), d = (e.clientX - drag.x) * .011; spin += d; vel = Math.max(-14, Math.min(14, d / Math.max(.008, (n - drag.t) / 1000))); drag = { x: e.clientX, t: n } });
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { drag = null });
};
