/* Sonido sintetizado (no hay archivos de audio) y vibración del móvil. */
WR.fx = (function () {
  let ctx;
  const cfg = () => WR.store.data.settings;

  function tone(freq, dur, type, vol, delay) {
    if (!cfg().sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + (delay || 0);
      o.type = type || "square"; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
    } catch (e) {}
  }
  const buzz = p => { if (cfg().vib && navigator.vibrate) navigator.vibrate(p); };

  return {
    good(len) { // más larga = más notas y más agudo
      const base = 330 + len * 40, notes = [1, 1.25, 1.5, 2].slice(0, Math.min(4, 1 + (len >> 1) - 1));
      notes.forEach((m, i) => tone(base * m, 0.1, "square", 0.05, i * 0.06));
      buzz(len > 6 ? [20, 30, 40] : 15);
    },
    bad() { tone(130, 0.2, "sawtooth", 0.06); buzz(60); },
    tick() { tone(880, 0.04, "triangle", 0.03); },
    go() { tone(660, 0.15); tone(990, 0.2, "square", 0.05, 0.12); },
    end() { tone(440, 0.12); tone(330, 0.2, "square", 0.05, 0.12); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "square", 0.05, i * 0.12)); },
  };
})();
