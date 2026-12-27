import { stone } from './stone.js';
import { wind } from './wind.js';
import { room } from './room.js';
import { dawn } from './dawn.js';
import { streets } from './streets.js';
import { unseen } from './unseen.js';
import { workshop } from './workshop.js';
import { maps } from './maps.js';
import { museum } from './museum.js';
import { toggle } from './sound.js';
import { flip, has, notebook, onChange } from './visit.js';
import { works, others } from './works.js';
import { years } from './years.js';

const $ = s => document.querySelector(s), bar = document.querySelector('header'), root = document.documentElement;
import { icon, name } from './icons.js';
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const isAr = () => root.lang === 'ar';
let current = 0, gallery, tour, leaf;
const keepLabel = id => has(id) ? (isAr() ? 'حذف من قائمة الزيارة' : 'In my notebook. Remove') : (isAr() ? 'إضافة إلى قائمة الزيارة' : 'Add to my visit notebook');

function keepButton(b, id) { b.innerHTML = icon(has(id) ? 'kept' : 'keep'); name(b, keepLabel(id)); b.setAttribute('aria-pressed', has(id)); }
function caption(i) {
  current = i; const w = works[i], a = isAr();
  $('#w-title').textContent = a ? w.ar : w.en;
  $('#w-meta').textContent = [w.year && (a ? ar(w.year) : w.year), a ? w.mar : w.men].filter(Boolean).join(a ? '، ' : ', ');
  $('#w-text').textContent = a ? w.tar : w.ten;
  keepButton($('#w-keep'), w.id);
  document.querySelectorAll('#index button').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
function labels() {
  const a = isAr();
  document.querySelectorAll('#index button').forEach((b, i) => { b.textContent = a ? works[i].ar : works[i].en; });
  document.querySelectorAll('[data-label-ar]').forEach(e => { const t = a ? e.dataset.labelAr : e.dataset.labelEn; if (e.matches('button')) name(e, t); else e.setAttribute('aria-label', t); });
  document.title = a ? 'محمود مختار' : 'Mahmoud Mokhtar';
  caption(current); tour?.write(); leaf?.(); atlas(); sayLabel(); sayWhere();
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
years($('#years'));
const rows = [...works.map((w, i) => ({ ...w, i })), ...others].sort((a, b) => (a.year || '9').localeCompare(b.year || '9'));
$('#catalogue').innerHTML = rows.map(w => `<tr><td>${two(ar(w.year || ''), w.year || '')}</td><th scope="row"><a href="${w.to || '#works'}" ${w.i >= 0 ? `data-work="${w.i}"` : ''}>${two(w.ar, w.en)}</a></th><td>${two(w.mar, w.men)}</td></tr>`).join('');
document.querySelectorAll('[data-work]').forEach(x => { x.onclick = e => { if (gallery) { e.preventDefault(); gallery.go(+x.dataset.work); } }; });
const SA4 = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], SA3 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], BY4 = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], PD = ['Public domain'], CC0 = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'];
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
  ['قاعة الذكريات وباب المتحف وواجهته', 'Memorial room, door and façade of the museum', 'Mohamed shokry algarnosy', SA4, file('File:متحف_محمود_مختار4653_16.jpg')],
  ['مختار في مرسمه، و«نهضة مصر» أثناء النحت', 'Mokhtar in his studio, and Egypt’s Awakening being carved', 'Wikimedia', PD, 'https://uk.wikipedia.org/wiki/Файл:Махмуд_Мухтар.jpg'],
  ['التسجيل الموسيقي: بشرف حجاز، ١٩٣١', 'Recording: Bashraf in maqam Hijaz, 1931', 'Odeon, Musik des Orients', PD, file('File:Baschrav_Kuzum_Maqam_Hijaz_part_1_(1931).ogg')],
  ['صالون الفنانين الفرنسيين، ١٩٢٠', 'Salon des Artistes Français, 1920', 'Auguste Léon, Musée Albert-Kahn', CC0, file('File:Le_Salon_des_artistes_français_au_Grand_Palais,_la_sculpture_-_A21454X.jpg')],
  ['ميدالية الصالون، ١٩٠١', 'Medal of the Salon, 1901', 'Daniel Dupuis, Smithsonian American Art Museum', CC0, file('File:Société_des_Artistes_Français,_Salon_de_1901,_Médaille_de_2me_Classe_Peinture_Awarded_to_Mr._H._Hartwich_SAAM-1970.215_3.jpg')],
  ['قاعة برنهايم جون، نحو ١٩١٠', 'Bernheim-Jeune gallery, about 1910', 'Wikimedia Commons', PD, file('File:Bernheim_Jeune,_Paris,_1910.jpg')],
  ['صورة مختار', 'Portrait of Mokhtar', 'Wikimedia Commons', PD, file('File:Mahmoud_Mokhtar.jpg')],
];
$('#credits').innerHTML = photos.map(([a, e, by, l, src]) => `<li><a href="${src}">${two(a, e)}</a>, <bdi>${by}</bdi>, <bdi>${l[1] ? `<a href="${l[1]}">${l[0]}</a>` : two('ملكية عامة', l[0])}</bdi></li>`).join('');
$('#lang').onclick = () => language(isAr() ? 'en' : 'ar');
$('#prev').onclick = () => gallery?.step(-1);
$('#next').onclick = () => gallery?.step(1);

$('#w-keep').onclick = () => flip(works[current].id);
onChange(() => caption(current));
const atlas = maps($('#visit'), () => root.lang === 'ar' ? 'ar' : 'en');
leaf = notebook($('#visit'), () => root.lang === 'ar' ? 'ar' : 'en');
const sayBtn = $('#sound'); function sayLabel() { const o = sayBtn.getAttribute('aria-pressed') === 'true'; name(sayBtn, isAr() ? 'الصوت' : 'Sound'); sayBtn.innerHTML = icon(o ? 'sound' : 'mute'); }
sayBtn.onclick = async () => { const o = await toggle(); sayBtn.setAttribute('aria-pressed', o); sayLabel(); const n = $('#song'); n.classList.toggle('show', o); clearTimeout(n.t); n.t = setTimeout(() => n.classList.remove('show'), 7000); };
const menu = $('#chapters'), links = [...menu.querySelectorAll('li a')], pics = [...menu.querySelectorAll('.stage img')];
function preview(i) {
  menu.style.setProperty('--field', links[i].dataset.field);
  pics.forEach((p, k) => { if (k === i && !p.src) p.src = p.dataset.src; p.classList.toggle('on', k === i); });
}
function openMenu() {
  const i = Math.max(0, links.findIndex(a => a.hash === '#' + (bar.dataset.at || 'block')));
  links.forEach((a, k) => a.toggleAttribute('aria-current', k === i)); preview(i); menu.showModal(); links[i].focus({ preventScroll: true });
}
$('#menu').onclick = openMenu; $('#here').onclick = openMenu; menu.querySelector('.close').onclick = () => menu.close();
links.forEach((a, i) => { a.onpointerenter = a.onfocus = () => preview(i); a.onclick = e => { if (!a.hash) return; e.preventDefault(); menu.close(); document.querySelector(a.hash).scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', a.hash); }; });
function sayWhere() { const i = links.findIndex(a => a.hash === '#' + bar.dataset.at); $('#here').textContent = i > 0 ? links[i].querySelector('strong ' + (isAr() ? '.ar' : '.en')).textContent : ''; }

let saved; try { saved = localStorage.getItem('mokhtar-lang'); } catch {}
if (saved === 'en') language('en'); else labels();

const fields = [...document.querySelectorAll('[data-bar]')], line = $('#line');
const tint = () => {
  const f = fields.findLast(s => s.getBoundingClientRect().top <= 36);
  line.style.transform = `scaleX(${scrollY / (root.scrollHeight - innerHeight || 1)})`;
  if (!f) return; bar.dataset.on = f.dataset.bar;
  if (bar.dataset.at !== f.id) { bar.dataset.at = f.id; sayWhere(); }
};
addEventListener('scroll', tint, { passive: true }); tint();

stone($('#block'), $('#block canvas'));
wind($('#khamaseen'), $('#khamaseen canvas'));
tour = museum($('#museum'), () => root.lang === 'ar' ? 'ar' : 'en', id => gallery?.go(works.findIndex(w => w.id === id)), { button: keepButton, flip }); tour.write();
dawn($('#awakening'), $('#awakening canvas'));
workshop($('#workshop'), isAr);
unseen($('#unseen'), $('#unseen canvas'));
streets($('#streets'), $('#streets canvas'));
gallery = await room($('#works'), $('#works canvas'), caption);
