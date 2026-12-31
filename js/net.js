/* شخبطة — الشبكة. المضيف في المنتصف وكل لاعب متصل به.
   'peer'  : عبر الإنترنت بتقنية WebRTC (PeerJS)، اتصال مباشر بين الأجهزة.
   'local' : بين تبويبات المتصفح نفسه (للتجربة والاختبار). */
(function (root) {
  const PREFIX = 'shakhbata-v1-';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function makeCode(n) { let s = ''; for (let i = 0; i < (n || 5); i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)]; return s; }
  function rid() { return Math.random().toString(36).slice(2, 10); }

  function peerOpts() {
    // خوادم STUN عامة مجانية. يمكن إضافة TURN هنا لاحقًا لشبكات الجوال الصعبة.
    const o = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } };
    const q = new URLSearchParams(location.search);
    if (q.get('ps')) { const u = new URL(q.get('ps')); o.host = u.hostname; o.port = +u.port || (u.protocol === 'https:' ? 443 : 80); o.secure = u.protocol === 'https:'; o.path = u.pathname || '/'; }
    if (root.SK_TURN) o.config.iceServers.push(...root.SK_TURN);
    return o;
  }

  // ---------- PeerJS ----------
  const PeerNet = {
    available() { return typeof root.Peer === 'function'; },
    host(code, h) {
      const peer = new root.Peer(PREFIX + code, peerOpts());
      const conns = new Map();
      let ready = false;
      peer.on('open', () => { ready = true; h.onReady && h.onReady(code); });
      peer.on('error', e => {
        if (!ready && e.type === 'unavailable-id') { h.onError && h.onError('taken'); return; }
        h.onError && h.onError(e.type || 'error');
      });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
      peer.on('connection', c => {
        const id = c.peer;
        c.on('open', () => { conns.set(id, c); h.onConnect && h.onConnect(id); });
        c.on('data', d => { try { h.onMessage(id, typeof d === 'string' ? JSON.parse(d) : d); } catch (e) { console.warn(e); } });
        c.on('close', () => { if (conns.get(id) === c) { conns.delete(id); h.onDisconnect && h.onDisconnect(id); } });
        c.on('error', () => {});
      });
      return {
        send(id, m) { const c = conns.get(id); if (c && c.open) c.send(JSON.stringify(m)); },
        close() { try { peer.destroy(); } catch (e) {} },
      };
    },
    join(code, h) {
      const peer = new root.Peer(undefined, peerOpts());
      let conn = null, opened = false, closed = false;
      const fail = (why) => { if (!closed) { closed = true; h.onClose && h.onClose(why); } };
      const timer = setTimeout(() => { if (!opened) fail('timeout'); }, 15000);
      peer.on('open', () => {
        conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'raw' });
        conn.on('open', () => { opened = true; clearTimeout(timer); h.onOpen && h.onOpen(); });
        conn.on('data', d => { try { h.onMessage(typeof d === 'string' ? JSON.parse(d) : d); } catch (e) { console.warn(e); } });
        conn.on('close', () => fail(opened ? 'lost' : 'nohost'));
        conn.on('error', () => fail('error'));
      });
      peer.on('error', e => { fail(e.type === 'peer-unavailable' ? 'nohost' : (e.type || 'error')); });
      return {
        send(m) { if (conn && conn.open) conn.send(JSON.stringify(m)); },
        close() { closed = true; clearTimeout(timer); try { peer.destroy(); } catch (e) {} },
      };
    },
  };

  // ---------- تبويبات المتصفح نفسه ----------
  const LocalNet = {
    available() { return typeof root.BroadcastChannel === 'function'; },
    host(code, h) {
      const ch = new BroadcastChannel('sk-' + code), seen = new Map();
      ch.onmessage = e => {
        const m = e.data; if (!m || m.to !== 'host') return;
        if (m.k === 'conn') { if (!seen.has(m.from)) { seen.set(m.from, Date.now()); ch.postMessage({ to: m.from, k: 'ack' }); h.onConnect && h.onConnect(m.from); } }
        else if (m.k === 'msg' && seen.has(m.from)) { seen.set(m.from, Date.now()); h.onMessage(m.from, m.d); }
        else if (m.k === 'bye' && seen.has(m.from)) { seen.delete(m.from); h.onDisconnect && h.onDisconnect(m.from); }
      };
      // تبويب أُغلق دون وداع
      const iv = setInterval(() => { const t = Date.now(); for (const [id, at] of seen) if (t - at > 12000) { seen.delete(id); h.onDisconnect && h.onDisconnect(id); } }, 3000);
      setTimeout(() => h.onReady && h.onReady(code), 10);
      return {
        send(id, m) { ch.postMessage({ to: id, k: 'msg', d: m }); },
        close() { clearInterval(iv); ch.postMessage({ to: '*', k: 'end' }); ch.close(); },
      };
    },
    join(code, h) {
      const ch = new BroadcastChannel('sk-' + code), me = 'L' + rid();
      let opened = false, closed = false;
      const fail = why => { if (!closed) { closed = true; clearInterval(ping); h.onClose && h.onClose(why); } };
      ch.onmessage = e => {
        const m = e.data; if (!m) return;
        if (m.to === '*' && m.k === 'end') return fail('lost');
        if (m.to !== me) return;
        if (m.k === 'ack' && !opened) { opened = true; h.onOpen && h.onOpen(); }
        else if (m.k === 'msg') h.onMessage(m.d);
      };
      ch.postMessage({ to: 'host', from: me, k: 'conn' });
      const ping = setInterval(() => ch.postMessage({ to: 'host', from: me, k: 'msg', d: { t: 'ping' } }), 4000);
      setTimeout(() => { if (!opened) fail('nohost'); }, 4000);
      addEventListener('pagehide', () => ch.postMessage({ to: 'host', from: me, k: 'bye' }));
      return {
        send(m) { ch.postMessage({ to: 'host', from: me, k: 'msg', d: m }); },
        close() { closed = true; clearInterval(ping); ch.postMessage({ to: 'host', from: me, k: 'bye' }); ch.close(); },
      };
    },
  };

  root.SK = root.SK || {};
  root.SK.Net = { PeerNet, LocalNet, makeCode, rid };
})(typeof window !== 'undefined' ? window : globalThis);
