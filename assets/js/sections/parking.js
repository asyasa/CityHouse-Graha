/* Parking ===================================================== */
(function (global) {
  'use strict';

  function render(root) {
    const total = DATA.parkir.length;
    const isi = DATA.parkir.filter(p => p.status === 'Terisi').length;
    const tersedia = DATA.parkir.filter(p => p.status === 'Tersedia').length;
    const reserved = DATA.parkir.filter(p => p.status === 'Reserved').length;

    root.innerHTML = `
      <div class="section-head"><div><h1>Parking</h1><p>Tata letak slot parkir, status okupansi, dan log kendaraan masuk-keluar.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Total Slot</span><i class="ri ri-parking-box-line"></i></div><div class="kpi-value">${total}</div><div class="kpi-sub muted">Mobil & Motor</div></div>
        <div class="kpi"><div class="kpi-head"><span>Terisi</span><i class="ri ri-car-line"></i></div><div class="kpi-value">${isi}</div><div class="kpi-sub muted">${((isi/total)*100).toFixed(0)}% utilisasi</div></div>
        <div class="kpi"><div class="kpi-head"><span>Tersedia</span><i class="ri ri-checkbox-circle-line"></i></div><div class="kpi-value">${tersedia}</div><div class="kpi-sub muted">Siap pakai</div></div>
        <div class="kpi"><div class="kpi-head"><span>Reserved</span><i class="ri ri-bookmark-3-line"></i></div><div class="kpi-value">${reserved}</div><div class="kpi-sub muted">Penghuni VIP</div></div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-grid-line"></i>Layout Parkir (sample 60 slot)</div></div>
          <div id="parkGrid" style="display:grid;grid-template-columns:repeat(20,1fr);gap:3px;margin-top:8px;"></div>
          <div class="legend mt-12">
            <span class="lg"><span class="sw" style="background:var(--c-coffee)"></span>Terisi</span>
            <span class="lg"><span class="sw" style="background:var(--c-ash)"></span>Tersedia</span>
            <span class="lg"><span class="sw" style="background:var(--c-pale)"></span>Reserved</span>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-bar-chart-line"></i>Utilisasi per Hari</div></div>
          <div class="chart-wrap"><canvas id="parkChart"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Slot</div></div><div id="parkTable"></div></div>
        <div class="card"><div class="card-head"><div class="card-title"><i class="ri-history-line"></i>Log Kendaraan</div></div><div id="parkLogTable"></div></div>
      </div>
    `;

    const grid = document.getElementById('parkGrid');
    grid.innerHTML = '';
    DATA.parkir.slice(0, 60).forEach(p => {
      const cell = document.createElement('div');
      cell.style.cssText = 'aspect-ratio:1;border-radius:3px;cursor:pointer;';
      const c = p.status === 'Terisi' ? 'var(--c-coffee)' : (p.status === 'Reserved' ? 'var(--c-pale)' : 'var(--c-ash)');
      cell.style.background = c;
      cell.dataset.tip = `${p.kode_slot}\n${p.tipe} · ${p.zona}\n${p.status}${p.reserved_for ? '\nReserved: ' + p.reserved_for : ''}`;
      cell.addEventListener('click', () => U.modal.open(`Slot ${p.kode_slot}`,
        `<dl class="dl"><dt>Kode</dt><dd class="mono">${p.kode_slot}</dd><dt>Gedung</dt><dd>${p.gedung_id}</dd><dt>Tipe</dt><dd>${p.tipe}</dd><dt>Zona</dt><dd>${p.zona}</dd><dt>Status</dt><dd>${U.pill(p.status === 'Terisi' ? 'aktif' : (p.status === 'Reserved' ? 'menunggu' : 'tersedia'), p.status)}</dd>${p.reserved_for ? '<dt>Reserved</dt><dd>' + p.reserved_for + '</dd>' : ''}</dl>`
      ));
      grid.appendChild(cell);
    });

    const wkdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    C.bar(document.getElementById('parkChart'), wkdays, [
      { label: 'Mobil', data: wkdays.map(() => 50 + Math.random() * 30) },
      { label: 'Motor', data: wkdays.map(() => 30 + Math.random() * 18), color: U.palette().slate },
    ]);

    T.build(document.getElementById('parkTable'), {
      columns: [
        { key: 'kode_slot', label: 'Slot', render: r => `<span class="mono">${r.kode_slot}</span>` },
        { key: 'gedung_id', label: 'Gedung' },
        { key: 'tipe', label: 'Tipe' },
        { key: 'zona', label: 'Zona' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Terisi' ? 'aktif' : (r.status === 'Reserved' ? 'menunggu' : 'tersedia'), r.status) },
        { key: 'reserved_for', label: 'Reserved' },
      ],
      data: DATA.parkir, pageSize: 10,
      searchKeys: ['kode_slot', 'reserved_for'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'tipe', label: 'Tipe' }, { key: 'gedung_id', label: 'Gedung' }],
    });

    T.build(document.getElementById('parkLogTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'kode_slot', label: 'Slot', render: r => `<span class="mono">${r.kode_slot}</span>` },
        { key: 'kendaraan', label: 'Plat' },
        { key: 'tipe', label: 'Tipe' },
        { key: 'jam_masuk', label: 'Masuk', render: r => U.fmtDateTime(r.jam_masuk) },
        { key: 'jam_keluar', label: 'Keluar', render: r => r.jam_keluar ? U.fmtDateTime(r.jam_keluar) : '<span class="muted">-</span>' },
        { key: 'durasi_menit', label: 'Durasi (mnt)', align: 'right' },
        { key: 'tarif', label: 'Tarif', align: 'right', render: r => r.tarif ? U.fmtIDR(r.tarif) : '-' },
        { key: 'pemilik_jenis', label: 'Pemilik' },
      ],
      data: DATA.log_parkir, pageSize: 10,
      searchKeys: ['kendaraan', 'kode_slot'],
      filters: [{ key: 'tipe', label: 'Tipe' }, { key: 'pemilik_jenis', label: 'Pemilik' }],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.parking = { render, title: 'Parking' };
})(window);
