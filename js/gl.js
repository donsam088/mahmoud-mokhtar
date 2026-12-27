// Small WebGL helpers shared by the three scenes.
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';

export function context(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  return gl;
}

export function program(gl, frag, vert = VERT) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  const at = {};
  const loc = n => at[n] ??= gl.getUniformLocation(p, n);
  return {
    id: p,
    use: () => gl.useProgram(p),
    set(values) {
      for (const [n, x] of Object.entries(values)) {
        if (Array.isArray(x)) gl['uniform' + x.length + 'f'](loc(n), ...x);
        else gl.uniform1f(loc(n), x);
      }
    },
    tex(names) { names.forEach((n, i) => gl.uniform1i(loc(n), i)); },
  };
}

export function texture(gl, source, filter = gl.LINEAR) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return t;
}

export function bind(gl, list) {
  list.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
}

export const image = src => new Promise((ok, no) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src;
});

// Soft copy of a cut-out's silhouette: used for shadows and for steering the sand.
export function softShape(img, blur) {
  const c = document.createElement('canvas'), W = 256, H = Math.round(256 * img.height / img.width), pad = 64;
  c.width = W + pad * 2; c.height = H + pad * 2;
  const x = c.getContext('2d');
  // Repeated shrinking gives the same softness everywhere, including Safari, which has no canvas blur.
  const s = document.createElement('canvas'), k = Math.max(2, blur);
  s.width = Math.ceil(c.width / k); s.height = Math.ceil(c.height / k);
  const y = s.getContext('2d'); y.imageSmoothingQuality = 'high';
  y.drawImage(img, pad / k, pad / k, W / k, H / k);
  y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, s.width, s.height);
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, c.width, c.height);
  return { canvas: c, px: pad / W, py: pad / H };
}

export function fit(canvas, gl, cap = 1.5, max = 1920) {
  const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, cap, max / r.width);
  const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
  const changed = canvas.width !== w || canvas.height !== h;
  if (changed) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  return changed;
}

// Runs draw() only while the canvas is on screen.
export function whileVisible(el, draw, leave) {
  let on = false, id = 0;
  const loop = t => { draw(t); id = on ? requestAnimationFrame(loop) : 0; };
  new IntersectionObserver(([e]) => {
    if (on && !e.isIntersecting) leave?.();
    on = e.isIntersecting;
    if (on && !id) id = requestAnimationFrame(loop);
  }, { rootMargin: '80px' }).observe(el);
}

export const progress = section => {
  const r = section.getBoundingClientRect(), run = r.height - innerHeight;
  return Math.min(1, Math.max(0, -r.top / run));
};

export const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Splits a line into whole words. Arabic letters stay joined.
export function split(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  return [...el.children];
}
// Fades captions in and out along the scroll: <div data-from="0.2" data-to="0.4">
export function captions(section) {
  const all = [...section.querySelectorAll('[data-from]')].map(el => ({ el, a: +el.dataset.from, b: +el.dataset.to }));
  return p => { for (const { el, a, b } of all) {
    const o = ramp(p, a, a + .035) * (b >= 1 ? 1 : 1 - ramp(p, b - .035, b));
    el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible';
    if (!still) el.style.translate = `0 ${(1 - ramp(p, a, a + .05)) * 26}px`;
  } };
}
