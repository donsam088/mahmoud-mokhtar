// The museum walk. Scroll to go from room to room, move to look around, touch a marker to step closer.
import { level } from './sound.js';
import { whileVisible, progress, still, ramp, clamp } from './gl.js';
import { halls } from './halls.js';

export function museum(section, lang, toWork, book) {
  const view = section.querySelector('.view'), nav = section.querySelector('.plan'), $ = s => section.querySelector(s), N = halls.length;
  const rooms = halls.map((h, i) => {
    const el = document.createElement('div'); el.className = 'room'; el.innerHTML = '<div class="look"><img alt=""></div>'; view.append(el);
    const look = el.firstChild, img = look.firstChild;
    h.marks.forEach((m, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mark'; b.style.left = m.x * 100 + '%'; b.style.top = m.y * 100 + '%';
      b.onclick = e => { e.stopPropagation(); open(i, near === m ? null : m); }; look.append(b); m.el = b;
    });
    const li = document.createElement('button'); li.type = 'button'; li.onclick = () => go(i); nav.append(li);
    return { el, look, img, li, ar: h.ratio };
  });
  let at = -1, near = null, q = 0, aim = [.5, .5], cam = [.5, .5], zoom = 1, spot = [.5, .5], drag = null, off = 0, moved = 0;

  const t = o => o[lang()] || '';
  function write() {
    if (at < 0) return; const h = halls[at];
    $('.h-title').textContent = t(h.title); $('.h-text').textContent = t(h.text);
    rooms.forEach((r, i) => { r.li.textContent = t(halls[i].nav || halls[i].title); if (i === at) r.li.setAttribute('aria-current', 'true'); else r.li.removeAttribute('aria-current'); });
    halls.forEach((x, i) => { rooms[i].img.alt = t(x.title); x.marks.forEach(m => m.el.setAttribute('aria-label', t(m.name))); });
    const c = $('.card'); c.hidden = !near; view.classList.toggle('near', !!near);
    if (near) {
      $('.c-name').textContent = t(near.name); $('.c-meta').textContent = t(near.meta || {}); $('.c-text').textContent = t(near.text || {});
      const b = $('.c-lamp'); b.hidden = !near.work; b.onclick = () => toWork(near.work);
      const k = $('.c-keep'); k.hidden = !near.work; book.button(k, near.work); k.onclick = () => { book.flip(near.work); write(); };
    }
  }
  function open(i, m) { near = m; if (m) spot = [m.x, m.y]; halls.forEach(h => h.marks.forEach(x => x.el.classList.toggle('on', x === m))); write(); }
  function load(i) { const r = rooms[i]; if (r && !r.img.src) r.img.src = `img/${halls[i].img}.webp`; }
  function go(i) { const r = section.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (clamp(i, 0, N - 1) + .5) / N, behavior: 'instant' }); }
  $('.c-close').onclick = () => open(at, null);
  addEventListener('keydown', e => { if (e.key === 'Escape' && near) open(at, null); });
  let grab = null;
  view.addEventListener('pointerdown', e => { moved = 0; if (near) grab = [e.clientX, e.clientY]; });
  addEventListener('pointerup', () => { grab = null; });
  view.addEventListener('pointermove', e => {
    if (near && grab) {
      const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; grab = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      const b = rooms[at].look.getBoundingClientRect(), hx = innerWidth / 2 / b.width, hy = view.clientHeight / b.height;
      spot = [clamp(spot[0] - dx / b.width, hx, 1 - hx), clamp(spot[1] - dy / b.height, .42 * hy, 1 - .58 * hy)]; return;
    }
    if (e.pointerType === 'mouse') { aim = [e.clientX / innerWidth, e.clientY / innerHeight]; return; }
    if (drag) { const d = e.clientX - drag; drag = e.clientX; moved += Math.abs(d); aim[0] = clamp(aim[0] - d / innerWidth * 1.3); }
  });
  view.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') drag = e.clientX; });
  addEventListener('pointerup', () => { drag = null; });
  view.addEventListener('click', () => { if (near && moved < 8) open(at, null); });

  whileVisible(view, () => {
    q += (progress(section) * N - q) * (still ? 1 : .14);
    const i = clamp(Math.floor(q), 0, N - 1), u = q - i;
    if (i !== at) { at = i; near = null; [i, i + 1, i - 1].forEach(load); open(i, null); if (innerWidth < innerHeight) aim[0] = halls[i].start ?? .5; }
    for (const k of [0, 1]) cam[k] += (aim[k] - cam[k]) * (still ? 1 : .07);
    zoom += ((near ? (innerWidth < 700 ? 1.7 : 2) : 1) - zoom) * (still ? 1 : .09);
    const W = innerWidth, H = view.clientHeight;
    rooms.forEach((r, k) => {
      const here = k === i; r.el.style.visibility = here ? 'visible' : 'hidden'; if (!here) return;
      // Dark at both thresholds; the room grows a little as you walk through it.
      const into = i === 0 ? 1 : ramp(u, 0, .13), out = i === N - 1 ? 1 : 1 - ramp(u, .87, 1);
      r.el.style.opacity = into * out * (halls[i].dark ? .32 : 1); level('room', 1);
      const h = Math.max(H * 1.06, W * 1.06 / r.ar), w = h * r.ar, step = .96 + u * .12 + (1 - into) * -.08 + (1 - out) * .35;
      const s = step * zoom, px = near ? spot[0] : cam[0], py = near ? spot[1] : .5 + (cam[1] - .5) * .5, sx = near && W > 900 ? .5 : .5;
      let x = W * sx - px * w * s, y = H * (near ? .42 : .5) - py * h * s;
      if (!near || zoom < 1.3) { const f = clamp((zoom - 1) / .6); x = x * f + (-(w * s - W) * clamp(cam[0])) * (1 - f); y = y * f + (-(h * s - H) * (.5 + (cam[1] - .5) * .5)) * (1 - f); }
      x = Math.min(0, Math.max(W - w * s, x)); y = Math.min(0, Math.max(H - h * s, y));
      r.look.style.width = w + 'px'; r.look.style.height = h + 'px'; r.look.style.transform = `translate(${x}px,${y}px) scale(${s})`; r.look.style.setProperty('--k', 1 / s);
    });
  }, () => level('room', 0));
  return { write, go };
}
