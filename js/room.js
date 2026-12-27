// Scene 3: a dark room and one lamp. The pointer holds the lamp.
import { context, program, texture, bind, fit, whileVisible, progress, still, image, softShape, NOISE } from './gl.js';
import { works } from './works.js';

const FRAG = 'precision highp float;varying vec2 v;uniform sampler2D I,N,D;uniform float A,on,gain,shine,fade,z,lift;uniform vec4 B;uniform vec2 P,L,O;' + NOISE + `
float shape(vec2 u){vec2 q=(u-B.xy)/B.zw;q=(q+P)/(1.+2.*P);return (q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:texture2D(D,q).r;}
void main(){vec2 a=vec2(A,1.),p=(v-O)/z+O;
vec2 lp=(L-O)/z+O;
vec3 R=vec3(lp*a,.42);vec2 q=p*a;
// Wall: plaster, falling light, and the figure's shadow thrown away from the lamp.
float wd=distance(q,lp*a);float g=1./(1.+wd*wd*9.);
vec2 c=B.xy+B.zw*vec2(.5,.45);vec2 off=(c-lp)*.16;
float s=shape(p-off)*.9;
vec3 wall=vec3(.36,.25,.20)*(.75+.35*f(q*3.)+.10*n(q*260.));
vec3 k=wall*g*(1.-s*.85)*.95+vec3(.030,.022,.024);
vec2 u=(p-B.xy)/B.zw;
if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 t=texture2D(I,u);vec3 m=normalize(texture2D(N,u).rgb*2.-1.);
vec3 V=R-vec3(q,.10);float d=length(V);V/=d;float l=max(dot(m,V)*.8+.2,0.),F=1./(1.+d*d*2.0);
float hs=pow(max(dot(m,normalize(V+vec3(0,0,1))),0.),28.);
vec3 w=pow(t.rgb,vec3(lift))*gain*(vec3(.075,.08,.11)+vec3(3.5,3.05,2.5)*l*l*F)+vec3(1.,.86,.68)*hs*shine*F*.16*(.3+1.4*dot(t.rgb,vec3(.33)));
w=1.-exp(-w*1.25);
float al=t.a*mix(1.,smoothstep(0.,.30,u.y),fade);k=mix(k,w,al);}
k*=on;
gl_FragColor=vec4(pow(k,vec3(.90)),1.);}`;

export async function room(section, canvas, changed) {
  const gl = context(canvas), ready = new Map();
  let now = -1, want = 0, lit = 0, zoom = 1, zoomTo = 1;
  const lamp = [.3, .75], aim = [.3, .75], origin = [.5, .5]; let held = 0;
  const prog = gl && program(gl, FRAG);
  if (!gl) section.classList.add('flat');

  async function load(i) {
    const w = works[i]; if (!gl || !w || ready.has(i)) return;
    ready.set(i, null);
    const [a, b] = await Promise.all([image(`img/${w.id}.webp`), image(`img/${w.id}-n.webp`)]), s = softShape(a, 9);
    ready.set(i, { r: a.width / a.height, s, tex: [texture(gl, a), texture(gl, b), texture(gl, s.canvas)] });
  }
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
  canvas.addEventListener('pointermove', e => { [aim[0], aim[1]] = at(e); held = performance.now(); });
  canvas.addEventListener('pointerdown', e => { [aim[0], aim[1]] = at(e); held = performance.now(); });
  const setZoom = (on, o) => { zoomTo = on ? 2.3 : 1; if (o) [origin[0], origin[1]] = o; section.classList.toggle('near', on); };
  canvas.addEventListener('click', e => setZoom(zoomTo === 1, at(e)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setZoom(false); });

  whileVisible(canvas, time => {
    const i = Math.min(works.length - 1, Math.floor(progress(section) * works.length * .9999));
    if (i !== want) { want = i; setZoom(false); }
    if (now !== want) { lit += (0 - lit) * .22; if (lit < .03 || still) { now = want; lit = 0; changed(now); load(now); load(now + 1); load(now - 1); } }
    else if (ready.get(now)) lit += (1 - lit) * (still ? 1 : .07);
    if (!gl) return;
    if (!still && time - held > 4000) { aim[0] = .5 + Math.cos(time / 2600) * .24; aim[1] = .66 + Math.sin(time / 1900) * .14; }
    for (const k of [0, 1]) lamp[k] += (aim[k] - lamp[k]) * (still ? 1 : .09);
    zoom += (zoomTo - zoom) * (still ? 1 : .09);
    fit(canvas, gl, 1.5, 1920);
    const x = ready.get(now); if (!x) { gl.clearColor(.03, .022, .024, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    const w = works[now], A = canvas.width / canvas.height, tall = A < 1;
    const cap = tall ? .56 : .82, floor = tall ? .36 : (w.fade ? 0 : .08);
    let h = cap, wd = h * x.r / A, lim = tall ? .86 : .38; if (wd > lim) { wd = lim; h = wd * A / x.r; }
    prog.use(); bind(gl, x.tex); prog.tex(['I', 'N', 'D']);
    prog.set({ A, on: lit, gain: w.gain, shine: w.shine, fade: w.fade || 0, lift: w.lift || 1, z: zoom, B: [.5 - wd / 2, floor, wd, h], P: [x.s.px, x.s.py], L: lamp, O: origin });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  return {
    go(i) {
      const r = section.getBoundingClientRect(), top = scrollY + r.top, run = r.height - innerHeight;
      scrollTo({ top: top + run * (Math.max(0, Math.min(works.length - 1, i)) + .5) / works.length, behavior: 'instant' });
    },
    step(d) { this.go(want + d); },
  };
}
