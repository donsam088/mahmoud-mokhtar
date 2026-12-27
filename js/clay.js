// A lump of clay you can really shape: pull, add, press, smooth, set eyes, then turn it to stone.
// The mesh lives in memory on the child's own device. Nothing is sent anywhere.
import { still, clamp } from './gl.js';
const VS = `attribute vec3 p,n,o;uniform mat3 R;uniform vec4 K,B;varying vec3 N,O;
void main(){vec3 q=R*(p*B.w+B.xyz);N=R*n;O=o;float w=6.-q.z;gl_Position=vec4(q.x*K.x,(q.y+K.z)*K.y,w*w*.05,w);}`;
const FS = `precision highp float;varying vec3 N,O;uniform vec3 C,D;uniform vec4 M;uniform vec3 L;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float f(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 g=vec3(f(O*13.),f(O*13.+9.),f(O*13.+21.))-.5;vec3 n=normalize(N+g*M.x);
float a=f(O*34.)*.6+f(O*71.)*.4;vec3 c=mix(C,D,smoothstep(.5,.72,a)*M.y);c*=.9+.2*f(O*5.);
vec3 l=normalize(L);float d=max(dot(n,l),0.),s=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),M.w)*M.z,r=pow(1.-max(n.z,0.),3.);
c=c*(vec3(.30,.27,.28)+.16*(.5+.5*n.y)+vec3(.98,.92,.82)*d)+s+r*vec3(.12,.09,.07);gl_FragColor=vec4(pow(c,vec3(.9)),1.);}`;
export const MATTER = { clay: [[.56, .36, .25], [.44, .27, .18], [.34, .5, .06, 14]], granite: [[.76, .48, .42], [.28, .22, .23], [.10, .9, .18, 30]], bronze: [[.27, .22, .14], [.16, .27, .22], [.12, .7, .75, 26]] };

function sphere(level) {
  const t = (1 + Math.sqrt(5)) / 2, v = [], put = (x, y, z) => { const l = Math.hypot(x, y, z); v.push(x / l, y / l, z / l); return v.length / 3 - 1; };
  [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].forEach(a => put(...a));
  let f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  for (let k = 0; k < level; k++) {
    const seen = new Map(), g = [], mid = (a, b) => { const key = a < b ? a * 65536 + b : b * 65536 + a; let m = seen.get(key); if (m === undefined) { m = put(v[a * 3] + v[b * 3], v[a * 3 + 1] + v[b * 3 + 1], v[a * 3 + 2] + v[b * 3 + 2]); seen.set(key, m); } return m; };
    for (let i = 0; i < f.length; i += 3) { const [a, b, c] = [f[i], f[i + 1], f[i + 2]], x = mid(a, b), y = mid(b, c), z = mid(c, a); g.push(a, x, z, b, y, x, c, z, y, x, y, z); }
    f = g;
  }
  return { P: new Float32Array(v), F: new Uint16Array(f) };
}

export function clay(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {}, u = n => U[n] ??= gl.getUniformLocation(pr, n), at = ['p', 'n', 'o'].map(n => gl.getAttribLocation(pr, n)); at.forEach(l => gl.enableVertexAttribArray(l));
  const buf = (a, t = gl.ARRAY_BUFFER, m = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, a, m); return b; };
  const { P: rest, F } = sphere(6), P = new Float32Array(rest.length), N = new Float32Array(rest.length), n = P.length / 3;
  // Who touches whom, for smoothing.
  const deg = new Uint16Array(n); for (const i of F) deg[i]++; const start = new Uint32Array(n + 1); for (let i = 0; i < n; i++) start[i + 1] = start[i] + deg[i]; const near = new Uint16Array(F.length), fill = start.slice(); for (let i = 0; i < F.length; i += 3) for (let k = 0; k < 3; k++) near[fill[F[i + k]]++] = F[i + (k + 1) % 3];
  const bead = sphere(2), bP = buf(bead.P), bF = buf(bead.F, gl.ELEMENT_ARRAY_BUFFER), vP = buf(P, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW), vN = buf(N, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW), vO = buf(rest), vF = buf(F, gl.ELEMENT_ARRAY_BUFFER);
  let eyes = [], past = [], dirty = true, yaw = -.35, tilt = .12, spin = 0, tool = 'pull', size = .42, mirror = true, matter = MATTER.clay.map(x => [...x]), goal = MATTER.clay, down = null, grab = null, touched = false, R = [1, 0, 0, 0, 1, 0, 0, 0, 1], S = 1, lift = 0;
  function fresh() { for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [rest[i], rest[i + 1], rest[i + 2]], k = 1 + .045 * Math.sin(x * 5 + 1) * Math.cos(y * 4) + .035 * Math.sin(z * 6 + y * 3); P[i] = x * k; P[i + 1] = y * k * .94; P[i + 2] = z * k; } eyes = []; dirty = true; }
  function normals() {
    N.fill(0);
    for (let i = 0; i < F.length; i += 3) { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], X = P[c] - P[a], Y = P[c + 1] - P[a + 1], Z = P[c + 2] - P[a + 2], e = y * Z - z * Y, f = z * X - x * Z, g = x * Y - y * X; N[a] += e; N[a + 1] += f; N[a + 2] += g; N[b] += e; N[b + 1] += f; N[b + 2] += g; N[c] += e; N[c + 1] += f; N[c + 2] += g; }
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    gl.bindBuffer(gl.ARRAY_BUFFER, vP); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.bindBuffer(gl.ARRAY_BUFFER, vN); gl.bufferSubData(gl.ARRAY_BUFFER, 0, N); dirty = false;
  }
  const turn = () => { const c = Math.cos(yaw), s = Math.sin(yaw), C = Math.cos(tilt), T = Math.sin(tilt); R = [c, s * T, -s * C, 0, C, T, s, -c * T, c * C]; };
  const at2 = e => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 2 - 1) * r.width, (1 - (e.clientY - r.top) / r.height * 2) * r.height]; };
  // The nearest point of clay under the finger, or -1.
  function pick([x, y]) {
    const r = canvas.getBoundingClientRect(); let best = -1, score = -1e9; const reach = 26;
    for (let i = 0; i < P.length; i += 3) {
      const a = P[i], b = P[i + 1], c = P[i + 2]; if (R[2] * N[i] + R[5] * N[i + 1] + R[8] * N[i + 2] < 0) continue;
      const qz = R[2] * a + R[5] * b + R[8] * c, w = 6 - qz, X = (R[0] * a + R[3] * b + R[6] * c) * S / w * r.height, Y = (R[1] * a + R[4] * b + R[7] * c + lift) * S / w * r.height, d = Math.hypot(X - x, Y - y); if (d > reach) continue;
      const s = qz - d * .012; if (s > score) { score = s; best = i / 3; }
    } return best;
  }
  const spots = i => { const c = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; return mirror && Math.abs(c[0]) > .03 ? [[c, 1], [[-c[0], c[1], c[2]], -1]] : [[c, 1]]; };
  function around([x, y, z]) { const out = []; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z) / size; if (d < 1) { const k = 1 - d * d; out.push([i, k * k]); } } return out; }
  function smooth(list, k) { const q = list.map(([i, w]) => { let x = 0, y = 0, z = 0, a = start[i], b = start[i + 1]; for (let j = a; j < b; j++) { const m = near[j] * 3; x += P[m]; y += P[m + 1]; z += P[m + 2]; } const c = b - a, v = w * k; return [i * 3, (x / c - P[i * 3]) * v, (y / c - P[i * 3 + 1]) * v, (z / c - P[i * 3 + 2]) * v]; }); for (const [i, x, y, z] of q) { P[i] += x; P[i + 1] += y; P[i + 2] += z; } }
  const hold = () => { for (let i = 0; i < P.length; i += 3) { const l = Math.hypot(P[i], P[i + 1], P[i + 2]); if (l > 1.95) { const k = 1.95 / l; P[i] *= k; P[i + 1] *= k; P[i + 2] *= k; } } };
  function rub(i, dt) {
    for (const [c] of spots(i)) {
      const l = around(c); if (tool === 'smooth') { for (let k = 0; k < 4; k++) smooth(l, .8); continue; }
      let x = 0, y = 0, z = 0; for (const [j, w] of l) { x += N[j * 3] * w; y += N[j * 3 + 1] * w; z += N[j * 3 + 2] * w; } const m = Math.hypot(x, y, z) || 1, k = (tool === 'add' ? 1 : -1) * dt * .75 * Math.sqrt(size) / m;
      for (const [j, w] of l) { P[j * 3] += x * k * w; P[j * 3 + 1] += y * k * w; P[j * 3 + 2] += z * k * w; } smooth(l, .12);
    } hold(); dirty = true;
  }
  const keep = () => { past.push([P.slice(), eyes.slice()]); if (past.length > 14) past.shift(); };
  const fingers = new Map(); let pinch = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId); touched = true; canvas.dispatchEvent(new Event('begun')); const a = at2(e); fingers.set(e.pointerId, a); spin = 0;
    if (fingers.size > 1) { if (down && down.i >= 0 && past.length) { const q = past.pop(); P.set(q[0]); eyes = q[1]; dirty = true; } down = { i: -1, a }; grab = null; return; }
    const i = pick(a); down = { i, a };
    if (i < 0) return;
    keep();
    if (tool === 'eye') { for (const [c] of spots(i)) { let b = 0, d = 9; for (let j = 0; j < n; j++) { const k = Math.hypot(P[j * 3] - c[0], P[j * 3 + 1] - c[1], P[j * 3 + 2] - c[2]); if (k < d) { d = k; b = j; } } eyes.push([b, .05 + size * .11]); } down = null; return; }
    if (tool === 'pull') grab = spots(i).map(([c, s]) => [around(c), s]);
  });
  canvas.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId) || !down) return; const a = at2(e), b = fingers.get(e.pointerId), dx = a[0] - b[0], dy = a[1] - b[1], h = canvas.clientHeight; fingers.set(e.pointerId, a);
    if (down.i < 0) { yaw += dx / h * 1.5 / (fingers.size || 1); tilt = clamp(tilt - dy / h * 1.1 / (fingers.size || 1), -.7, .9); spin = dx / h * 1.5; return; }
    down.a = a;
    if (grab) {
      const w = 5.2, x = dx / h / S * w, y = dy / h / S * w, d = [R[0] * x + R[1] * y, R[3] * x + R[4] * y, R[6] * x + R[7] * y];
      for (const [l, s] of grab) { for (const [i, k] of l) { P[i * 3] += d[0] * s * k; P[i * 3 + 1] += d[1] * k; P[i * 3 + 2] += d[2] * k; } smooth(l, .06); } hold(); dirty = true;
    }
  });
  const up = e => { fingers.delete(e.pointerId); if (!fingers.size) { down = grab = null; } else down = { i: -1 }; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  let then = 0;
  function mesh(p, nn, o, f, count, B) { [p, nn, o].forEach((b, k) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(at[k], 3, gl.FLOAT, false, 0, 0); }); gl.uniform4fv(u('B'), B); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, f); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); }
  function draw(now = 0) {
    const dt = Math.min(.04, (now - then) / 1000 || .016), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k); then = now;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (!touched && !still) yaw += dt * .25; else if (!down) { yaw += spin; spin *= .92; }
    turn(); S = Math.min(2.9, 2.9 * w / h);
    if (down && down.i >= 0 && !grab) { const i = pick(down.a); if (i >= 0) rub(i, dt); }
    if (dirty) normals();
    matter.forEach((m, a) => m.forEach((v, b) => { m[b] += (goal[a][b] - v) * (still ? 1 : .09); }));
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u('R'), false, R); gl.uniform4f(u('K'), S * h / w, S, lift, 0); gl.uniform3f(u('L'), -.6, .75, .7);
    gl.uniform3fv(u('C'), matter[0]); gl.uniform3fv(u('D'), matter[1]); gl.uniform4fv(u('M'), matter[2]); mesh(vP, vN, vO, vF, F.length, [0, 0, 0, 1]);
    gl.uniform3f(u('C'), .07, .05, .05); gl.uniform3f(u('D'), .07, .05, .05); gl.uniform4f(u('M'), 0, 0, .95, 46);
    for (const [i, r] of eyes) mesh(bP, bP, bP, bF, bead.F.length, [P[i * 3] - N[i * 3] * r * .35, P[i * 3 + 1] - N[i * 3 + 1] * r * .35, P[i * 3 + 2] - N[i * 3 + 2] * r * .35, r]);
  }
  let on = false; const loop = t => { if (!on) return; draw(t); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(canvas);
  fresh(); normals();
  return { set tool(v) { tool = v; }, set size(v) { size = v; }, set mirror(v) { mirror = v; }, set matter(v) { goal = MATTER[v]; }, turn: d => { touched = true; spin = 0; yaw += d; }, undo() { const p = past.pop(); if (p) { P.set(p[0]); eyes = p[1]; dirty = true; } }, fresh() { keep(); fresh(); }, get used() { return past.length > 0; }, snap() { draw(then); return canvas; } };
}
