/* شخبطة — وضع التدريب: تلعب وحدك مع 3 لاعبين آليين.
   الآليون يعرفون الكلمة ويخمّنونها بعد وقت عشوائي (للتجربة فقط)، وفي دورهم يرسمون رسومات بسيطة جاهزة. */
(function (root) {
  const C = (cx, cy, r, n) => { const p = []; for (let i = 0; i <= (n || 28); i++) { const a = i / (n || 28) * Math.PI * 2; p.push(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)); } return p; };
  const L = (...xy) => xy;
  // كل رسمة: قائمة خطوط [لون، سماكة، نقاط]
  const DOODLES = {
    'شمس': [['#ff7f11', 10, C(400, 300, 90)], ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return ['#ff7f11', 10, L(400 + Math.cos(a) * 120, 300 + Math.sin(a) * 120, 400 + Math.cos(a) * 180, 300 + Math.sin(a) * 180).map(Math.round)]; })],
    'بيت': [['#1d1d1f', 8, L(250, 500, 250, 300, 550, 300, 550, 500, 250, 500)], ['#e63946', 8, L(220, 310, 400, 160, 580, 310)], ['#8b5a2b', 8, L(370, 500, 370, 400, 430, 400, 430, 500)], ['#118ab2', 6, L(290, 340, 350, 340, 350, 380, 290, 380, 290, 340)]],
    'قلب': [['#e63946', 12, L(400, 480, 260, 340, 240, 260, 280, 200, 340, 190, 400, 250, 460, 190, 520, 200, 560, 260, 540, 340, 400, 480)]],
    'نجمة': [['#ffd23f', 10, L(400, 120, 445, 250, 580, 250, 470, 330, 510, 460, 400, 380, 290, 460, 330, 330, 220, 250, 355, 250, 400, 120)]],
    'قمر': [['#ffd23f', 10, L(450, 140, 380, 160, 330, 230, 320, 310, 350, 390, 420, 450, 490, 460, 420, 410, 390, 330, 400, 240, 450, 140)]],
    'شجرة': [['#8b5a2b', 14, L(400, 520, 400, 340)], ['#2b9348', 10, C(400, 260, 110)], ['#2b9348', 8, C(340, 230, 50)], ['#2b9348', 8, C(460, 230, 50)]],
    'سمكة': [['#118ab2', 9, L(200, 300, 280, 220, 420, 210, 520, 300, 420, 390, 280, 380, 200, 300)], ['#118ab2', 9, L(520, 300, 610, 230, 600, 370, 520, 300)], ['#1d1d1f', 10, C(280, 280, 8, 10)]],
    'تفاحة': [['#e63946', 10, C(400, 330, 130)], ['#8b5a2b', 9, L(400, 200, 410, 140)], ['#2b9348', 8, L(410, 160, 470, 130, 500, 160, 440, 180, 410, 160)]],
    'كرة': [['#1d1d1f', 9, C(400, 300, 140)], ['#1d1d1f', 7, L(400, 160, 400, 440)], ['#1d1d1f', 7, L(260, 300, 540, 300)], ['#1d1d1f', 6, C(400, 300, 40, 16)]],
    'زهرة': [['#2b9348', 9, L(400, 540, 400, 330)], ['#ff70a6', 9, C(400, 250, 40)], ['#ff70a6', 9, C(460, 300, 40)], ['#ff70a6', 9, C(340, 300, 40)], ['#ff70a6', 9, C(400, 340, 30)], ['#ffd23f', 12, C(400, 295, 22, 14)]],
    'سيارة': [['#e63946', 10, L(180, 400, 180, 330, 270, 330, 320, 260, 480, 260, 530, 330, 620, 330, 620, 400, 180, 400)], ['#1d1d1f', 12, C(270, 410, 40)], ['#1d1d1f', 12, C(530, 410, 40)]],
    'مظلة': [['#9b5de5', 10, L(200, 300, 260, 220, 400, 180, 540, 220, 600, 300, 200, 300)], ['#1d1d1f', 9, L(400, 300, 400, 470, 380, 490, 360, 470)]],
  };
  // نكثّف النقاط حتى تبقى الخطوط المستقيمة مستقيمة بعد التنعيم
  const dense = p => { const o = [p[0], p[1]]; for (let i = 2; i < p.length; i += 2) { const x0 = p[i - 2], y0 = p[i - 1], x1 = p[i], y1 = p[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10)); for (let k = 1; k <= n; k++) o.push(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n)); } return o; };
  for (const k in DOODLES) DOODLES[k] = DOODLES[k].map(([c, w, p]) => [c, w, dense(p)]);
  const WORDS = Object.keys(DOODLES);
  const BOTS = [{ name: 'نسيم', avatar: 4 }, { name: 'لولو', avatar: 9 }, { name: 'زعتر', avatar: 11 }];
  const WRONG = ['كرة؟', 'بيضة', 'دائرة', 'شيء ما', 'هههه', 'صعبة!', 'بطيخ', 'بالون'];

  function start(api) {
    // api: { send(m) إلى المضيف المحلي، game, me }
    const g = api.game, timers = [];
    const later = (ms, f) => timers.push(setTimeout(f, ms));
    BOTS.forEach((b, i) => g.handle('B' + i, { t: 'hello', name: b.name, avatar: b.avatar, token: 'bot' + i }));
    let seenTurn = null;
    const onState = () => {
      if (g.phase === 'choosing' && g.drawer && g.drawer[0] === 'B' && seenTurn !== 'c' + g.drawer + g.round) {
        seenTurn = 'c' + g.drawer + g.round; const d = g.drawer;
        later(1500 + Math.random() * 2000, () => { if (g.phase === 'choosing' && g.drawer === d) { const i = g.choices.findIndex(w => DOODLES[w]); g.handle(d, { t: 'choose', i: i < 0 ? 0 : i }); } });
      }
      if (g.phase === 'drawing' && seenTurn !== 'd' + g.drawer + g.word) {
        seenTurn = 'd' + g.drawer + g.word; const d = g.drawer, w = g.word;
        if (d[0] === 'B') drawDoodle(d, w);
        BOTS.forEach((b, i) => {
          const id = 'B' + i; if (id === d) return;
          const at = 6000 + Math.random() * (g.settings.drawTime * 1000 * 0.6);
          if (Math.random() < 0.35) later(at * 0.5, () => { if (g.phase === 'drawing' && g.word === w) g.handle(id, { t: 'guess', x: WRONG[Math.floor(Math.random() * WRONG.length)] }); });
          if (Math.random() < 0.8) later(at, () => { if (g.phase === 'drawing' && g.word === w) g.handle(id, { t: 'guess', x: w }); });
        });
      }
    };
    function drawDoodle(d, w) {
      const strokes = DOODLES[w] || DOODLES['شمس']; let si = 0, id = 1;
      const next = () => {
        if (g.phase !== 'drawing' || g.drawer !== d || si >= strokes.length) return;
        const [c, wd, p] = strokes[si++], sid = id++;
        g.handle(d, { t: 'draw', o: { k: 's', id: sid, c, w: wd, p: p.slice(0, 2) } });
        let j = 2;
        const step = () => {
          if (g.phase !== 'drawing' || g.drawer !== d) return;
          if (j >= p.length) { g.handle(d, { t: 'draw', o: { k: 'e', id: sid } }); later(250, next); return; }
          g.handle(d, { t: 'draw', o: { k: 'm', id: sid, p: p.slice(j, j + 6) } }); j += 6; later(30, step);
        };
        later(60, step);
      };
      later(600, next);
    }
    const iv = setInterval(onState, 300);
    return { stop() { clearInterval(iv); timers.forEach(clearTimeout); } };
  }
  root.SK = root.SK || {}; root.SK.Practice = { start, WORDS };
})(typeof window !== 'undefined' ? window : globalThis);
