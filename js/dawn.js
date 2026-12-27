// Egypt's Awakening. 6,500 lights, one for each pound the public gave, rise out of the crowd
// and take the shape of the statue. Then the sun comes up behind her and the lights become granite.
import { level } from './sound.js';
import { context, program, texture, bind, fit, whileVisible, progress, still, image, softShape, split, captions, ramp, clamp, NOISE } from './gl.js';

const FRAG = 'precision highp float;varying vec2 v;uniform sampler2D I,D;uniform float A,t,d,q,g0;uniform vec4 B;uniform vec2 P,S;' + NOISE + `
float shape(vec2 u){vec2 k=(u-B.xy)/B.zw;k=(k+P)/(1.+2.*P);return (k.x<0.||k.y<0.||k.x>1.||k.y>1.)?0.:texture2D(D,k).r;}
void main(){vec2 a=vec2(A,1.),p=v*a,s=S*a;float r=distance(p,s);
vec3 night=mix(vec3(.030,.060,.150),vec3(.012,.022,.070),v.y);
vec3 dawn=mix(vec3(.93,.60,.46),vec3(.30,.42,.66),smoothstep(.05,.95,v.y));
float c=f(vec2(p.x*1.5+t*.012,p.y*5.));
dawn=mix(dawn,vec3(1.,.80,.66),smoothstep(.50,.78,c)*.45*(1.-v.y*.6));
vec3 k=mix(night,dawn,d);
float st=h(floor(p*230.));k+=step(.9975,st)*(.35+.3*sin(t*1.5+st*900.))*(1.-d)*smoothstep(.3,.6,v.y);
k+=vec3(1.,.62,.38)*exp(-r*r*7.)*.55*q+vec3(1.,.80,.60)*exp(-r*r*42.)*.6*q;
// Light spilling past her: march toward the sun and count what stands in the way.
float o=0.;vec2 g=(S-v)/26.;vec2 u=v;for(int i=0;i<26;i++){u+=g;o+=shape(u);}
o=clamp(o/26.*1.7,0.,1.);k=mix(k,k*vec3(.62,.60,.72),o*q*.75*smoothstep(1.1,.1,r));
k=mix(k,vec3(1.,.96,.86),smoothstep(.128,.120,r)*q);
k*=mix(1.,.55+.45*smoothstep(-.02,.16,v.y),1.-d*.4);
vec2 e=(v-B.xy)/B.zw;
if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){vec4 x=texture2D(I,e);if(B.y>.05)x.a*=smoothstep(0.,.10,e.y);float l=dot(x.rgb,vec3(.33));
vec3 w=mix(vec3(.020,.035,.090)+x.rgb*vec3(.05,.07,.14),x.rgb*vec3(1.12,.90,.78)+vec3(.03,.005,.0),smoothstep(.15,1.,d));
float rim=clamp(1.-shape(v)*1.15,0.,1.);w+=vec3(1.,.66,.42)*rim*q*.55*smoothstep(.75,.0,r);
k=mix(k,w,x.a*max(g0,smoothstep(0.,.2,d)));}
gl_FragColor=vec4(k,1.);}`;

const PV = `attribute vec4 h;attribute vec4 r;uniform float k,t,A,px,fade;uniform vec4 B;varying float a;
void main(){float g=smoothstep(r.z*.62,r.z*.62+.38,k);vec2 home=B.xy+h.xy*B.zw;
vec2 from=vec2(r.x*1.1-.05+sin(t*.25+r.w*40.)*.006,.015+r.y*r.y*.17);
float arc=g*(1.-g);vec2 p=mix(from,home,g)+vec2(sin(r.w*50.+g*5.)*.16,.10+r.w*.12)*arc;
gl_Position=vec4(p*2.-1.,0.,1.);
float tw=.70+.30*sin(t*(1.2+r.w*2.)+r.w*90.);a=fade*mix(.28+.5*r.w,.60+.75*h.z,g)*tw;
gl_PointSize=px*mix(1.6+2.4*(1.-r.y),2.1+1.7*h.z,g);}`;
const PF = `precision mediump float;varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;
gl_FragColor=vec4(vec3(1.,.86,.62)*a*(1.-r*.75),1.);}`;

export async function dawn(section, canvas) {
  const say = captions(section), rise = [...section.querySelectorAll('.rise')].flatMap(l => split(l).map(el => ({ el, at: Math.random() * .5, x: Math.random() - .5 })));
  const sum = [...section.querySelectorAll('.sum')], gl = context(canvas);
  let img, back, dots, tex, soft, n = 0, buf = [];
  if (gl) {
    const [i, data] = await Promise.all([image('img/nahdaside.webp'), fetch('img/dots.json').then(r => r.json())]);
    img = i; soft = softShape(img, 5); back = program(gl, FRAG); dots = program(gl, PF, PV); tex = [texture(gl, img), texture(gl, soft.canvas)];
    n = data.d.length / 3; const H = new Float32Array(n * 4), R = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) {
      H.set([data.d[k * 3] / 1e4, 1 - data.d[k * 3 + 1] / 1e4, data.d[k * 3 + 2] / 99, 0], k * 4);
      R.set([Math.random(), Math.random(), k / n, Math.random()], k * 4);
    }
    buf = [H, R].map(x => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, x, gl.STATIC_DRAW); return b; });
  } else section.classList.add('flat');
  const quad = gl && gl.createBuffer();
  if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); }
  const fmt = [new Intl.NumberFormat('ar-EG', { useGrouping: false }), new Intl.NumberFormat('en')];
  let q = 0;

  whileVisible(canvas, now => {
    q += (progress(section) - q) * (still ? 1 : .12);
    const p = q, up = ramp(p, .12, .56), sun = ramp(p, .60, .84), away = ramp(p, .10, .2);
    say(p); level('pad', .15 + up * .5 + sun * .35);
    for (const w of rise) {
      const e = clamp((away * 1.5 - w.at) / .9) ** 2;
      w.el.style.opacity = 1 - e; w.el.style.transform = still ? '' : `translate(${w.x * e * 14}vw,${-e * 46}vh) scale(${1 - e * .5})`;
    }
    const total = Math.round(up * 650) * 10; sum.forEach((s, i) => { const x = fmt[i].format(total); if (s.textContent !== x) s.textContent = x; });
    if (!gl) return;
    fit(canvas, gl, 1.5, 1920);
    const A = canvas.width / canvas.height, r = img.width / img.height, tall = A < 1;
    let h = tall ? .5 : .86, wd = h * r / A; if (wd > (tall ? 1.12 : .74)) { wd = tall ? 1.12 : .74; h = wd * A / r; }
    const B = [.5 - wd / 2 + (tall ? 0 : document.documentElement.dir === 'rtl' ? -.075 : .075), tall ? .30 : -.015, wd, h], time = still ? 3 : now / 1000 % 3600;
    const attr = (b, a, c) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c, gl.FLOAT, false, 0, 0); };
    gl.disable(gl.BLEND); attr(quad, 0, 2); gl.disableVertexAttribArray(1);
    back.use(); bind(gl, tex); back.tex(['I', 'D']);
    back.set({ A, t: time, d: ramp(p, .58, .86), q: sun, g0: up, B, P: [soft.px, soft.py], S: [B[0] + wd * .455, B[1] + h * (.42 + .44 * sun)] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const glow = 1 - ramp(p, .66, .80);
    if (glow > .01) {
      dots.use(); const a = gl.getAttribLocation(dots.id, 'h'), b = gl.getAttribLocation(dots.id, 'r');
      attr(buf[0], a, 4); attr(buf[1], b, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      dots.set({ k: up, t: time, A, px: canvas.height / 760 * (tall ? .8 : 1), fade: glow, B }); gl.drawArrays(gl.POINTS, 0, n);
      gl.disableVertexAttribArray(Math.max(a, b));
    }
  }, () => level('pad', 0));
}