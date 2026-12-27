// The children's workshop: clay, a torch, and a game about which statue is the oldest.
import { clay } from './clay.js';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], root = document.documentElement, isAr = () => root.lang === 'ar', t = (a, e) => isAr() ? a : e;
const num = n => isAr() ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x === b));

/* Clay */
const ideas = [['قطة من شارعكم', 'A cat from your street'], ['وجه يضحك', 'A laughing face'], ['جمل له سنام', 'A camel with a hump'], ['سمكة من النيل', 'A fish from the Nile'], ['جدّك أو جدّتك', 'Your grandfather or grandmother'], ['طائر على غصن', 'A bird on a branch'], ['أبو الهول كما تتخيله أنت', 'The Sphinx, as you imagine it'], ['شيء لا اسم له بعد', 'Something that has no name yet']];
let idea = 0; const showIdea = () => { $('#idea').textContent = t(...ideas[idea]); };
const c = clay($('#clay')); if (!c) $('.pottery').classList.add('flat');
else {
  const tools = all('[data-tool]'), say = { pull: ['ضع إصبعك على الطين واسحب.', 'Put a finger on the clay and pull.'], add: ['اضغط بإصبعك، فيزيد الطين تحته.', 'Hold your finger down and the clay grows.'], dent: ['اضغط بإصبعك، فيغوص في الطين.', 'Hold your finger down and it sinks in.'], smooth: ['مرّر إصبعك حتى ينعم السطح.', 'Rub until it is smooth.'], eye: ['المس المكان الذي تريد فيه عينًا.', 'Touch the place where you want an eye.'] };
  let now = 'pull'; const help = () => { $('#help').textContent = t(...say[now]); };
  tools.forEach(b => { b.onclick = () => { now = c.tool = b.dataset.tool; press(tools, b); help(); }; });
  const sizes = all('[data-size]'); sizes.forEach(b => { b.onclick = () => { c.size = +b.dataset.size; press(sizes, b); }; });
  const matters = all('[data-matter]'); matters.forEach(b => { b.onclick = () => { c.matter = b.dataset.matter; press(matters, b); }; });
  $('#mirror').onclick = e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', v); c.mirror = v; };
  $('#left').onclick = () => c.turn(-.5); $('#right').onclick = () => c.turn(.5); $('#undo').onclick = () => c.undo(); $('#fresh').onclick = () => c.fresh();
  $('#other').onclick = () => { idea = (idea + 1) % ideas.length; showIdea(); };
  async function picture() {
    await Promise.all([document.fonts.load('700 60px "Reem Kufi"', 'محمود'), document.fonts.load('400 30px "Alexandria"', 'ورشة')]);
    const o = document.createElement('canvas'), x = o.getContext('2d'), s = c.snap(), W = 1200, H = 1400; o.width = W; o.height = H;
    const g = x.createRadialGradient(W * .4, H * .3, 60, W / 2, H / 2, H * .8); g.addColorStop(0, '#efe9dc'); g.addColorStop(1, '#cfc4b0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, 880); x.scale(1, .16); const q = x.createRadialGradient(0, 0, 40, 0, 0, 430); q.addColorStop(0, '#3a2a1f99'); q.addColorStop(1, '#3a2a1f00'); x.fillStyle = q; x.beginPath(); x.arc(0, 0, 430, 0, 7); x.fill(); x.restore();
    const k = 1120 / s.height; x.drawImage(s, W / 2 - s.width * k / 2, 10, s.width * k, 1120);
    x.fillStyle = '#54402f'; x.fillRect(0, 1160, W, H - 1160); x.textAlign = 'center'; x.fillStyle = '#f0c48a'; x.direction = isAr() ? 'rtl' : 'ltr'; const who = $('#who').value.trim() || t('فنان صغير', 'A young sculptor'); let z = 78; do { x.font = `700 ${z}px "Reem Kufi","Amiri",sans-serif`; z -= 4; } while (x.measureText(who).width > 1040 && z > 24); x.fillText(who, W / 2, 1270);
    x.fillStyle = '#f4ede4'; x.font = '400 30px "Alexandria",sans-serif'; x.fillText(t('ورشة الصغار، موقع محمود مختار', 'The children’s workshop, Mahmoud Mokhtar'), W / 2, 1336);
    return new File([await new Promise(r => o.toBlob(r, 'image/jpeg', .92))], 'mokhtar-kids.jpg', { type: 'image/jpeg' });
  }
  const down = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('#saved').innerHTML = '<span class="ar">حُفظت صورة تمثالك في جهازك.</span><span class="en">The picture of your statue is saved on your device.</span>'; };
  $('#save').onclick = async () => down(await picture());
  $('#share').onclick = async () => { const f = await picture(); if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else down(f); };
  onLang(help);
}
onLang(showIdea);

/* Torch. Places are shares of the picture: x, y, radius. */
const finds = [
  { x: .22, y: .30, r: .13, q: ['أين تضع الفتاة يدها؟', 'Where does the girl rest her hand?'], a: ['على رأس أبي الهول، كأنها توقظه من نوم طويل.', 'On the Sphinx’s head, as if waking him from a long sleep.'] },
  { x: .80, y: .07, r: .17, q: ['ماذا ترفع بيدها الأخرى؟', 'What does she lift with her other hand?'], a: ['ترفع الطرحة عن وجهها لترى أمامها. وهي فلاحة، وهي مصر أيضًا.', 'She lifts the veil from her face to see ahead. She is a village girl, and she is Egypt too.'] },
  { x: .42, y: .95, r: .20, q: ['بماذا يمسك أبو الهول بالأرض؟', 'What does the Sphinx grip the ground with?'], a: ['بمخالبه. أبو الهول القديم راقد، أما هذا فينهض على ساقيه الأماميتين.', 'His claws. The old Sphinx lies down. This one is getting up on his front legs.'] },
];
const dark = $('#dark'), pic = dark.querySelector('.lit'); let found = new Set();
const lamp = e => { const r = dark.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; dark.style.setProperty('--x', x * 100 + '%'); dark.style.setProperty('--y', y * 100 + '%'); return [x, y, r]; };
function clues() { $('#clues').innerHTML = finds.map((f, i) => `<li class="${found.has(i) ? 'yes' : ''}"><strong>${t(...f.q)}</strong>${found.has(i) ? `<p>${t(...f.a)}</p>` : ''}</li>`).join(''); $('#torch-end').hidden = found.size < finds.length; dark.classList.toggle('all', found.size === finds.length); }
dark.addEventListener('pointermove', lamp);
dark.addEventListener('pointerdown', e => {
  const [x, y, r] = lamp(e), k = r.height / r.width, i = finds.findIndex((f, j) => !found.has(j) && Math.hypot(x - f.x, (y - f.y) * k) < f.r); if (i < 0) return;
  found.add(i); const d = document.createElement('i'); d.style.left = finds[i].x * 100 + '%'; d.style.top = finds[i].y * 100 + '%'; dark.append(d); clues();
});
onLang(clues);

/* Oldest first */
const statues = [
  { img: 'nahda-s', y: 1928, n: ['نهضة مصر', 'Egypt’s Awakening'], w: ['١٩٢٨', '1928'], a: ['جمع فيه مختار أبا الهول القديم وفلاحة من زمنه.', 'Mokhtar brought the old Sphinx together with a village girl of his own time.'] },
  { img: 'old-nefertiti', y: -1345, n: ['نفرتيتي', 'Nefertiti'], w: ['نحو ١٣٤٥ قبل الميلاد', 'About 1345 BC'], a: ['وُجد رأسها في ورشة نحّات مصري اسمه تحتمس.', 'Her head was found in the workshop of an Egyptian sculptor named Thutmose.'] },
  { img: 'old-thinker', y: 1904, n: ['المفكر', 'The Thinker'], w: ['١٩٠٤', '1904'], a: ['صنعه رودان في باريس، ومختار يومئذ ولد في نحو الثالثة عشرة.', 'Rodin made it in Paris, when Mokhtar was a boy of about thirteen.'] },
  { img: 'old-sphinx', y: -2500, n: ['أبو الهول', 'The Great Sphinx'], w: ['نحو ٢٥٠٠ قبل الميلاد', 'About 2500 BC'], a: ['نُحت من صخر الهضبة نفسها عند الأهرام.', 'It was carved out of the rock of the plateau itself, beside the pyramids.'] },
];
const right = [...statues].sort((a, b) => a.y - b.y); let step = 0;
function shelf() {
  $('#shelf').innerHTML = statues.map((s, i) => { const k = right.indexOf(s), ok = k < step; return `<li class="${ok ? 'ok' : ''}" style="--o:${step === 4 ? k : i}"><button type="button" data-i="${i}" ${ok ? 'disabled' : ''}><img src="img/${s.img}.webp" alt="" loading="lazy" class="${s.img === 'nahda-s' ? 'cut' : ''}">${ok ? `<b>${num(k + 1)}</b>` : ''}<strong>${t(...s.n)}</strong></button>${ok ? `<p><em>${t(...s.w)}</em>${t(...s.a)}</p>` : ''}</li>`; }).join('');
  $('#ask').textContent = step === 0 ? t('أي هذه التماثيل هو الأقدم؟ المسه.', 'Which of these statues is the oldest? Touch it.') : step < 4 ? t('صحيح! ومن بعده؟', 'Right! Which came next?') : t('رتّبتها كلها. بين أبي الهول القديم وأبي هول مختار نحو ٤٤٠٠ سنة، فانظر إلى غطاء الرأس في التمثالين.', 'You put them all in order. About 4,400 years separate the old Sphinx from Mokhtar’s. Compare their headdresses.');
  $('#again').hidden = step < 4;
}
$('#shelf').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (statues[b.dataset.i] === right[step]) { step++; shelf(); } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); $('#ask').textContent = t('هناك ما هو أقدم منه. جرّب غيره.', 'Something here is older. Try another.'); } };
$('#again').onclick = () => { step = 0; shelf(); };
onLang(shelf);

/* Language */
function onLang(f) { (onLang.list ||= []).push(f); }
function speak(l) { root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = t('ورشة الصغار، محمود مختار', 'The children’s workshop, Mahmoud Mokhtar'); all('[data-ar]').forEach(e => { const v = t(e.dataset.ar, e.dataset.en); if (e.matches('input')) e.placeholder = v; e.setAttribute('aria-label', v); if (e.matches('button')) e.title = v; }); onLang.list.forEach(f => f()); }
$('#lang').onclick = () => { const l = isAr() ? 'en' : 'ar'; speak(l); try { localStorage.setItem('mokhtar-lang', l); } catch {} };
let saved; try { saved = localStorage.getItem('mokhtar-lang'); } catch {} speak(saved === 'en' ? 'en' : 'ar');
