// Scene 1: a block of Aswan granite. A few scratches show that someone is inside; the visitor's hand uncovers the rest.
// Once most of him is out, or the visitor scrolls on, the stone falls away by itself.
import { context, program, texture, bind, fit, whileVisible, progress, still, image, NOISE } from './gl.js';

const HEAD = 'precision highp float;varying vec2 v;uniform float A;' + NOISE;
// The rock is computed once per size, then only lit per frame.
const BAKE_HEIGHT = HEAD + `
vec2 pk(float x){x=clamp(x,0.,.9999)*255.;return vec2(floor(x)/255.,fract(x));}
void main(){vec2 q=v*vec2(A,1.);
float r=.62+f(q*5.)*.30+f(q*26.)*.05;
float t=abs(fract((q.x*.8+q.y)*46.+n(q*9.)*1.6)-.5)*.035+f(q*60.)*.018;
gl_FragColor=vec4(pk(r),pk(t*8.));}`;
const BAKE_COLOUR = HEAD + `
void main(){vec2 q=v*vec2(A,1.)*(A<1.?1.5:1.);float a=n(q*190.)*.7+n(q*83.+9.)*.3,b=n(q*170.+31.),d=n(q*230.+77.)*.75+n(q*110.+5.)*.25,o=f(q*3.);
vec3 C=mix(vec3(.70,.43,.38),vec3(.80,.56,.49),o);
C=mix(C,vec3(.80,.77,.75),smoothstep(.54,.74,a)*.42);
C=mix(C,vec3(.60,.30,.27),smoothstep(.60,.84,b)*.42);
C=mix(C,vec3(.13,.12,.15),smoothstep(.60,.80,d)*.5);
gl_FragColor=vec4(C,f(q*22.));}`;
const LIGHT = `precision highp float;varying vec2 v;uniform float A;uniform sampler2D T,M,H,C;uniform vec2 L,S;
float ht(vec2 u){vec4 x=texture2D(H,u);float k=smoothstep(.25,.75,texture2D(M,u).r+(texture2D(C,u).a-.5)*.5),b=texture2D(T,u).r;
float r=x.r+x.g/255.,t=(x.b+x.a/255.)/8.;return mix(r,.06+b*.62+t*(1.-b*.7),k);}
void main(){vec2 e=1./S;float z=ht(v),g=S.y/576.;
vec3 N=normalize(vec3((ht(v-vec2(e.x,0))-ht(v+vec2(e.x,0)))*9.*g,(ht(v-vec2(0,e.y))-ht(v+vec2(0,e.y)))*9.*g,1.));
vec3 c=texture2D(C,v).rgb;float k=smoothstep(.4,.6,texture2D(M,v).r),b=texture2D(T,v).r;
c=mix(c,c*vec3(.50,.47,.50),k*(1.-b));c=mix(c,mix(c,vec3(.93,.72,.65),.55),k*b);
vec2 a=vec2(A,1.);vec3 P=vec3(L*a,.5)-vec3(v*a,z*.12);float D=length(P);P/=D;
float l=max(dot(N,P),0.),s=pow(max(dot(N,normalize(P+vec3(0,0,1))),0.),40.)*.35,F=1./(1.+D*D*.75),o=0.;
for(int i=1;i<7;i++)o=max(o,ht(v+P.xy/a*float(i)*.006)-z-float(i)*.055);
vec3 K=c*(vec3(.17,.18,.25)*(.6+z*.6)+vec3(1.35,1.24,1.12)*l*F*(1.-clamp(o*2.2,0.,.75)))+s*F;
gl_FragColor=vec4(pow(K,vec3(.86)),1.);}`;

const HINT_WIDE = [[.93, .17, .68, .43], [.84, .56, .72, .61], [.54, .60, .41, .73]], HINT_TALL = [[.86, .16, .20, .27], [.80, .50, .62, .57]];

export async function stone(section, canvas) {
  const gl = context(canvas);
  if (!gl) { section.classList.add('flat'); return; }
  await Promise.race([document.fonts.load('700 200px "Reem Kufi"', 'مختار'), new Promise(r => setTimeout(r, 2500))]);

  const medal = await image('img/medal.webp').catch(() => null);
  const bakeH = program(gl, BAKE_HEIGHT), bakeC = program(gl, BAKE_COLOUR), light = program(gl, LIGHT);
  const text = document.createElement('canvas'), mask = document.createElement('canvas');
  const t = text.getContext('2d'), m = mask.getContext('2d');
  const texT = texture(gl), texM = texture(gl), texH = texture(gl, null, gl.NEAREST), texC = texture(gl, null, gl.NEAREST);
  const fb = gl.createFramebuffer();
  let W = 0, H = 0, dirty = true, swept = 0, hinted = 0, finish = 0, art = null, ratio = 0;

  const upload = (tex, c) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  function bake(p, tex) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    p.use(); p.set({ A: canvas.width / canvas.height }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function letter() {
    t.fillStyle = '#000'; t.fillRect(0, 0, W, H);
    t.textAlign = 'center'; t.textBaseline = 'alphabetic'; t.direction = 'rtl';
    const lines = ['محمود', 'مختار'], tall = W < H, cx = W * (tall ? .5 : .31), room = W * (tall ? .84 : .54);
    let size = H;
    const wide = () => Math.max(...lines.map(l => t.measureText(l).width));
    do { size *= .96; t.font = `700 ${size}px "Reem Kufi", sans-serif`; } while (wide() > room || size * 2 > H * (tall ? .46 : .98));
    if (medal) { const h = H * (tall ? .33 : .74), w = h * medal.width / medal.height; t.drawImage(medal, tall ? (W - w) / 2 : W * .80 - w / 2, H * (tall ? .10 : .07), w, h); }
    // Edge softness comes from stacked strokes, so every browser gives the same bevel.
    const soft = size / 70; t.lineJoin = 'round';
    lines.forEach((l, i) => {
      const b = t.measureText(l), mid = H * (tall ? .53 + i * .2 : .27 + i * .37), y = mid + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2;
      for (let k = 6; k >= 0; k--) {
        const g = Math.round(255 * (1 - k / 7)); t.strokeStyle = t.fillStyle = `rgb(${g},${g},${g})`;
        t.lineWidth = Math.max(.01, k * soft * .55); if (k) t.strokeText(l, cx, y); else t.fillText(l, cx, y);
      }
    });
    upload(texT, text);
  }
  function chip(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = Math.random() * 6.3, d = Math.random() * r * .8, cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
      m.fillStyle = 'rgba(255,255,255,.55)'; m.beginPath();
      for (let i = 0; i < 7; i++) { const q = i / 7 * 6.283, R = r * (.45 + Math.random() * .6); m.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); }
      m.fill();
    }
    dirty = true;
  }
  // The opening scratches: about a third of the picture, enough to make you want the rest.
  function hint(to) {
    const path = W < H ? HINT_TALL : HINT_WIDE, n = path.length * 14;
    while (hinted < to * n) {
      const [x0, y0, x1, y1] = path[Math.floor(hinted / 14)], k = hinted % 14 / 13; hinted++;
      chip(W * (x0 + (x1 - x0) * k), H * (y0 + (y1 - y0) * k), Math.min(W, H) * (W < H ? .078 : .062));
    }
  }
  // How much of his face and name is out of the stone, from 0 to 1.
  function shown() {
    const w = 128, h = Math.round(128 * H / W), read = c => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.drawImage(c, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    art ||= read(text); const m = read(mask); let a = 0, b = 0;
    for (let i = 0; i < m.length; i += 4) if (art[i] > 40) { a++; if (m[i] > 110) b++; }
    return b / (a || 1);
  }
  // Works from right to left, the way the name is written.
  function sweep(to) {
    const n = 150, step = 1 / n;
    while (swept < to) {
      swept = Math.min(1, swept + step);
      const rows = W < H ? 5 : 3;
      for (let i = 0; i < rows; i++) chip(W * (.96 - .92 * swept), H * ((i + .5) / rows * .72 + .12 + (Math.random() - .5) * .16), H * .115);
    }
  }
  function size() {
    if (!fit(canvas, gl)) return;
    const a = canvas.width / canvas.height;
    if (Math.abs(a - ratio) > ratio * .12) {
      ratio = a; W = a > 1 ? 1024 : Math.round(1024 * a); H = a > 1 ? Math.round(1024 / a) : 1024;
      for (const c of [text, mask]) { c.width = W; c.height = H; }
      m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
      const s = swept, o = hinted ? 1 : 0; swept = hinted = 0; art = null; if (o) hint(1); sweep(s); letter();
    }
    bake(bakeH, texH); bake(bakeC, texC); gl.viewport(0, 0, canvas.width, canvas.height); dirty = true;
  }

  const lamp = [.78, .78], aim = [.78, .78];
  let last = null, touched = false, seen = 0, first = 0;
  function move(e, cut) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    aim[0] = x; aim[1] = 1 - y; touched = true;
    if (!cut) { last = null; return; }
    section.classList.add('begun');
    const n = last ? Math.max(1, Math.ceil(Math.hypot((x - last[0]) * W, (y - last[1]) * H) / 22)) : 1, a = last || [x, y];
    for (let i = 1; i <= n; i++) chip((a[0] + (x - a[0]) * i / n) * W, (a[1] + (y - a[1]) * i / n) * H, Math.min(W, H) * .085);
    last = [x, y];
  }
  canvas.addEventListener('pointerleave', () => { last = null; });
  canvas.addEventListener('pointerdown', e => { last = null; move(e, true); });
  canvas.addEventListener('pointermove', e => { move(e, e.buttons === 1 || e.pointerType === 'mouse' && hinted > 1); if (e.pointerType === 'mouse' && !(++seen % 40)) { const l = last; check(); last = l; } });
  addEventListener('pointerup', check);
  function check() { last = null; if (section.classList.contains('begun') && !finish && shown() > .72) finish = 1; }
  section.shown = shown;
  addEventListener('resize', size);
  size(); if (still) hint(1);

  whileVisible(canvas, now => {
    first ||= now;
    const p = progress(section);
    if (!still) hint(Math.min(1, Math.max(0, now - first - 500) / 2600));
    if (finish) finish = Math.min(2, finish + .012);
    sweep(Math.max(0, finish - 1, Math.min(1, (p - .45) * 2.4)));
    if (!touched || p > .4) { aim[0] = swept ? .96 - .9 * swept : .74; aim[1] = .8; }
    for (const i of [0, 1]) lamp[i] += (aim[i] - lamp[i]) * (still ? 1 : .1);
    section.classList.toggle('done', swept >= 1);
    if (dirty) { upload(texM, mask); dirty = false; }
    bind(gl, [texT, texM, texH, texC]); light.use(); light.tex(['T', 'M', 'H', 'C']);
    light.set({ A: canvas.width / canvas.height, L: lamp, S: [canvas.width, canvas.height] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  section.classList.add('ready');
}
