// The monuments that still stand in the open: Cairo, Alexandria, and one woman awake at night.
import { level } from './sound.js';
import { context, program, texture, bind, fit, whileVisible, progress, still, image, captions, ramp, clamp, NOISE } from './gl.js';

const FRAG = 'precision highp float;varying vec2 v;uniform sampler2D I,J;uniform float A,t,m,ia,ja;uniform vec4 B,C;' + NOISE + `
vec4 put(sampler2D s,vec4 R,float a,vec3 tint){vec2 u=(v-R.xy)/R.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);vec4 x=texture2D(s,u);return vec4(x.rgb*tint,x.a*a);}
void main(){vec2 p=v*vec2(A,1.);
float c=f(vec2(p.x*1.3+t*.010,p.y*3.4));
vec3 cairo=mix(vec3(.86,.47,.30),vec3(.36,.17,.26),smoothstep(.0,.95,v.y));cairo=mix(cairo,vec3(.97,.66,.44),smoothstep(.48,.75,c)*.55*(1.-v.y*.5));
vec3 alex=mix(vec3(.50,.71,.76),vec3(.10,.32,.52),smoothstep(.22,1.,v.y));alex=mix(alex,vec3(.86,.92,.94),smoothstep(.54,.82,c)*.45);
float hz=.23;if(v.y<hz){float z=1./(hz-v.y+.012);float w=n(vec2(p.x*z*.9+t*.25,z*2.2+t*.9))*.6+n(vec2(p.x*z*2.4-t*.3,z*5.+t*1.6))*.4;
alex=mix(vec3(.05,.27,.36),vec3(.30,.60,.64),w*.7+.1);alex+=smoothstep(.72,.9,w)*.35;}
vec3 k=mix(cairo,alex,m);
vec4 x=put(I,B,ia,vec3(1.10,.92,.84));k=mix(k,x.rgb+vec3(.05,.015,.0),x.a);
x=put(J,C,ja,vec3(1.02));k=mix(k,x.rgb,x.a);
gl_FragColor=vec4(k,1.);}`;

export async function streets(section, canvas) {
  const say = captions(section), night = section.querySelector('.night'), crowd = section.querySelector('.crowd');
  // The chant fills the square, then stops at the raised hand, nearest voices first.
  const cry = ['الاستقلال التام', 'عاش سعد', 'سعد', 'الاستقلال', 'عاش سعد'], voices = [];
  for (let i = 0; i < 46; i++) {
    const s = document.createElement('span'), x = Math.random() * 100, y = 20 + Math.random() * 78;
    s.textContent = cry[i % cry.length]; s.style.cssText = `left:${x}%;top:${y}%;font-size:${(1 + Math.random() ** 2 * 3.4).toFixed(2)}em`;
    crowd.append(s); voices.push({ s, d: Math.hypot((x - 44) / 100, (y - 20) / 130), ph: Math.random() * 6 });
  }
  const gl = context(canvas); let a, b, tex, prog, q = 0;
  if (gl) { [a, b] = await Promise.all([image('img/saad-cairo.webp'), image('img/saad-alexandria.webp')]); tex = [texture(gl, a), texture(gl, b)]; prog = program(gl, FRAG); }
  else section.classList.add('flat');

  whileVisible(canvas, now => {
    q += (progress(section) - q) * (still ? 1 : .12); const p = q, T = now / 1000;
    say(p);
    const hush = ramp(p, .06, .17); level('crowd', 1 - hush); level('sea', ramp(p, .36, .44) * (1 - ramp(p, .70, .79)));
    for (const w of voices) {
      const o = clamp(1 - (hush * 1.5 - w.d) / .35);
      w.s.style.opacity = o * .8; if (o > .01 && !still) w.s.style.transform = `translate(-50%,-50%) scale(${1 + Math.sin(T * 7 + w.ph) * .035 * o}) translateY(${Math.sin(T * 5 + w.ph) * 4 * o}px)`;
    }
    night.style.opacity = ramp(p, .70, .79); night.style.scale = 1.12 - .1 * ramp(p, .70, 1);
    if (!gl || p > .82) return;
    fit(canvas, gl, 1.5, 1920);
    const A = canvas.width / canvas.height, tall = A < 1, m = ramp(p, .335, .42), x0 = tall ? .5 : document.documentElement.dir === 'rtl' ? .40 : .60;
    // Cairo: start near the hand, draw back to take in the columns. Alexandria: look down from the man to the woman who bears him.
    const z = ramp(p, 0, .3), h1 = (tall ? 1.05 : 1.5) - (tall ? .2 : .44) * z, w1 = h1 * a.width / a.height / A, up = ramp(p, .32, .39);
    const h2 = tall ? 1.45 : 2.15, w2 = h2 * b.width / b.height / A, pan = ramp(p, .44, .64);
    prog.use(); bind(gl, tex); prog.tex(['I', 'J']);
    prog.set({ A, t: still ? 0 : T % 3600, m, ia: 1 - up, ja: ramp(p, .37, .43),
      B: [x0 - w1 * .5, (tall ? .97 : .93) - h1 - up * .25, w1, h1],
      C: [x0 - w2 * .5, (.93 - h2) + pan * (h2 - .93) * (tall ? .8 : 1), w2, h2] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, () => { level('crowd', 0); level('sea', 0); });
}