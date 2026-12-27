// What a screen cannot show: the lamp goes behind her and you cannot follow, a light falls on an empty wall, a door opens.
import { level } from './sound.js';
import { context, program, texture, bind, fit, whileVisible, progress, still, image, softShape, captions, ramp, NOISE } from './gl.js';
const FRAG = 'precision highp float;varying vec2 v;uniform sampler2D I,N,D;uniform float A,t,a,e,o,F;uniform vec4 B;uniform vec2 P,C,W;' + NOISE + `
float shape(vec2 u){vec2 q=((u-B.xy)/B.zw+P)/(1.+2.*P);return(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:texture2D(D,q).r;}
void main(){vec2 q=v*vec2(A,1.);vec3 warm=vec3(1.,.83,.60);
float grain=.86+.28*f(q*5.);vec3 wall=vec3(.33,.25,.20)*grain;
vec2 S=B.xy+B.zw*vec2(.52,.60);float r=length((v-S)*vec2(A,1.));
float back=smoothstep(.25,1.,a)*(1.-e),front=(1.-smoothstep(0.,.75,a))*(1.-e);
float occ=0.;for(int i=0;i<18;i++)occ+=shape(mix(v,S,float(i)/20.));occ/=18.;
vec3 c=vec3(.028,.021,.019)*grain;
c+=wall*front*.75*exp(-r*r*3.2);
c+=warm*back*(exp(-r*2.7)*.95+exp(-r*7.)*.5)*mix(1.,1.-occ,.82);
vec2 k=(v-C)*vec2(A,1.);c+=vec3(.60,.50,.42)*grain*e*(1.-o)*smoothstep(.34,.12,length(k*vec2(1.,.86)));
vec2 u=(v-B.xy)/B.zw;
if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 s=texture2D(I,u);vec3 n0=normalize(texture2D(N,u).rgb*2.-1.);float th=a*3.1416;
vec3 l=normalize(vec3(sin(th)*1.25+.35*(1.-a),.45,cos(th)));float d=max(dot(n0,l),0.);
float rim=smoothstep(.93,.50,shape(v));vec3 b=s.rgb*warm*(d*1.25*(1.-smoothstep(.55,.95,a))+.012);
b+=warm*rim*rim*back*1.05*(.45+.55*u.y);c=mix(c,b*(1.-e),s.a*(1.-smoothstep(.75,1.,e)));}
if(o>0.){vec2 z=abs(v-C)*vec2(A,1.)-W;float dd=length(max(z,0.));float in_=smoothstep(.004,-.002,max(z.x,z.y));
c+=warm*o*(exp(-dd*7.)*.34+exp(-dd*26.)*.3)*(.8+.4*grain-.4);
c=mix(c,mix(vec3(1.,.90,.72),vec3(.86,.60,.45),smoothstep(.0,1.,1.-v.y)*.7),in_);}
c=mix(c,vec3(.561,.310,.271),F);gl_FragColor=vec4(c,1.);}`;
export async function unseen(section, canvas) {
  const say = captions(section), gl = context(canvas); let img, soft, prog, tex, p = 0;
  if (gl) { img = await image('img/khamaseen.webp'); const n = await image('img/khamaseen-n.webp'); soft = softShape(img, 10); prog = program(gl, FRAG); tex = [texture(gl, img), texture(gl, n), texture(gl, soft.canvas)]; } else section.classList.add('flat');
  whileVisible(canvas, () => {
    p += (progress(section) - p) * (still ? 1 : .1); say(p); level('pad', .12 + ramp(p, .7, .9) * .3); if (!gl) return;
    fit(canvas, gl, 1.25, 1600); const A = canvas.width / canvas.height, tall = A < 1, r = img.width / img.height, rtl = document.documentElement.dir === 'rtl';
    let h = tall ? .46 : .74, w = h * r / A; if (w > .82) { w = .82; h = w * A / r; }
    const x = tall ? .5 : rtl ? .34 : .66, y = tall ? .30 : .07, door = ramp(p, .68, .84), fill = ramp(p, .86, .97);
    prog.use(); bind(gl, tex); prog.tex(['I', 'N', 'D']);
    prog.set({ A, t: 0, a: ramp(p, .06, .32), e: ramp(p, .40, .48), o: ramp(p, .62, .70), F: ramp(p, .92, 1), B: [x - w / 2, y, w, h], P: [soft.px, soft.py], C: [x, tall ? .56 : .47], W: [.0022 + door * .13 + fill * A * 1.1, (tall ? .2 : .32) + fill * .8] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, () => level('pad', 0));
}
