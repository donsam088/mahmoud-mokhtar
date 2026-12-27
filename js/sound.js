// One real recording from his time, played only when the visitor asks. Nothing is synthesised.
// Munira al-Mahdiyya, Baidaphon, about 1914. Public domain, streamed from Wikimedia Commons.
const SRC = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a7/Aldahre_Kata_Awsali_%28c._1914%29.ogg/Aldahre_Kata_Awsali_%28c._1914%29.ogg.mp3';
let el, ctx, out, on = false;
export const level = () => {};
export async function toggle() {
  if (!el) {
    el = new Audio(); el.crossOrigin = 'anonymous'; el.loop = true; el.src = SRC;
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0;
    // Take off the worst of the old disc: rumble below the voice, hiss above it.
    const hp = ctx.createBiquadFilter(), l1 = ctx.createBiquadFilter(), l2 = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 190; l1.type = l2.type = 'lowpass'; l1.frequency.value = l2.frequency.value = 2900;
    ctx.createMediaElementSource(el).connect(hp).connect(l1).connect(l2).connect(out).connect(ctx.destination);
  }
  on = !on;
  if (on) { try { await ctx.resume(); await el.play(); } catch { on = false; } }
  out.gain.setTargetAtTime(on ? .42 : 0, ctx.currentTime, on ? 1 : .2);
  if (!on) setTimeout(() => { if (!on) el.pause(); }, 900);
  return on;
}
