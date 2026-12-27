// The city maps. Drawn here from open map data; nothing is loaded from a map service.
import { data } from './mapdata.js';
import { icon, name } from './icons.js';
import { still } from './gl.js';
const L = (ar, en) => ({ ar, en });
const cities = {
  cairo: { focus: [330, 30, 640, 910], words: [[L('النيل', 'The Nile'), 672, 560], [L('الجيزة', 'Giza'), 200, 640]], stops: [
    { at: [419, 865], img: 'nahda-s', h: 64, name: L('نهضة مصر', 'Egypt’s Awakening'), text: L('أمام جامعة القاهرة. أنسب وقت للزيارة الصباح الباكر، قبل الزحام.', 'Before Cairo University. Go early, while the sun is low.'), go: L('٢٫٢ كم، نحو نصف ساعة', '2.2 km, about half an hour'), geo: '30.02829/31.21587' },
    { at: [696, 327], img: 'khamaseen-s', h: 40, name: L('متحف محمود مختار', 'Mahmoud Mokhtar Museum'), text: L('في حديقة الحرية. يضم «الخماسين» وضريح مختار.', 'In Hurriya Garden. Khamaseen is here, and so is he.'), go: L('كيلومتر واحد', '1 km'), geo: '30.04043/31.22306' },
    { at: [852, 194], img: 'saad-cairo', h: 62, name: L('سعد زغلول', 'Saad Zaghloul'), text: L('أمام دار الأوبرا. وعلى القاعدة نقوش للفلاحين والعمّال والصنّاع.', 'Walk round the base to see the people’s faces.'), go: L('٦٠٠ متر', '600 m'), geo: '30.04343/31.22711' },
    { at: [697, 221], img: 'bride-s', h: 44, name: L('عروس النيل', 'Bride of the Nile'), text: L('في متحف الفن المصري الحديث.', 'In the Museum of Modern Egyptian Art.'), geo: '30.04281/31.22308' }] },
  alex: { focus: [120, 70, 760, 330], words: [[L('الميناء الشرقي', 'Eastern Harbour'), 330, 110]], stops: [
    { at: [225, 337], img: 'saad-alexandria', h: 88, name: L('سعد زغلول', 'Saad Zaghloul'), text: L('في محطة الرمل، مواجهًا للبحر. أنسب وقت للزيارة قبل الغروب بساعة.', 'Raml Station, facing the sea. Go just before sunset.'), go: L('١٫٧ كم، نحو ٢٠ دقيقة', '1.7 km, about 20 minutes'), geo: '31.20091/29.89940' },
    { at: [761, 239], img: 'keeper', h: 70, name: L('كاتمة الأسرار', 'The Secret Keeper'), text: L('في حديقة الشلالات. موضع العلامة على الخريطة تقريبي.', 'In Shalalat Garden. The marker shows the garden, not the exact spot.'), geo: '31.20311/29.91347' }] },
};
export function maps(root, lang) {
  const $ = s => root.querySelector(s), box = $('.map'), list = $('.stops'), tabs = [...root.querySelectorAll('.cities button')];
  let city = 'cairo', pick = -1, cur = null, aim, id = 0, pins = [], words = [], svg;
  const t = o => o[lang()];
  function target() {
    const c = cities[city], d = data[city], r = box.clientWidth / box.clientHeight || 1;
    let [x, y, w, h] = c.focus; if (pick >= 0) { const [a, b] = c.stops[pick].at; w = h = 300; x = a - 150; y = b - 190; }
    const cx = x + w / 2, cy = y + h / 2; if (w / h < r) w = h * r; else h = w / r;
    const k = Math.min(1, d.W / w, d.H / h); w *= k; h *= k;
    return [Math.min(d.W - w, Math.max(0, cx - w / 2)), Math.min(d.H - h, Math.max(0, cy - h / 2)), w, h];
  }
  function place() {
    const [x, y, w, h] = cur, W = box.clientWidth, H = box.clientHeight; svg.setAttribute('viewBox', cur.join(' '));
    for (const p of [...pins, ...words]) { const a = (p.at[0] - x) / w, b = (p.at[1] - y) / h; p.el.style.transform = `translate(${a * W}px,${b * H}px)`; p.el.style.visibility = a < -.05 || a > 1.05 || b < -.02 || b > 1.15 ? 'hidden' : ''; }
  }
  function move(jump) {
    aim = target(); if (jump || still || !cur) { cur = aim; place(); return; }
    cancelAnimationFrame(id); const step = () => { let far = 0; cur = cur.map((v, i) => { const e = aim[i] - v; far = Math.max(far, Math.abs(e)); return v + e * .12; }); place(); if (far > .4) id = requestAnimationFrame(step); }; step();
  }
  function choose(i) { pick = pick === i ? -1 : i; pins.forEach((p, k) => { p.el.classList.toggle('on', k === pick); }); box.classList.toggle('near', pick >= 0); list.querySelectorAll('.stop').forEach((b, k) => b.setAttribute('aria-pressed', k === pick)); move(); }
  function draw() {
    const c = cities[city], d = data[city]; pick = -1; cur = null; cancelAnimationFrame(id); box.className = 'map ' + city;
    box.innerHTML = `<svg aria-hidden="true" preserveAspectRatio="none"><path class="water" d="${d.water}"/><path class="park" d="${d.park}"/><path class="mid" d="${d.mid}"/><path class="big" d="${d.big}"/>${d.walk.map(w => `<path class="walk-line" d="${w}"/>`).join('')}</svg>`
      + c.words.map(w => `<span class="word">${t(w[0])}</span>`).join('') + c.stops.map((s, i) => `<button type="button" class="pin-on" style="--h:${s.h}px"><img src="img/${s.img}.webp" alt=""><i>${lang() === 'ar' ? '١٢٣٤'[i] : i + 1}</i></button>`).join('');
    svg = box.querySelector('svg'); pins = [...box.querySelectorAll('.pin-on')].map((el, i) => { name(el, t(c.stops[i].name)); el.onclick = () => choose(i); return { el, at: c.stops[i].at }; });
    words = [...box.querySelectorAll('.word')].map((el, i) => ({ el, at: c.words[i].slice(1) }));
    list.innerHTML = c.stops.map(s => `<li><button type="button" class="stop" aria-pressed="false"><b>${t(s.name)}</b><span>${t(s.text)}</span></button>${s.go ? `<p class="leg">${icon('visit')} ${t(s.go)}</p>` : ''}</li>`).join('');
    list.querySelectorAll('.stop').forEach((b, i) => { b.onclick = () => choose(i); });
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.city === city)); move(true);
  }
  // Drag to look around.
  let grab = null, went = 0;
  box.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY]; went = 0; });
  addEventListener('pointerup', () => { grab = null; });
  box.addEventListener('pointermove', e => {
    if (!grab || !e.buttons) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1], d = data[city]; grab = [e.clientX, e.clientY]; went += Math.abs(dx) + Math.abs(dy); if (went < 6) return;
    cancelAnimationFrame(id); const [x, y, w, h] = cur; cur = [Math.min(d.W - w, Math.max(0, x - dx * w / box.clientWidth)), Math.min(d.H - h, Math.max(0, y - dy * h / box.clientHeight)), w, h]; place();
  });
  box.addEventListener('click', e => { if (went > 8) { e.stopPropagation(); e.preventDefault(); } }, true);
  tabs.forEach(b => { b.onclick = () => { city = b.dataset.city; draw(); }; });
  new ResizeObserver(() => move(true)).observe(box); draw(); return draw;
}
