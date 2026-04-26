/* Notifications ============================================== */
(function (global) {
  'use strict';

  function render(root) {
    const all = DATA.notifikasi;
    const unread = all.filter(n => !n.dibaca).length;
    root.innerHTML = `
      <div class="section-head"><div><h1>Notifications</h1><p>Pusat notifikasi multi-kanal: aplikasi, email, dan SMS.</p></div>
        <div class="actions">
          <button class="btn"><i class="ri-check-double-line"></i> Tandai semua dibaca</button>
        </div>
      </div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Total Notifikasi</span><i class="ri ri-notification-3-line"></i></div><div class="kpi-value">${all.length}</div><div class="kpi-sub muted">${unread} belum dibaca</div></div>
        <div class="kpi"><div class="kpi-head"><span>Penting</span><i class="ri ri-alarm-warning-line"></i></div><div class="kpi-value">${all.filter(n => n.tingkat === 'Penting').length}</div><div class="kpi-sub muted">prioritas tinggi</div></div>
        <div class="kpi"><div class="kpi-head"><span>Peringatan</span><i class="ri ri-error-warning-line"></i></div><div class="kpi-value">${all.filter(n => n.tingkat === 'Peringatan').length}</div><div class="kpi-sub muted">memerlukan tindak lanjut</div></div>
        <div class="kpi"><div class="kpi-head"><span>Info</span><i class="ri ri-information-line"></i></div><div class="kpi-value">${all.filter(n => n.tingkat === 'Info').length}</div><div class="kpi-sub muted">notifikasi rutin</div></div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Per Kanal</div></div>
          <div class="chart-wrap"><canvas id="notKanal"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Per Tingkat</div></div>
          <div class="chart-wrap"><canvas id="notTingkat"></canvas></div>
        </div>
      </div>

      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Notifikasi</div></div><div id="notTable"></div></div>
    `;

    const k = U.countBy(DATA.notifikasi, 'kanal');
    C.donut(document.getElementById('notKanal'), Object.keys(k), Object.values(k));
    const t = U.countBy(DATA.notifikasi, 'tingkat');
    C.donut(document.getElementById('notTingkat'), Object.keys(t), Object.values(t));

    T.build(document.getElementById('notTable'), {
      columns: [
        { key: 'icon', label: '', sortable: false, render: r => `<i class="${r.icon}" style="font-size:18px;color:var(--text-muted);"></i>` },
        { key: 'judul', label: 'Judul', render: r => `<div class="bold">${r.judul}</div><div class="muted tiny">${r.pesan}</div>` },
        { key: 'target_nama', label: 'Target' },
        { key: 'target_type', label: 'Tipe' },
        { key: 'kanal', label: 'Kanal', render: r => U.pill('neutral', r.kanal) },
        { key: 'tingkat', label: 'Tingkat', render: r => U.pill(r.tingkat === 'Penting' ? 'red' : (r.tingkat === 'Peringatan' ? 'amber' : 'info'), r.tingkat) },
        { key: 'waktu', label: 'Waktu', render: r => U.fmtDateTime(r.waktu) },
        { key: 'dibaca', label: 'Status', render: r => r.dibaca ? '<span class="pill neutral"><span class="dot"></span>Dibaca</span>' : '<span class="pill amber"><span class="dot"></span>Baru</span>' },
      ],
      data: DATA.notifikasi, pageSize: 12,
      searchKeys: ['judul', 'target_nama'],
      filters: [{ key: 'kanal', label: 'Kanal' }, { key: 'tingkat', label: 'Tingkat' }, { key: 'target_type', label: 'Tipe' }],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.notifications = { render, title: 'Notifications' };
})(window);
