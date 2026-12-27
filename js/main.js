import { stone } from './stone.js';
import { wind } from './wind.js';
import { room } from './room.js';
import { works } from './works.js';

const $ = s => document.querySelector(s), root = document.documentElement;
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const isAr = () => root.lang === 'ar';
let current = 0, gallery;

function caption(i) {
  current = i; const w = works[i], a = isAr();
  $('#w-title').textContent = a ? w.ar : w.en;
  $('#w-meta').textContent = (a ? ar(w.year) + '، ' + w.mar : w.year + ', ' + w.men);
  $('#w-text').textContent = a ? w.tar : w.ten;
  const p = $('#w-photo'); p.textContent = (a ? 'صورة: ' : 'Photo: ') + w.by[0] + ' (' + (a && !w.by[2] ? 'ملكية عامة' : w.by[1]) + ')'; p.href = w.src;
  document.querySelectorAll('#index button').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
function labels() {
  const a = isAr();
  document.querySelectorAll('#index button').forEach((b, i) => { b.textContent = a ? works[i].ar : works[i].en; });
  document.querySelectorAll('[data-label-ar]').forEach(e => e.setAttribute('aria-label', a ? e.dataset.labelAr : e.dataset.labelEn));
  document.title = a ? 'محمود مختار' : 'Mahmoud Mokhtar';
  caption(current);
}
function language(l) {
  const y = scrollY / (root.scrollHeight - innerHeight || 1);
  root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; labels();
  scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' });
  try { localStorage.setItem('mokhtar-lang', l); } catch {}
}

$('#index').innerHTML = works.map(() => '<li><button type="button"></button></li>').join('');
document.querySelectorAll('#index button').forEach((b, i) => { b.onclick = () => gallery?.go(i); });
$('#credits').innerHTML = works.map(w => `<li><a href="${w.src}"><span class="ar" lang="ar">${w.ar}</span><span class="en" lang="en">${w.en}</span></a>, ${w.by[0]}, ${w.by[2] ? `<a href="${w.by[2]}">${w.by[1]}</a>` : w.by[1]}</li>`).join('');
$('#lang').onclick = () => language(isAr() ? 'en' : 'ar');
$('#prev').onclick = () => gallery?.step(-1);
$('#next').onclick = () => gallery?.step(1);

let saved; try { saved = localStorage.getItem('mokhtar-lang'); } catch {}
if (saved === 'en') language('en'); else labels();

// The header takes its colour from the field underneath it.
const bar = $('header'), fields = [...document.querySelectorAll('[data-bar]')];
const tint = () => { const f = fields.findLast(s => s.getBoundingClientRect().top <= 36); if (f) bar.dataset.on = f.dataset.bar; bar.classList.toggle('away', $('footer').getBoundingClientRect().top < -30); };
addEventListener('scroll', tint, { passive: true }); tint();

stone($('#block'), $('#block canvas'));
wind($('#khamaseen'), $('#khamaseen canvas'));
gallery = await room($('#works'), $('#works canvas'), caption);
