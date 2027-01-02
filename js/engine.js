/* شخبطة — منطق اللعبة عند المضيف (المضيف هو الحكم). لا يعتمد على المتصفح، ويُختبر في Node. */
(function (root) {
  const W = (root.SK && root.SK.CATS) ? root.SK : (typeof require !== 'undefined' ? require('./words.js') : { CATS: [], LEVEL: {} });
  const CATS = W.CATS, LEVELMAP = W.LEVEL || {}, TYPEMAP = W.TYPE || {};

  // ---------- مطابقة الكلمات ----------
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')       // تشكيل وتطويل
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[^\p{L}\p{N} ]/gu, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function stripAl(s) { return s.split(' ').map(w => (w.length > 3 && w.startsWith('ال')) ? w.slice(2) : w).join(' '); }
  function loose(s) { const n = stripAl(norm(s)); return n.replace(/ /g, ''); }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // 2 = صحيح، 1 = قريب، 0 = خطأ
  function checkGuess(guess, word) {
    const g = loose(guess), w = loose(word);
    if (!g) return 0;
    if (g === w) return 2;
    if (w.length >= 4 && lev(g, w) === 1) return 1;
    // كلمات إنجليزية بالجمع
    if (/^[a-z]+$/.test(w) && (g === w + 's' || g + 's' === w)) return 2;
    return 0;
  }
  function containsWord(text, word) {
    const t = ' ' + stripAl(norm(text)) + ' ', w = stripAl(norm(word));
    return w.length > 1 && (t.includes(' ' + w + ' ') || t.replace(/ /g, '').includes(w.replace(/ /g, '')) && w.length >= 4);
  }

  // صعوبة الكلمة: 1 سهلة، 2 متوسطة، 3 صعبة (الأفعال صعبة دائمًا)
  const RECENT_MAX = 600;
  const MAX_WORDS = 2; // كلمة التخمين كلمة أو كلمتان فقط
  function level(w) { if (LEVELMAP[w]) return LEVELMAP[w]; const n = [...String(w).replace(/\s/g, '')].length; return n <= 3 ? 1 : n <= 5 ? 2 : 3; }
  function typeOf(w, custom) { return TYPEMAP[w] || (custom ? 'custom' : null); }
  const MULT = { 1: 1, 2: 1.15, 3: 1.3 };
  const DEFAULTS = { lang: 'ar', cats: ['easy', 'medium', 'hard', 'animals', 'food', 'home', 'heritage', 'nature', 'transport'], drawTime: 80, rounds: 3, choices: 3, hints: 2, goal: 0, diff: 0, custom: '', customOnly: false, maxPlayers: 12 };
  const CHOOSE_TIME = 15, REVEAL_TIME = 6;

  class GameHost {
    constructor(o) {
      this.now = o.now || (() => Date.now());
      this.rand = o.rand || Math.random;
      this.send = o.send;            // (playerId, msg)
      this.hostId = o.hostId;
      this.settings = Object.assign({}, DEFAULTS, o.settings || {});
      this.players = new Map();
      this.order = [];
      this.phase = 'lobby';
      this.round = 0; this.turnIdx = -1;
      this.drawer = null; this.word = null; this.choices = null;
      this.revealed = []; this.deadline = 0; this.phaseStart = 0;
      this.guessed = []; this.turnPts = {};
      this.ops = []; this.used = new Set();
      // كلمات ظهرت مؤخرًا (اختيارات ورسمات) من الأقدم للأحدث؛ تبقى بين الألعاب وتُحفظ في الجهاز
      this.recent = Array.isArray(o.recent) ? o.recent.filter(w => typeof w === 'string').slice(-RECENT_MAX) : [];
      this.onRecent = o.onRecent || null;
      this.lastWord = null; this.hintsGiven = 0; this.votes = new Set(); this.likes = new Set(); this.dislikes = new Set();
      this.seq = 0; this.banned = new Set();
    }
    // ---------- الاتصال ----------
    connected() { return [...this.players.values()].filter(p => p.connected); }
    join(id, info) {
      info = info || {};
      // إعادة اتصال بنفس الرمز السري
      const mig = 'mig:' + clean(info.name, 16);
      for (const p of this.players.values()) {
        // بعد انتقال الاستضافة يُعرف اللاعب العائد باسمه
        if (!p.connected && p.token === mig && info.token) p.token = info.token;
        if (info.token && p.token === info.token && p.id !== id) {
          this.players.delete(p.id);
          const oi = this.order.indexOf(p.id); if (oi >= 0) this.order[oi] = id;
          if (this.drawer === p.id) this.drawer = id;
          this.guessed = this.guessed.map(g => g === p.id ? id : g);
          p.id = id; p.connected = true; p.goneAt = 0;
          if (info.name) p.name = clean(info.name, 16) || p.name;
          this.players.set(id, p);
          this.sys('rejoin', { name: p.name });
          this.sync(); this.sendBoard(id); return p;
        }
      }
      if (this.players.has(id)) { const p = this.players.get(id); p.connected = true; this.sync(); this.sendBoard(id); return p; }
      if (info.token && this.banned.has(info.token)) { this.send(id, { t: 'kicked' }); return null; }
      // لاعب خرج ورجع باسمه نفسه (من نافذة أو جهاز جديد): يأخذ مكانه ونقاطه
      const nm0 = clean(info.name, 16);
      const same = nm0 && [...this.players.values()].find(q => !q.connected && q.name === nm0 && q.id !== id && !(q.token && this.banned.has(q.token)));
      if (same) { const tk = info.token || same.token || 'n:' + nm0 + ':' + this.seq; same.token = tk; return this.join(id, Object.assign({}, info, { token: tk })); }
      if (this.connected().length >= this.settings.maxPlayers) { this.send(id, { t: 'full' }); return null; }
      let nm = clean(info.name, 16) || 'لاعب';
      const taken = new Set([...this.players.values()].map(q => q.name));
      if (taken.has(nm)) { let k = 2; while (taken.has(nm + ' ' + k)) k++; nm = nm + ' ' + k; }
      const back = this.unstash(info, nm);
      const p = { id, name: nm, avatar: info.avatar | 0, token: info.token || '', score: 0, connected: true, goneAt: 0, joined: this.seq++ };
      if (back) { p.wins = back.wins; if (back.game === (this.gameNo | 0) && this.phase !== 'lobby') p.score = back.score; }
      this.players.set(id, p);
      if (this.phase !== 'lobby' && this.phase !== 'over') this.order.push(id);
      this.sys(back ? 'rejoin' : 'join', { name: p.name });
      this.sync(); this.sendBoard(id);
      return p;
    }
    // نحفظ نقاط من خرج حتى لو رجع بعد مدة أو من جهاز/نافذة جديدة (يُعرف برمزه أو باسمه)
    stash(p) {
      if (!this.gone) this.gone = [];
      this.gone = this.gone.filter(g => g.name !== p.name && !(p.token && g.token === p.token));
      this.gone.push({ name: p.name, token: p.token, avatar: p.avatar, score: p.score | 0, wins: p.wins | 0, game: this.gameNo | 0 });
      if (this.gone.length > 40) this.gone.shift();
    }
    unstash(info, nm) {
      if (!this.gone) return null;
      const i = this.gone.findIndex(g => (info.token && g.token === info.token) || g.name === nm);
      return i < 0 ? null : this.gone.splice(i, 1)[0];
    }
    leave(id, hard) {
      const p = this.players.get(id); if (!p) return;
      p.connected = false; p.goneAt = this.now();
      this.sys('leave', { name: p.name });
      if (hard || this.phase === 'lobby' || this.phase === 'over') this.remove(id);
      else if (this.drawer === id && (this.phase === 'drawing' || this.phase === 'choosing')) this.endTurn('drawerLeft');
      else this.checkAllGuessed();
      if (this.phase !== 'lobby' && this.phase !== 'over' && this.phase !== 'reveal' && this.connected().length < 2) { this.toLobby('few'); return; }
      this.sync();
    }
    remove(id) {
      const gp = this.players.get(id); if (gp) this.stash(gp);
      this.players.delete(id);
      const i = this.order.indexOf(id);
      if (i >= 0) { this.order.splice(i, 1); if (i <= this.turnIdx) this.turnIdx--; }
    }
    // ---------- الرسائل ----------
    handle(id, m) {
      const p = this.players.get(id);
      if (!m || typeof m !== 'object') return;
      if (m.t === 'hello') return this.join(id, m);
      if (!p) return;
      const isHost = id === this.hostId, isDrawer = id === this.drawer;
      switch (m.t) {
        case 'settings': if (isHost && this.phase === 'lobby') { this.setSettings(m.s); this.sync(); } break;
        case 'start': if (isHost && (this.phase === 'lobby' || this.phase === 'over')) this.start(); break;
        case 'lobby': if (isHost) this.toLobby('host'); break;
        case 'again': if (this.phase === 'over' && !this.flood(p, 'a')) this.sys('again', { name: p.name }); break;
        case 'kick': if (isHost && m.id !== this.hostId && this.players.has(m.id)) { this.send(m.id, { t: 'kicked' }); if (this.players.get(m.id).token) this.banned.add(this.players.get(m.id).token); const n = this.players.get(m.id).name; this.leave(m.id, true); if (this.gone) this.gone = this.gone.filter(g => g.name !== n); this.sys('kick', { name: n }); this.sync(); } break;
        case 'choose': if (isDrawer && this.phase === 'choosing') this.beginDrawing(m.i | 0); break;
        case 'reroll': if (isDrawer && this.phase === 'choosing' && !this.rerolled) { this.rerolled = true; this.choices = this.pickWords(this.settings.choices); this.sync(); } break;
        case 'draw': if (isDrawer && this.phase === 'drawing') this.drawOp(m.o); break;
        case 'hint': if (isDrawer && this.phase === 'drawing') this.giveHint(true); break;
        case 'skip': if (isDrawer && (this.phase === 'drawing' || this.phase === 'choosing')) this.endTurn('skip'); break;
        case 'guess': if (!this.flood(p, 'g')) this.guess(p, m.x); break;
        case 'react': this.react(p, m.v); break;
        case 'vote': this.voteSkip(p); break;
        case 'name': if (m.name) p.name = clean(m.name, 16) || p.name; if (m.avatar != null) p.avatar = m.avatar | 0; this.sync(); break;
      }
    }
    setSettings(s) {
      if (!s) return;
      const S = this.settings;
      if (s.lang === 'ar' || s.lang === 'en') S.lang = s.lang;
      if (Array.isArray(s.cats)) S.cats = s.cats.filter(k => CATS.some(c => c.k === k));
      if (s.drawTime) S.drawTime = clamp(s.drawTime | 0, 30, 240);
      if (s.rounds) S.rounds = clamp(s.rounds | 0, 1, 10);
      if (s.choices) S.choices = clamp(s.choices | 0, 1, 5);
      if (s.hints != null) S.hints = clamp(s.hints | 0, 0, 5);
      if (s.diff != null) S.diff = [0, 1, 2, 3].includes(s.diff | 0) ? s.diff | 0 : 0;
      if (s.goal != null) S.goal = [0, 150, 300, 500, 1000].includes(s.goal | 0) ? s.goal | 0 : 0;
      if (typeof s.custom === 'string') S.custom = s.custom.slice(0, 4000);
      if (s.customOnly != null) S.customOnly = !!s.customOnly;
      if (s.maxPlayers) S.maxPlayers = clamp(s.maxPlayers | 0, 2, 16);
    }
    // ---------- سير اللعب ----------
    start() {
      if (this.connected().length < 2) { this.send(this.hostId, { t: 'err', k: 'need2' }); return; }
      for (const p of [...this.players.values()]) { if (!p.connected) { this.stash(p); this.players.delete(p.id); } else p.score = 0; }
      this.gameNo = (this.gameNo | 0) + 1; if (this.gone) this.gone.forEach(g => { g.score = 0; });
      this.order = [...this.players.values()].sort((a, b) => a.joined - b.joined).map(p => p.id);
      this.round = 1; this.turnIdx = -1; this.used.clear(); this.stats = {};
      this.sys('start', {});
      this.nextTurn();
    }
    toLobby(why) {
      this.phase = 'lobby'; this.drawer = null; this.word = null; this.ops = []; this.round = 0;
      for (const p of [...this.players.values()]) if (!p.connected) { this.stash(p); this.players.delete(p.id); }
      this.sys('lobby', { why }); this.bcast({ t: 'clear' }); this.sync();
    }
    nextTurn() {
      if (this.settings.goal > 0 && [...this.players.values()].some(p => p.score >= this.settings.goal)) return this.gameOver();
      // ابحث عن الرسام التالي المتصل
      for (let tries = 0; tries <= this.order.length + 1; tries++) {
        this.turnIdx++;
        if (this.turnIdx >= this.order.length) {
          this.turnIdx = 0; this.round++;
          if (this.round > (this.settings.goal > 0 ? 99 : this.settings.rounds)) return this.gameOver();
        }
        const p = this.players.get(this.order[this.turnIdx]);
        if (p && p.connected) {
          this.drawer = p.id; this.phase = 'choosing'; this.rerolled = false;
          this.choices = this.pickWords(this.settings.choices);
          this.word = null; this.revealed = []; this.guessed = []; this.turnPts = {}; this.ops = []; this.hintsGiven = 0;
          this.votes.clear(); this.likes.clear(); this.dislikes.clear();
          this.phaseStart = this.now(); this.deadline = this.phaseStart + CHOOSE_TIME * 1000;
          this.bcast({ t: 'clear' });
          this.sync(); return;
        }
      }
      this.toLobby('few');
    }
    pool() {
      const S = this.settings;
      const custom = S.custom.split(/[,،\n]/).map(w => w.trim().replace(/\s+/g, ' ')).filter(w => w && w.length <= 30 && w.split(' ').length <= MAX_WORDS);
      let words = S.customOnly && custom.length >= 3 ? [] : CATS.filter(c => S.cats.includes(c.k)).flatMap(c => S.lang === 'en' ? c.wen : c.war);
      if (!words.length && !custom.length) words = CATS[0][S.lang === 'en' ? 'wen' : 'war'];
      let all = [...new Set(words.concat(custom))];
      // تصفية حسب الصعوبة المختارة (كلمات الشلة الخاصة تبقى دائمًا)
      if (S.diff > 0) { const f = all.filter(w => level(w) === S.diff || custom.includes(w)); if (f.length >= 6) all = f; }
      return all.filter(w => w.split(' ').length <= MAX_WORDS);
    }
    pickWords(n) {
      const all = this.pool(), cur = this.choices || [];
      const rank = new Map(this.recent.map((w, i) => [w, i]));
      // أولًا: كلمات لم تظهر مؤخرًا ولم تُرسم في هذه اللعبة
      let pool = all.filter(w => !rank.has(w) && !this.used.has(w) && !cur.includes(w));
      if (pool.length < n * 4) {
        // القائمة قاربت النفاد: أضف أقدم الكلمات ظهورًا (النصف الأقدم فقط) لتبقى الكلمات القريبة بعيدة
        const old = all.filter(w => rank.has(w) && !this.used.has(w) && !cur.includes(w)).sort((a, b) => rank.get(a) - rank.get(b));
        pool = pool.concat(old.slice(0, Math.max(n * 4 - pool.length, Math.ceil(old.length / 2))));
      }
      if (pool.length < n) { this.used.clear(); pool = all.filter(w => !cur.includes(w)); if (pool.length < n) pool = all.slice(); }
      const out = [];
      // في الوضع المختلط: كلمة من كل مستوى إن أمكن (سهلة، متوسطة، صعبة)
      if (!this.settings.diff && n >= 3) for (const lv of [1, 2, 3]) {
        const opts = pool.filter(w => level(w) === lv); if (!opts.length) continue;
        const w = opts[Math.floor(this.rand() * opts.length)]; out.push(w); pool.splice(pool.indexOf(w), 1);
      }
      while (out.length < n && pool.length) { const i = Math.floor(this.rand() * pool.length); out.push(pool.splice(i, 1)[0]); }
      // اخلط الترتيب حتى لا تأتي السهلة أولًا دائمًا
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      this.markRecent(out);
      return out;
    }
    markRecent(words) {
      for (const w of words) { const i = this.recent.indexOf(w); if (i >= 0) this.recent.splice(i, 1); this.recent.push(w); }
      if (this.recent.length > RECENT_MAX) this.recent.splice(0, this.recent.length - RECENT_MAX);
      if (this.onRecent) try { this.onRecent(this.recent); } catch (e) {}
    }
    beginDrawing(i) {
      if (!this.choices || !this.choices.length) return;
      this.word = this.choices[clamp(i, 0, this.choices.length - 1)];
      this.used.add(this.word); this.choices = null;
      this.phase = 'drawing'; this.phaseStart = this.now();
      this.deadline = this.phaseStart + this.settings.drawTime * 1000;
      this.revealed = [];
      this.sync();
    }
    letterIdx() { return [...this.word].map((ch, i) => /[\s-]/.test(ch) ? -1 : i).filter(i => i >= 0); }
    giveHint(byDrawer) {
      const idx = this.letterIdx().filter(i => !this.revealed.includes(i));
      const max = Math.max(1, Math.floor(this.letterIdx().length / 2));
      if (!idx.length || this.revealed.length >= max) return;
      if (byDrawer && this.hintsGiven >= this.settings.hints + 1) return;
      this.revealed.push(idx[Math.floor(this.rand() * idx.length)]);
      this.hintsGiven++;
      this.sys('hint', {});
      this.sync();
    }
    mask(forId) {
      if (!this.word) return null;
      if (forId === this.drawer || this.guessed.includes(forId) || this.phase === 'reveal') return this.word;
      return [...this.word].map((ch, i) => /[\s]/.test(ch) ? ' ' : ch === '-' ? '-' : this.revealed.includes(i) ? ch : '_').join('');
    }
    guess(p, text) {
      text = clean(text, 80); if (!text) return;
      const id = p.id;
      const canGuess = this.phase === 'drawing' && id !== this.drawer && !this.guessed.includes(id);
      if (canGuess) {
        const r = checkGuess(text, this.word);
        if (r === 2) return this.correct(p);
        this.stat(id).miss++;
        if (r === 1) this.send(id, { t: 'chat', k: 'close', x: text });
        if (containsWord(text, this.word)) return; // لا تكشف الكلمة
        return this.chat(p, text, null);
      }
      // الرسام أو من عرف الكلمة: الرسائل تذهب فقط لمن يعرف
      if (this.phase === 'drawing' && (id === this.drawer || this.guessed.includes(id))) {
        const insiders = [this.drawer, ...this.guessed];
        if (id === this.drawer && containsWord(text, this.word)) return;
        return this.chat(p, text, insiders);
      }
      this.chat(p, text, null);
    }
    chat(p, text, only) {
      const msg = { t: 'chat', k: only ? 'inner' : 'msg', n: p.name, a: p.avatar, id: p.id, x: text };
      if (only) only.forEach(i => this.send(i, msg)); else this.bcast(msg);
    }
    correct(p) {
      const S = this.settings, left = Math.max(0, this.deadline - this.now()) / (S.drawTime * 1000);
      const order = this.guessed.length;
      const mult = MULT[level(this.word)];
      const pts = Math.round((40 + 60 * left) * mult) + (order === 0 ? 20 : order === 1 ? 10 : 0);
      p.score += pts; this.turnPts[p.id] = pts;
      this.guessed.push(p.id);
      const st = this.stat(p.id), took = this.now() - this.phaseStart; st.hits++; if (st.fast == null || took < st.fast) st.fast = took;
      const d = this.players.get(this.drawer);
      if (d) { const dp = Math.round((20 + 10 * left) * mult); d.score += dp; this.turnPts[d.id] = (this.turnPts[d.id] || 0) + dp; }
      this.bcast({ t: 'chat', k: 'correct', n: p.name, a: p.avatar, id: p.id, pts });
      // قصّر الوقت بعد أول تخمين صحيح
      if (order === 0) { const rest = this.deadline - this.now(), cap = Math.max(20000, (S.drawTime * 1000) * 0.35); if (rest > cap) this.deadline = this.now() + cap; }
      if (!this.checkAllGuessed()) this.sync();
    }
    checkAllGuessed() {
      if (this.phase !== 'drawing') return false;
      const need = this.connected().filter(q => q.id !== this.drawer);
      if (need.length && need.every(q => this.guessed.includes(q.id))) {
        const d = this.players.get(this.drawer);
        if (d && need.length >= 2) { d.score += 30; this.turnPts[d.id] = (this.turnPts[d.id] || 0) + 30; }
        this.endTurn('all'); return true;
      }
      return false;
    }
    react(p, v) {
      if (this.phase !== 'drawing' && this.phase !== 'reveal') return;
      if (p.id === this.drawer) return;
      v = v | 0;
      if (v === 1 || v === -1) { this.likes.delete(p.id); this.dislikes.delete(p.id); (v > 0 ? this.likes : this.dislikes).add(p.id); }
      if (this.flood(p, 'r')) return;
      this.bcast({ t: 'react', v: [1, -1, 2, 3].includes(v) ? v : 1, n: p.name });
      if (v === 1 || v === -1) this.sync();
    }
    stat(id) {
      const p = this.players.get(id), k = p && p.token ? p.token : id;
      this.stats = this.stats || {};
      return this.stats[k] = this.stats[k] || { hits: 0, miss: 0, fast: null, likes: 0, drawn: 0 };
    }
    // ألقاب نهاية اللعبة
    awards() {
      const list = [...this.players.values()].map(p => ({ id: p.id, name: p.name, s: this.stat(p.id) }));
      const best = (f, min) => { let b = null; for (const x of list) { const v = f(x.s); if (v != null && v >= (min || 1) && (!b || v > b.v)) b = { id: x.id, name: x.name, v }; } return b; };
      const out = [];
      const a1 = best(s => s.likes); if (a1) out.push({ k: 'artist', name: a1.name, v: a1.v });
      const a2 = best(s => s.fast == null ? null : -s.fast, -1e12); if (a2) out.push({ k: 'flash', name: a2.name, v: Math.max(1, Math.round(-a2.v / 1000)) });
      const a3 = best(s => s.hits); if (a3) out.push({ k: 'sniper', name: a3.name, v: a3.v });
      const a4 = best(s => s.miss, 5); if (a4) out.push({ k: 'stubborn', name: a4.name, v: a4.v });
      const a5 = best(s => s.drawn); if (a5) out.push({ k: 'clear', name: a5.name, v: a5.v });
      return out;
    }
    // حد للرسائل المتتالية: 6 رسائل كل 3 ثوانٍ
    flood(p, k) {
      const t = this.now(), key = '_f' + k; p[key] = (p[key] || []).filter(x => t - x < 3000);
      if (p[key].length >= 6) return true; p[key].push(t); return false;
    }
    voteSkip(p) {
      if (this.phase !== 'drawing' || p.id === this.drawer) return;
      this.votes.add(p.id);
      const voters = this.connected().filter(q => q.id !== this.drawer).length;
      this.sys('vote', { name: p.name, n: this.votes.size, of: Math.floor(voters / 2) + 1 });
      if (this.votes.size > voters / 2) { this.endTurn('voted'); return; }
      this.sync();
    }
    drawOp(o) {
      if (!o || typeof o !== 'object') return;
      if (o.k === 'x') this.ops = [];
      else if (o.k === 'u') { this.ops.pop(); }
      else if (o.k === 'm') { const s = this.ops[this.ops.length - 1]; if (s && s.id === o.id && Array.isArray(o.p)) s.p.push(...o.p.slice(0, 400)); }
      else if (o.k === 's') { this.ops.push({ k: 's', id: o.id, c: o.c, w: o.w, p: Array.isArray(o.p) ? o.p.slice(0, 400) : [], sh: o.sh }); }
      else if (o.k === 'f') { this.ops.push({ k: 'f', x: o.x, y: o.y, c: o.c }); }
      if (this.ops.length > 3000) this.ops.splice(0, this.ops.length - 3000);
      for (const p of this.players.values()) if (p.connected && p.id !== this.drawer) this.send(p.id, { t: 'draw', o });
    }
    endTurn(why) {
      if (this.phase !== 'drawing' && this.phase !== 'choosing') return;
      this.lastWord = this.word || (this.choices && this.choices[0]) || '';
      this.lastWhy = why;
      if (this.drawer && this.word) { const d = this.stat(this.drawer); d.likes += this.likes.size; d.drawn += this.guessed.length; }
      this.phase = 'reveal'; this.phaseStart = this.now(); this.deadline = this.now() + REVEAL_TIME * 1000;
      this.sync();
    }
    gameOver() {
      const top = Math.max(0, ...[...this.players.values()].map(p => p.score));
      if (top > 0) for (const p of this.players.values()) if (p.score === top) p.wins = (p.wins || 0) + 1;
      this.phase = 'over'; this.drawer = null; this.word = null;
      this.sys('over', {});
      this.sync();
    }
    tick() {
      const t = this.now();
      // أزل المنفصلين منذ مدة طويلة
      for (const p of [...this.players.values()]) if (!p.connected && p.goneAt && t - p.goneAt > 90000) { this.remove(p.id); this.sync(); }
      if (this.phase === 'choosing' && t >= this.deadline) this.beginDrawing(Math.floor(this.rand() * (this.choices ? this.choices.length : 1)));
      else if (this.phase === 'drawing') {
        if (t >= this.deadline) return this.endTurn('time');
        const S = this.settings, el = (t - this.phaseStart) / (S.drawTime * 1000);
        const auto = this.revealed.length;
        const want = S.hints <= 0 ? 0 : Math.floor(el * (S.hints + 1)); // تلميح كل جزء من الوقت
        if (want > auto && auto < S.hints) this.giveHint(false);
      } else if (this.phase === 'reveal' && t >= this.deadline) { if (this.connected().length < 2) this.toLobby('few'); else this.nextTurn(); }
    }
    // ---------- البث ----------
    sys(k, d) { this.bcast(Object.assign({ t: 'chat', k: 'sys', s: k }, d)); }
    bcast(msg) { for (const p of this.players.values()) if (p.connected) this.send(p.id, msg); }
    // نرسل الرسمة الحالية على دفعات صغيرة حتى لا تتجاوز حد حجم الرسالة في بعض المتصفحات
    sendBoard(id) {
      if (!this.ops.length || this.phase !== 'drawing') return;
      let part = [], size = 0, first = true;
      const flush = () => { this.send(id, { t: first ? 'board' : 'boardAdd', ops: part }); first = false; part = []; size = 0; };
      for (const o of this.ops) { const n = (o.p ? o.p.length * 4 : 0) + 60; if (size + n > 48000 && part.length) flush(); part.push(o); size += n; }
      flush();
    }
    upcoming() {
      for (let k = 1; k <= this.order.length; k++) {
        let i = this.turnIdx + k, r = this.round;
        if (i >= this.order.length) { i -= this.order.length; r++; if (this.settings.goal <= 0 && r > this.settings.rounds) return null; }
        const p = this.players.get(this.order[i]); if (p && p.connected) return p.name;
      }
      return null;
    }
    view(forId) {
      return {
        t: 'state', you: forId, host: this.hostId, phase: this.phase, round: this.round, rounds: this.settings.rounds,
        settings: this.settings, drawer: this.drawer,
        players: [...this.players.values()].sort((a, b) => a.joined - b.joined).map(p => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score, wins: p.wins || 0, on: p.connected, ok: this.guessed.includes(p.id), pts: this.turnPts[p.id] || 0 })),
        word: this.mask(forId), wtype: this.phase === 'drawing' && this.word ? typeOf(this.word, true) : null, wordLen: this.word ? [...this.word].length : 0,
        choices: forId === this.drawer ? this.choices : null,
        levels: forId === this.drawer && this.choices ? this.choices.map(level) : null,
        left: Math.max(0, this.deadline - this.now()), total: this.phase === 'drawing' ? this.settings.drawTime * 1000 : this.phase === 'choosing' ? CHOOSE_TIME * 1000 : REVEAL_TIME * 1000,
        lastWord: this.phase === 'reveal' ? this.lastWord : null, next: this.phase === 'reveal' ? this.upcoming() : null, why: this.phase === 'reveal' ? this.lastWhy : null,
        likes: this.likes.size, dislikes: this.dislikes.size, votes: this.votes.size,
        awards: this.phase === 'over' ? this.awards() : null,
        canReroll: forId === this.drawer && this.phase === 'choosing' && !this.rerolled,
        hintsLeft: forId === this.drawer ? Math.max(0, this.settings.hints + 1 - this.hintsGiven) : 0,
      };
    }
    // حفظ واستعادة الغرفة إذا أعاد المضيف تحميل الصفحة
    save() {
      return { v: 1, settings: this.settings, players: [...this.players.values()].map(p => Object.assign({}, p)), order: this.order, round: this.round, turnIdx: this.turnIdx, used: [...this.used], recent: this.recent.slice(-RECENT_MAX), gone: this.gone || [], gameNo: this.gameNo | 0, seq: this.seq, phase: this.phase };
    }
    static restore(d, o) {
      const g = new GameHost(o);
      Object.assign(g.settings, d.settings || {});
      for (const p of d.players || []) { p.connected = false; p.goneAt = g.now(); g.players.set(p.id, p); }
      g.order = d.order || []; g.round = d.round || 0; g.turnIdx = d.turnIdx == null ? -1 : d.turnIdx; g.used = new Set(d.used || []); if (Array.isArray(d.recent) && d.recent.length > g.recent.length) g.recent = d.recent.slice(-RECENT_MAX); g.seq = d.seq || g.players.size; g.gone = Array.isArray(d.gone) ? d.gone : []; g.gameNo = d.gameNo | 0;
      if (d.phase === 'lobby' || d.phase === 'over' || !g.round) g.phase = d.phase === 'over' ? 'over' : 'lobby';
      else { g.phase = 'reveal'; g.lastWord = ''; g.lastWhy = 'resume'; g.phaseStart = g.now(); g.deadline = g.now() + 12000; }
      return g;
    }
    sync() { for (const p of this.players.values()) if (p.connected) this.send(p.id, this.view(p.id)); }
  }

  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, isNaN(v) ? a : v)); }

  const api = { level, typeOf, GameHost, norm, checkGuess, containsWord, DEFAULTS, CHOOSE_TIME, REVEAL_TIME, clean };
  root.SK = root.SK || {}; Object.assign(root.SK, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
