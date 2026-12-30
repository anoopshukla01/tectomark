/* G3: a small real-time 3D engine for this site (WebGL2, no libraries, no model files).
   One shader does soft-box reflections, a sun with soft shadows, point lights and a few patterns.
   Runs at the screen's own refresh rate and lowers its resolution by itself if a device cannot keep up. */
window.TM = { pages: {}, still: false };
const G3 = window.G3 = {};
{
const { sin, cos, PI, hypot, max, min, tan } = Math;
const lin = G3.lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(c => (c / 255) ** 2.2) };
const norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
Object.assign(G3, { norm, cross, sub, dot });

/* ---------- matrices ---------- */
const trs = G3.trs = (p = [0, 0, 0], r = [0, 0, 0], s = 1, o = new Float32Array(16)) => {
  const S = typeof s === 'number' ? [s, s, s] : s; let a;
  if (r.length === 4) { const [x, y, z, w] = r; a = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)] }
  else { const cx = cos(r[0]), sx = sin(r[0]), cy = cos(r[1]), sy = sin(r[1]), cz = cos(r[2]), sz = sin(r[2]); a = [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx] }
  for (let c = 0; c < 3; c++) { for (let k = 0; k < 3; k++) o[c * 4 + k] = a[c * 3 + k] * S[c]; o[c * 4 + 3] = 0 }
  o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1; return o;
};
const mul = G3.mul = (a, b, o = new Float32Array(16)) => { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o };
const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross(Math.abs(z[1]) > .999 ? [0, 0, 1] : [0, 1, 0], z)), y = cross(z, x); return { x, y, z, m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]) } };

/* ---------- mesh builder: everything below is merged into one draw call per mesh ---------- */
class Build {
  v = []; i = []; k = [1, 1, 1, .5, 0, 0, 0, 0]; o = null;
  c(hex, gloss = .5, x = {}) { this.k = [...lin(hex), gloss, x.em || 0, x.tint || 0, x.kind || 0, x.metal || 0]; return this }
  set(o = {}) { const s = o.s === undefined ? 1 : o.s; this.S = typeof s === 'number' ? [s, s, s] : s; this.m = trs(o.p, o.r, s) }
  put(x, y, z, a, b, c) { const m = this.m, S = this.S; a /= S[0] * S[0]; b /= S[1] * S[1]; c /= S[2] * S[2];
    const n = norm([m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c]);
    this.v.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], ...n, ...this.k); return this.v.length / 14 - 1 }
  grid(w, h, f) { const b = this.v.length / 14; for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) this.put(...f(x / w, y / h)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = b + y * (w + 1) + x, q = p + w + 1; this.i.push(p, q, p + 1, p + 1, q, q + 1) } return this }
  sphere(r, o, seg = 28) { this.set(o); return this.grid(seg, seg >> 1, (u, v) => { const a = u * 2 * PI, b = v * PI, s = sin(b), n = [s * cos(a), cos(b), s * sin(a)]; return [n[0] * r, n[1] * r, n[2] * r, ...n] }) }
  lathe(P, o, seg = 44, arc = 2 * PI) { this.set(o); const N = []; for (let k = 0; k < P.length - 1; k++) { const dr = P[k + 1][0] - P[k][0], dy = P[k + 1][1] - P[k][1], l = hypot(dr, dy) || 1; N.push([dy / l, -dr / l]) }
    const mix = (a, b) => { if (!b || a[0] * b[0] + a[1] * b[1] < .6) return a; const x = a[0] + b[0], y = a[1] + b[1], l = hypot(x, y); return [x / l, y / l] };
    N.forEach((n, k) => { const e = [mix(n, N[k - 1]), mix(n, N[k + 1])]; this.grid(seg, 1, (u, v) => { const a = u * arc, p = P[k + v], q = e[v]; return [p[0] * cos(a), p[1], p[0] * sin(a), q[0] * cos(a), q[1], q[0] * sin(a)] }) }); return this }
  cyl(r, h, o, b = .04, r2 = r, seg) { return this.lathe([[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r2, h / 2 - b], [r2 - b, h / 2], [0, h / 2]], o, seg) }
  box(w, h, d, r = .06, o, seg = 3) { this.set(o); const H = [w / 2, h / 2, d / 2], L = H.map(q => { const a = []; for (let k = seg; k >= 0; k--) a.push(-(q - r) - r * tan(k / seg * PI / 4)); return [...a, ...a.map(x => -x).reverse()] }), n = 2 * seg + 1;
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3; this.grid(n, n, (a, b) => { const p = []; p[ax] = sg * H[ax]; p[u] = L[u][Math.round(a * n)]; p[v] = L[v][Math.round(b * n)]; const q = p.map((x, k) => min(H[k] - r, max(r - H[k], x))), d = norm(sub(p, q)); return [q[0] + d[0] * r, q[1] + d[1] * r, q[2] + d[2] * r, ...d] }) } return this }
  torus(R, r, o, arc = 2 * PI, seg = 44, t = 16) { this.set(o); return this.grid(seg, t, (u, v) => { const a = u * arc, b = v * 2 * PI, n = [cos(a) * cos(b), sin(a) * cos(b), sin(b)]; return [cos(a) * R + n[0] * r, sin(a) * R + n[1] * r, n[2] * r, ...n] }) }
  tube(P, r, o, t = 12) { this.set(o); const R = k => typeof r === 'number' ? r : r[0] + (r[1] - r[0]) * k / (P.length - 1); let nx = null; const F = P.map((p, k) => { const d = norm(sub(P[min(k + 1, P.length - 1)], P[max(k - 1, 0)])); if (!nx) nx = norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); nx = norm(sub(nx, d.map(x => x * dot(nx, d)))); return [nx, cross(d, nx)] });
    this.grid(t, P.length - 1, (u, v) => { const k = Math.round(v * (P.length - 1)), a = u * 2 * PI, [n, b] = F[k], q = [0, 1, 2].map(j => n[j] * cos(a) + b[j] * sin(a)); return [P[k][0] + q[0] * R(k), P[k][1] + q[1] * R(k), P[k][2] + q[2] * R(k), ...q] });
    const base = o || {}; for (const [e, k] of [[P[0], 0], [P[P.length - 1], P.length - 1]]) { const m = trs(base.p, base.r, base.s), S = this.S; this.m = mul(m, trs(e)); this.S = S; const rr = R(k); this.grid(t, 8, (u, v) => { const a = u * 2 * PI, b = v * PI, s = sin(b), n = [s * cos(a), cos(b), s * sin(a)]; return [n[0] * rr, n[1] * rr, n[2] * rr, ...n] }) } return this }
  quad(w, h, o, n = 1) { this.set(o); return this.grid(n, n, (u, v) => [(u - .5) * w, (.5 - v) * h, 0, 0, 0, 1]) }
  tex(w, h, o) { this.set(o); const k = this.k; const b = this.v.length / 14; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { this.k = [u, v, 0, k[3], k[4], 0, 6, 0]; this.put((u - .5) * w, (.5 - v) * h, 0, 0, 0, 1) } this.k = k; this.i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); return this }
}
G3.mesh = f => { const b = new Build; f(b); return { v: new Float32Array(b.v), i: new Uint32Array(b.i), n: b.i.length, ver: 0 } };
G3.arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/* ---------- shaders ---------- */
const ph = (1 + 5 ** .5) / 2, ico = [], dod = [];
for (const a of [1, -1]) for (const b of [ph, -ph]) ico.push([0, a, b], [a, b, 0], [b, 0, a]);
for (const a of [1, -1]) for (const b of [1, -1]) { for (const c of [1, -1]) dod.push([a, b, c]); dod.push([0, a / ph, b * ph], [a / ph, b * ph, 0], [b * ph, 0, a / ph]) }
const arr = (n, a) => `const vec3 ${n}[${a.length}]=vec3[](${a.map(v => `vec3(${norm(v).map(x => x.toFixed(4)).join()})`).join()});`;
const VS = `#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aM;layout(location=4) in float aE;
uniform mat4 uM,uV,uS;uniform vec3 uK;out vec3 vW,vN,vO,vC;out vec4 vM,vS;out float vE;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vO=aP;vN=mat3(uM)*(aN/(uK*uK));vC=aC;vM=aM;vE=aE;vS=uS*vec4(w.xyz+normalize(vN)*.02,1.);gl_Position=uV*w;}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vW,vN,vO,vC;in vec4 vM,vS;in float vE;out vec4 O;
uniform vec3 uE,uL,uLc,uSky,uGnd,uSd;uniform vec4 uT;uniform float uTime,uMode,uFade,uTx,uEnv;uniform sampler2DShadow uSh;uniform sampler2D uTex;uniform int uN;uniform vec3 uP[8],uPc[8];
${arr('ICO', ico)}${arr('DOD', dod)}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float bx(vec3 d,vec3 c,vec3 x,vec3 y,vec2 s,float b){float k=dot(d,c);if(k<=.02)return 0.;vec2 q=smoothstep(s+b,s-b,abs(vec2(dot(d,x),dot(d,y))/k));return q.x*q.y;}
vec3 env(vec3 d,float r){vec3 c=mix(uGnd,uSky,smoothstep(-.25-r,.45+r,d.y));float b=.04+r*.9;
 c+=uEnv*2.6*bx(d,normalize(vec3(-.55,.75,.5)),normalize(vec3(.67,0.,.74)),normalize(vec3(.555,.66,-.5)),vec2(.42,.3),b)/(1.+r*1.5);
 c+=uEnv*1.5*bx(d,normalize(vec3(.95,.25,.35)),normalize(vec3(-.35,0.,.95)),vec3(0,1,0),vec2(.13,.85),b)/(1.+r*1.5);return c;}
float shade(){vec3 p=vS.xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;float s=0.;float t=uTx;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(uSh,vec3(p.xy+vec2(x,y)*t,p.z-.0016));return s/9.;}
void main(){
 if(uMode>1.5){float r=length(vO.xy)*2.;float a=pow(max(0.,1.-r),2.4);O=vec4(uT.rgb*a*uT.a,0.);return;}
 float sh=shade();
 if(uMode>.5){float f=1.-smoothstep(uFade*.45,uFade,length(vW.xz));float a=(1.-sh)*uSd.x*f;O=vec4(uGnd*.12*a,a);return;}
 vec3 N=normalize(vN),V=normalize(uE-vW);float g=vM.x,em=vM.y,k=vM.w;vec3 A=mix(vC,uT.rgb,vM.z);float alpha=1.;
 if(k>.5&&k<1.5){vec3 d=normalize(vO);float a=0.,b=0.;float w=0.;for(int i=0;i<12;i++){float q=dot(d,ICO[i])/.9393;if(q>a){b=a;a=q;w=1.;}else b=max(b,q);}for(int i=0;i<20;i++){float q=dot(d,DOD[i])/.9149;if(q>a){b=a;a=q;w=0.;}else b=max(b,q);}float e=smoothstep(.006,.016,a-b);A=mix(vec3(.05),mix(vec3(.93),vec3(.012),w),e);N=normalize(N+d*0.-(1.-e)*.15*cross(N,vec3(.3,.8,.5)));}
 else if(k>1.5&&k<2.5){A*=.9+.2*ns(vW.xz*46.)*ns(vW.zx*19.);}
 else if(k>2.5&&k<3.5){vec2 q=vO.xy*5.2;vec2 w=fwidth(q);vec2 l=abs(fract(q)-.5);vec2 s=smoothstep(.5-.055-w,.5-.02-w*.2,l);alpha=max(s.x,s.y)*.8;}
 else if(k>3.5&&k<4.5){float s=step(.5,fract(vW.z*.16));A*=(s*.16+.88)*(.82+.36*ns(vW.xz*vec2(26.,9.)));}
 else if(k>4.5&&k<5.5){vec2 q=vW.xz;float t=uTime;N=normalize(N+vec3(sin(q.x*3.+t*1.7)+sin(q.y*5.-t*1.3+q.x),0.,cos(q.y*4.+t*1.5)+sin(q.x*4.4-t))*.055);A*=.92+.22*smoothstep(.62,.9,ns(q*2.6+t*.5));}
 else if(k>5.5&&k<6.5){vec4 x=texture(uTex,vC.xy);A=pow(x.rgb,vec3(2.2));alpha=x.a;if(alpha<.02)discard;}
 else if(k>6.5&&k<7.5){float n=ns(vec2(vO.x*1.6,vO.y*9.+vO.z*13.));A*=.74+.42*n+.1*sin(n*24.);}
 else if(k>7.5&&k<8.5){vec2 q=floor(vO.xz*2.4+.001);A=mix(A,vec3(.95),mod(q.x+q.y,2.));}
 float m=vE,r=1.-g,nl=max(0.,dot(N,uL)),nv=max(.001,dot(N,V));vec3 H=normalize(uL+V);float nh=max(0.,dot(N,H)),al=max(.03,r*r),a2=al*al;float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));
 vec3 F0=mix(vec3(.045),A,m),F=F0+(max(vec3(g),F0)-F0)*pow(1.-nv,5.);
 vec3 amb=mix(uGnd,uSky,N.y*.5+.5);float ao=.62+.38*smoothstep(-.1,1.1,vW.y);
 vec3 c=A*(1.-m)*(amb*ao+uLc*nl*sh);c+=env(reflect(-V,N),r)*F*(.35+.65*g)*ao;c+=uLc*F*min(D,14.)*nl*sh*.22;
 for(int i=0;i<uN;i++){vec3 l=uP[i]-vW;float d=dot(l,l);c+=A*uPc[i]*max(0.,dot(N,normalize(l))*.8+.2)/(1.+d*2.2);}
 c+=A*em+A*uT.a;c=mix(c,.72+.28*(1.-exp((.72-c)/.28)),step(.72,c));
 O=vec4(pow(max(c,0.),vec3(.4545))*alpha,alpha);}`;
const VS2 = `#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uM,uS;void main(){gl_Position=uS*uM*vec4(aP,1.);}`;
const FS2 = `#version 300 es
precision lowp float;void main(){}`;

/* ---------- one clock for every canvas on the page ---------- */
const live = new Set; let raf = 0, last = 0;
const tick = now => { const dt = min(.05, (now - last) / 1000); last = now; raf = 0; for (const v of live) if (v.on) { if (small && v.lazy && !v.skip) { v.skip = 1; v.late = dt; continue } v.render(dt + (v.skip ? v.late : 0), now, v.skip); v.skip = 0 } run() };
const run = () => { if (raf || document.hidden) return; for (const v of live) if (v.on) { raf = requestAnimationFrame(tick); return } };
document.addEventListener('visibilitychange', () => { last = performance.now(); run() });
const quad = G3.mesh(b => b.quad(1, 1)), floor = G3.mesh(b => b.quad(80, 80, { r: [-PI / 2, 0, 0] }));
const small = matchMedia('(max-width:700px),(pointer:coarse)').matches;
const pointer = G3.pointer = { x: 0, y: 0 }; addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1 }, { passive: true });

G3.ok = (() => { try { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return false; c.getExtension('WEBGL_lose_context')?.loseContext(); return true } catch { return false } })();

/* o: fov, eye, at, sun, sunColor, sky, ground, span (shadow area), centre, shadow strength, fade, sway, frame(dt,t,view) */
G3.view = (cv, o) => {
  const V = { o, on: false, w: 1, h: 1, t: 0, lights: [], sx: 0, sy: 0, eye: o.eye, at: o.at, env: 1 };
  const gl = G3.ok && cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) { cv.classList.add('no3d'); return Object.assign(V, { draw() { }, glow() { }, ray: () => ({ o: [0, 9, 9], d: [0, -1, -1] }), project: () => [0, 0, 1], destroy() { }, render() { }, plane: () => [0, 0, 0] }) }
  cv.addEventListener('webglcontextlost', e => { if (V.dead) return; e.preventDefault(); V.on = false; V.dead = 1; live.delete(V); document.dispatchEvent(new CustomEvent('g3lost', { detail: cv })) });
  const prog = (a, b) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); p['s' + t] = q } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER]), gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER])); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n) } return { p, u } };
  const A = prog(VS, FS), S = prog(VS2, FS2), SZ = small ? 1024 : 2048;
  const sh = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sh); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const up = new Map, tx = new Map;
  const vao = m => { let e = up.get(m); if (!e) { e = { a: gl.createVertexArray(), b: gl.createBuffer(), i: gl.createBuffer(), ver: -1 }; up.set(m, e); gl.bindVertexArray(e.a); gl.bindBuffer(gl.ARRAY_BUFFER, e.b); let f = 0;[3, 3, 3, 4, 1].forEach((n, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 56, f); f += n * 4 }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW) }
    gl.bindVertexArray(e.a); if (e.ver !== m.ver) { e.ver = m.ver; gl.bindBuffer(gl.ARRAY_BUFFER, e.b); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.DYNAMIC_DRAW) } };
  const tex = c => { let e = tx.get(c); if (!e) { e = { t: gl.createTexture(), v: -1 }; tx.set(c, e) } gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.t); const v = c.ver || 0; if (e.v !== v) { e.v = v; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8) } };
  const pool = []; let q = 0; const NT = [0, 0, 0, 0];
  const item = () => pool[q] || (pool[q] = { m: new Float32Array(16), k: [1, 1, 1] });
  V.draw = (mesh, p, r, s = 1, x) => { const e = item(); q++; if (x?.m) mul(x.m, trs(p, r, s), e.m); else trs(p, r, s, e.m); e.k = typeof s === 'number' ? [1, 1, 1] : s; e.mesh = mesh; e.t = x?.tint ? [...x.tint, x.em || 0] : x?.em ? [0, 0, 0, x.em] : NT; e.tex = x?.tex; e.bl = x?.blend ? 1 : 0; e.ns = x?.noShadow };
  V.glow = (p, size, c, a = 1) => { const e = item(); q++; const b = V.cam; e.m.set([b.x[0] * size, b.x[1] * size, b.x[2] * size, 0, b.y[0] * size, b.y[1] * size, b.y[2] * size, 0, b.z[0], b.z[1], b.z[2], 0, ...p, 1]); e.k = [1, 1, 1]; e.mesh = quad; e.t = [...c, a]; e.bl = 2; e.tex = null; e.ns = 1 };
  let scale = 1, acc = 0, n = 0, best = 1;
  const size = () => { const d = min(devicePixelRatio || 1, small ? 1.75 : 2) * scale, w = max(1, Math.round(cv.clientWidth * d)), h = max(1, Math.round(cv.clientHeight * d)); V.w = cv.clientWidth || 1; V.h = cv.clientHeight || 1; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } };
  const P = new Float32Array(16), VP = V.vp = new Float32Array(16), LP = new Float32Array(16);
  const camera = () => { const e = [...V.eye]; if (o.sway) { e[0] += V.sx * o.sway; e[1] -= V.sy * o.sway * .5 } V.e = e; V.cam = look(e, V.at); const f = 1 / tan((V.fov || o.fov || 30) * PI / 360), a = V.w / V.h, N = .5, F = 120; P.fill(0); P[0] = f / a; P[5] = f; P[10] = (F + N) / (N - F); P[11] = -1; P[14] = 2 * F * N / (N - F); V.f = f; V.a = a; mul(P, V.cam.m, VP) };
  V.render = (dt, now, half) => {
    if (dt > 0 && !half) { acc += dt; n++; if (n >= 45) { const avg = acc / n; best = min(best, avg); const slow = avg > 1 / 57, floorS = slow ? .55 : min(1, 1.25 / (devicePixelRatio || 1)); if (avg > best * 1.4 && scale > floorS || slow && scale > .55) { scale = max(floorS, scale * .84); size() } acc = n = 0 } }
    const calm = window.TM?.calm(); if (!calm) V.t += dt; const k = 1 - Math.exp(-dt * 5); V.sx += ((calm ? 0 : pointer.x) - V.sx) * k; V.sy += ((calm ? 0 : pointer.y) - V.sy) * k;
    camera(); q = 0; o.frame(dt, V.t, V); camera();
    const sun = norm(V.sun || o.sun || [-.5, 1, .55]), c = V.centre || o.centre || [0, 0, 0], sp = V.span || o.span || 8, L = look([c[0] + sun[0] * 30, c[1] + sun[1] * 30, c[2] + sun[2] * 30], c), Z = new Float32Array(16); Z[0] = Z[5] = 1 / sp; Z[10] = -1 / 30; Z[14] = -1; Z[15] = 1; mul(Z, L.m, LP);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(S.p); gl.uniformMatrix4fv(S.u.uS, false, LP);
    for (let i = 0; i < q; i++) { const e = pool[i]; if (e.bl || e.ns) continue; vao(e.mesh); gl.uniformMatrix4fv(S.u.uM, false, e.m); gl.drawElements(gl.TRIANGLES, e.mesh.n, gl.UNSIGNED_INT, 0) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(A.p); const u = A.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sh); gl.uniform1i(u.uSh, 0); gl.uniform1i(u.uTex, 1);
    gl.uniformMatrix4fv(u.uV, false, VP); gl.uniformMatrix4fv(u.uS, false, LP); gl.uniform3fv(u.uE, V.e); gl.uniform3fv(u.uL, sun); gl.uniform3fv(u.uLc, V.sunColor || o.sunColor || [1.05, 1, .92]); gl.uniform3fv(u.uSky, V.sky || o.sky || [.62, .64, .7]); gl.uniform3fv(u.uGnd, V.ground || o.ground || [.3, .3, .32]); gl.uniform3f(u.uSd, V.shadow ?? o.shadow ?? .5, 0, 0); gl.uniform1f(u.uTime, V.t); gl.uniform1f(u.uTx, 1.5 / SZ); gl.uniform1f(u.uFade, o.fade || 20); gl.uniform1f(u.uEnv, V.env);
    const l = V.lights; gl.uniform1i(u.uN, l.length); if (l.length) { gl.uniform3fv(u.uP, l.flatMap(x => x.slice(0, 3))); gl.uniform3fv(u.uPc, l.flatMap(x => x.slice(3, 6))) }
    const go = e => { vao(e.mesh); if (e.tex) tex(e.tex); gl.uniformMatrix4fv(u.uM, false, e.m); gl.uniform3fv(u.uK, e.k); gl.uniform4fv(u.uT, e.t); gl.drawElements(gl.TRIANGLES, e.mesh.n, gl.UNSIGNED_INT, 0) };
    if (o.floor !== false) { gl.uniform1f(u.uMode, 1); gl.depthMask(false); go({ mesh: floor, m: trs([0, o.floorY || 0, 0]), k: [1, 1, 1], t: NT }); gl.depthMask(true) }
    gl.uniform1f(u.uMode, 0); for (let i = 0; i < q; i++) if (!pool[i].bl) go(pool[i]);
    gl.depthMask(false); for (let i = 0; i < q; i++) if (pool[i].bl === 1) go(pool[i]); gl.uniform1f(u.uMode, 2); for (let i = 0; i < q; i++) if (pool[i].bl === 2) go(pool[i]); gl.depthMask(true);
    if (!V.ready) { V.ready = 1; cv.classList.add('in3') }
  };
  V.ray = (x, y) => { const r = cv.getBoundingClientRect(), nx = ((x - r.left) / r.width * 2 - 1) * V.a / V.f, ny = (1 - (y - r.top) / r.height * 2) / V.f, c = V.cam; return { o: V.e, d: norm([0, 1, 2].map(k => c.x[k] * nx + c.y[k] * ny - c.z[k])) } };
  V.plane = (r, ax, v) => { const t = (v - r.o[ax]) / r.d[ax]; return t > 0 ? r.o.map((x, k) => x + r.d[k] * t) : null };
  V.project = p => { const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; return [((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w + 1) / 2 * V.w, (1 - (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w) / 2 * V.h, w] };
  V.size = size; size(); camera();
  o.resize?.(V); const ro = new ResizeObserver(() => { size(); o.resize?.(V) }); ro.observe(cv);
  const io = new IntersectionObserver(a => { const on = a[a.length - 1].isIntersecting; if (on && !V.on) last = performance.now(); V.on = on; run() }, { rootMargin: '80px' }); if (!o.manual) { io.observe(cv); live.add(V) }
  V.destroy = () => { V.dead = 1; V.on = false; live.delete(V); ro.disconnect(); io.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext() };
  return V;
};
/* place the camera so that w by h units around `at` fit the canvas, whatever its shape */
G3.fit = (V, dir, at, w, h) => { const t = tan((V.o.fov || 30) * PI / 360), a = V.w / V.h, d = max(w / 2 / (t * a), h / 2 / t) + 1, n = norm(dir); V.at = at; V.eye = at.map((x, i) => x + n[i] * d) };
/* the sky and bounce light that match a page colour, so objects sit in the page */
G3.mood = hex => { const c = lin(hex); return { sky: c.map(x => .5 + x * .24), ground: c.map(x => .1 + x * .5) } };
G3.hitSphere = (r, c, R) => { const m = sub(r.o, c), b = dot(m, r.d), d = b * b - dot(m, m) + R * R; return d < 0 ? 0 : -b - d ** .5 };
}
