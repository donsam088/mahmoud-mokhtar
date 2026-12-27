// His life as one long line. Above it, Egypt; below it, Mokhtar; standing on it, the works, in the years he made them.
// The line is the old Egyptian sign for water. It goes flat when he dies and moves again when his museum opens.
import { life, egypt, figures, eras } from './life.js';
import { works } from './works.js';
import { whileVisible, progress, still, clamp } from './gl.js';
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), two = (a, e) => `<span class="ar">${a}</span><span class="en">${e}</span>`;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function years(section) {
  const $ = s => section.querySelector(s), pin = $('.pin'), track = $('.track'), big = [...section.querySelectorAll('.big-year span')], nav = $('.eras'), intro = $('.intro');
  const all = [...new Set([...life, ...egypt, ...figures].map(x => x[0]))].sort();
  const to = { khamaseen: ['#khamaseen', 'الخماسين', 'Khamaseen'], saad: ['#streets', 'سعد زغلول', 'Saad Zaghloul'] };
  track.innerHTML = '<svg class="ripple" aria-hidden="true"><path/></svg><p class="hush">' + two('ثمانية عشر عامًا، ولا متحف يحفظ أعماله', 'Eighteen years without a museum') + '</p>' + all.map(y => {
    const L = life.filter(x => x[0] === y), E = egypt.filter(x => x[0] === y), F = figures.filter(x => x[0] === y);
    return `<article data-y="${y}">${E.map(x => `<div class="up"><p>${two(x[1], x[2])}</p>${L.length ? '' : `<b>${two(ar(y), y)}</b>`}</div>`).join('')}${F.map(x => {
      const i = works.findIndex(w => w.id === x[3]), w = works[i], n = w ? [w.ar, w.en] : to[x[3]].slice(1);
      return `<a class="fig" href="${w ? '#works' : to[x[3]][0]}" ${w ? `data-work="${i}"` : ''} data-label-ar="${n[0]}" data-label-en="${n[1]}" style="--k:${x[2]}"><img src="img/${x[1]}.webp" alt=""></a>`; }).join('')}${L.map(x => `<div class="down"><b>${two(ar(y), y)}</b><p>${two(x[1], x[2])}</p></div>`).join('')}</article>`; }).join('');
  nav.innerHTML = eras.map(e => `<button type="button">${two(e[2], e[3])}</button>`).join('');
  const arts = [...track.querySelectorAll('article')], shades = eras.map(e => rgb(e[1])), tabs = [...nav.children]; let at = [], W = 0, wide = 0, run = 0, q = -1;
  const x = y => at[all.indexOf(y)];
  function lay() {
    wide = pin.clientWidth; const phone = wide < 860, H = pin.clientHeight * .54, step = phone ? 270 : 330; let c = phone ? wide * .9 : wide * .56; at = [];
    const cap = (k, r) => Math.min(H * k, (phone ? .8 : .5) * wide / r);
    arts.forEach((a, i) => {
      const y = all[i], gap = i ? +y - +all[i - 1] : 0; c += y === '1952' ? wide * 1.25 : Math.min(gap - 1, 6) * 26; at.push(c);
      let u = 0; const up = a.querySelector('.up'); if (up) u += phone ? 225 : 265;
      a.querySelectorAll('.fig').forEach(f => { f.style.setProperty('--x', u + 'px'); const im = f.firstChild, r = shape[im.getAttribute('src').slice(4, -5)]; const h = cap(+f.style.getPropertyValue('--k'), r); f.style.height = h + 'px'; f.style.width = h * r + 'px'; u += h * r + 34; });
      a.style.setProperty('--at', c + 'px'); c += Math.max(step, u + 20);
    });
    W = c + wide * .25; run = W - wide; track.style.width = W + 'px'; section.style.height = run + innerHeight + 'px';
    const s = $('.ripple'), a = x('1934') + 60, b = x('1952') - 30; s.setAttribute('width', W); s.setAttribute('viewBox', `0 0 ${W} 20`);
    let d = 'M0 10', up = 1; for (let k = 11; k < W; k += 11) { const calm = k > a && k < b ? 0 : Math.min(1, Math.abs(k - (k <= a ? a : b)) / 260); d += `L${k} ${10 - up * 6 * calm}`; up = -up; } s.firstChild.setAttribute('d', d);
    $('.hush').style.setProperty('--at', (a + b) / 2 + 'px');
  }
  const seek = (px, smooth = true) => scrollTo({ top: section.getBoundingClientRect().top + scrollY + clamp(px - wide * .3, 0, run), behavior: smooth && !still ? 'smooth' : 'instant' });
  tabs.forEach((b, i) => { b.onclick = () => seek(x(eras[i][0])); });
  arts.forEach((a, i) => a.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) seek(at[i] + (e.target.offsetLeft ? 0 : 0), false); }));
  lay(); new ResizeObserver(() => { if (pin.clientWidth !== wide) lay(); }).observe(pin);
  let shown = '', era = -1;
  whileVisible(pin, () => {
    const p = progress(section); q = q < 0 ? p : q + (p - q) * (still ? 1 : .14); const go = q * run, eye = go + wide * .42, dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    intro.style.transform = `translate3d(${dir * go}px,0,0)`; track.style.transform = `translate3d(${dir * go}px,0,0)`;
    let i = 0; while (i < at.length - 1 && at[i + 1] <= eye) i++;
    const n = i < at.length - 1 ? clamp((eye - at[i]) / (at[i + 1] - at[i])) : 0, year = eye < at[0] ? all[0] : String(Math.floor(+all[i] + n * ((+all[i + 1] || +all[i]) - +all[i])));
    if (year !== shown) { shown = year; big[0].textContent = ar(year); big[1].textContent = year; }
    arts.forEach((a, k) => { a.style.opacity = clamp(1.35 - Math.max(0, Math.abs(at[k] + 160 - eye) - Math.max(170, wide * .2)) / Math.max(260, wide * .42), .25, 1); });
    let e = 0; eras.forEach((r, k) => { if (x(r[0]) <= eye) e = k; });
    const nx = shades[e + 1], t = nx ? clamp((eye - x(eras[e + 1][0])) / (wide * .3) + 1) : 0, c = shades[e].map((v, k) => Math.round(v + ((nx ? nx[k] : v) - v) * t));
    section.style.backgroundColor = `rgb(${c})`;
    if (e !== era) { era = e; tabs.forEach((b, k) => { if (k === e) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
  });
}
// Width over height of each cut-out, so the line can be laid out before the pictures arrive.
const shape = { ibnbalad: 338 / 837, nahda: 538 / 873, siesta: 517 / 473, sadness: 321 / 741, sheikh: 873 / 1059, nahdaside: 1090 / 850, river: 584 / 856, khamaseen: 839 / 1150, bride: 449 / 900, guardian: 629 / 674, 'saad-cairo': 280 / 766 };
