/* شخبطة — أصوات مولّدة داخل المتصفح (لا ملفات صوتية). */
(function (root) {
  let ac = null, on = true;
  try { on = localStorage.getItem('sk-sound') !== '0'; } catch (e) {}
  function ctx() { if (!ac) { try { ac = new (root.AudioContext || root.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, d, type, v, when, slide) {
    const c = ctx(); if (!c || !on) return;
    const t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.05);
  }
  const S = {
    unlock() { ctx(); },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('sk-sound', on ? '1' : '0'); } catch (e) {} return on; },
    correct() { [660, 880, 1320].forEach((f, i) => tone(f, 0.18, 'triangle', 0.22, i * 0.08)); },
    mine() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'square', 0.12, i * 0.07)); },
    close() { tone(440, 0.12, 'sine', 0.15); tone(470, 0.12, 'sine', 0.15, 0.1); },
    tick() { tone(1200, 0.05, 'square', 0.06); },
    turn() { tone(392, 0.15, 'triangle', 0.2); tone(587, 0.25, 'triangle', 0.2, 0.12); },
    reveal() { tone(330, 0.3, 'sawtooth', 0.08, 0, 220); },
    join() { tone(700, 0.08, 'sine', 0.12); tone(1050, 0.1, 'sine', 0.12, 0.07); },
    msg() { tone(900, 0.04, 'sine', 0.05); },
    pop() { tone(500, 0.08, 'sine', 0.15, 0, 900); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.2, i * 0.13)); },
  };
  root.SK = root.SK || {}; root.SK.Sound = S;
})(typeof window !== 'undefined' ? window : globalThis);
