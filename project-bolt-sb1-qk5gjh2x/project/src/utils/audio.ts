let audioCtx: AudioContext | null = null;
function getCtx(): AudioContext { if (!audioCtx) audioCtx = new AudioContext(); return audioCtx; }

export function playCymbal(volume = 0.7): void {
  const ctx = getCtx(); if (ctx.state === 'suspended') ctx.resume();
  const dur = 1.8, sr = ctx.sampleRate, len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000; hp.Q.value = 0.5;
  const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.value = 10000; bp1.Q.value = 1.5;
  const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 4000; bp2.Q.value = 0.3;
  const g = ctx.createGain(); g.gain.setValueAtTime(volume, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  const sg = ctx.createGain(); sg.gain.setValueAtTime(volume * 0.3, ctx.currentTime); sg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur * 0.6);
  src.connect(hp); hp.connect(bp1); bp1.connect(g); g.connect(ctx.destination);
  src.connect(bp2); bp2.connect(sg); sg.connect(ctx.destination);
  src.start(ctx.currentTime); src.stop(ctx.currentTime + dur);
}

export function playSuccessSound(): void {
  const ctx = getCtx(); if (ctx.state === 'suspended') ctx.resume();
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);
    o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + i * 0.15); o.stop(ctx.currentTime + i * 0.15 + 0.4);
  });
}
