// Sesler dosyadan değil, tarayıcıda üretiliyor: deniz, rüzgâr, uğultu ve kapı vuruşu.
export function sesKur() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), ana = A.createGain(); ana.gain.value = 0; ana.connect(A.destination);
  const n = A.sampleRate * 4, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); let s = 0; for (let i = 0; i < n; i++) { s = .97 * s + .03 * (Math.random() * 2 - 1); d[i] = s * 6; } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000);
  const hat = (tip, f, Q, lfo, der) => { const k = A.createBufferSource(); k.buffer = b; k.loop = true; k.loopEnd = (n - 4000) / A.sampleRate; const fl = A.createBiquadFilter(); fl.type = tip; fl.frequency.value = f; fl.Q.value = Q; const nab = A.createGain(); nab.gain.value = 1 - der / 2; const o = A.createOscillator(), og = A.createGain(); o.frequency.value = lfo; og.gain.value = der / 2; o.connect(og).connect(nab.gain); o.start(); const g = A.createGain(); g.gain.value = 0; k.connect(fl).connect(nab).connect(g).connect(ana); k.start(); return g; };
  const deniz = hat('lowpass', 620, .4, .11, .7), ruzgar = hat('bandpass', 520, 2.2, .17, .7), ates = hat('lowpass', 150, 1, .3, .4);
  const pad = A.createGain(); pad.gain.value = 0; const pf = A.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 420; pad.connect(ana); pf.connect(pad); const os = [0, 7, 12, 16].map((_, i) => { const o = A.createOscillator(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.detune.value = (i - 1.5) * 5; const g = A.createGain(); g.gain.value = .16; o.connect(g).connect(pf); o.start(); return o; });
  const AK = [[110, [0, 7, 12, 16]], [110, [0, 7, 14, 19]], [98, [0, 7, 12, 17]], [55, [0, 6, 12, 13]], [49, [0, 7, 12, 13]], [87.3, [0, 7, 12, 16]], [110, [0, 7, 12, 16]]];
  const t = (p, v, s) => p.setTargetAtTime(v, A.currentTime, s);
  let vur = 0;
  return {
    ac(x) { if (x) A.resume(); t(ana.gain, x ? .55 : 0, .4); },
    kare(z) {
      const y = (a, c) => Math.max(0, 1 - Math.max(a - z, z - c, 0) * 3); t(deniz.gain, y(0, 1.7) + y(5.1, 9) * .7, .3); t(ruzgar.gain, y(1.9, 2.8) * .35 + y(3.1, 3.8) * .95, .3); t(ates.gain, y(4, 4.9) * 1.2, .3); t(pad.gain, z > 3 && z < 4 ? .1 : .2, .5);
      const [f, ar] = AK[Math.min(6, Math.floor(z + .05))]; os.forEach((o, i) => t(o.frequency, f * 2 ** (ar[i] / 12), .35));
      const v = z > 3.47 && z < 3.7 ? Math.min(3, 1 + Math.floor((z - 3.47) / .05)) : 0; if (v > vur) { const o = A.createOscillator(), g = A.createGain(), c = A.currentTime; o.frequency.setValueAtTime(150, c); o.frequency.exponentialRampToValueAtTime(48, c + .09); g.gain.setValueAtTime(1.1, c); g.gain.exponentialRampToValueAtTime(.001, c + .28); o.connect(g).connect(ana); o.start(c); o.stop(c + .3); } vur = v;
    },
  };
}
