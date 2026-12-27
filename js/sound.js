// One real record from his time, played only when the visitor asks. Nothing is synthesised.
// Bashraf in maqam Hijaz: Egyptian musicians on oud, qanun, nay and violin, no singer. Odeon, 1931.
// Both sides of the disc, one after the other. Public domain, streamed from Wikimedia Commons.
const side = (dir, n) => { const f = `Baschrav_Kuzum_Maqam_Hijaz_part_${n}_%281931%29.ogg`; return `https://upload.wikimedia.org/wikipedia/commons/transcoded/${dir}/${f}/${f}.mp3`; };
const SIDES = [side('0/01', 1), side('4/4e', 2)];
let el, ctx, out, on = false, now = 0;
export async function toggle() {
  if (!el) {
    el = new Audio(); el.crossOrigin = 'anonymous'; el.src = SIDES[0];
    el.onended = () => { now = 1 - now; el.src = SIDES[now]; if (on) el.play().catch(() => {}); };
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0;
    // Take off the worst of the old disc: rumble below the oud, hiss above the violin.
    const f = (type, hz) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = hz; return n; };
    ctx.createMediaElementSource(el).connect(f('highpass', 120)).connect(f('lowpass', 3400)).connect(f('lowpass', 3400)).connect(out).connect(ctx.destination);
  }
  on = !on;
  if (on) { try { await ctx.resume(); await el.play(); } catch { on = false; } }
  out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, on ? 1 : .2);
  if (!on) setTimeout(() => { if (!on) el.pause(); }, 900);
  return on;
}
export const level = () => {};
