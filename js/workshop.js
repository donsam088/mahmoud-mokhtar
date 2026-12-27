// The visitors' workshop. Draw, or bring a picture, and it is carved in stone in front of you.
// Finished pieces are kept as images; the wall shows only those the curators have approved (wall/wall.json).
import { context, program, texture, bind, NOISE } from './gl.js';
const REPO = 'https://github.com/donsam088/mahmoud-mokhtar', S = 768;
const FRAG = 'precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 L;uniform vec3 C,K;uniform float G;' + NOISE + `
float ht(vec2 u){return texture2D(T,u).r*.05+f(u*70.)*.0022;}
void main(){vec2 e=vec2(1./512.,0.);vec3 N=normalize(vec3((ht(v-e.xy)-ht(v+e.xy))*46.,(ht(v-e.yx)-ht(v+e.yx))*46.,1.));
vec3 l=normalize(vec3(L-v,.42));float d=max(dot(N,l),0.),s=pow(max(dot(N,normalize(l+vec3(0,0,1))),0.),34.);
float sh=0.;for(int i=1;i<9;i++)sh=max(sh,ht(v+l.xy*float(i)*.006)-ht(v)-float(i)*.0045);
float g=smoothstep(.40,.85,n(v*120.)*.6+n(v*260.)*.4)*G;vec3 c=mix(C,K,g)*(.92+.16*f(v*5.));
c=c*(.22+1.05*d*(1.-clamp(sh*34.,0.,.7)))+s*mix(.10,.45,1.-G);gl_FragColor=vec4(pow(c,vec3(.92)),1.);}`;
const STONE = { granite: [[.70, .44, .39], [.52, .33, .31], 1], basalt: [[.20, .20, .21], [.12, .12, .13], .25], limestone: [[.80, .74, .63], [.70, .63, .52], .5] };
export async function workshop(root, isAr) {
  const $ = s => root.querySelector(s), canvas = $('canvas'), gl = context(canvas), wall = $('.wall'), say = $('.w-said'), t = (a, e) => { say.textContent = isAr() ? a : e; };
  if (!gl) { $('.bench').hidden = true; return; }
  canvas.width = canvas.height = S;
  const map = document.createElement('canvas'), m = map.getContext('2d', { willReadFrequently: true }), prog = program(gl, FRAG), tex = texture(gl); map.width = map.height = 512;
  let light = [.25, .85], kind = 'granite', last = null, back = [], used = false;
  const clear = () => { m.fillStyle = '#000'; m.fillRect(0, 0, 512, 512); used = false; };
  function draw() {
    gl.viewport(0, 0, S, S); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
    const [C, K, G] = STONE[kind]; prog.use(); bind(gl, [tex]); prog.tex(['T']); prog.set({ L: light, C, K, G }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 512, (e.clientY - r.top) / r.height * 512]; };
  // Three passes from wide and low to narrow and high give each stroke a rounded edge.
  const stroke = (a, b) => { m.lineCap = m.lineJoin = 'round'; m.globalCompositeOperation = 'lighten'; for (const [w, g] of [[25, 80], [20, 150], [15, 205], [10, 240]]) { m.strokeStyle = `rgb(${g},${g},${g})`; m.lineWidth = w; m.beginPath(); m.moveTo(...a); m.lineTo(b[0] + .01, b[1]); m.stroke(); } m.globalCompositeOperation = 'source-over'; };
  canvas.addEventListener('pointerdown', e => { back.push(m.getImageData(0, 0, 512, 512)); back = back.slice(-12); canvas.setPointerCapture(e.pointerId); last = at(e); used = true; stroke(last, last); draw(); });
  canvas.addEventListener('pointermove', e => { const p = at(e); if (last) { stroke(last, p); last = p; } else light = [p[0] / 512, 1 - p[1] / 512]; draw(); });
  for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, () => { last = null; });
  root.querySelectorAll('[data-stone]').forEach(b => { b.onclick = () => { kind = b.dataset.stone; root.querySelectorAll('[data-stone]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; });
  $('.w-undo').onclick = () => { const p = back.pop(); if (p) m.putImageData(p, 0, 0); else clear(); draw(); };
  $('.w-file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const i = await createImageBitmap(f), k = Math.min(440 / i.width, 440 / i.height), w = i.width * k, h = i.height * k; back.push(m.getImageData(0, 0, 512, 512)); clear();
      // A picture on paper is dark on light: decide from its border which side is the background.
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; let edge = 0, n = 0;
      for (let q = 0; q < p.length; q += 4) { const X = q / 4 % c.width, Y = q / 4 / c.width | 0; if (X < 4 || Y < 4 || X > c.width - 5 || Y > c.height - 5) { edge += (p[q] + p[q + 1] + p[q + 2]) / 3; n++; } }
      const flip = edge / n > 128; for (let q = 0; q < p.length; q += 4) { let g = (p[q] * .3 + p[q + 1] * .59 + p[q + 2] * .11); if (flip) g = 255 - g; p[q] = p[q + 1] = p[q + 2] = g; }
      // Stretch the tones and let the edges melt into the slab.
      const hist = new Uint32Array(256); for (let q = 0; q < p.length; q += 4) hist[p[q]]++; let lo = 0, hi = 255, z = 0; const cutoff = p.length / 4 * .02; while (z < cutoff) z += hist[lo++]; z = 0; while (z < cutoff) z += hist[hi--];
      for (let q = 0; q < p.length; q += 4) { const X = q / 4 % c.width, Y = q / 4 / c.width | 0, near = Math.min(X, Y, c.width - 1 - X, c.height - 1 - Y), v = Math.min(1, Math.max(0, (p[q] - lo) / Math.max(30, hi - lo))) * Math.min(1, near / 26) * 255; p[q] = p[q + 1] = p[q + 2] = v; }
      x.putImageData(d, 0, 0); m.imageSmoothingQuality = 'high'; for (const o of [[0, 0, 1], [1, 1, .5], [-1, 1, .33], [0, -1, .25]]) { m.globalAlpha = o[2]; m.drawImage(c, (512 - w) / 2 + o[0], (512 - h) / 2 + o[1]); } m.globalAlpha = 1; used = true; draw();
    } catch { t('تعذّر فتح الصورة. جرّب صورة بصيغة JPG أو PNG.', 'That picture could not be opened. Try a JPG or PNG.'); }
  };
  const blob = () => new Promise(r => { draw(); canvas.toBlob(r, 'image/jpeg', .9); });
  async function save() {
    if (!used) { t('ارسم شيئًا أولًا.', 'Draw something first.'); return null; }
    const f = new File([await blob()], 'mokhtar-workshop.jpg', { type: 'image/jpeg' }), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return f;
  }
  $('.w-save').onclick = async () => { if (await save()) t('حُفظ العمل في جهازك.', 'Saved to your device.'); };
  $('.w-share').onclick = async () => { if (!used) return save(); const f = new File([await blob()], 'mokhtar-workshop.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f], title: 'محمود مختار' }).catch(() => {}); else if (await save()) t('حُفظ العمل في جهازك لتشاركه.', 'Saved to your device to share.'); };
  $('.w-send').onclick = async () => {
    const tab = used && open('about:blank', '_blank'); if (!await save()) return;
    const body = 'اسحب صورة عملك (mokhtar-workshop.jpg) وأفلتها هنا، ثم اضغط Submit.\nDrag your picture (mokhtar-workshop.jpg) in here, then press Submit.\n\n\nبإرسال العمل توافق على عرضه في هذا الموقع مع الاسم الذي كتبته في العنوان.\nBy sending it you agree to show it on this site with the name in the title.';
    const u = REPO + '/issues/new?title=' + encodeURIComponent('عمل من الزوار: ') + '&body=' + encodeURIComponent(body); if (tab) { tab.opener = null; tab.location = u; } else location.href = u;
    t('حُفظت الصورة في جهازك. أرفقها في الصفحة التي فُتحت، ويُعرض العمل بعد مراجعته.', 'The picture is on your device. Attach it on the page that opened. It is shown after review.');
  };
  clear(); draw();
  try { const list = await fetch('wall/wall.json').then(r => r.json()); for (const w of list) { const f = document.createElement('figure'), i = document.createElement('img'), c = document.createElement('figcaption'); i.src = 'wall/' + String(w.file).replace(/[^\w.-]/g, ''); i.alt = c.textContent = w.name; i.loading = 'lazy'; f.append(i, c); wall.append(f); } wall.hidden = !list.length; } catch { wall.hidden = true; }
}
