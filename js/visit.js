// The visit notebook. Kept in this browser only.
import { icon, name } from './icons.js';
import { works } from './works.js';
let list = []; try { list = JSON.parse(localStorage.getItem('mokhtar-visit')) || []; } catch {}
list = list.filter(x => x && works.some(w => w.id === x.id));
const keep = () => { try { localStorage.setItem('mokhtar-visit', JSON.stringify(list)); } catch {} };
const place = { nahda: ['أمام جامعة القاهرة، الجيزة', 'Before Cairo University, Giza'], bride: ['متحف الفن المصري الحديث، الجزيرة', 'Museum of Modern Egyptian Art, Gezira'] };
const where = id => place[id] || ['متحف محمود مختار', 'Mahmoud Mokhtar Museum'];
const heard = new Set(); export const onChange = f => heard.add(f);
export const has = id => list.some(x => x.id === id);
export function flip(id) { list = has(id) ? list.filter(x => x.id !== id) : [...list, { id, seen: false }]; keep(); heard.forEach(f => f()); }

export function notebook(el, lang) {
  const $ = s => el.querySelector(s), L = p => p[lang() === 'ar' ? 0 : 1];
  function draw() {
    const ul = $('.leaves'); ul.replaceChildren(); $('.empty').hidden = !!list.length; $('.copy').hidden = !list.length; $('.said').textContent = '';
    for (const x of list) {
      const w = works.find(k => k.id === x.id), li = document.createElement('li'), lab = document.createElement('label'), box = document.createElement('input'), b = document.createElement('b'), s = document.createElement('small'), del = document.createElement('button');
      box.type = 'checkbox'; box.id = 'seen-' + x.id; box.checked = x.seen; box.onchange = () => { x.seen = box.checked; keep(); };
      b.textContent = L([w.ar, w.en]); s.textContent = L(where(x.id)); lab.append(box, b, s);
      del.type = 'button'; del.className = 'ico'; del.innerHTML = icon('remove'); name(del, L(['حذف ', 'Remove ']) + b.textContent); del.onclick = () => flip(x.id);
      li.append(lab, del); ul.append(li);
    }
    const now = new Date(), tz = { timeZone: 'Africa/Cairo' }, loc = lang() === 'ar' ? 'ar-EG' : 'en-GB', day = now.toLocaleDateString('en', { ...tz, weekday: 'short' });
    $('.clock').textContent = L(['التوقيت في القاهرة: ', 'In Cairo now: ']) + now.toLocaleDateString(loc, { ...tz, weekday: 'long' }) + L(['، ', ', ']) + now.toLocaleTimeString(loc, { ...tz, hour: 'numeric', minute: '2-digit' }) + '.' + (day === 'Mon' || day === 'Fri' ? L([' وتذكر الصحف أن المتحف مغلق في هذا اليوم.', ' Press reports say the museum is closed today.']) : '');
  }
  $('.copy').onclick = async () => {
    const text = L(['قائمة زيارتي لمتحف محمود مختار', 'My visit to the Mahmoud Mokhtar Museum']) + '\n' + list.map(x => { const w = works.find(k => k.id === x.id); return '- ' + L([w.ar, w.en]) + ' (' + L(where(x.id)) + ')'; }).join('\n');
    try { await navigator.clipboard.writeText(text); $('.said').textContent = L(['نُسخت القائمة.', 'List copied.']); } catch { $('.said').textContent = L(['تعذّر النسخ. يمكن تصوير الشاشة.', 'Copying is blocked here. Take a screenshot instead.']); }
  };
  onChange(draw); setInterval(draw, 60000); return draw;
}
