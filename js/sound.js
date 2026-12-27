// All sound is synthesised here; there are no recordings. Off until the visitor asks for it.
// Quiet by design: wind and sea are dark, slow swells, and everything else is soft tone, never static.
let ctx, out, on = false; const ch = {}, want = {};
function start() {
  ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  const osc = (f, type = 'sine') => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
  const sway = (param, rate, depth) => { const g = ctx.createGain(); g.gain.value = depth; osc(rate).connect(g); g.connect(param); };
  // Brown noise: the deep end of a gust, with the hiss already gone. The ends are cross-faded so the loop has no seam.
  const sr = ctx.sampleRate, fade = sr, len = sr * 11, buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0); let b = 0;
  for (let i = 0; i < len; i++) { b = b * .995 + (Math.random() * 2 - 1) * .06; d[i] = b; }
  for (let i = 0; i < fade; i++) { const x = i / fade; d[i] = d[i] * Math.sqrt(x) + d[len - fade + i] * Math.sqrt(1 - x); }
  const swell = (cut, rates) => {
    const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), l1 = ctx.createBiquadFilter(), l2 = ctx.createBiquadFilter(), breath = ctx.createGain(), g = ctx.createGain();
    s.buffer = buf; s.loop = true; s.loopEnd = (len - fade) / sr; hp.type = 'highpass'; hp.frequency.value = 70; l1.type = l2.type = 'lowpass'; l1.Q.value = l2.Q.value = .5; l1.frequency.value = l2.frequency.value = cut;
    breath.gain.value = .55; for (const [r, k] of rates) { sway(breath.gain, r, k); sway(l1.frequency, r, cut * k * .7); }
    g.gain.value = 0; s.connect(hp).connect(l1).connect(l2).connect(breath).connect(g).connect(out); s.start(0, Math.random() * 5); return { g: g.gain };
  };
  const chord = (notes, cut) => {
    const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = 0; f.connect(g).connect(out);
    for (const [hz, v] of notes) { const k = ctx.createGain(); k.gain.value = v; sway(k.gain, .04 + Math.random() * .08, v * .5); const o = osc(hz, 'triangle'); o.detune.value = Math.random() * 6 - 3; o.connect(k).connect(f); }
    return { g: g.gain };
  };
  ch.wind = swell(340, [[.09, .28], [.23, .14]]);
  ch.sea = swell(420, [[.11, .42]]);
  ch.crowd = chord([[73.4, .3], [110, .3], [146.8, .2], [220, .08]], 420);
  ch.room = chord([[98, .3], [146.8, .22], [196, .12]], 360);
  ch.pad = chord([[110, .3], [165, .2], [220, .16], [277.2, .1], [330, .08]], 700);
  for (const k in want) level(k, want[k]);
}
const top = { wind: .5, sea: .5, crowd: .12, room: .08, pad: .14 };
export function level(name, v) { want[name] = v; if (ch[name]) ch[name].g.setTargetAtTime(v * top[name], ctx.currentTime, .8); }
let last = 0;
export function strike() {
  if (!on) return; const t = ctx.currentTime; if (t - last < .14) return; last = t;
  const v = .045 + Math.random() * .035;
  for (const [f, a, d] of [[1150 + Math.random() * 250, .35, .07], [240 + Math.random() * 40, 1, .09]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .003); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
}
export function toggle() { if (!ctx) start(); on = !on; ctx.resume(); out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, on ? 1.2 : .15); return on; }
