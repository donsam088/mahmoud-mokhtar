import { stone } from './stone.js';
import { wind } from './wind.js';
import { room } from './room.js';
import { dawn } from './dawn.js';
import { streets } from './streets.js';
import { museum } from './museum.js';
import { toggle } from './sound.js';
import { flip, has, notebook, onChange } from './visit.js';
import { works, others } from './works.js';
import { life } from './life.js';

const $ = s => document.querySelector(s), root = document.documentElement;
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const isAr = () => root.lang === 'ar';
let current = 0, gallery, tour, leaf;
const keepLabel = id => has(id) ? (isAr() ? 'في دفتر زيارتي. احذفه' : 'In my notebook. Remove') : (isAr() ? 'أضفه إلى دفتر زيارتي' : 'Add to my visit notebook');

function caption(i) {
  current = i; const w = works[i], a = isAr();
  $('#w-title').textContent = a ? w.ar : w.en;
  $('#w-meta').textContent = [w.year && (a ? ar(w.year) : w.year), a ? w.mar : w.men].filter(Boolean).join(a ? '، ' : ', ');
  $('#w-text').textContent = a ? w.tar : w.ten;
  $('#w-keep').textContent = keepLabel(w.id);
  document.querySelectorAll('#index button').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
function labels() {
  const a = isAr();
  document.querySelectorAll('#index button').forEach((b, i) => { b.textContent = a ? works[i].ar : works[i].en; });
  document.querySelectorAll('[data-label-ar]').forEach(e => e.setAttribute('aria-label', a ? e.dataset.labelAr : e.dataset.labelEn));
  document.title = a ? 'محمود مختار' : 'Mahmoud Mokhtar';
  caption(current); tour?.write(); leaf?.(); sayLabel();
}
function language(l) {
  const y = scrollY / (root.scrollHeight - innerHeight || 1);
  root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; labels();
  scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' });
  try { localStorage.setItem('mokhtar-lang', l); } catch {}
}

$('#index').innerHTML = works.map(() => '<li><button type="button"></button></li>').join('');
document.querySelectorAll('#index button').forEach((b, i) => { b.onclick = () => gallery?.go(i); });
const two = (a, e) => `<span class="ar">${a}</span><span class="en">${e}</span>`;
$('#life').innerHTML = life.map(([y, a, e]) => `<li><b>${two(ar(y), y)}</b><p>${two(a, e)}</p></li>`).join('');
const rows = [...works.map((w, i) => ({ ...w, i })), ...others].sort((a, b) => (a.year || '9').localeCompare(b.year || '9'));
$('#catalogue').innerHTML = rows.map(w => `<tr><td>${two(ar(w.year || ''), w.year || '')}</td><th scope="row"><a href="${w.to || '#works'}" ${w.i >= 0 ? `data-work="${w.i}"` : ''}>${two(w.ar, w.en)}</a></th><td>${two(w.mar, w.men)}</td></tr>`).join('');
document.querySelectorAll('[data-work]').forEach(x => { x.onclick = e => { if (gallery) { e.preventDefault(); gallery.go(+x.dataset.work); } }; });
const SA4 = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], SA3 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], BY4 = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], PD = ['Public domain'];
const file = n => 'https://commons.wikimedia.org/wiki/' + n;
const photos = [
  ['متحف محمود مختار، القاعات وتسع قطع', 'Mahmoud Mokhtar Museum, rooms and nine pieces', 'Amr F. Nagy', SA4, file('Category:Mahmoud_Mokhtar_museum')],
  ['نهضة مصر، من الجانب', 'Egypt’s Awakening, side view', 'لا روسا', SA4, file('File:Nahdet_Masr_estatue_00_(1).JPG')],
  ['نهضة مصر، من الأمام', 'Egypt’s Awakening, front', 'Wikimedia Commons', PD, works[0].src],
  ['نهضة مصر، بالأبيض والأسود', 'Egypt’s Awakening, black and white', 'Fortepan 93182', SA3, file('Category:Egypt%27s_Renaissance_statue')],
  ['سعد زغلول، القاهرة', 'Saad Zaghloul, Cairo', 'MarSaf', SA4, file('Special:Search?search=Памятник+Сааду+Заглулу+в+Каире')],
  ['سعد زغلول، الإسكندرية', 'Saad Zaghloul, Alexandria', 'Marsupium', BY4, file('File:Saad_Zaghloul_square_06.jpg')],
  ['كاتمة الأسرار', 'The Secret Keeper', 'Marsupium', BY4, file('File:Mahmoud_Moukhtar_-_The_Secret_Keeper_-_Shalalat_Garden,_Alexandria_-_nighttime_view_01.jpg')],
  ['على ضفاف النيل', 'On the Banks of the Nile', 'Francesco Bini', SA4, works.find(w => w.id === 'banks').src],
  ['الخماسين', 'Khamaseen', 'Wikimedia Commons', PD, file('File:Al-Khamasin.jpg')],
  ['عروس النيل', 'Bride of the Nile', 'Wikimedia Commons', PD, works.find(w => w.id === 'bride').src],
  ['صورة مختار', 'Portrait of Mokhtar', 'Wikimedia Commons', PD, file('File:Mahmoud_Mokhtar.jpg')],
];
$('#credits').innerHTML = photos.map(([a, e, by, l, src]) => `<li><a href="${src}">${two(a, e)}</a>, <bdi>${by}</bdi>, <bdi>${l[1] ? `<a href="${l[1]}">${l[0]}</a>` : two('ملكية عامة', l[0])}</bdi></li>`).join('');
$('#lang').onclick = () => language(isAr() ? 'en' : 'ar');
$('#prev').onclick = () => gallery?.step(-1);
$('#next').onclick = () => gallery?.step(1);

$('#w-keep').onclick = () => flip(works[current].id);
onChange(() => caption(current));
leaf = notebook($('#visit'), () => root.lang === 'ar' ? 'ar' : 'en');
const sayBtn = $('#sound'); function sayLabel() { const o = sayBtn.getAttribute('aria-pressed') === 'true'; sayBtn.textContent = isAr() ? (o ? 'أسكت الصوت' : 'شغّل الصوت') : (o ? 'Sound off' : 'Sound on'); }
sayBtn.onclick = () => { sayBtn.setAttribute('aria-pressed', toggle()); sayLabel(); };
const menu = $('#menu'), shut = () => { document.body.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.onclick = () => menu.setAttribute('aria-expanded', document.body.classList.toggle('open'));
document.querySelectorAll('header a').forEach(a => a.addEventListener('click', shut));

let saved; try { saved = localStorage.getItem('mokhtar-lang'); } catch {}
if (saved === 'en') language('en'); else labels();

// The header takes its colour from the field underneath it.
const bar = $('header'), fields = [...document.querySelectorAll('[data-bar]')];
const tint = () => { const f = fields.findLast(s => s.getBoundingClientRect().top <= 36); if (f) bar.dataset.on = f.dataset.bar; const id = f.id; if (bar.dataset.at !== id) { bar.dataset.at = id; document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + id)); } bar.classList.toggle('away', $('footer').getBoundingClientRect().top < -30); };
addEventListener('scroll', tint, { passive: true }); tint();

stone($('#block'), $('#block canvas'));
wind($('#khamaseen'), $('#khamaseen canvas'));
tour = museum($('#museum'), () => root.lang === 'ar' ? 'ar' : 'en', id => gallery?.go(works.findIndex(w => w.id === id)), { label: keepLabel, flip }); tour.write();
dawn($('#awakening'), $('#awakening canvas'));
streets($('#streets'), $('#streets canvas'));
gallery = await room($('#works'), $('#works canvas'), caption);
