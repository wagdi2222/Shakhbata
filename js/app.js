/* شخبطة — الواجهة وربط كل الأجزاء */
{
  const { t, setLang, apply } = SK.i18n;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AV = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦉', '🐯', '🐨', '🐵', '🦄', '🐧', '🐢', '🐰', '🐻', '🦒', '🐳'];
  const AVC = ['#ff8a5b', '#7bdff2', '#ffd166', '#95d5b2', '#f4a6d7', '#b8c0ff', '#ffb4a2', '#9bf6ff', '#caffbf', '#ffc6ff', '#a0c4ff', '#fdffb6', '#ffadad', '#d0b8a8', '#e9ff70', '#8ecae6'];
  const COLORS = ['#1d1d1f', '#ffffff', '#8d99ae', '#003566', '#e63946', '#ff7f11', '#ffd23f', '#06d6a0', '#118ab2', '#3a0ca3', '#9b5de5', '#f15bb5', '#8b5a2b', '#f4c095', '#2b9348', '#00b4d8', '#ffafcc'];
  const SIZES = [4, 8, 16, 32];
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  const IN_ARTIFACT = /claude\.ai|claudeusercontent|claude\.site/.test(location.hostname) || location.protocol === 'about:' || window.SK_PREVIEW;
  const Q = new URLSearchParams(location.search);
  const NET = Q.get('net') === 'local' ? SK.Net.LocalNet : SK.Net.PeerNet;

  // ---------- الحالة ----------
  const A = {
    mode: null,        // 'host' | 'client' | 'solo'
    me: null, st: null, recvAt: 0,
    game: null, hostNet: null, cl: null, code: null, tickT: null,
    avatar: store.get('sk-avatar', Math.floor(Math.random() * AV.length)),
    token: ss.get('sk-token') || SK.Net.rid() + SK.Net.rid(),
    lastPhase: null, lastDrawer: null, peeking: false, soloGate: null,
    soloPlayers: store.get('sk-solo', []), soloSettings: Object.assign({}, SK.DEFAULTS, store.get('sk-solo-set', {})),
    retry: 0, seen: {}, lastMsg: 0,
  };
  ss.set('sk-token', A.token);
  const settingsSaved = store.get('sk-settings', {});

  // ---------- أدوات صغيرة ----------
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
  let toastT;
  function toast(msg, ms) { const e = $('toast'); e.textContent = msg; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 2600); }
  function modal(html, onclick) {
    $('sheet').innerHTML = html; $('modal').classList.add('on');
    $('sheet').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'close') closeModal(); else onclick && onclick(a, b); };
  }
  function closeModal() { $('modal').classList.remove('on'); }
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  function avatarHTML(i, cls) { i = (i | 0) % AV.length; return `<span class="av ${cls || ''}" style="background:${AVC[i]}">${AV[i]}</span>`; }
  function nameOf(id) { const p = A.st && A.st.players.find(x => x.id === id); return p ? p.name : ''; }
  function typeLabel(k) { const v = SK.TYPES && SK.TYPES[k]; return v ? v[SK.i18n.lang === 'en' ? 1 : 0] : ''; }
  function myName() { return ($('nameIn').value || '').trim().slice(0, 16) || (SK.i18n.lang === 'ar' ? 'لاعب' : 'Player') + ' ' + (1 + Math.floor(Math.random() * 99)); }

  // ---------- الشاشة الرئيسية ----------
  function buildHome() {
    $('nameIn').value = store.get('sk-name', '');
    $('avatars').innerHTML = AV.map((a, i) => `<button class="avb${i === A.avatar ? ' on' : ''}" data-i="${i}" style="background:${AVC[i]}" aria-label="avatar ${i + 1}">${a}</button>`).join('');
    $('avatars').onclick = e => { const b = e.target.closest('.avb'); if (!b) return; A.avatar = +b.dataset.i; store.set('sk-avatar', A.avatar); document.querySelectorAll('.avb').forEach(x => x.classList.toggle('on', x === b)); SK.Sound.pop(); };
    $('soundBtn').textContent = t(SK.Sound.on ? 'soundOn' : 'soundOff');
    $('langBtn').textContent = t('lang');
    $('netNote').textContent = IN_ARTIFACT ? t('noNet') : '';
    if (IN_ARTIFACT) { $('scanBtn').style.display = 'none'; $('soloBtn').className = 'btn big primary'; $('practiceBtn').className = 'btn big'; $('createBtn').className = 'btn ghost'; $('soloBtn').parentNode.prepend($('practiceBtn')); $('soloBtn').parentNode.prepend($('soloBtn')); }
    const h = location.hash.replace('#', '').toUpperCase();
    if (/^[A-Z0-9]{4,6}$/.test(h) && !IN_ARTIFACT) { $('codeIn').value = h; $('joinBtn').classList.add('primary'); $('createBtn').className = 'btn ghost'; $('joinBtn').textContent = t('joinRoom'); }
  }
  addEventListener('hashchange', () => { if (!A.mode) buildHome(); });
  $('nameIn').addEventListener('input', () => store.set('sk-name', $('nameIn').value));
  $('langBtn').onclick = () => { setLang(SK.i18n.lang === 'ar' ? 'en' : 'ar'); buildHome(); if (A.st) render(); };
  $('soundBtn').onclick = () => { SK.Sound.toggle(); $('soundBtn').textContent = t(SK.Sound.on ? 'soundOn' : 'soundOff'); SK.Sound.pop(); };
  $('howBtn').onclick = () => modal(`<h2>${t('how')}</h2>${t('howTxt')}<button class="btn primary" data-a="close">${t('close')}</button>`);
  $('codeIn').addEventListener('keydown', e => { if (e.key === 'Enter') $('joinBtn').click(); });
  document.addEventListener('pointerdown', () => SK.Sound.unlock(), { once: true });

  // ---------- إنشاء غرفة (المضيف) ----------
  $('createBtn').onclick = () => {
    if (IN_ARTIFACT) { toast(t('noNet'), 5000); return; }
    store.set('sk-name', $('nameIn').value);
    startHost(SK.Net.makeCode(5), 0);
  };
  function startHost(code, attempt, saved) {
    toast(t('creating')); A.busy = true;
    A.mode = 'host'; A.code = code; A.me = 'H';
    const opts = { hostId: 'H', settings: settingsSaved, recent: store.get('sk-recent', []), onRecent: saveRecent, send: (id, m) => { if (id === 'H') { queueMicrotask(() => recv(m)); if (m.t === 'state') saveHost(); } else A.hostNet && A.hostNet.send(id, m); } };
    A.game = saved ? SK.GameHost.restore(saved, opts) : new SK.GameHost(opts);
    A.hostNet = NET.host(code, {
      onReady() {
        A.game.handle('H', { t: 'hello', name: myName(), avatar: A.avatar, token: A.token });
        history.replaceState(null, '', location.pathname + location.search + '#' + code);
        clearInterval(A.tickT); A.tickT = setInterval(() => A.game && A.game.tick(), 250);
        // نبضة كل 5 ثوانٍ، ومن يصمت 25 ثانية نعتبره خرج (يرجع تلقائيًا إذا عاد)
        clearInterval(A.hbT); A.hbT = setInterval(() => {
          if (!A.game) return; const now = Date.now();
          for (const p of A.game.players.values()) if (p.id !== 'H' && p.connected) {
            A.hostNet.send(p.id, { t: 'hb' });
            if (A.seen[p.id] && now - A.seen[p.id] > 25000) { delete A.seen[p.id]; A.game.leave(p.id); }
          }
        }, 5000);
      },
      onConnect() {},
      onMessage(id, m) { if (!A.game || A.mode !== 'host') return; A.seen[id] = Date.now(); if (m && m.t !== 'ping') A.game.handle(id, m); },
      onDisconnect(id) { if (!A.game || A.mode !== 'host') return; delete A.seen[id]; A.game.leave(id); },
      onError(e) {
        if (e === 'taken' && saved && attempt < 8) { A.hostNet.close(); setTimeout(() => startHost(code, attempt + 1, saved), 2000); return; }
        if (e === 'taken' && attempt < 3) { A.hostNet.close(); return startHost(SK.Net.makeCode(5), attempt + 1); }
        if (!A.st) { toast(t(e === 'network' ? 'err_network' : 'err_server'), 5000); resetAll(); }
      },
    });
  }
  let saveT = null;
  // الكلمات التي ظهرت مؤخرًا تُحفظ في الجهاز حتى لا تتكرر في الألعاب والغرف التالية
  function saveRecent(list) { store.set('sk-recent', list); }
  function saveHost(now) {
    if (A.mode !== 'host' || !A.game || A.practice) return;
    const doSave = () => { saveT = null; try { sessionStorage.setItem('sk-hostsave', JSON.stringify({ code: A.code, at: Date.now(), data: A.game.save() })); } catch (e) {} };
    if (now) { clearTimeout(saveT); doSave(); } else if (!saveT) saveT = setTimeout(doSave, 500);
  }
  addEventListener('pagehide', () => saveHost(true));
  function tryResume() {
    try {
      const d = JSON.parse(sessionStorage.getItem('sk-hostsave') || 'null');
      const h = location.hash.replace('#', '').toUpperCase();
      if (d && d.code === h && Date.now() - d.at < 15 * 60000 && !IN_ARTIFACT) { startHost(d.code, 0, d.data); return true; }
    } catch (e) {}
    return false;
  }
  // ---------- التدريب مع لاعبين آليين ----------
  $('practiceBtn').onclick = () => {
    store.set('sk-name', $('nameIn').value);
    const cur = store.get('sk-prac-diff', 0) | 0;
    modal(`<h2>${t('diff')}</h2><div class="row">${[0, 1, 2, 3].map(d => `<button class="btn${d === cur ? ' primary' : ''}" data-a="pd" data-d="${d}">${t(d ? 'lv' + d + 's' : 'diffMix')}</button>`).join('')}</div><button class="btn ghost" data-a="close">${t('close')}</button>`,
      (a, b) => { if (a === 'pd') { closeModal(); store.set('sk-prac-diff', +b.dataset.d); startPractice(+b.dataset.d); } });
  };
  function startPractice(diff) {
    A.mode = 'host'; A.code = null; A.me = 'H';
    A.hostNet = { send() {}, close() {} };
    // التدريب يستخدم نفس قوائم الكلمات وفئات غرفتك الأخيرة، مع الصعوبة المختارة
    const base = Object.assign({}, SK.DEFAULTS, settingsSaved);
    const settings = { lang: base.lang, cats: base.cats, custom: base.custom, customOnly: base.customOnly, diff, rounds: 2, drawTime: 60, hints: 2 };
    A.game = new SK.GameHost({ hostId: 'H', settings, recent: store.get('sk-recent', []), onRecent: saveRecent, send: (id, m) => { if (id === 'H') queueMicrotask(() => recv(m)); } });
    A.game.handle('H', { t: 'hello', name: myName(), avatar: A.avatar, token: A.token });
    A.practice = SK.Practice.start({ game: A.game });
    clearInterval(A.tickT); A.tickT = setInterval(() => A.game && A.game.tick(), 250);
    setTimeout(() => A.game && A.game.start(), 300);
  }
  function send(m) {
    if (A.mode === 'host') A.game.handle('H', m);
    else if (A.mode === 'client' && A.cl) A.cl.send(m);
    else if (A.mode === 'solo') soloSend(m);
  }

  // ---------- مسح رمز QR بالكاميرا للانضمام ----------
  function codeFromText(txt) {
    txt = String(txt || '').trim();
    const m = txt.match(/#([A-Za-z0-9]{4,6})\b/) || txt.match(/^([A-Za-z0-9]{4,6})$/);
    return m ? m[1].toUpperCase() : null;
  }
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'vendor/jsQR.js'; sc.onload = () => ok(window.jsQR); sc.onerror = no; document.head.appendChild(sc); });
  }
  $('scanBtn').onclick = async () => {
    if (IN_ARTIFACT || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(t('scanNo'), 5000); return; }
    store.set('sk-name', $('nameIn').value);
    let stream = null, stop = false, raf = 0;
    const end = () => { stop = true; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(tr => tr.stop()); };
    modal(`<h2>${t('scan')}</h2><p class="muted">${t('scanHint')}</p><div class="scanbox"><video id="scanVid" playsinline muted></video><i class="scanframe"></i></div><button class="btn ghost" data-a="close">${t('close')}</button>`);
    const obs = new MutationObserver(() => { if (!$('modal').classList.contains('on')) { end(); obs.disconnect(); } });
    obs.observe($('modal'), { attributes: true, attributeFilter: ['class'] });
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    } catch (e) { closeModal(); toast(t('scanNo'), 5000); return; }
    if (stop) { end(); return; }
    const v = $('scanVid'); v.srcObject = stream; try { await v.play(); } catch (e) {}
    let detect;
    if ('BarcodeDetector' in window) {
      try { const bd = new BarcodeDetector({ formats: ['qr_code'] }); detect = async () => { const r = await bd.detect(v); return r[0] && r[0].rawValue; }; } catch (e) {}
    }
    if (!detect) {
      try { const jsQR = await loadJsQR(); const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        detect = async () => { const w = v.videoWidth, h = v.videoHeight; if (!w) return null; const sc = Math.min(1, 640 / Math.max(w, h)); cv.width = w * sc | 0; cv.height = h * sc | 0; cx.drawImage(v, 0, 0, cv.width, cv.height); const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' }); return r && r.data; };
      } catch (e) { end(); closeModal(); toast(t('scanNo'), 5000); return; }
    }
    let busy = false;
    const loop = async () => {
      if (stop) return;
      if (!busy && v.readyState >= 2) {
        busy = true;
        try { const txt = await detect(); const code = codeFromText(txt); if (code) { end(); closeModal(); buzz(60); $('codeIn').value = code; $('joinBtn').click(); return; } } catch (e) {}
        busy = false;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  };
  window.SKcodeFromText = codeFromText; // للاختبار

  // ---------- الانضمام (لاعب) ----------
  $('joinBtn').onclick = () => {
    if (IN_ARTIFACT) { toast(t('noNet'), 5000); return; }
    const code = $('codeIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) { $('codeIn').focus(); return; }
    store.set('sk-name', $('nameIn').value);
    A.retry = 0; joinRoom(code);
  };
  function joinRoom(code) {
    A.mode = 'client'; A.code = code;
    toast(A.retry ? t('reconnecting') : t('connecting'), 8000); A.busy = true;
    const name = (A.retry && ss.get('sk-myname')) || myName(); ss.set('sk-myname', name);
    A.cl = NET.join(code, {
      onOpen() { A.retry = 0; A.lastMsg = Date.now(); ss.set('sk-joined', code);
        clearInterval(A.wdT); A.wdT = setInterval(() => {
          if (A.mode !== 'client' || !A.cl) return clearInterval(A.wdT);
          if (Date.now() - A.lastMsg > 20000) { clearInterval(A.wdT); const old = A.cl; A.cl = null; try { old.close(); } catch (e) {} A.retry = Math.max(1, A.retry); toast(t('reconnecting'), 4000); joinRoom(code); }
        }, 4000); A.cl.send({ t: 'hello', name, avatar: A.avatar, token: A.token }); history.replaceState(null, '', location.pathname + location.search + '#' + code); clearInterval(A.pingT); A.pingT = setInterval(() => A.cl && A.cl.send({ t: 'ping' }), 5000); },
      onMessage: recv,
      onClose(why) {
        clearInterval(A.pingT);
        if (A.mode !== 'client') return;
        if (A.st && A.st.phase !== 'lobby' && A.retry >= 3) return migrate();
        if (A.st && why !== 'nohost' && A.retry < 6) { A.retry++; toast(t('reconnecting'), 4000); setTimeout(() => { if (A.mode === 'client') joinRoom(code); }, 1500 * A.retry); return; }
        if (A.st && why === 'nohost' && A.retry > 0 && A.retry < 6) { A.retry++; setTimeout(() => { if (A.mode === 'client') joinRoom(code); }, 2500); return; }
        toast(t('err_' + (['nohost', 'timeout', 'lost', 'network', 'server-error'].includes(why) ? why.replace('-error', '') : 'timeout')), 6000);
        resetAll();
      },
    });
  }

  // ---------- انتقال الاستضافة إذا خرج المضيف ----------
  // أقدم لاعب متصل يصبح المضيف برمز جديد (الرمز القديم + رقم)، والباقون ينضمون له تلقائيًا بنقاطهم.
  function migrate() {
    const s = A.st; if (!s || A.mode !== 'client' || A.migrating) return;
    const base = A.code.slice(0, 5), gen = A.code.length > 5 ? +A.code[5] || 0 : 0;
    if (gen >= 9) { toast(t('err_lost'), 6000); return resetAll(); }
    const newCode = base + (gen + 1);
    const alive = s.players.filter(p => p.on && p.id !== s.host);
    if (!alive.length) { toast(t('err_lost'), 6000); return resetAll(); }
    const heir = alive[0];
    A.migrating = true; clearInterval(A.wdT); clearInterval(A.pingT);
    const old = A.cl; A.cl = null; try { old && old.close(); } catch (e) {}
    toast(t('newHost', { n: heir.name }), 5000);
    if (heir.id === A.me) {
      const ids = alive.map(p => p.id === A.me ? 'H' : p.id);
      const players = alive.map((p, i) => ({ id: ids[i], name: p.name, avatar: p.avatar, score: p.score, wins: p.wins || 0, token: p.id === A.me ? A.token : 'mig:' + p.name, joined: i, connected: false }));
      const di = alive.findIndex(p => p.id === s.drawer);
      const data = { v: 1, settings: s.settings, players, order: ids, round: Math.max(1, s.round), turnIdx: di >= 0 ? di : -1, used: [], seq: players.length, phase: s.phase === 'over' ? 'over' : 'reveal' };
      A.mode = null; A.migrating = false; board.clear(true);
      startHost(newCode, 0, data);
    } else {
      A.mode = 'client';
      setTimeout(() => { A.migrating = false; A.retry = 1; A.code = newCode; joinRoom(newCode); }, 2500);
    }
  }

  // ---------- استقبال الرسائل من المضيف ----------
  function recv(m) {
    if (!m) return;
    A.lastMsg = Date.now();
    switch (m.t) {
      case 'state': if (A.busy) { A.busy = false; $('toast').classList.remove('on'); clearTimeout(toastT); } A.st = m; A.me = m.you; A.recvAt = performance.now(); render(); break;
      case 'draw': board.apply(m.o, true); break;
      case 'board': board.load(m.ops); break;
      case 'boardAdd': for (const o of m.ops || []) board.apply(o, true); break;
      case 'clear': board.clear(true); break;
      case 'chat': addChat(m); break;
      case 'react': floater({ 1: '👍', '-1': '👎', 2: '😂', 3: '🔥' }[m.v] || '👍'); break;
      case 'kicked': toast(t('kicked'), 5000); resetAll(); break;
      case 'ended':
        if (A.mode === 'client' && A.st && A.st.phase !== 'lobby' && A.st.players.filter(p => p.on && p.id !== A.st.host).length >= 2) { A.hostGone = true; migrate(); }
        else { toast(t('hostEnded'), 5000); resetAll(); }
        break;
      case 'full': toast(t('err_full'), 5000); resetAll(); break;
      case 'err': toast(t(m.k)); break;
    }
  }

  // ---------- العرض ----------
  function render() {
    const s = A.st; if (!s) return;
    if (s.phase === 'lobby') { show(A.mode === 'solo' ? 'soloSetup' : 'lobby'); if (A.mode !== 'solo') renderLobby(); A.lastPhase = 'lobby'; return; }
    show('game');
    renderGame();
  }

  function renderLobby() {
    const s = A.st, isHost = A.me === s.host;
    $('roomCode').textContent = A.code;
    $('pCount').textContent = `(${s.players.length}/${s.settings.maxPlayers})`;
    $('lobbyPlayers').innerHTML = s.players.map(p => `<li${p.id === A.me ? ' class="mine" data-me="1"' : ''}>${avatarHTML(p.avatar)}<b>${esc(p.name)}</b>${p.wins ? `<span class="wins">🏆${p.wins > 1 ? '×' + p.wins : ''}</span>` : ''}${p.id === s.host ? `<span class="badge">${t('host')}</span>` : ''}${p.id === A.me ? `<span class="badge me">${t('you')}</span>` : ''}${isHost && p.id !== s.host ? `<button class="mini" data-kick="${esc(p.id)}">${t('kick')}</button>` : ''}</li>`).join('');
    renderSettings($('settingsCard'), s.settings, isHost, v => send({ t: 'settings', s: v }));
    $('startBtn').style.display = isHost ? '' : 'none';
    $('startBtn').disabled = s.players.length < 2;
    $('waitHost').textContent = isHost ? (s.players.length < 2 ? t('need2') : '') : t('waitHost');
    drawQR(inviteLink());
  }
  $('lobbyPlayers').onclick = e => {
    if (!e.target.closest('[data-kick]') && e.target.closest('[data-me]')) {
      modal(`<h2>${t('pickAvatar')}</h2><div class="avatars">${AV.map((a, i) => `<button class="avb" data-a="av" data-i="${i}" style="background:${AVC[i]}">${a}</button>`).join('')}</div><button class="btn ghost" data-a="close">${t('close')}</button>`, (a, btn) => { if (a === 'av') { A.avatar = +btn.dataset.i; store.set('sk-avatar', A.avatar); send({ t: 'name', avatar: A.avatar }); closeModal(); } });
      return;
    }
    const b = e.target.closest('[data-kick]'); if (!b) return;
    const id = b.dataset.kick;
    modal(`<h2>${t('kickQ', { name: esc(nameOf(id)) })}</h2><div class="row"><button class="btn danger" data-a="yes">${t('kick')}</button><button class="btn" data-a="close">${t('no')}</button></div>`, a => { if (a === 'yes') { send({ t: 'kick', id }); closeModal(); } });
  };

  function renderSettings(card, S, editable, onChange) {
    card.classList.toggle('ro', !editable);
    const segs = { sLang: ['lang', String(S.lang)], sTime: ['drawTime', String(S.drawTime)], sRounds: ['rounds', String(S.rounds)], sHints: ['hints', String(S.hints)], sGoal: ['goal', String(S.goal || 0)], sDiff: ['diff', String(S.diff || 0)] };
    for (const id in segs) {
      const el = card.querySelector('#' + id) || card.querySelector(`[data-seg="${id}"]`); if (!el) continue;
      if (id === 'sRounds') el.closest('.set').style.display = S.goal > 0 ? 'none' : '';
      el.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.v === segs[id][1]); b.disabled = !editable; b.onclick = () => { const v = {}; v[segs[id][0]] = segs[id][0] === 'lang' ? b.dataset.v : +b.dataset.v; onChange(v); }; });
    }
    const cats = card.querySelector('#sCats') || card.querySelector('[data-cats]');
    cats.innerHTML = SK.CATS.map(c => `<button class="chip${S.cats.includes(c.k) ? ' on' : ''}" data-k="${c.k}" ${editable ? '' : 'disabled'}>${SK.i18n.lang === 'ar' ? c.ar : c.en}</button>`).join('');
    cats.onclick = e => { const b = e.target.closest('.chip'); if (!b || !editable) return; const k = b.dataset.k; let c = S.cats.includes(k) ? S.cats.filter(x => x !== k) : S.cats.concat(k); if (!c.length) c = [k]; onChange({ cats: c }); };
    const cu = card.querySelector('textarea'), co = card.querySelector('input[type=checkbox]');
    if (cu) { if (document.activeElement !== cu) cu.value = S.custom || ''; cu.disabled = !editable; cu.onchange = () => onChange({ custom: cu.value }); }
    if (co) { co.checked = !!S.customOnly; co.disabled = !editable; co.onchange = () => onChange({ customOnly: co.checked }); }
    if (editable && A.mode === 'host') store.set('sk-settings', S);
  }

  function inviteLink() { return location.origin + location.pathname + location.search + '#' + A.code; }
  function drawQR(text) {
    const cv = $('qr'); if (!window.qrcode || cv.dataset.txt === text) return;
    cv.dataset.txt = text;
    try {
      const q = qrcode(0, 'M'); q.addData(text); q.make();
      const n = q.getModuleCount(), c = cv.getContext('2d'), sz = cv.width, cell = sz / (n + 4);
      c.fillStyle = '#fff'; c.fillRect(0, 0, sz, sz); c.fillStyle = '#1d1d1f';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(Math.floor((k + 2) * cell), Math.floor((r + 2) * cell), Math.ceil(cell), Math.ceil(cell));
    } catch (e) { cv.style.display = 'none'; }
  }
  $('copyLink').onclick = async () => { try { await navigator.clipboard.writeText(inviteLink()); toast(t('copied')); } catch (e) { modal(`<p dir="ltr" class="sel">${esc(inviteLink())}</p><button class="btn" data-a="close">${t('close')}</button>`); } };
  $('shareLink').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: t('title'), text: t('tagline'), url: inviteLink() }); } catch (e) {} } else $('copyLink').click(); };
  if (!navigator.share) $('shareLink').style.display = 'none';
  $('startBtn').onclick = () => send({ t: 'start' });

  // ---------- شاشة اللعب ----------
  function renderGame() {
    const s = A.st, me = A.me, isDrawer = s.drawer === me && A.mode !== 'solo', solo = A.mode === 'solo';
    const drawerName = nameOf(s.drawer);
    // صوت عند تغير المرحلة
    if (s.phase !== A.lastPhase || s.drawer !== A.lastDrawer) {
      if (s.phase === 'choosing' && s.drawer === me && !solo) { SK.Sound.turn(); buzz(120); }
      if (s.phase === 'reveal') { SK.Sound.reveal(); snapGallery(s); }
      // تلميح نوع الكلمة لمن يخمّن عند بداية الرسم
      if (s.phase === 'drawing' && s.wtype && !isDrawer) { toast(t('wtype', { ty: typeLabel(s.wtype) }), 3000); addChat({ t: 'chat', k: 'sys', s: 'wtype', ty: s.wtype }); }
      if (s.phase === 'choosing' && (A.lastPhase === 'lobby' || A.lastPhase === 'over' || !A.lastPhase)) A.gallery = [];
      if (s.phase === 'over') SK.Sound.win();
      if (s.phase === 'choosing') { A.peeking = false; if (solo) A.soloGate = s.drawer; }
      if (s.phase === 'choosing' && s.round > 1 && s.round !== A.lastRound && !(s.settings.goal > 0)) toast(t('round', { a: s.round, b: s.rounds }), 2200);
      A.lastRound = s.round;
      A.lastPhase = s.phase; A.lastDrawer = s.drawer;
    }
    $('roundLbl').textContent = s.phase === 'over' ? '' : s.settings.goal > 0 ? t('goalLbl', { g: s.settings.goal }) : t('round', { a: Math.min(s.round, s.rounds), b: s.rounds });
    // الكلمة أو التلميح
    const w = solo && s.phase === 'drawing' && !A.peeking ? s.mask : s.word;
    if (s.phase === 'drawing' || s.phase === 'reveal') {
      const known = isDrawer || (s.players.find(p => p.id === me) || {}).ok || s.phase === 'reveal' || (solo && A.peeking);
      const wt = s.phase === 'drawing' && s.wtype ? `<em class="wtype">${esc(t('wtype', { ty: typeLabel(s.wtype) }))}</em>` : '';
      $('wordBox').innerHTML = (known ? `<span class="known">${esc(w)}</span>` : `<span class="cells">${[...(w || '')].map(ch => ch === ' ' ? '<i class="gap"></i>' : `<i>${ch === '_' ? '' : esc(ch)}</i>`).join('')}</span><small>${s.wordLen ? [...(s.word || '')].filter(c => c !== ' ').length : ''}</small>`) + wt;
    } else $('wordBox').textContent = s.phase === 'choosing' ? (isDrawer ? t('yourTurn') : t('choosing', { n: drawerName })) : '';
    // اللاعبون
    const ranked = [...s.players].sort((a, b) => b.score - a.score);
    $('gPlayers').innerHTML = s.players.map(p => {
      const rank = ranked.indexOf(p) + 1;
      return `<div class="pl${p.id === s.drawer ? ' drawing' : ''}${p.ok ? ' ok' : ''}${p.on ? '' : ' off'}${p.id === me && !solo ? ' me' : ''}">${avatarHTML(p.avatar)}<div class="pi"><b>${esc(p.name)}${p.wins ? ' 🏆' : ''}</b><span>${p.score}</span></div><em>#${rank}</em>${p.id === s.drawer ? '<i class="pen">✎</i>' : ''}${p.pts && s.phase === 'reveal' ? `<i class="plus" dir="ltr">+${p.pts}</i>` : ''}</div>`;
    }).join('');
    // اللوحة والأدوات
    const canDraw = s.phase === 'drawing' && (isDrawer || solo);
    board.enabled = canDraw;
    $('tools').classList.toggle('on', canDraw);
    $('hintBtn').style.display = solo ? 'none' : '';
    $('hintBtn').disabled = !s.hintsLeft;
    $('hintBtn').textContent = t('hintBtn') + (s.hintsLeft ? ' (' + s.hintsLeft + ')' : '');
    $('boardWrap').classList.toggle('can', canDraw);
    // التفاعل
    $('reactBar').classList.toggle('on', !solo && !isDrawer && (s.phase === 'drawing' || s.phase === 'reveal'));
    $('voteBtn').style.display = s.phase === 'drawing' && s.players.length >= 3 ? '' : 'none';
    // الدردشة
    const meP = s.players.find(p => p.id === me) || {};
    $('chatPane').classList.toggle('hide', solo);
    $('sayIn').placeholder = s.phase === 'drawing' ? (isDrawer || meP.ok ? t('chatPh') : t('guessPh')) : t('chatAll');
    $('chatPane').classList.toggle('inner', !!(s.phase === 'drawing' && (isDrawer || meP.ok)));
    // تخمين الجهاز الواحد
    $('soloGuess').classList.toggle('on', solo && s.phase === 'drawing');
    if (solo && s.phase === 'drawing') renderSoloGuess(s);
    renderOverlay(s, isDrawer, drawerName);
    tickTimer();
  }

  function renderOverlay(s, isDrawer, drawerName) {
    const o = $('ovl'), solo = A.mode === 'solo';
    let h = '';
    if (s.phase === 'choosing') {
      if (solo && A.soloGate === s.drawer) h = `<div class="pane"><p>${t('handTo')}</p>${avatarHTML((s.players.find(p => p.id === s.drawer) || {}).avatar, 'xl')}<h2>${esc(drawerName)}</h2><button class="btn big primary" data-o="gate">${t('showWords', { n: esc(drawerName) })}</button></div>`;
      else if (isDrawer || solo) h = `<div class="pane"><h2>${t('chooseWord')}</h2><div class="choices">${(s.choices || []).map((w, i) => { const lv = (s.levels || [])[i] || 2; return `<button class="btn word lv${lv}" data-o="choose" data-i="${i}">${esc(w)}<small>${t('lv' + lv)}</small></button>`; }).join('')}</div>${s.canReroll ? `<button class="link" data-o="reroll">${t('reroll')}</button>` : ''}</div>`;
      else h = `<div class="pane">${avatarHTML((s.players.find(p => p.id === s.drawer) || {}).avatar, 'xl bob')}<h2>${t('choosing', { n: esc(drawerName) })}</h2></div>`;
    } else if (s.phase === 'reveal') {
      const why = { all: 'allGot', time: 'timeUp', skip: 'skipped', voted: 'voted', drawerLeft: 'drawerLeft', resume: 'resumed' }[s.why] || 'timeUp';
      if (s.why === 'resume') { o.classList.add('on'); const hh = `<div class="pane"><h2>${t('resumed')}</h2><p>${t('waitBack')}</p></div>`; if (o.dataset.h !== hh) { o.innerHTML = hh; o.dataset.h = hh; } return; }
      const got = s.players.filter(p => p.pts > 0 && p.id !== s.drawer).length;
      h = `<div class="pane"><p>${t(got ? why : 'nobody')}</p><p class="small">${t('wordWas')}</p><h2 class="reveal">${esc(s.lastWord)}</h2>${s.likes || s.dislikes ? `<p class="likes">👍 ${s.likes} · 👎 ${s.dislikes}</p>` : ''}<ul class="gains">${[...s.players].filter(p => p.pts).sort((a, b) => b.pts - a.pts).map(p => `<li>${avatarHTML(p.avatar)}<b>${esc(p.name)}</b><span dir="ltr">+${p.pts}</span></li>`).join('')}</ul>${s.next ? `<p class="small">${t('nextUp', { n: '<bdi>' + esc(s.next) + '</bdi>' })}</p>` : ''}${solo ? `<button class="btn primary" data-o="next">${t('next')}</button>` : ''}</div>`;
    } else if (s.phase === 'over') {
      const r = [...s.players].sort((a, b) => b.score - a.score), isHost = A.me === s.host || solo;
      const pod = [r[1], r[0], r[2]].map((p, i) => p ? `<div class="pod p${[2, 1, 3][i]}">${avatarHTML(p.avatar, 'lg')}<b>${esc(p.name)}</b><span>${p.score}</span><div class="step">${[2, 1, 3][i]}</div></div>` : '<div class="pod"></div>').join('');
      const acts = isHost ? `<div class="row acts"><button class="btn big primary" data-o="again">${t('again')}</button>${A.practice ? `<button class="btn" data-o="home">${t('leave')}</button>` : `<button class="btn" data-o="lobby">${t('toLobby')}</button>`}</div>` : `<div class="row acts"><button class="btn primary" data-o="ready">${t('wantAgain')}</button></div><p class="small">${t('waitHostAgain')}</p>`;
      h = `<div class="pane over"><h2>${t('gameOver')}</h2>${acts}<div class="podium">${pod}</div><ol class="rest" start="4">${r.slice(3).map(p => `<li>${esc(p.name)} <span>${p.score}</span></li>`).join('')}</ol>${awardsHTML(s.awards)}${galleryHTML()}</div>`;
      if (!A.confettiDone) { A.confettiDone = true; confetti(); }
    }
    if (s.phase !== 'over') A.confettiDone = false;
    o.classList.toggle('on', !!h);
    o.classList.toggle('full', s.phase === 'over');
    if (o.dataset.h !== h) { o.innerHTML = h; o.dataset.h = h; }
  }
  $('ovl').addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (!b) return;
    const a = b.dataset.o; SK.Sound.pop();
    if (a === 'gate') { A.soloGate = null; renderGame(); }
    else if (a === 'choose') send({ t: 'choose', i: +b.dataset.i });
    else if (a === 'reroll') send({ t: 'reroll' });
    else if (a === 'again') send({ t: 'start' });
    else if (a === 'lobby') send({ t: 'lobby' });
    else if (a === 'next') soloNext();
    else if (a === 'home') resetAll();
    else if (a === 'ready') { send({ t: 'again' }); b.disabled = true; b.textContent = t('sentAgain'); }
    else if (a === 'replay') replay(A.gallery[+b.dataset.i]);
    else if (a === 'collage') shareCollage();
  });

  // ---------- معرض رسمات اللعبة ----------
  A.gallery = [];
  function snapGallery(s) {
    if (!s.lastWord || board.ops.length === 0) return;
    try {
      const c = document.createElement('canvas'); c.width = 240; c.height = 180;
      c.getContext('2d').drawImage(board.cv, 0, 0, 240, 180);
      A.gallery.push({ likes: s.likes || 0, w: s.lastWord, n: nameOf(s.drawer), img: c.toDataURL('image/jpeg', 0.75), ops: JSON.parse(JSON.stringify(board.ops.slice(-1500))) });
      if (A.gallery.length > 30) A.gallery.shift();
    } catch (e) {}
  }
  function awardsHTML(a) {
    if (!a || !a.length) return '';
    const ic = { artist: '🎨', flash: '⚡', sniper: '🎯', stubborn: '🤔', clear: '✏️' };
    return `<div class="awards">${a.map(x => `<div class="aw"><i>${ic[x.k]}</i><b>${t('aw_' + x.k)}</b><span><bdi>${esc(x.name)}</bdi></span><small>${t('awv_' + x.k, { v: x.v })}</small></div>`).join('')}</div>`;
  }
  function galleryHTML() {
    if (!A.gallery.length) return '';
    return `<h3>${t('gallery')}</h3><div class="gallery">${A.gallery.map((g, i) => `<figure data-o="replay" data-i="${i}" tabindex="0"><img src="${g.img}" alt=""><figcaption><b>${esc(g.w)}</b><span>${g.likes ? '👍' + g.likes + ' · ' : ''}${esc(g.n)}</span></figcaption></figure>`).join('')}</div>${IN_ARTIFACT ? '' : `<button class="btn" data-o="collage">${t('shareArt')}</button>`}`;
  }

  // لوحة تجمع رسمات السهرة للمشاركة
  async function shareCollage() {
    const G = A.gallery; if (!G.length) return;
    const cols = Math.min(3, G.length), rows = Math.ceil(G.length / cols), W = 260, H = 230, pad = 16;
    const c = document.createElement('canvas'); c.width = cols * W + pad * 2; c.height = rows * H + pad * 2 + 70;
    const x = c.getContext('2d'); x.fillStyle = '#ffc93c'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#1d1d1f'; x.font = '800 40px "Baloo Bhaijaan 2", sans-serif'; x.textAlign = 'center'; x.fillText(t('title'), c.width / 2, 52);
    const imgs = await Promise.all(G.map(g => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = g.img; })));
    G.forEach((g, k) => {
      const cx = pad + (k % cols) * W + 8, cy = 70 + pad + Math.floor(k / cols) * H;
      x.fillStyle = '#fff'; x.fillRect(cx, cy, W - 16, H - 16); x.strokeStyle = '#1d1d1f'; x.lineWidth = 3; x.strokeRect(cx, cy, W - 16, H - 16);
      if (imgs[k]) x.drawImage(imgs[k], cx + 4, cy + 4, W - 24, (W - 24) * 0.75);
      x.fillStyle = '#1d1d1f'; x.font = '700 18px "Baloo Bhaijaan 2", sans-serif'; x.fillText(g.w + ' — ' + g.n, cx + (W - 16) / 2, cy + H - 26);
    });
    c.toBlob(async blob => {
      const file = new File([blob], 'shakhbata.png', { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: t('title') }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = 'shakhbata.png'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
    }, 'image/png');
  }

  // إعادة رسم الرسمة خطوة بخطوة
  function replay(g) {
    if (!g) return;
    modal(`<h2>${esc(g.w)}</h2><p class="muted">${esc(g.n)}</p><canvas id="replayCv" class="replay"></canvas><div class="row"><button class="btn" data-a="again">${t('replayBtn')}</button><button class="btn ghost" data-a="close">${t('close')}</button></div>`, a => { if (a === 'again') run(); });
    let timer = null;
    const run = () => {
      clearInterval(timer);
      const cv = $('replayCv'); if (!cv) return;
      const rb = new SK.Board(cv, {}); const ops = g.ops || []; let i = 0, j = 0;
      // نقسم الخطوط الطويلة إلى أجزاء حتى تظهر وهي تُرسم
      timer = setInterval(() => {
        if (!$('modal').classList.contains('on') || !document.body.contains(cv)) { clearInterval(timer); return; }
        for (let k = 0; k < 3; k++) {
          const o = ops[i]; if (!o) { clearInterval(timer); return; }
          if (o.k === 's' && !o.sh && o.p.length > 4) {
            if (j === 0) rb.apply({ k: 's', id: 'r' + i, c: o.c, w: o.w, p: o.p.slice(0, 2) }, true);
            const nj = Math.min(o.p.length, Math.max(j, 2) + 8);
            rb.apply({ k: 'm', id: 'r' + i, p: o.p.slice(Math.max(j, 2), nj) }, true); j = nj;
            if (j >= o.p.length) { rb.apply({ k: 'e', id: 'r' + i }, true); i++; j = 0; }
          } else { rb.apply(o, true); i++; j = 0; }
        }
      }, 16);
    };
    run();
  }

  // ---------- المؤقت ----------
  let lastSec = -1;
  function tickTimer() {
    const s = A.st; if (!s || !$('game').classList.contains('on')) return;
    const left = Math.max(0, s.left - (performance.now() - A.recvAt));
    const sec = Math.ceil(left / 1000), frac = s.total ? left / s.total : 0;
    $('timerTxt').textContent = s.phase === 'over' || s.phase === 'lobby' ? '' : sec;
    const arc = $('timerArc'), L = 2 * Math.PI * 17;
    arc.style.strokeDasharray = L; arc.style.strokeDashoffset = L * (1 - frac);
    $('timer').classList.toggle('hurry', s.phase === 'drawing' && sec <= 10);
    $('timer').style.visibility = s.phase === 'over' ? 'hidden' : '';
    if (s.phase === 'drawing' && sec <= 10 && sec > 0 && sec !== lastSec) SK.Sound.tick();
    lastSec = sec;
  }
  (function loop() { tickTimer(); requestAnimationFrame(loop); })();

  // ---------- الدردشة ----------
  function addChat(m) {
    const log = $('chatLog'); let h = '', cls = m.k;
    if (m.k === 'msg' || m.k === 'inner') { h = `${avatarHTML(m.a, 'sm')}<b><bdi>${esc(m.n)}</bdi>:</b> <bdi>${esc(m.x)}</bdi>`; if (m.id !== A.me) SK.Sound.msg(); }
    else if (m.k === 'sys') { if (m.s === 'lobby' && m.why === 'few') h = t('lobby_few'); else if (m.s === 'wtype') h = esc(t('wtype', { ty: typeLabel(m.ty) })); else h = t('sys_' + m.s, { name: '<bdi>' + esc(m.name) + '</bdi>', n: m.n, of: m.of }); if (m.s === 'join') SK.Sound.join(); if (m.s === 'again' && A.st && A.me === A.st.host) { toast(t('sys_again', { name: m.name }), 3000); SK.Sound.join(); } }
    else if (m.k === 'correct') { h = `${avatarHTML(m.a, 'sm')}<b>${t('correct', { name: '<bdi>' + esc(m.n) + '</bdi>', pts: '<bdi dir="ltr">+' + (m.pts | 0) + '</bdi>' })}</b>`; m.id === A.me ? SK.Sound.mine() : SK.Sound.correct(); if (m.id === A.me) { floater('🎉'); buzz([30, 40, 60]); } }
    else if (m.k === 'close') { h = t('closeG', { x: esc(m.x) }); SK.Sound.close(); }
    else return;
    for (const L of [log, $('lobbyLog')]) {
      const d = document.createElement('div'); d.className = 'm ' + cls; d.innerHTML = h; L.appendChild(d);
      while (L.children.length > 120) L.firstChild.remove();
      L.scrollTop = L.scrollHeight;
    }
  }
  $('lobbySay').onsubmit = e => { e.preventDefault(); const v = $('lobbyIn').value.trim(); if (!v) return; send({ t: 'guess', x: v }); $('lobbyIn').value = ''; };
  $('sayForm').onsubmit = e => { e.preventDefault(); const v = $('sayIn').value.trim(); if (!v) return; send({ t: 'guess', x: v }); $('sayIn').value = ''; };

  // ---------- أدوات الرسم ----------
  const board = new SK.Board($('board'), { onOp: op => { if (A.mode !== 'solo') send({ t: 'draw', o: op }); } });
  $('colors').innerHTML = COLORS.map((c, i) => `<button class="sw${i === 0 ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('') + `<label class="sw pick" title="لون آخر"><input type="color" id="colorPick" value="#2a9d8f"></label>`;
  $('colorPick').addEventListener('input', e => { board.color = e.target.value; document.querySelectorAll('.sw').forEach(x => x.classList.remove('on')); e.target.parentNode.classList.add('on'); e.target.parentNode.style.background = e.target.value; if (board.tool === 'eraser') setTool('pen'); });
  $('sizes').innerHTML = SIZES.map((z, i) => `<button class="sz${i === 1 ? ' on' : ''}" data-z="${z}" aria-label="${z}"><i style="width:${Math.min(z, 26)}px;height:${Math.min(z, 26)}px"></i></button>`).join('');
  $('colors').onclick = e => { const b = e.target.closest('.sw'); if (!b) return; board.color = b.dataset.c; document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); if (board.tool === 'eraser') setTool('pen'); };
  $('sizes').onclick = e => { const b = e.target.closest('.sz'); if (!b) return; board.size = +b.dataset.z; document.querySelectorAll('.sz').forEach(x => x.classList.toggle('on', x === b)); };
  function setTool(tl) { board.tool = tl; document.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x.dataset.tool === tl)); if (typeof cursor === 'function') cursor(); }
  document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
  $('undoBtn').onclick = () => board.undo();
  $('redoBtn').onclick = () => board.redo();
  $('clearBtn').onclick = () => board.clear();
  $('hintBtn').onclick = () => send({ t: 'hint' });
  $('skipBtn').onclick = () => send({ t: 'skip' });
  $('likeBtn').onclick = () => { send({ t: 'react', v: 1 }); };
  $('lolBtn').onclick = () => { send({ t: 'react', v: 2 }); };
  $('wowBtn').onclick = () => { send({ t: 'react', v: 3 }); };
  $('dislikeBtn').onclick = () => { send({ t: 'react', v: -1 }); };
  $('voteBtn').onclick = () => { send({ t: 'vote' }); $('voteBtn').disabled = true; setTimeout(() => $('voteBtn').disabled = false, 8000); };
  document.addEventListener('keydown', e => {
    if (!board.enabled) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); board.redo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); board.undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) return;
    const k = { b: 'pen', p: 'pen', e: 'eraser', f: 'fill', g: 'fill', l: 'line', r: 'rect', o: 'oval' }[e.key.toLowerCase()];
    if (k) { setTool(k); return; }
    if (/^[1-4]$/.test(e.key)) $('sizes').children[+e.key - 1].click();
  });
  // مؤشر بحجم الفرشاة على الحاسب
  function cursor() {
    if (!board.enabled) { $('board').style.cursor = 'default'; return; }
    const r = $('board').getBoundingClientRect(); if (!r.width) return;
    const d = Math.max(4, Math.round((board.tool === 'eraser' ? Math.max(board.size * 2, 16) : board.size) * r.width / 800));
    if (board.tool === 'fill' || d > 120) { $('board').style.cursor = 'crosshair'; return; }
    const c = board.tool === 'eraser' ? '#888' : board.color, h = d / 2 + 1, sz = d + 2;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${sz}' height='${sz}'><circle cx='${h}' cy='${h}' r='${d / 2}' fill='none' stroke='${c}' stroke-width='1.5'/></svg>`;
    $('board').style.cursor = `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.round(h)} ${Math.round(h)}, crosshair`;
  }
  ['tools'].forEach(id => $(id).addEventListener('click', () => setTimeout(cursor, 0)));
  $('board').addEventListener('pointerenter', cursor);

  function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
  function floater(ch) {
    const f = document.createElement('span'); f.className = 'fl'; f.textContent = ch;
    f.style.insetInlineStart = (10 + Math.random() * 80) + '%'; $('floaters').appendChild(f); setTimeout(() => f.remove(), 1800);
  }
  function confetti() {
    const wrap = $('floaters');
    for (let i = 0; i < 40; i++) { const c = document.createElement('i'); c.className = 'cf'; c.style.left = Math.random() * 100 + '%'; c.style.background = COLORS[3 + (i % 10)]; c.style.animationDelay = Math.random() * 0.6 + 's'; wrap.appendChild(c); setTimeout(() => c.remove(), 3200); }
  }

  // ---------- القائمة أثناء اللعب ----------
  $('menuBtn').onclick = () => {
    const isHost = A.st && A.me === A.st.host && A.mode === 'host';
    modal(`<h2>${t('menu')}</h2>
      ${A.mode !== 'solo' && A.code ? `<p>${t('roomCode')}: <b dir="ltr">${esc(A.code)}</b></p><button class="btn" data-a="copy">${t('copyLink')}</button>` : ''}
      <button class="btn" data-a="sound">${t(SK.Sound.on ? 'soundOn' : 'soundOff')}</button>
      ${IN_ARTIFACT ? '' : `<button class="btn" data-a="img">${t('saveImg')}</button>`}
      ${(isHost && !A.practice) || A.mode === 'solo' ? `<button class="btn" data-a="lobby">${t('toLobby')}</button>` : ''}
      <button class="btn danger" data-a="leave">${t('leave')}</button>
      <button class="btn ghost" data-a="close">${t('close')}</button>`, a => {
      if (a === 'copy') $('copyLink').click();
      if (a === 'sound') { SK.Sound.toggle(); closeModal(); }
      if (a === 'img') { const l = document.createElement('a'); l.href = board.png(); l.download = 'shakhbata.png'; l.click(); closeModal(); }
      if (a === 'lobby') { closeModal(); A.mode === 'solo' ? soloEnd() : send({ t: 'lobby' }); }
      if (a === 'leave') { closeModal(); resetAll(); }
    });
  };
  function askLeave() { modal(`<h2>${t('leaveQ')}</h2><div class="row"><button class="btn danger" data-a="yes">${t('yes')}</button><button class="btn" data-a="close">${t('no')}</button></div>`, a => { if (a === 'yes') { closeModal(); resetAll(); } }); }
  $('leaveBtn1').onclick = askLeave;
  $('leaveBtn2').onclick = () => resetAll();

  function resetAll() {
    if (A.mode === 'host' && A.game) { try { A.game.bcast({ t: 'ended' }); } catch (e) {} }
    clearInterval(A.tickT); clearInterval(A.pingT); clearInterval(A.hbT); clearInterval(A.wdT); A.seen = {};
    if (A.practice) { A.practice.stop(); A.practice = null; }
    try { sessionStorage.removeItem('sk-hostsave'); sessionStorage.removeItem('sk-joined'); } catch (e) {}
    const hn = A.hostNet; if (hn) setTimeout(() => hn.close(), 300); if (A.cl) A.cl.close();
    Object.assign(A, { mode: null, st: null, game: null, hostNet: null, cl: null, code: null, lastPhase: null, lastDrawer: null });
    board.clear(true); $('chatLog').innerHTML = '';
    history.replaceState(null, '', location.pathname + location.search);
    show('home'); buildHome();
  }
  addEventListener('beforeunload', e => { if (A.mode === 'host' && A.st && A.st.players.length > 1) { e.preventDefault(); e.returnValue = ''; } });

  // ================= جهاز واحد للجميع =================
  $('soloBtn').onclick = () => {
    if (!A.soloPlayers.length) { const n = ($('nameIn').value || '').trim(); if (n) A.soloPlayers.push({ name: n, avatar: A.avatar }); }
    A.mode = 'solo'; show('soloSetup'); renderSoloSetup();
  };
  function renderSoloSetup() {
    $('soloPlayers').innerHTML = A.soloPlayers.map((p, i) => `<li>${avatarHTML(p.avatar)}<b>${esc(p.name)}</b><button class="mini" data-rm="${i}">✕</button></li>`).join('');
    const box = $('soloSettings');
    if (!box.dataset.built) {
      box.dataset.built = 1;
      box.innerHTML = $('settingsCard').innerHTML.replace(/id="s(Lang|Time|Rounds|Hints|Goal|Diff)"/g, 'data-seg="s$1"').replace('id="sCats"', 'data-cats').replace('id="sCustom"', '').replace('id="sCustomOnly"', '').replace('for="sCustom"', '');
    }
    renderSettings(box, A.soloSettings, true, v => { Object.assign(A.soloSettings, v); store.set('sk-solo-set', A.soloSettings); renderSoloSetup(); });
    $('soloStart').disabled = A.soloPlayers.length < 2;
    apply();
  }
  $('soloPlayers').onclick = e => { const b = e.target.closest('[data-rm]'); if (!b) return; A.soloPlayers.splice(+b.dataset.rm, 1); store.set('sk-solo', A.soloPlayers); renderSoloSetup(); };
  const addSolo = () => { const n = $('soloName').value.trim().slice(0, 16); if (!n || A.soloPlayers.length >= 12) return; A.soloPlayers.push({ name: n, avatar: (A.soloPlayers.length * 5 + 3) % AV.length }); store.set('sk-solo', A.soloPlayers); $('soloName').value = ''; $('soloName').focus(); renderSoloSetup(); SK.Sound.join(); };
  $('soloAdd').onclick = addSolo;
  $('soloName').addEventListener('keydown', e => { if (e.key === 'Enter') addSolo(); });
  $('soloStart').onclick = () => {
    if (A.soloPlayers.length < 2) { toast(t('soloMin')); return; }
    const ids = A.soloPlayers.map((p, i) => 'P' + i);
    A.game = new SK.GameHost({ hostId: ids[0], settings: Object.assign({}, A.soloSettings, { maxPlayers: 16 }), recent: store.get('sk-recent', []), onRecent: saveRecent, send: (id, m) => { if (id !== ids[0]) return; if (m.t === 'clear') board.clear(true); if (m.t === 'chat' && m.k === 'correct') addChat(m); } });
    A.soloIds = ids;
    A.soloPlayers.forEach((p, i) => A.game.handle(ids[i], { t: 'hello', name: p.name, avatar: p.avatar, token: ids[i] }));
    A.game.start();
    clearInterval(A.tickT); A.tickT = setInterval(() => { A.game.tick(); soloSync(); }, 250);
    soloSync();
  };
  function soloSync() {
    if (A.mode !== 'solo' || !A.game) return;
    const g = A.game, v = g.view(g.drawer || A.soloIds[0]);
    v.mask = g.mask('__audience__');
    if (g.phase === 'reveal') v.left = 0;
    A.me = g.drawer; A.st = v;
    if (g.phase === 'reveal' || g.phase === 'over') { clearInterval(A.tickT); A.tickT = null; }
    A.recvAt = performance.now(); render();
  }
  function soloSend(m) {
    const g = A.game; if (!g) return;
    if (m.t === 'choose' || m.t === 'reroll' || m.t === 'skip') g.handle(g.drawer, m);
    else if (m.t === 'start') { g.start(); restartSoloTick(); }
    else if (m.t === 'lobby') return soloEnd();
    soloSync();
  }
  function restartSoloTick() { clearInterval(A.tickT); A.tickT = setInterval(() => { A.game.tick(); soloSync(); }, 250); }
  function soloNext() { const g = A.game; g.deadline = 0; g.tick(); restartSoloTick(); soloSync(); }
  function soloEnd() { clearInterval(A.tickT); A.game = null; A.st = null; board.clear(true); show('soloSetup'); renderSoloSetup(); }
  function renderSoloGuess(s) {
    const box = $('soloGuess');
    const h = `<p>${t('whoGot')}</p><div class="who">${s.players.filter(p => p.id !== s.drawer).map(p => `<button class="btn${p.ok ? ' ok' : ''}" data-g="${p.id}" ${p.ok ? 'disabled' : ''}>${avatarHTML(p.avatar, 'sm')} ${esc(p.name)}</button>`).join('')}</div><div class="row"><button class="btn ghost" data-g="none">${t('noOne')}</button><button class="btn ghost peek" data-peek>${t('peek')}</button></div>`;
    if (box.dataset.h !== h) { box.innerHTML = h; box.dataset.h = h; }
  }
  $('soloGuess').addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b || !A.game) return;
    const g = A.game;
    if (b.dataset.g === 'none') { g.endTurn('time'); soloSync(); return; }
    const p = g.players.get(b.dataset.g); if (!p || g.guessed.includes(p.id)) return;
    g.correct(p); soloSync();
  });
  const peekOn = e => { if (e.target.closest('[data-peek]')) { A.peeking = true; renderGame(); } };
  const peekOff = () => { if (A.peeking) { A.peeking = false; renderGame(); } };
  $('soloGuess').addEventListener('pointerdown', peekOn);
  addEventListener('pointerup', peekOff); addEventListener('pointercancel', peekOff);

  // ---------- رسمة ترحيبية في الشاشة الرئيسية ----------
  function heroDoodle() {
    const cv = $('heroDoodle'), c = cv.getContext('2d');
    // مشهد صحراوي صغير يُرسم أمامك: شمس، كثبان، نخلة، خيمة، جمل
    const P = [
      ['#ff7f11', 6, [[520, 60, 'c', 34]]],
      ['#ff7f11', 5, [[520, 10], [520, 18]], [[566, 60], [574, 60]], [[474, 60], [466, 60]], [[553, 27], [559, 21]], [[487, 27], [481, 21]]],
      ['#d4a017', 6, [[10, 190], [90, 160], [170, 185], [250, 165], [330, 190], [430, 170], [590, 195]]],
      ['#8b5a2b', 9, [[120, 180], [126, 130], [130, 90]]],
      ['#2b9348', 7, [[130, 90], [95, 80], [80, 95]], [[130, 90], [160, 72], [178, 84]], [[130, 90], [110, 60], [92, 58]], [[130, 90], [150, 58], [170, 54]]],
      ['#e63946', 7, [[220, 178], [270, 112], [320, 178], [220, 178]], [[270, 112], [270, 178]]],
      ['#1d1d1f', 6, [[380, 180], [384, 140], [376, 128], [392, 112], [420, 112], [440, 126], [456, 112], [478, 116], [486, 140], [490, 180]], [[486, 120], [504, 104], [516, 108], [512, 122]], [[400, 180], [404, 150]], [[470, 180], [468, 150]]],
    ];
    const segs = [];
    for (const [col, w, ...lines] of P) for (const L of lines) {
      if (L[0][2] === 'c') { for (let a = 0; a <= 24; a++) segs.push([col, w, L[0][0] + Math.cos(a / 24 * 6.283) * L[0][3], L[0][1] + Math.sin(a / 24 * 6.283) * L[0][3], a === 0]); continue; }
      L.forEach((pt, i) => { if (i === 0) { segs.push([col, w, pt[0], pt[1], true]); return; } const [x0, y0] = L[i - 1]; for (let k = 1; k <= 6; k++) segs.push([col, w, x0 + (pt[0] - x0) * k / 6, y0 + (pt[1] - y0) * k / 6, false]); });
    }
    c.lineCap = 'round'; c.lineJoin = 'round'; let i = 0, lx = 0, ly = 0;
    const step = () => {
      for (let n = 0; n < 4 && i < segs.length; n++, i++) {
        const [col, w, x, y, start] = segs[i];
        if (!start) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(lx, ly); c.lineTo(x, y); c.stroke(); }
        lx = x; ly = y;
      }
      if (i < segs.length) requestAnimationFrame(step);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { i = 0; while (i < segs.length) step(); } else step();
  }

  // ---------- البدء ----------
  apply(); buildHome(); heroDoodle();
  if (!tryResume()) {
    const h = location.hash.replace('#', '').toUpperCase();
    if (h && ss.get('sk-joined') === h && !IN_ARTIFACT) { A.retry = 1; joinRoom(h); }
  }
  // تخزين الملفات للعب بلا إنترنت (في النسخة المستضافة فقط)
  if ('serviceWorker' in navigator && !IN_ARTIFACT && (location.protocol === 'https:' || location.hostname === 'localhost') && !Q.get('net')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // إبقاء الشاشة مضاءة أثناء اللعب
  let wake = null;
  async function keepAwake() { try { if (navigator.wakeLock && !wake && A.mode) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) {} }
  setInterval(keepAwake, 5000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    keepAwake();
    if (A.mode === 'client' && A.cl) A.cl.send({ t: 'ping' });
  });
  window.SKA = A; // للاختبار
}
