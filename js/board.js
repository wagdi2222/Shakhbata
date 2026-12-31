/* شخبطة — لوحة الرسم. الإحداثيات ثابتة 800×600 على كل الأجهزة ثم تُكبَّر أو تُصغَّر للعرض. */
(function (root) {
  const W = 800, H = 600, BG = '#ffffff';

  function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }

  class Board {
    constructor(canvas, o) {
      this.cv = canvas; this.cv.width = W; this.cv.height = H;
      this.cx = canvas.getContext('2d', { willReadFrequently: true });
      this.o = o || {};
      this.ops = []; this.enabled = false;
      this.tool = 'pen'; this.color = '#1d1d1f'; this.size = 8;
      this.cur = null; this.buf = []; this.sid = 1; this.redoStack = [];
      this.wipe();
      this.bind();
    }
    wipe() { const c = this.cx; c.fillStyle = BG; c.fillRect(0, 0, W, H); }
    pos(e) { const r = this.cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]; }
    bind() {
      const cv = this.cv;
      cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', e => {
        if (!this.enabled || (e.button && e.button !== 0)) return;
        e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        const [x, y] = this.pos(e);
        this.redoStack = [];
        if (this.tool === 'fill') { const op = { k: 'f', x, y, c: this.color }; this.apply(op); this.emit(op); return; }
        const c = this.tool === 'eraser' ? BG : this.color;
        const sh = ['line', 'rect', 'oval'].includes(this.tool) ? this.tool : undefined;
        this.cur = { k: 's', id: this.sid++, c, w: this.tool === 'eraser' ? Math.max(this.size * 2, 16) : this.size, p: [x, y], sh };
        if (sh) { this.snap = this.cx.getImageData(0, 0, W, H); return; }
        this.ops.push(this.cur); this.drawDot(this.cur, x, y);
        this.emit({ k: 's', id: this.cur.id, c: this.cur.c, w: this.cur.w, p: [x, y] });
        this.flushT = setInterval(() => this.flush(), 45);
      });
      cv.addEventListener('pointermove', e => {
        if (!this.cur) return;
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const ev of (evs.length ? evs : [e])) {
          const [x, y] = this.pos(ev);
          if (this.cur.sh) { this.cur.p = [this.cur.p[0], this.cur.p[1], x, y]; this.cx.putImageData(this.snap, 0, 0); this.drawStroke(this.cur); continue; }
          const p = this.cur.p, lx = p[p.length - 2], ly = p[p.length - 1];
          if (Math.abs(x - lx) + Math.abs(y - ly) < 2) continue;
          p.push(x, y); this.buf.push(x, y); this.smooth(this.cur, p.length / 2 - 1);
        }
      });
      const end = () => {
        if (!this.cur) return;
        if (this.cur.sh) {
          if (this.cur.p.length === 4) { this.ops.push(this.cur); this.emit(this.cur); } else this.cx.putImageData(this.snap, 0, 0);
          this.snap = null;
        } else { this.flush(); clearInterval(this.flushT); this.tail(this.cur); this.emit({ k: 'e', id: this.cur.id }); }
        this.cur = null;
      };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end);
    }
    flush() { if (this.cur && this.buf.length) { this.emit({ k: 'm', id: this.cur.id, p: this.buf }); this.buf = []; } }
    emit(op) { this.o.onOp && this.o.onOp(op); }
    style(s) { const c = this.cx; c.strokeStyle = s.c; c.fillStyle = s.c; c.lineWidth = s.w; c.lineCap = 'round'; c.lineJoin = 'round'; }
    drawDot(s, x, y) { this.style(s); const c = this.cx; c.beginPath(); c.arc(x, y, s.w / 2, 0, Math.PI * 2); c.fill(); }
    seg(s, x1, y1, x2, y2) { this.style(s); const c = this.cx; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    // منحنى ناعم للنقطة رقم k في الخط (بين منتصفي الضلعين المجاورين)
    smooth(s, k) {
      const p = s.p, c = this.cx; this.style(s); c.beginPath();
      const x0 = p[2 * k - 2], y0 = p[2 * k - 1], x1 = p[2 * k], y1 = p[2 * k + 1];
      if (k === 1) { c.moveTo(x0, y0); c.lineTo((x0 + x1) / 2, (y0 + y1) / 2); c.stroke(); return; }
      const xa = p[2 * k - 4], ya = p[2 * k - 3];
      c.moveTo((xa + x0) / 2, (ya + y0) / 2); c.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); c.stroke();
    }
    tail(s) { const p = s.p, n = p.length; if (n < 4 || s.sh) return; this.seg(s, (p[n - 4] + p[n - 2]) / 2, (p[n - 3] + p[n - 1]) / 2, p[n - 2], p[n - 1]); }
    drawStroke(s) {
      const c = this.cx, p = s.p; this.style(s);
      if (s.sh) {
        const [a, b, x, y] = p; if (p.length < 4) return;
        c.beginPath();
        if (s.sh === 'line') { c.moveTo(a, b); c.lineTo(x, y); }
        else if (s.sh === 'rect') c.rect(Math.min(a, x), Math.min(b, y), Math.abs(x - a), Math.abs(y - b));
        else c.ellipse((a + x) / 2, (b + y) / 2, Math.abs(x - a) / 2 || 1, Math.abs(y - b) / 2 || 1, 0, 0, Math.PI * 2);
        c.stroke(); return;
      }
      if (p.length <= 2) return this.drawDot(s, p[0], p[1]);
      c.beginPath(); c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
      c.lineTo(p[p.length - 2], p[p.length - 1]);
      c.stroke();
    }
    fill(x, y, col) {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const img = this.cx.getImageData(0, 0, W, H), d = img.data, [r, g, b] = hexToRgb(col);
      const i0 = (y * W + x) * 4, tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
      if (Math.abs(tr - r) + Math.abs(tg - g) + Math.abs(tb - b) < 6) return;
      const tol = 90, same = i => Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) <= tol;
      const seen = new Uint8Array(W * H), st = [x, y];
      while (st.length) {
        const yy = st.pop(); let xx = st.pop();
        let i = yy * W + xx;
        while (xx >= 0 && !seen[i] && same(i * 4)) { xx--; i--; }
        xx++; i++;
        let up = false, dn = false;
        while (xx < W && !seen[i] && same(i * 4)) {
          seen[i] = 1; const k = i * 4; d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
          if (yy > 0) { const u = i - W; if (!seen[u] && same(u * 4)) { if (!up) { st.push(xx, yy - 1); up = true; } } else up = false; }
          if (yy < H - 1) { const v = i + W; if (!seen[v] && same(v * 4)) { if (!dn) { st.push(xx, yy + 1); dn = true; } } else dn = false; }
          xx++; i++;
        }
      }
      // وسّع التعبئة بكسل واحد لتغطية حواف الخطوط الناعمة
      const grow = [];
      for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < W - 1; xx++) { const i = yy * W + xx; if (!seen[i] && (seen[i - 1] || seen[i + 1] || seen[i - W] || seen[i + W])) grow.push(i); }
      for (const i of grow) { const k = i * 4; if (Math.abs(d[k] - tr) + Math.abs(d[k + 1] - tg) + Math.abs(d[k + 2] - tb) > 300) continue; d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255; }
      this.cx.putImageData(img, 0, 0);
    }
    // ---------- عمليات من الشبكة ----------
    apply(op, remote) {
      if (!op) return;
      if (op.k === 'x') { this.ops = []; this.wipe(); return; }
      if (op.k === 'u') { this.ops.pop(); this.redraw(); return; }
      if (op.k === 'f') { if (remote || !this.ops.includes(op)) this.ops.push(op); this.fill(op.x | 0, op.y | 0, op.c); return; }
      if (op.k === 's') { const s = { k: 's', id: op.id, c: op.c, w: op.w, p: (op.p || []).slice(), sh: op.sh }; this.ops.push(s); this.drawStroke(s); return; }
      if (op.k === 'm') {
        const s = this.ops[this.ops.length - 1]; if (!s || s.id !== op.id || !Array.isArray(op.p)) return;
        for (let i = 0; i + 1 < op.p.length; i += 2) { s.p.push(op.p[i], op.p[i + 1]); this.smooth(s, s.p.length / 2 - 1); }
      }
      if (op.k === 'e') { const s = this.ops[this.ops.length - 1]; if (s && s.id === op.id) this.tail(s); }
    }
    load(ops) { this.ops = []; this.wipe(); for (const o of ops || []) this.apply(o, true); }
    redraw() { const ops = this.ops; this.ops = []; this.wipe(); for (const o of ops) { if (o.k === 'f') { this.ops.push(o); this.fill(o.x, o.y, o.c); } else { this.ops.push(o); this.drawStroke(o); } } }
    undo() { if (!this.ops.length) return; this.redoStack.push(this.ops.pop()); this.redraw(); this.emit({ k: 'u' }); }
    redo() {
      const o = this.redoStack.pop(); if (!o) return;
      const op = o.k === 'f' ? { k: 'f', x: o.x, y: o.y, c: o.c } : { k: 's', id: this.sid++, c: o.c, w: o.w, p: o.p.slice(), sh: o.sh };
      this.apply(op); if (op.k === 's') this.ops[this.ops.length - 1] = op;
      if (op.k === 's' && op.p.length > 400) { this.emit({ k: 's', id: op.id, c: op.c, w: op.w, p: op.p.slice(0, 400), sh: op.sh }); for (let i = 400; i < op.p.length; i += 400) this.emit({ k: 'm', id: op.id, p: op.p.slice(i, i + 400) }); }
      else this.emit(op);
    }
    clear(silent) { this.ops = []; this.redoStack = []; this.wipe(); if (!silent) this.emit({ k: 'x' }); }
    png() { return this.cv.toDataURL('image/png'); }
  }
  root.SK = root.SK || {}; root.SK.Board = Board;
})(typeof window !== 'undefined' ? window : globalThis);
