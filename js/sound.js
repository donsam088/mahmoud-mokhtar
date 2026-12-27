// All sound is synthesised here; there are no recordings. Off until the visitor asks for it.
let ctx, out, on = false; const ch = {}, want = {};
function start() {
  ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0;
  const lim = ctx.createDynamicsCompressor(); out.connect(lim); lim.connect(ctx.destination);
  const len = ctx.sampleRate * 6, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let b = 0;
  for (let i = 0; i < len; i++) { b = b * .96 + (Math.random() * 2 - 1) * .28; d[i] = b; }
  for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[len - 4000 + i] * (1 - i / 4000);
  const noise = (type, f, q, rate = 1) => { const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; s.loop = true; s.loopEnd = (len - 4000) / ctx.sampleRate; s.playbackRate.value = rate; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k); k.connect(g); g.connect(out); s.start(0, Math.random() * 3); return { g: g.gain, k }; };
  const sway = (param, rate, depth) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); };
  ch.wind = noise('bandpass', 520, 1.1); sway(ch.wind.k.frequency, .13, 230); sway(ch.wind.k.frequency, .37, 90);
  ch.sea = noise('lowpass', 620, .3); sway(ch.sea.k.frequency, .11, 380);
  ch.crowd = noise('bandpass', 640, .9, .8); sway(ch.crowd.k.frequency, 2.3, 170); sway(ch.crowd.k.frequency, 3.7, 90);
  ch.room = noise('lowpass', 150, .5, .5);
  const pad = ctx.createGain(); pad.gain.value = 0; pad.connect(out); ch.pad = { g: pad.gain };
  for (const [f, v] of [[110, .30], [165, .20], [220, .16], [277.2, .10], [330, .08]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; g.gain.value = v; sway(g.gain, .05 + Math.random() * .12, v * .4); o.connect(g); g.connect(pad); o.start(); }
  for (const k in want) level(k, want[k]);
}
const top = { wind: 1.5, sea: .75, crowd: 1.3, room: .8, pad: .22 };
export function level(name, v) { want[name] = v; if (ch[name]) ch[name].g.setTargetAtTime(v * top[name], ctx.currentTime, .25); }
let last = 0;
export function strike() {
  if (!on) return; const t = ctx.currentTime; if (t - last < .085) return; last = t;
  const v = .16 + Math.random() * .12;
  for (const [f, a, d] of [[2100 + Math.random() * 500, .5, .10], [3650 + Math.random() * 700, .35, .06], [310, .6, .05]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
}
export function toggle() { if (!ctx) start(); on = !on; ctx.resume(); out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .3); return on; }
