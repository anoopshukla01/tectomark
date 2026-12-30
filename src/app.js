{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const back=$('#back'),front=$('#front');
const TAU=Math.PI*2;
let still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- Block letters. Every letter is drawn from its own height, so it can
   stretch without the strokes getting fatter. W=100 wide, T=stem, B=bar. ---- */
const W=100,T=35,B=29,R=26,q=8;
const G={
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
function ring(y,H){return`M${R} ${y}H${W-R}a${R} ${R} 0 0 1 ${R} ${R}V${y+H-R}a${R} ${R} 0 0 1 ${-R} ${R}H${R}a${R} ${R} 0 0 1 ${-R} ${-R}V${y+R}a${R} ${R} 0 0 1 ${R} ${-R}Z`}
function hole(x,y,w,h){const r=Math.min(q,h/2);return`M${x+r} ${y}a${r} ${r} 0 0 0 ${-r} ${r}V${y+h-r}a${r} ${r} 0 0 0 ${r} ${r}H${x+w-r}a${r} ${r} 0 0 0 ${r} ${-r}V${y+r}a${r} ${r} 0 0 0 ${-r} ${-r}Z`}
const MIN=B*3+26,GAP=9;
let words=[],view='home',pageT=0;
const grab=()=>{words=$$('.word').filter(e=>e.getClientRects().length).map(el=>{
  if(el.w0)return el.w0;
  const ch=[...el.dataset.word];let x=0;const L=ch.map(c=>{const w=G[c](200)[0],o={c,w,x,h:MIN,v:0,p:null};x+=w+GAP;return o});
  el.innerHTML=L.map(l=>`<path transform="translate(${l.x} 0)"/>`).join('');
  L.forEach((l,i)=>l.p=el.children[i]);
  return el.w0={el,L,w:x-GAP,arch:+el.dataset.arch||0,end:!!el.closest('.end'),shape:el.dataset.shape||'',max:0,k:1,seen:0};
})};
grab();

/* ---- Icons: our own drawings, two for each service ---- */
const P='#FFFDF1',K='#222B38',U='#1046A0',Y='#9EC2EA';
const tile=(bg,body,rim=P)=>`<svg viewBox="0 0 100 100"><rect x="-4" y="-4" width="108" height="108" rx="27" fill="${rim}"/><rect width="100" height="100" rx="23" fill="${bg}"/>${bg===P?`<rect x="1" y="1" width="98" height="98" rx="22" fill="none" stroke="${K}" stroke-width="2.5"/>`:''}${body}</svg>`;
const S=(c,w=7)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const icons=[
 [0,tile(U,`<path d="M50 76C24 58 20 46 23 36c4-12 20-13 27-1 7-12 23-11 27 1 3 10-1 22-27 40Z" fill="${P}"/>`)],
 [0,tile(P,`<path d="M24 43v14h12l28 16V27L36 43Z" fill="${K}"/><path d="M36 60l5 17" ${S(K,8)}/><path d="M74 40c5 6 5 14 0 20" ${S(U,6)}/>`)],
 [1,tile(K,`<path d="M20 36h15l6-9h18l6 9h15v39H20Z" fill="${P}" stroke="${P}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="54" r="14" fill="${K}"/><circle cx="50" cy="54" r="7" fill="${Y}"/>`)],
 [1,tile(Y,`<rect x="17" y="26" width="66" height="48" rx="5" fill="${K}"/>${[22,36,50,64].map(x=>`<rect x="${x+2}" y="31" width="7" height="6" fill="${Y}"/><rect x="${x+2}" y="63" width="7" height="6" fill="${Y}"/>`).join('')}<path d="M44 42v16l14-8Z" fill="${P}"/>`)],
 [2,tile(P,`<rect x="17" y="23" width="66" height="54" rx="6" fill="${U}"/><rect x="22" y="37" width="56" height="35" rx="2" fill="${P}"/><circle cx="26" cy="30" r="2.6" fill="${P}"/><circle cx="34" cy="30" r="2.6" fill="${P}"/><path d="M48 45l22 9-9 3 7 9-5 4-7-9-6 7Z" fill="${K}" stroke="${P}" stroke-width="2.5"/>`)],
 [2,tile(U,`<circle cx="50" cy="50" r="28" ${S(P,6)}/><ellipse cx="50" cy="50" rx="12" ry="28" ${S(P,5)}/><path d="M23 41h54M23 59h54" ${S(P,5)}/>`)],
 [3,tile(Y,`<path d="M28 18h44v62l-7.300-6-7.300 6-7.400-6-7.300 6-7.300-6-7.400 6Z" fill="${P}"/><path d="M37 33h26M37 44h26M37 55h13" ${S(K,5)}/><path d="M58 55h5" ${S(U,5)}/>`)],
 [3,tile(K,`<rect x="20" y="24" width="60" height="54" rx="6" fill="${P}"/><path d="M20 38h60" stroke="${K}" stroke-width="4"/><path d="M34 18v12M66 18v12" ${S(Y,7)}/>${[0,1,2].map(i=>[0,1].map(j=>`<rect x="${28+i*17}" y="${45+j*15}" width="11" height="10" rx="2" fill="${i===1&&j===0||i===2&&j===1?U:Y}"/>`).join('')).join('')}`)],
 [4,tile(U,`<path d="M20 25h60v40H46L32 79V65H20Z" fill="${P}" stroke="${P}" stroke-width="5" stroke-linejoin="round"/><path d="M32 46l8 8 15-16M50 53l3 2 15-17" ${S(U,5.500)}/>`)],
 [4,tile(P,`<path d="M50 20c-15 0-20 11-20 22 0 15-8 19-8 25h56c0-6-8-10-8-25 0-11-5-22-20-22Z" fill="${K}"/><path d="M42 75c2 7 14 7 16 0Z" fill="${K}"/><circle cx="68" cy="29" r="11" fill="${U}" stroke="${P}" stroke-width="3"/>`)]
].map(([k,svg],i)=>{
  /* one copy behind the heads and one in front, so nothing is moved in the page while it flies */
  const make=to=>{const el=document.createElement('div');el.className='ic';el.innerHTML=svg;el.style.visibility='hidden';to.append(el);return el};
  return{k,i,j:i%2,B:make(back),F:make(front),on:null,land:false,wait:0,t:9,a:i/10*TAU,x:0,y:0,s:1,r:0,from:null};
});

/* ---- Where everything is, in page pixels ---- */
let pageArts=[];
let M={},vw=0,vh=0;
const pos=e=>{const r=e.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}};
function measure(){
  vw=document.documentElement.clientWidth;vh=innerHeight;
  const small=vw<=760;
  for(const w of words){
    if(w.shape)w.el.style.width=`min(100%,${(w.w*Math.min(vh,1000)*(w.shape==='pick'?small?.0016:.0019:.0026)).toFixed(0)}px)`;
    if(w.shape==='pick'){const c=$('#biz input:checked')?.parentNode.getBoundingClientRect();w.hx=c?c.left+c.width/2:-1}
    const wide=(w.shape?w.el.getBoundingClientRect().width:w.el.parentElement.getBoundingClientRect().width-(parseFloat(getComputedStyle(w.el.parentElement).paddingLeft)||0)*2)||vw;w.k=w.w/wide;
    const px=w.arch?(small?Math.min(vh*.42,360):Math.min(vh*.66-44,725)):w.shape==='foot'?(small?170:Math.min(vh*.52,460)):w.shape==='pick'?(small?150:Math.min(vh*.50,470)):w.shape?(small?Math.min(vh*.36,310):Math.min(vh*.74-18,790)):w.end?(small?190:Math.min(vh*.34,330)):small?170:clamp(vh*.27,170,270);
    w.max=Math.max(MIN,px*w.k);
    w.box=w.arch&&small?w.max*.86:w.shape==='pick'?(small?w.max:MIN):w.shape?(small?mix(MIN,w.max,.62):MIN):(w.arch||w.end)&&!small?MIN:w.max;
    w.el.setAttribute('viewBox',`0 0 ${w.w} ${w.box}`);
  }
  const s=clamp(vw*.062,50,88);document.documentElement.style.setProperty('--s',s+'px');
  M.s=s;
  if(view==='home'){M.open=pos($('#open'));M.close=pos($('#close'));M.sec=$$('#top section').map(e=>pos(e));M.art=$$('.s .art').map(a=>({a:pos(a),d:$$('.d',a).map(pos)}))}
  else M.pa=pageArts.map(o=>pos(o.el));
  if(tiles.box){tiles.w=tiles.box.offsetWidth;tiles.h=tiles.box.offsetHeight;tiles.top=pos(tiles.box).y}
  const sy0=$('#say');M.say=sy0?pos(sy0):null;if(openCol)colW=0;
  for(const w of words)w.p=pos(w.el);
}

/* ---- The ring: icons circle whichever head you are looking at ---- */
const lip=o=>({x:o.x+o.w/2,y:o.y+o.h*.215,rx:Math.min(o.w*.60,vw/2-M.s*.62),ry:o.w*.085});
/* where the ring sits on each section's art: centre x, centre y, half width */
const RING=[[.33,.035,.37],[.5,.06,.5],[.56,.16,.5],[.52,.40,.48],[.5,.10,.5]];
const ringAt=k=>{if(k<0)return lip(M.open);if(k>4)return lip(M.close);const p=M.art[k].a,q=RING[k];return{x:p.x+p.w*q[0],y:p.y+p.h*q[1],rx:p.w*q[2],ry:p.w*.06}};
const orb={x:0,y:0,rx:0,ry:0,vx:0,vy:0,vrx:0,vry:0},KEYS=['x','y','rx','ry'];
let stop=-1,last=performance.now(),spin=0,mx=-9999,my=-9999,drift=0,flySoft=0,hush=1,lastY=scrollY,rush=0;

/* which head the ring should be at, with a small dead zone so it never flickers between two */
function where(sy){
  const small=vw<=760,line=k=>k>4?M.close.y+M.close.h*.34-vh:small?M.art[k].a.y-vh*.66:M.sec[k+1].y-vh*.60;
  let k=-1;for(let i=0;i<6;i++)if(sy>line(i)-(i<=stop?vh*.08:0))k=i;return k;
}

/* a real drop: small hop, free fall under gravity, two bounces */
const GRAV=3600;
function drop(c,to,t){
  const d=to.y-c.from.y,hop=22,up=Math.sqrt(2*hop/GRAV)*1.7;
  if(d<30){const u=ease(clamp(t/.6));return{x:mix(c.from.x,to.x,u),y:mix(c.from.y,to.y,u)-Math.sin(u*Math.PI)*40,s:mix(c.from.s,to.s,u),r:mix(c.from.r,to.r,u),q:0,done:u>=1}}
  const T1=Math.sqrt(2*(d+hop)/GRAV),hb=Math.min(54,d*.16),b1=2*Math.sqrt(2*hb/GRAV)*1.25,b2=b1*.55,all=up+T1+b1+b2;
  let y,q=0;const f=t-up;
  if(f<0)y=c.from.y-hop*Math.sin(clamp(t/up)*Math.PI/2);
  else if(f<T1)y=c.from.y-hop+(d+hop)*(f/T1)**2;
  else if(f<T1+b1){const u=(f-T1)/b1;y=to.y-hb*4*u*(1-u);q=Math.exp(-u*9)}
  else{const u=clamp((f-T1-b1)/b2);y=to.y-hb*.28*4*u*(1-u);q=.4*Math.exp(-u*9)}
  const u=clamp(t/(up+T1+b1*.6)),g=clamp(t/all);
  return{x:mix(c.from.x,to.x,1-(1-u)**2),y,s:mix(c.from.s,to.s,ease(u)),r:mix(c.from.r,to.r,ease(g))+Math.sin(g*Math.PI*2)*(c.j?-13:13)*(1-g),q,done:t>=all};
}

/* ---- Moving layers inside each piece of art. from = where a layer starts, w = delay ---- */
const wob=(t,s,p=0)=>Math.sin(t*s+p);
const burst=(t,every,len)=>{const u=(t%every)/len;return u<1?Math.sin(u*Math.PI):0};
const MOVE={
 'shout-base':{f:[-9,0,0],i:t=>[-.5*burst(t,2.8,.6),0,-.8*burst(t,2.8,.6)]},
 'shout-mega':{f:[42,-4,16],w:.18,i:t=>{const b=burst(t,2.8,.6);return[1.6*b+.35*b*Math.sin(t*70),.3*b*Math.cos(t*63),-1.4*b]}},
 'camera-base':{f:[0,10,0]},
 'camera-cam':{f:[0,-62,-13],w:.2,hit:1,i:t=>[0,.7*burst(t,3.6,.22),0]},
 'lid-base':{f:[0,8,0]},
 'lid-win':{f:[58,-2,10],w:.25,i:t=>[0,.5*wob(t,1.3,1),.5*wob(t,1.1)]},
 'lid-lid':{f:[-11,33,-15],w:.1,i:t=>[.4*wob(t,.9),1.1*wob(t,1.3),1.7*wob(t,1.0,.6)]},
 'slices-s4':{f:[0,6,0]},
 'slices-s3':{f:[34,0,0],w:.08,i:t=>[1.7*wob(t,.9,2),0,0]},
 'slices-s2':{f:[-40,0,0],w:.18,i:t=>[1.9*wob(t,.9,4),0,0]},
 'slices-s1':{f:[44,0,0],w:.28,i:t=>[1.6*wob(t,.9),0,0]},
 'slices-bill':{f:[44,0,0],w:.28,print:1,i:t=>[1.6*wob(t,.9),0,0]},
 'talk-a':{f:[-16,0,-4],i:t=>[.5*burst(t,4,.7),0,.9*burst(t,4,.7)]},
 'talk-b':{f:[16,0,4],i:t=>[-.5*burst(t+2,4,.7),0,-.9*burst(t+2,4,.7)]},
 'talk-m1':{f:[0,9,-8],pop:.5,w:.5,i:t=>[0,.7*wob(t,1.5),.8*wob(t,1.1)+1.5*burst(t,4,.7)]},
 'talk-m2':{f:[0,9,8],pop:.5,w:.95,i:t=>[0,.7*wob(t,1.5,2),.8*wob(t,1.1,2)-1.5*burst(t+2,4,.7)]}
};
/* the service pages: the head rises, then its object drops in */
const GEN={base:{f:[0,9,0]},obj:{f:[0,-58,-5],w:.32,hit:1},tool:{f:[34,-26,26],w:.95,i:t=>[0,0,3*burst(t,3,.5)]},n0:{f:[0,9,0]},n1:{f:[0,-46,-6],w:.35,hit:1},n2:{f:[0,-62,8],w:.75,hit:1}};
MOVE['phone-obj']={f:[-34,6,-12],w:.3,i:t=>[.25*burst(t,2.6,.7)*Math.sin(t*46),0,.7*burst(t,2.6,.7)*Math.sin(t*46)]};
const mkArt=a=>({el:a,in:$('.lay',a),t:-1,L:$$('.lay img',a).map(im=>({im,m:MOVE[im.dataset.l]||GEN[im.dataset.l.split('-')[1]]}))});
const arts=$$('.s .art').map(mkArt);
function paintArt(o,k,sy,dt,p){
  const near=p.y<sy+vh*1.6&&p.y+p.h>sy-vh*.6;if(near!==o.near){o.near=near;o.el.classList.toggle('near',near)}
  const small=vw<=760,seen=p.y<sy+vh*(small?.66:.86)&&p.y+p.h>sy+vh*.08;
  if(o.t>=0)o.t+=dt;else if(seen)o.t=0;
  if(p.y>sy+vh+200||p.y+p.h<sy-200)return;
  const u=(p.y+p.h/2-(drift+vh/2))/vh;
  o.in.style.transform=`translate3d(0,${(u*40).toFixed(2)}px,0)`;
  for(const{im,m}of o.L){
    const t=Math.max(0,o.t)-(m.w||0),clk=Math.max(0,t);let e;
    if(m.hit){const g=clk/.42;e=g<1?1-g*g:-.045*Math.abs(Math.sin((clk-.42)*11))*Math.exp(-(clk-.42)*5)*-1}
    else e=Math.exp(-5.2*clk)*Math.cos(6.5*clk);
    const i=m.i?m.i(o.t+k*.7).map(v=>v*clamp((clk-.9)/.8)):[0,0,0];
    im.style.transform=`translate3d(${(m.f[0]*e+i[0]).toFixed(3)}%,${(m.f[1]*(small&&m.hit?.3:1)*e+i[1]).toFixed(3)}%,0) rotate(${(m.f[2]*e+i[2]).toFixed(3)}deg)`+(m.pop!==undefined?` scale(${(1-e).toFixed(3)})`:'');
    {const v=t<0&&(m.pop!==undefined||m.hit||m.w)?0:1;if(im.o!==v){im.o=v;im.style.opacity=v}}
    if(m.print){const d=30*(1-ease(clamp((clk-.55)/1.3)));im.style.transform+=` translate3d(0,${d.toFixed(2)}%,0)`;im.style.clipPath=`inset(-5% -20% ${(d+38).toFixed(2)}% -20%)`;if(d<.05)im.style.clipPath=''}
  }
}

/* ---- Opening: closed head on blue, a cut, the lid flies off, blue snaps into letters ---- */
const root=document.documentElement,hin=$('#open .in'),lid=$('#open .lid'),cut=$('#cut'),curtain=$('#curtain');
let clk=99,loaded=false,mouthY=0;
if(root.classList.contains('intro')){
  clk=0;const go=()=>{if(!loaded){loaded=true;last=performance.now()}};
  Promise.all($$('#open img').map(i=>i.decode().catch(()=>{}))).then(go);setTimeout(go,2600);
  const skip=()=>{if(clk<1.9)clk=1.9};
  ['wheel','touchmove','keydown','pointerdown'].forEach(e=>addEventListener(e,skip,{passive:true,once:true}));
}else lid.style.opacity=0;
const seg=(a,b)=>clamp((clk-a)/(b-a)),out=t=>1-(1-t)**3;
function opening(sy){
  const o=M.open,big=Math.min(1.34,vh*1.02/o.w),cy=vh*.53-(o.y-sy+o.h*.5);
  const rise=out(seg(0,.75)),set=ease(seg(1.62,2.45)),kick=Math.sin(seg(1.55,1.85)*Math.PI);
  const ty=mix(cy,0,set)+(1-rise)*vh*.95+kick*16,sc=mix(big,1,set);mouthY=o.y+o.h*.5+ty-o.h*.27*sc;
  hin.style.transform=`translate3d(0,${ty.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
  cut.style.strokeDashoffset=1-ease(seg(.85,1.35));cut.style.opacity=clk>.85&&clk<1.55?1:0;
  const l=seg(1.55,2.5),lu=out(l);
  lid.style.transform=`translate3d(${(lu*26).toFixed(2)}%,${(-lu*78).toFixed(2)}%,0) rotate(${(lu*38).toFixed(2)}deg)`;lid.style.opacity=1-seg(2.05,2.4);
  curtain.style.opacity=1-seg(1.62,1.9);$('#mark').style.opacity=rise*(1-seg(1.3,1.55));
  if(clk>1.95)root.classList.remove('intro');
  if(clk>3.4){hin.style.transform='';curtain.remove();clk=99}
}

/* five tiles circling the head on a service page */
let tiles=[];
function orbit(now,dt){
  if(!tiles.length)return;const W0=tiles.w,H0=tiles.h,n=tiles.length;if(!W0||drift>tiles.top+H0+300)return;const sm=vw<=760,sc0=sm?.72:.82;
  tiles.forEach((c,i)=>{const u=still?1:ease(clamp((pageT-1.0-i*.08)/.8)),a0=spin+i/n*TAU,a=a0+.18*Math.sin(2*a0),z=Math.sin(a);
    const x=W0/2+Math.cos(a)*W0*(sm?.45:.52)*u,y=H0*(tiles.y+.30*(1-u))+z*H0*.055,on=z>0||u<.7?c.F:c.B;
    if(on!==c.on){if(c.on)c.on.style.visibility='hidden';on.style.visibility='visible';c.on=on}
    on.style.transform=`translate3d(${(x-M.s/2).toFixed(1)}px,${(y-M.s/2).toFixed(1)}px,0) rotate(${(Math.cos(a)*9+(1-u)*160).toFixed(1)}deg) scale(${(mix(.8,1.06,(z+1)/2)*sc0*mix(.2,1,u)).toFixed(3)})`;const v=u>0?1:0;if(on.o!==v){on.o=v;on.style.opacity=v}});
}

function paint(el,c,q,vis){el.style.transform=`translate3d(${(c.x-M.s/2).toFixed(2)}px,${(c.y-M.s/2).toFixed(2)}px,0) rotate(${c.r.toFixed(2)}deg) scale(${(c.s*(1+.10*q)).toFixed(4)},${(c.s*(1-.13*q)).toFixed(4)})`;if(el.o!==vis){el.o=vis;el.style.opacity=vis}}
function frame(now){
  const dt=clamp((now-last)/1000,0,1/30);last=now;
  if(clk<99&&loaded)clk+=dt;
  const sy=scrollY,small=vw<=760;
  drift=still?sy:drift+(sy-drift)*(1-Math.exp(-dt*11));
  rush+=((still?0:Math.min(1,Math.abs(sy-lastY)/Math.max(dt,.008)/2600))-rush)*(1-Math.exp(-dt*5));lastY=sy;
  if(!still)spin+=dt*(.34+rush*1.1);
  if(clk<99)opening(sy);
  if(!menu.hidden){drawCol(dt);if(!menu.className&&clk>=99){if(!still)requestAnimationFrame(frame);return}}
  /* letters */
  for(const w of words){
    if(w.p.y>sy+vh*1.1||w.p.y+w.max/w.k<sy-80)continue;
    const n=w.L.length;let amt;
    if(w.arch)amt=1-.55*clamp(drift/(vh*.8));else if(w.shape==='pick')amt=1;else if(w.shape==='foot')amt=still?1:ease(clamp((drift+vh*.95-w.p.y)/(vh*.6)));else if(w.shape)amt=still?1:ease(clamp((pageT-.25)/.7))*(1-.35*clamp(drift/vh));
    else amt=still?1:ease(clamp((drift+vh*.92-w.p.y)/(vh*.55)));
    w.L.forEach((l,i)=>{
      const u=Math.abs(i-(n-1)/2)/((n-1)/2);let f;
      if(w.shape==='foot')f=Math.pow(u,1.35)*amt;
      else if(w.shape==='pick'){const x=w.p.x+(l.x+l.w/2)/w.k;f=small?(i%2?.55:1):w.hx<0?.10+.5*u*u:ease(clamp((Math.abs(x-w.hx)-90)/(vw*.36)))*.95}
      else if(w.shape){const g=w.shape==='r'?i/(n-1):1-i/(n-1);f=Math.pow(clamp((g-.34)/.66),w.el.dataset.word==='SALONS'?2.9:1.6)*amt}else if(w.arch||w.end)f=Math.pow(u,1.5)*amt;else f=clamp(amt*1.5-(i/n)*.5);
      const cx=w.p.x+(l.x+l.w/2)/w.k,near=still?0:Math.exp(-((cx-mx)**2)/9800)*(Math.abs(my-(w.p.y-sy)-l.h/w.k*.5)<l.h/w.k*.5+90?1:0);
      let to=MIN+(w.max-MIN)*f;to+=near*(w.arch||w.end||w.shape?46:-34)*w.k;to=Math.max(MIN,to);
      if(w.arch&&clk<1.72+u*.20){l.h=to=vh*1.02*w.k;l.v=0}
      if(still)l.h=to;else{l.v+=((to-l.h)*120-l.v*15)*dt;l.h=Math.max(MIN*.98,l.h+l.v*dt)}
      if(l.d===undefined||Math.abs(l.d-l.h)>.3){l.d=l.h;l.p.setAttribute('d',G[l.c](l.h)[1])}
    });
  }
  pageT+=dt;
  if(view!=='home')orbit(now,dt);else{
  /* the ring flies to the head you have reached */
  const was=stop;stop=where(sy);const R=ringAt(stop);
  if(still||frame.fresh!==1){for(const q of KEYS){orb[q]=R[q];orb['v'+q]=0}hush=1}
  else if(small){ // on a phone it fades out and back in, so it never crosses the text
    const off=Math.abs(orb.y-R.y)>30;hush=clamp(hush+(off?-1:1)*dt*6);
    if(hush<=.02||!off)for(const q of KEYS){orb[q]=R[q];orb['v'+q]=0}
  }else for(const q of KEYS){const v='v'+q;orb[v]+=((R[q]-orb[q])*46-orb[v]*13.2)*dt;orb[q]+=orb[v]*dt}
  const speed=Math.hypot(orb.vx,orb.vy);flySoft+=(clamp(speed/1500)-flySoft)*(1-Math.exp(-dt*9));
  /* who is on the ring, evenly spaced */
  let n=0;for(const c of icons){
    const land=stop<5&&c.k<=stop;
    if(land!==c.land){c.land=land;c.wait=land?(frame.fresh!==1||still?0:c.k===stop?(small?.40:.62)+c.j*.26:0):0;c.t=0;c.from=!land&&frame.fresh===1&&!still?{x:c.x,y:c.y,s:c.s,r:c.r}:null}
    if(!c.land||c.wait>0)n++;
  }
  let m=0;const born=clk<99?clk-1.66:9;
  for(const c of icons){
    if(c.wait>0){c.wait-=dt;c.t=0}else c.t+=dt;
    const riding=!c.land||c.wait>0;
    if(riding){let d=(m++/n*TAU-c.a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;c.a+=still||frame.fresh!==1?d:d*(1-Math.exp(-dt*3.2))}
    const a0=c.a+spin,a=a0+.18*Math.sin(2*a0),z=Math.sin(a),tight=1-.42*flySoft;
    const P={x:orb.x+Math.cos(a)*orb.rx*tight,y:orb.y+z*(orb.ry*(1+.8*flySoft)),s:mix(.78,1.06,(z+1)/2)*(1-.14*flySoft),r:Math.cos(a)*9};
    let q=0,isF=z>0&&flySoft<.30,vis=riding?hush:1;
    if(riding){
      if(c.from&&!c.land&&c.t<.8){ // lift back up to the ring
        const u=ease(clamp(c.t/.8));Object.assign(c,{x:mix(c.from.x,P.x,u),y:mix(c.from.y,P.y,u)-Math.sin(u*Math.PI)*50,s:mix(c.from.s,P.s,u),r:mix(c.from.r,P.r,u)});isF=u>=.9&&isF;vis=1;
      }else{c.from=null;Object.assign(c,P)}
      if(born<9){ // burst out of the open head
        const u=clamp((born-c.i*.035)/.85),e=1-(1-u)**3,o=M.open,hx=o.x+o.w/2,hy=clk<99?mouthY:o.y+o.h*.23;
        c.x=mix(hx,P.x,e);c.y=mix(hy,P.y,e)-Math.sin(u*Math.PI)*o.w*.24;c.s=P.s*clamp(u*2.2);c.r=P.r+(1-e)*(c.j?-200:200);if(u<.8)isF=true;vis=u>0?1:0;
      }
    }else{
      const d=M.art[c.k].d[c.j],to={x:d.x+M.s*.5,y:d.y+M.s*.5,s:1.34,r:(c.j?1:-1)*11};
      if(!c.from)c.from={x:c.x,y:c.y,s:c.s,r:c.r};
      const far=c.k<stop&&c.t<.1&&Math.abs(to.y-sy-vh/2)>vh*.55||Math.min(Math.abs(to.y-sy-vh/2),Math.abs(c.from.y-sy-vh/2))>vh*1.5;
      const p=still||far||frame.fresh!==1?{...to,q:0,done:true}:drop(c,to,c.t);
      Object.assign(c,{x:p.x,y:p.y,s:p.s,r:p.r});q=p.q;isF=true;
      if(p.done){c.from={...to};c.t=Math.max(c.t,3);if(!still){const g=clamp((c.t-3)/1.2);c.y+=Math.sin(now/900+c.i*2)*5*g;c.r+=Math.sin(now/1300+c.i)*2*g}}
    }
    const show=c.y>sy-160&&c.y<sy+vh+160,on=isF?c.F:c.B;
    if(on!==c.on){if(c.on)c.on.style.visibility='hidden';on.style.visibility='visible';c.on=on;c.shown=true}
    if(show||c.shown){paint(on,c,q,vis);c.shown=show}
  }
  }
  frame.fresh=1;
  if(view==='about'){const e=$('#say');if(e){if(!e.w){e.innerHTML=e.textContent.split(' ').map(x=>`<span>${x}</span>`).join(' ');e.w=[...e.children]}const b=M.say,p=still||!b?9:(vh*.86-(b.y-sy))/(b.h+vh*.18);if(Math.abs((e.p??-9)-p)>.001){e.p=p;e.w.forEach((x,i)=>{const o=clamp(p*(e.w.length+3)-i,.16,1).toFixed(2);if(x.o!==o){x.o=o;x.style.opacity=o}})}}}
  if(!still){if(view==='home')arts.forEach((o,k)=>paintArt(o,k,sy,dt,M.art[k].a));else pageArts.forEach((o,k)=>paintArt(o,k,sy,dt,M.pa[k]))};
  if(!still)requestAnimationFrame(frame);
}
const kick=()=>{if(still){last=performance.now();frame(last)}};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY}},{passive:true});
document.addEventListener('pointerleave',()=>{mx=my=-9999});
addEventListener('scroll',kick,{passive:true});
let size='';const ro=new ResizeObserver(()=>{const z=document.body.offsetWidth+'x'+document.body.offsetHeight;if(z===size)return;size=z;measure();if(frame.fresh)frame.fresh=clk<99?1:2;kick()});
const b=$('#still');const label=()=>{b.innerHTML=(still?TM.ic.play:TM.ic.pause)+(still?'Play motion':'Pause motion');b.setAttribute('aria-pressed',still)};
b.onclick=()=>{still=!still;TM.still=still;root.classList.toggle('still',still);label();if(still)[...arts,...pageArts].forEach(o=>{o.in.style.transform='';o.L.forEach(({im})=>{im.style.transform='';im.style.opacity=1;im.style.clipPath=''})});last=performance.now();requestAnimationFrame(frame)};
TM.still=still;root.classList.toggle('still',still);

/* ---- Menu ---- */
const menu=$('#menu'),mb=$('#mb'),mm=$('#mm');
const PK={snooker:['Live timers','Prepaid hours','Tournaments'],cafe:['QR ordering','Split bills','Stock by recipe'],turf:['Hourly slots','Split payments','Rain plan'],hotel:['Room board','One bill per stay','Season pricing'],gym:['Renewals','Attendance','Freeze a plan'],salon:['Client history','Chair calendar','Reminders'],banquet:['Date holds','Instant quotes','Function sheet'],library:['Seat map','Monthly fees','Waiting list']};
let cols=[],openCol=null,viaMenu='';
/* eight columns, one per business. Built the first time the menu opens */
function buildMenu(){
  $('#ml').innerHTML=TM.S.map((s,i)=>`<a href="#${s.id}" data-id="${s.id}" style="--c:${s.c};--t:${s.t};--e:${s.e};--i:${i}"><span class="vn" aria-hidden="true">${s.word}</span><svg class="mw" aria-hidden="true"></svg><span class="mh" aria-hidden="true">${TM.layers(s.id).map(l=>`<img src="assets/${s.id}-${l}.webp" alt="">`).join('')}</span><span class="mt" aria-hidden="true">${TM.tile(s)}</span><span class="mb"><b>${s.n}</b><span>${PK[s.id].map(p=>`<i>${p}</i>`).join('')}</span></span></a>`).join('');
  links($('#ml'));cols=$$('#ml a').map((el,i)=>{let x=0;const svg=$('.mw',el),L=[...TM.S[i].word].map(c=>{const w=G[c](200)[0],o={c,w,x,h:MIN,v:0};x+=w+GAP;return o});svg.innerHTML=L.map(l=>`<path transform="translate(${l.x} 0)"/>`).join('');L.forEach((l,k)=>l.p=svg.children[k]);svg.setAttribute('viewBox',`0 0 ${x-GAP} ${MIN}`);return{el,svg,L,w:x-GAP,id:TM.S[i].id}});
}
function show(id){const c=cols.find(x=>x.id===id);if(!c||c===openCol)return;openCol?.el.classList.remove('on');openCol=c;colT=.6;c.el.classList.add('on');for(const l of c.L){l.h=MIN;l.v=0}drawCol(1/60)}
/* the letters of the open column make an arch over its head */
let colW=0,colT=0;
function drawCol(dt){const c=openCol;if(!c||menu.className)return;if(colT>0||!colW){colW=c.svg.getBoundingClientRect().width||c.w;colT-=dt}const k=c.w/colW,max=Math.max(MIN,Math.min(vh*.42,400)*k),n=c.L.length;
  c.L.forEach((l,i)=>{const u=Math.abs(i-(n-1)/2)/((n-1)/2),to=MIN+(max-MIN)*Math.pow(u,1.7);if(still)l.h=to;else{l.v+=((to-l.h)*130-l.v*15)*dt;l.h=Math.max(MIN*.98,l.h+l.v*dt)}if(l.d===undefined||Math.abs(l.d-l.h)>.3){l.d=l.h;l.p.setAttribute('d',G[l.c](l.h)[1])}})}
const toggle=o=>{if(o&&!cols.length)buildMenu();menu.hidden=!o;menu.className='';root.classList.toggle('lock',o);for(const x of[mb,mm])x.setAttribute('aria-expanded',o);mm.textContent=o?'Close':'Menu';mb.textContent=o?'Close menu':'Our services';if(o){openCol?.el.classList.remove('on');openCol=null;show(TM.S.some(s=>s.id===view)?view:'snooker')}};
mb.onclick=mm.onclick=()=>toggle(menu.hidden);
/* sun and moon switch: the page's bars close, the colours change behind them, and they open again */
const th=$('#th'),dress=d=>{root.toggleAttribute('data-dark',d);th.setAttribute('aria-checked',d);$('meta[name=color-scheme]').content=d?'dark':'only light';$('meta[name=theme-color]').content=d?'#0E131A':'#FFFDF1'};
let want=root.hasAttribute('data-dark'),shut=0;th.setAttribute('aria-checked',want);
th.onclick=()=>{
  want=!want;try{localStorage.setItem('tm-theme',want?'dark':'light')}catch{}
  if(shut)return;
  if(still||wipe.className||!menu.hidden){dress(want);return}
  const my=turn;wipe.style.background='';wipe.style.setProperty('--w',want?'#222B38':'#FFCF5C');wipe.className='in';
  shut=setTimeout(()=>{shut=0;dress(want);if(my!==turn)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(my!==turn)return;wipe.className='out';setTimeout(()=>{if(my===turn&&wipe.className==='out')wipe.className=''},560)}))},420);
};
addEventListener('storage',e=>{if(e.key==='tm-theme'&&e.newValue){want=e.newValue==='dark';dress(want)}});
for(const t of['pointerover','focusin'])menu.addEventListener(t,e=>{if(menu.className)return;const a=e.target.closest('[data-id]');if(a)show(a.dataset.id)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);mb.focus()}});

/* ---- Pages ---- */
/* On the live site every page has its own address (/cafe). In a preview the same pages use #cafe. */
const PATHS=root.hasAttribute('data-paths');
const urlOf=id=>PATHS?(id==='top'||id==='home'?'/':'/'+id):'#'+id;
const here=()=>PATHS?location.pathname.replace(/^\/|\/$|\.html$/g,'')||location.hash.slice(1):location.hash.slice(1);
const idOf=a=>{const h=a.getAttribute('href')||'';if(h[0]==='#')return h.slice(1);if(PATHS&&h[0]==='/'){const p=h.slice(1);return p===''?'top':p==='contact#demo'?'demo':TM.PAGES.includes(p)?p:null}return null};
const visit=id=>{if(PATHS){history.pushState(null,'',urlOf(id));go()}else location.hash=id};
const links=el=>{if(PATHS)$$('a[href^="#"]',el).forEach(a=>{const i=a.hash.slice(1);if(i==='top'||TM.PAGES.includes(i))a.setAttribute('href',urlOf(i))})};
const page=$('#page'),home=$('#top'),HT=PATHS?'Tecto Mark | Software, websites and marketing for local businesses':document.title,HD='Tecto Mark is the team behind the software, websites and marketing local businesses run on: social media, shoots, websites, counter software and WhatsApp automation.',wipe=$('#wipe');wipe.innerHTML='<i></i>'.repeat(8);
let toForm=false,lastBiz=-1,stopDemo=null,first=true,turn=0,at=Date.now();const spots={};try{history.scrollRestoration='manual'}catch{}
const jump=y=>scrollTo({top:y,behavior:'instant'});
const settle=()=>{grab();measure();drift=scrollY;frame.fresh=2;kick()};
function render(id){
  stopDemo?.();stopDemo=null;tiles=[];pageArts=[];
  const isHome=id==='home';view=id;home.hidden=!isHome;page.hidden=isHome;$('#demo').hidden=id!=='contact';footHead();back.hidden=front.hidden=!isHome;page.innerHTML='';
  root.dataset.view=isHome?'home':'page';
  $$('header nav a').forEach(a=>a.classList.toggle('on',idOf(a)===id));mb.classList.toggle('on',TM.S.some(s=>s.id===id));
  if(isHome){document.title=HT;if(PATHS){$('meta[name=description]').content=HD;$('link[rel=canonical]').href='https://tectomark.online/'}['--c','--t','--d','--e'].forEach(k=>root.style.removeProperty(k));for(const k of['--pc','--pt'])root.style.removeProperty(k)}
  else{const g=TM.page(id),s=g.s;document.title=g.title;for(const k of'ctde')root.style.setProperty('--p'+k,s[k]);page.className='v-'+id;page.innerHTML=g.html;links(page);const dm=$('meta[name=description]');if(dm&&g.d)dm.content=g.d;const cn=$('link[rel=canonical]');if(cn)cn.href='https://tectomark.online/'+id;
    pageArts=$$('.art',page).map(mkArt);if(still)pageArts.forEach(o=>{o.t=9});
    const pa=$('.pa',page);const set=[TM.S.some(x=>x.id===id)?TM.tile(s):icons[4].F.innerHTML,...[7,6,8,9].map(i=>icons[i].F.innerHTML)];
    const mk=(svg,c)=>{const e=document.createElement('div');e.className='ic '+c;e.innerHTML=svg;e.style.visibility='hidden';e.setAttribute('aria-hidden','true');c==='bk'?pa.prepend(e):pa.append(e);return e};
    tiles=set.map(v=>({B:mk(v,'bk'),F:mk(v,'fr'),on:null}));tiles.box=pa;tiles.y=({snooker:.44,cafe:.42,turf:.42,hotel:.40,gym:.52,salon:.60,banquet:.60,library:.50,about:.62,work:.42,contact:.30})[id]||.45;
    stopDemo=g.init?.(q=>page.querySelector(q),{still:()=>still})||null;
    const fr=$('.frame',page);if(fr){fr.classList.add('off');new IntersectionObserver(x=>fr.classList.toggle('off',!x[0].isIntersecting),{rootMargin:'80px'}).observe(fr)}
    const r=TM.S.findIndex(x=>x.id===id);if(r>=0)lastBiz=r;if(id==='contact'){if(lastBiz>=0&&!touched)$('#b'+lastBiz).checked=true;pick(true)}}
  pageT=0;settle();
}
function go(back){
  if(PATHS&&location.pathname==='/'&&TM.PAGES.includes(location.hash.slice(1)))history.replaceState(null,'','/'+location.hash.slice(1)); // old #cafe links
  if(location.hash==='#demo')toForm=true;const h=toForm?'contact':here(),id=TM.PAGES.includes(h)?h:'home',was=view,my=++turn;
  spots[at]=lastY;at=history.state?.tm||Date.now()+Math.random();if(!history.state?.tm)try{history.replaceState({tm:at},'')}catch{}
  const y=!first&&spots[at]>=0?spots[at]:-1,el=id==='home'&&h&&h!=='top'?document.getElementById(h):null;
  const land=()=>{if(toForm){toForm=false;jump($('#demo').getBoundingClientRect().top+scrollY-$('header').offsetHeight)}else y>=0?jump(y):el?jump(el.getBoundingClientRect().top+scrollY-70):jump(0);drift=scrollY;lastY=scrollY;frame.fresh=2;kick()};
  if(id===was){if(first){first=false;if(id==='home')return;}else{if(y>=0)jump(y);else if(!el)scrollTo({top:0,behavior:still?'instant':'smooth'});return}}
  const quick=first||still;first=false;
  if(quick){render(id);land();return}
  if(viaMenu===id&&!menu.hidden){ // the chosen column grows until it is the page
    viaMenu='';menu.className='go';setTimeout(()=>{if(my!==turn)return toggle(false);render(id);land();page.focus({preventScroll:true});requestAnimationFrame(()=>requestAnimationFrame(()=>{menu.className='go up';setTimeout(()=>toggle(false),340)}))},360);return}
  viaMenu='';if(!menu.hidden)toggle(false);
  const s=TM.S.find(x=>x.id===id);wipe.style.background='';wipe.style.setProperty('--w',s?s.c:id==='work'?'#F2601F':'#1046A0');wipe.className='in';
  setTimeout(()=>{if(my!==turn)return;render(id);land();page.focus({preventScroll:true});requestAnimationFrame(()=>requestAnimationFrame(()=>{wipe.className='out';setTimeout(()=>{if(my===turn)wipe.className=''},560)}))},420);
}
addEventListener(PATHS?'popstate':'hashchange',go);
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-copy]');if(c)return copy(c.dataset.copy,c,'Copy');
  const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;const id=idOf(a);if(id===null)return;
  if(!menu.hidden){const d=a.dataset.id;if(d&&d!==view&&!still){show(d);viaMenu=d}else toggle(false)}
  if(id==='demo'&&view!=='contact'){e.preventDefault();toForm=true;visit('contact');return}
  const to=id==='demo'?$('#demo'):id==='try'?$('#trybox'):null;
  if(to){e.preventDefault();to.scrollIntoView({behavior:still?'instant':'smooth'});return}
  const pageId=id==='top'?'home':TM.PAGES.includes(id)?id:null;if(!pageId)return; // a place on the homepage: let the browser scroll
  if(pageId===view){e.preventDefault();scrollTo({top:0,behavior:still?'instant':'smooth'})}
  else if(PATHS){e.preventDefault();visit(id)}
});

const got=new Set,warm=id=>{if(got.has(id)||!TM.S.some(s=>s.id===id))return;got.add(id);for(const l of TM.layers(id)){const i=new Image;i.src=`assets/${id}-${l}.webp`;i.decode?.().catch(()=>{})}};
for(const t of['pointerover','touchstart','focusin'])document.addEventListener(t,e=>{const a=e.target.closest?.('a');if(a){const i=idOf(a);if(i)warm(i)}else if(e.target===mb||e.target===mm)TM.S.forEach(s=>warm(s.id))},{passive:true});

/* ---- Enquiry form ---- */
const need=['Counter software','Website','WhatsApp automation','Social media','Ads'];let touched=false;
const BW=['GAMING','CAFE','TURF','HOTEL','GYM','SALON','BANQUET','LIBRARY','MY PLACE'],OTHER={c:'#222B38',t:'#FFFDF1',e:'#9EC2EA'};
$('#biz').innerHTML=[...TM.S.map(s=>[s.k,TM.layers(s.id).map(l=>s.id+'-'+l),s.biz]),['Something else',['calm-base','calm-lid'],'other']].map((b,i)=>`<label class="${i>7?'shut':''}"><span class="bust">${b[1].map(x=>`<img src="assets/${x}.webp" alt="" loading="lazy">`).join('')}</span><b>${b[0]}</b><input type="radio" name="biz" id="b${i}" value="${b[2]}"></label>`).join('');
const NI=[6,4,8,0,1];
$('#need').innerHTML=need.map((n,i)=>`<label><input type="checkbox" id="n${i}" value="${n}"${i?'':' checked'}><i>${icons[NI[i]].F.innerHTML}</i><span>${n}</span></label>`).join('');
let picked=-2;
function pick(now){const c=$('#biz input:checked'),i=c?+c.id.slice(1):-1,d=$('#demo'),s=i<0?{c:'#1046A0',t:'#FFFDF1',e:'#9EC2EA'}:TM.S[i]||OTHER;
  for(const k of'cte')d.style.setProperty('--b'+k,s[k]);
  if(i!==picked||now){picked=i;const w=$('#bw'),t=i<0?'YOUR PLACE':BW[i];if(w.dataset.word!==t){w.dataset.word=t;delete w.w0}grab();measure()}write()}
$('#dms').innerHTML=TM.phones();
/* ---- Footer: the icons jump out of the head when you get there ---- */
$('#soc').innerHTML=[['wa','WhatsApp','https://wa.me/918840046842'],['ig','Instagram','https://www.instagram.com/tectomark'],['fb','Facebook','https://www.facebook.com/share/17ofPfL7yH/'],['li','LinkedIn','https://www.linkedin.com/in/tectomark-undefined-966a24436'],['x','X','https://x.com/Tectomark'],['mail','Email','mailto:tectomarksupport@gmail.com']].map((x,i)=>`<li style="--i:${i}"><a href="${x[2]}" aria-label="${x[1]}">${TM.ic[x[0]]}<span aria-hidden="true">${x[0]==='mail'?'tectomarksupport@gmail.com':x[1]}</span></a></li>`).join('');
$('#up').innerHTML=TM.ic.up;$('#up').onclick=()=>scrollTo({top:0,behavior:still?'instant':'smooth'});
const footHead=()=>{const L=view==='contact'?['calm-base','calm-lid']:['phone-base','phone-obj'],e=$('#fhead');if(e.dataset.k===L[0])return;e.dataset.k=L[0];e.innerHTML=L.map(l=>`<img src="assets/${l}.webp" alt="" loading="lazy" width="1275" height="1275">`).join('')};
footHead();const footIO=new IntersectionObserver(a=>{for(const x of a){if(x.intersectionRatio>.35)$('#ft').classList.add('live');else if(!x.isIntersecting)$('#ft').classList.remove('live')}},{threshold:[0,.36]});footIO.observe($('#ft .stage'));
function write(){const c=$('#biz input:checked'),n=$$('#need input:checked').map(e=>e.value),a=$('#nm').value.trim(),t=$('#ct').value.trim(),m=$('#msg');m.textContent='';
  const add=(x,k)=>{if(k){const e=document.createElement('mark');e.textContent=x;m.append(e)}else m.append(x)};
  add('Hi Tecto Mark');if(a){add(", I'm ");add(a,1)}add('.\n');if(!c)add('I run a local business');else if(c.value==='other')add('I run another kind of business');else{add('I run a ');add(c.value,1)}if(t){add(' in ');add(t,1)}add('.\n');
  if(n.length){add('I need ');n.forEach((x,i)=>{if(i)add(i===n.length-1?' and ':', ');add(x==='WhatsApp automation'?x:x.toLowerCase(),1)});add('.\n')}add('Please show me a demo.');
  $('#wago').href='https://wa.me/918840046842?text='+encodeURIComponent(m.textContent)}
$('#f').addEventListener('input',e=>{touched=true;e.target.name==='biz'?pick():write()});$('#f').addEventListener('submit',e=>e.preventDefault());
async function copy(t,el){if(el.dataset.b)return;const was=el.innerHTML;el.dataset.b=1;try{await navigator.clipboard.writeText(t);el.textContent='Copied'}catch{el.textContent="Couldn't copy"}setTimeout(()=>{el.innerHTML=was;delete el.dataset.b},1600)}
$('#cp').onclick=()=>copy($('#msg').textContent,$('#cp'),'Copy text');write();

links(document.body);label();measure();drift=scrollY;go();ro.observe(document.body);addEventListener('resize',()=>{measure();frame.fresh=2;kick()});requestAnimationFrame(frame);
}
