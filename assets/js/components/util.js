/* ============================================================
 * Shared utilities: formatters, DOM, drawer, modal, tooltip.
 * ============================================================ */
(function (global) {
  'use strict';

  const fmtIDR = (n) => {
    if (n == null || isNaN(n)) return '-';
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  };
  const fmtIDRShort = (n) => {
    if (n == null || isNaN(n)) return '-';
    if (Math.abs(n) >= 1e9) return 'Rp ' + (n / 1e9).toFixed(1) + ' M';
    if (Math.abs(n) >= 1e6) return 'Rp ' + (n / 1e6).toFixed(1) + ' jt';
    if (Math.abs(n) >= 1e3) return 'Rp ' + (n / 1e3).toFixed(0) + ' rb';
    return 'Rp ' + n;
  };
  const fmtNum = (n) => (n ?? 0).toLocaleString('id-ID');
  const fmtDate = (d) => {
    if (!d) return '-';
    const dt = typeof d === 'string' ? new Date(d) : d;
    if (isNaN(dt.getTime())) return d;
    return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const fmtDateTime = (d) => {
    if (!d) return '-';
    const dt = typeof d === 'string' ? new Date(d) : d;
    return dt.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  /* DOM helpers */
  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v == null) return;
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'data') Object.entries(v).forEach(([dk, dv]) => node.dataset[dk] = dv);
      else node.setAttribute(k, v);
    });
    (Array.isArray(children) ? children : [children]).forEach(c => {
      if (c == null || c === false) return;
      if (typeof c === 'string' || typeof c === 'number') node.appendChild(document.createTextNode(c));
      else node.appendChild(c);
    });
    return node;
  };

  /* Status pill */
  const pill = (status, label) => {
    const cls = (status || '').toLowerCase().replace(/\s+/g, '-');
    return `<span class="pill ${cls}"><span class="dot"></span>${label || status || '-'}</span>`;
  };
  const pillEl = (status, label) => {
    const span = document.createElement('span');
    span.className = `pill ${(status || '').toLowerCase().replace(/\s+/g, '-')}`;
    span.innerHTML = `<span class="dot"></span>${label || status || '-'}`;
    return span;
  };

  /* Tooltip */
  const tipEl = document.getElementById('tooltip');
  let tipHide;
  const showTip = (e, text) => {
    if (!text) return;
    tipEl.textContent = text;
    tipEl.style.left = (e.clientX + 12) + 'px';
    tipEl.style.top = (e.clientY + 14) + 'px';
    tipEl.classList.add('show');
    clearTimeout(tipHide);
  };
  const moveTip = (e) => {
    if (!tipEl.classList.contains('show')) return;
    tipEl.style.left = (e.clientX + 12) + 'px';
    tipEl.style.top = (e.clientY + 14) + 'px';
  };
  const hideTip = () => {
    tipHide = setTimeout(() => tipEl.classList.remove('show'), 60);
  };
  document.addEventListener('mousemove', moveTip);
  // attach via [data-tip] attribute
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-tip]');
    if (t) showTip(e, t.dataset.tip);
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('[data-tip]')) hideTip();
  });

  /* Drawer */
  const drawer = {
    open(title, contentNodeOrHtml) {
      const dt = document.getElementById('drawerTitle');
      const db = document.getElementById('drawerBody');
      dt.textContent = title;
      db.innerHTML = '';
      if (typeof contentNodeOrHtml === 'string') db.innerHTML = contentNodeOrHtml;
      else if (contentNodeOrHtml) db.appendChild(contentNodeOrHtml);
      document.getElementById('drawerBackdrop').classList.add('show');
      document.getElementById('drawer').classList.add('show');
    },
    close() {
      document.getElementById('drawerBackdrop').classList.remove('show');
      document.getElementById('drawer').classList.remove('show');
    },
  };
  document.getElementById('drawerClose').addEventListener('click', drawer.close);
  document.getElementById('drawerBackdrop').addEventListener('click', drawer.close);

  /* Modal */
  const modal = {
    open(title, contentNodeOrHtml) {
      const mt = document.getElementById('modalTitle');
      const mb = document.getElementById('modalBody');
      mt.textContent = title;
      mb.innerHTML = '';
      if (typeof contentNodeOrHtml === 'string') mb.innerHTML = contentNodeOrHtml;
      else if (contentNodeOrHtml) mb.appendChild(contentNodeOrHtml);
      document.getElementById('modalBackdrop').classList.add('show');
    },
    close() {
      document.getElementById('modalBackdrop').classList.remove('show');
    },
  };
  document.getElementById('modalClose').addEventListener('click', modal.close);
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') modal.close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { drawer.close(); modal.close(); }
  });

  /* Theme palette tokens for charts */
  const palette = () => {
    const cs = getComputedStyle(document.documentElement);
    const get = (n) => cs.getPropertyValue(n).trim();
    return {
      coffee: get('--c-coffee') || '#1c0f13',
      slate: get('--c-slate') || '#6e7e85',
      ash: get('--c-ash') || '#b7cece',
      pale: get('--c-pale') || '#bbbac6',
      alabaster: get('--c-alabaster') || '#e2e2e2',
      text: get('--text') || '#1c0f13',
      muted: get('--text-muted') || '#6e7e85',
      border: get('--border') || '#e8e6e3',
      success: get('--success') || '#6e7e85',
      warn: get('--warn') || '#c9a86a',
      danger: get('--danger') || '#a4565b',
    };
  };

  /* Misc */
  const groupBy = (arr, key) => arr.reduce((acc, item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    (acc[k] = acc[k] || []).push(item); return acc;
  }, {});
  const countBy = (arr, key) => {
    const out = {};
    arr.forEach(it => {
      const k = typeof key === 'function' ? key(it) : it[key];
      out[k] = (out[k] || 0) + 1;
    });
    return out;
  };
  const sumBy = (arr, key) => arr.reduce((s, it) => s + (typeof key === 'function' ? key(it) : it[key] || 0), 0);

  global.U = {
    fmtIDR, fmtIDRShort, fmtNum, fmtDate, fmtDateTime,
    el, pill, pillEl, drawer, modal,
    palette, groupBy, countBy, sumBy,
  };
})(window);
