// Scene 2: the khamaseen. Scroll raises the wind. Sand and words go; the woman stays.
import { level } from './sound.js';
import { context, program, texture, bind, fit, whileVisible, progress, still, image, softShape, NOISE } from './gl.js';

const FRAG = 'precision highp float;varying vec2 v;uniform sampler2D I,N,D;uniform float A,t,w;uniform vec4 B;uniform vec2 P;' + NOISE + `
float shape(vec2 u){vec2 q=(u-B.xy)/B.zw;q=(q+P)/(1.+2.*P);return (q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:texture2D(D,q).r;}
// Wind runs from the right. The stream bends round her and leaves calm air behind.
float sand(vec2 u,float k,float s){vec2 c=B.xy+B.zw*.5;float o=shape(u);
float y=u.y-(u.y-c.y)*o*.55;vec2 q=vec2(u.x*A,y);
float g=f(vec2(q.x*2.2*k+t*s,q.y*24.*k+f(vec2(q.x*1.6+t*s*.5,q.y*3.))*5.));
return g;}
void main(){vec2 q=v*vec2(A,1.);
float sh=0.;for(int i=0;i<16;i++)sh=max(sh,shape(v+vec2(float(i)*.024/A,.0))*(1.-float(i)*.05));
float d=f(q*1.7+vec2(t*.35,0.));
vec3 sky=mix(vec3(.80,.58,.36),vec3(.70,.45,.25),w*.8);sky=mix(sky,vec3(.90,.72,.50),v.y*.6*(1.-w*.7));
sky*=.90+.22*d;
float a=smoothstep(.46,.80,sand(v,1.,1.7))*w*(1.-sh*.75);
vec3 c=mix(sky,vec3(.95,.80,.58),a*.75);
c*=1.-.30*smoothstep(.30,.0,v.y);
float gs=shape(v+vec2(.03/A,.02))*.55*(1.-w*.5);c*=1.-gs*.55;
vec2 u=(v-B.xy)/B.zw;
if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 s=texture2D(I,u);vec3 n0=texture2D(N,u).rgb*2.-1.;
vec3 L=normalize(vec3(.75,.55,.55));float l=max(dot(normalize(n0),L),0.);
vec3 k=s.rgb*(vec3(.86,.75,.66)+vec3(.62,.54,.42)*l);k=mix(k,sky,w*.16);c=mix(c,k,s.a);}
float b=smoothstep(.56,.90,sand(v+vec2(0.,.31),.62,2.9))*w;
c=mix(c,vec3(.93,.76,.53),b*.55*(1.-sh*.5));
c=mix(c,vec3(.86,.66,.43),smoothstep(.55,1.,w)*smoothstep(.45,.75,d)*.28);
float gr=0.;for(int i=0;i<3;i++){float j=float(i);vec2 r=vec2(q.x*(26.+j*9.)+t*(46.+j*22.),(q.y+q.x*.03+sin(q.x*3.+t*2.+j)*.012)*(210.-j*45.)+j*37.);
gr+=smoothstep(.80,.97,n(r))*(.5+.25*j);}
c=mix(c,vec3(1.,.90,.72),clamp(gr*smoothstep(.35,.7,f(vec2(q.x*2.+t*1.9,q.y*5.)))*w*1.5,0.,.8)*(1.-sh*.45));
gl_FragColor=vec4(c,1.);}`;

export async function wind(section, canvas) {
  // Words are moved whole: splitting Arabic into letters would break its joins.
  const lines = [...section.querySelectorAll('.torn')];
  for (const l of lines) l.innerHTML = l.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  const words = lines.flatMap(l => [...l.children].map((el, i, a) => ({ el, at: i / a.length * .5 + Math.random() * .25, up: Math.random() - .4, spin: Math.random() - .5 })));

  const gl = context(canvas);
  let statue, prog, tex, soft, amount = 0;
  if (gl) {
    statue = await image('img/khamaseen.webp'); const normal = await image('img/khamaseen-n.webp');
    soft = softShape(statue, 14); prog = program(gl, FRAG);
    tex = [texture(gl, statue), texture(gl, normal), texture(gl, soft.canvas)];
  } else section.classList.add('flat');

  whileVisible(canvas, now => {
    const p = progress(section), want = Math.min(1, Math.max(0, (p - .16) / .5));
    level('wind', .08 + amount * .92);
    amount += (want - amount) * (still ? 1 : .08);
    for (const w of words) {
      const k = Math.min(1, Math.max(0, (amount * 1.25 - w.at) / .5)), e = k * k;
      w.el.style.transform = still ? '' : `translate(${-e * 95}vw,${-e * w.up * 40}vh) rotate(${e * w.spin * 80}deg)`;
      w.el.style.opacity = 1 - (still ? k : e * .9);
    }
    section.style.setProperty('--stay', Math.min(1, Math.max(0, (p - .66) / .14)));
    if (!gl) return;
    fit(canvas, gl, 1.25, 1600);
    const A = canvas.width / canvas.height, r = statue.width / statue.height;
    let h = .80, wd = h * r / A; if (wd > .86) { wd = .86; h = wd * A / r; }
    const x = A > 1.1 ? .5 - wd / 2 - .02 : .5 - wd / 2;
    prog.use(); bind(gl, tex); prog.tex(['I', 'N', 'D']);
    prog.set({ A, t: still ? 2 : now / 1000 % 900, w: .10 + amount * .9, B: [x, 0, wd, h], P: [soft.px, soft.py] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, () => level('wind', 0));
}