// The stretching block letters from tectomark.online (src/app.js). Each letter is drawn
// from its own height, so it can grow without its strokes getting fatter.
const W = 100, T = 35, B = 29, R = 26, q = 8;
const G: Record<string, (H: number) => [number, string]> = {
 J:H=>[88,`M${88-T} 0H88V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${H-62}H${T}V${H-B-q}a${q} ${q} 0 0 0 ${q} ${q}H${88-T-q}a${q} ${q} 0 0 0 ${q} ${-q}Z`],
 I:H=>[T,`M0 0H${T}V${H}H0Z`],
 L:H=>[84,`M0 0H${T}V${H-B}H84V${H}H0Z`],
 T:H=>[92,`M0 0H92V${B}H${46+T/2}V${H}H${46-T/2}V${B}H0Z`],
 E:H=>{const m=H/2;return[86,`M0 0H86V${B}H${T}V${m-B/2}H78V${m+B/2}H${T}V${H-B}H86V${H}H0Z`]},
 F:H=>{const m=H*.48;return[82,`M0 0H82V${B}H${T}V${m-B/2}H74V${m+B/2}H${T}V${H}H0Z`]},
 H:H=>{const m=H/2;return[W,`M0 0H${T}V${m-B/2}H${W-T}V0H${W}V${H}H${W-T}V${m+B/2}H${T}V${H}H0Z`]},
 N:H=>[W+6,`M0 0H${T+3}L${W+6-T} ${H*.62}V0H${W+6}V${H}H${W+3-T}L${T} ${H*.38}V${H}H0Z`],
 M:H=>[142,`M0 0H${T+12}L71 ${H*.52}L${95} 0H142V${H}H${142-T}V${H*.34}L${82} ${H*.86}H60L${T} ${H*.34}V${H}H0Z`],
 U:H=>[W,`M0 0H${T}V${H-B-q}a${q} ${q} 0 0 0 ${q} ${q}H${W-T-q}a${q} ${q} 0 0 0 ${q} ${-q}V0H${W}V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}Z`],
 W:H=>[150,`M0 0H33V${H-B}H58.5V${H*.22}H91.5V${H-B}H117V0H150V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}Z`],
 O:H=>[W,ring(0,H)+hole(T,B,W-2*T,H-2*B)],
 C:H=>{const g=Math.min(H*.36,92);return[W,`M${W} ${g}H${W-T}V${B+q}a${q} ${q} 0 0 0 ${-q} ${-q}H${T+q}a${q} ${q} 0 0 0 ${-q} ${q}V${H-B-q}a${q} ${q} 0 0 0 ${q} ${q}H${W-T-q}a${q} ${q} 0 0 0 ${q} ${-q}V${H-g}H${W}V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${R}a${R} ${R} 0 0 1 ${R} ${-R}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}Z`]},
 A:H=>{const m=H*.58;return[W,`M0 ${H}V${R}a${R} ${R} 0 0 1 ${R} ${-R}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${H}H${W-T}V${m+B}H${T}V${H}Z`+hole(T,B,W-2*T,m-B)]},
 P:H=>{const m=H*.56;return[W,`M0 0H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${m-R}a${R} ${R} 0 0 1 ${-R} ${R}H${T}V${H}H0Z`+hole(T,B,W-2*T,m-2*B)]},
 R:H=>{const m=H*.5;return[W,`M0 0H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${m-14}L${W-9} ${m}L${W} ${m+14}V${H}H${W-T}V${m+B/2+q}a${q} ${q} 0 0 0 ${-q} ${-q}H${T}V${H}H0Z`+hole(T,B,W-2*T,m-B*1.5)]},
 B:H=>{const m=H/2;return[W,`M0 0H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${m-14}L${W-9} ${m}L${W} ${m+14}V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H0Z`+hole(T,B,W-2*T,m-B*1.5)+hole(T,m+B/2,W-2*T,m-B*1.5)]},
 S:H=>{const m=H/2,h=B/2,g=B+Math.max(10,Math.min((m-B*1.5)*.62,70));return[W,`M${W} ${g}H${W-T}V${B+q}a${q} ${q} 0 0 0 ${-q} ${-q}H${T+q}a${q} ${q} 0 0 0 ${-q} ${q}V${m-h-q}a${q} ${q} 0 0 0 ${q} ${q}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${H-g}H${T}V${H-B-q}a${q} ${q} 0 0 0 ${q} ${q}H${W-T-q}a${q} ${q} 0 0 0 ${q} ${-q}V${m+h+q}a${q} ${q} 0 0 0 ${-q} ${-q}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${R}a${R} ${R} 0 0 1 ${R} ${-R}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}Z`]},
 K:H=>{const m=H/2;return[W+4,`M0 0H${T}V${m-20}L${W-T} 0H${W+3}L${T+34} ${m}L${W+5} ${H}H${W-T+1}L${T} ${m+20}V${H}H0Z`]},
 Y:H=>{const m=Math.min(H*.52,H-60);return[W+2,`M0 0H${T}L51 ${m-34}L${W+2-T} 0H${W+2}L${51+T/2} ${m+22}V${H}H${51-T/2}V${m+22}Z`]},
 D:H=>[W,`M0 0H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H0Z`+hole(T,B,W-2*T,H-2*B)],
 Q:H=>[W,ring(0,H)+hole(T,B,W-2*T,H-2*B)+`M58 ${H-46}L${W+7} ${H+5}L${W-13} ${H+17}L40 ${H-30}Z`],
 G:H=>{const g=Math.min(H*.36,92),m=H*.52;return[W,`M${W} ${g}H${W-T}V${B+q}a${q} ${q} 0 0 0 ${-q} ${-q}H${T+q}a${q} ${q} 0 0 0 ${-q} ${q}V${H-B-q}a${q} ${q} 0 0 0 ${q} ${q}H${W-T-q}a${q} ${q} 0 0 0 ${q} ${-q}V${m+B}H52V${m}H${W}V${H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${R}a${R} ${R} 0 0 1 ${R} ${-R}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}Z`]},
 V:H=>[W+4,`M0 0H${T}L52 ${H*.72}L${W+4-T} 0H${W+4}L${52+T/2+4} ${H}H${52-T/2-4}Z`],
 ' ':()=>[34,'']
};
function ring(y: number, H: number){return`M${R} ${y}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${y+H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${y+R}a${R} ${R} 0 0 1 ${R} ${-R}Z`}
function hole(x: number, y: number, w: number, h: number){const r=Math.min(q,h/2);return`M${x+r} ${y}a${r} ${r} 0 0 0 ${-r} ${r}V${y+h-r}a${r} ${r} 0 0 0 ${r} ${r}H${x+w-r}a${r} ${r} 0 0 0 ${r} ${-r}V${y+r}a${r} ${r} 0 0 0 ${-r} ${-r}Z`}

export const MIN = B * 3 + 26;
const GAP = 9;

/** Letters for `text`. `share` (0 to 1) is how much is finished: those letters stretch, the rest stay short. */
export function letters(text: string, share: number, max = 250) {
  const chars = [...text].filter((c) => G[c]);
  let x = 0;
  const out = chars.map((c, i) => {
    const t = chars.length > 1 ? i / (chars.length - 1) : 0;
    const done = Math.max(0, Math.min(1, share * chars.length - i));
    const h = MIN + (max - MIN) * (1 - 0.72 * t) * done;
    const [w, d] = G[c](h);
    const letter = { x, d, from: G[c](MIN)[1], done: done > 0 };
    x += w + GAP;
    return letter;
  });
  return { letters: out, width: Math.max(1, x - GAP), height: max };
}
