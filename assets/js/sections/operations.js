/* Operations: Housekeeping, Work Orders, Penalty ============================ */
(function (global) {
  'use strict';

  function render(root, hash) {
    root.innerHTML = `
      <div class="section-head"><div><h1>Operations</h1><p>Operasional harian: housekeeping, work order, dan penalti kerusakan.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Jadwal Housekeeping</span><i class="ri ri-broom-line"></i></div><div class="kpi-value">${DATA.jadwal_housekeeping.length}</div><div class="kpi-sub muted">${DATA.jadwal_housekeeping.filter(j => j.status === 'Selesai').length} selesai</div></div>
        <div class="kpi"><div class="kpi-head"><span>Work Order Aktif</span><i class="ri ri-tools-line"></i></div><div class="kpi-value">${DATA.work_order_maintenance.filter(w => w.status !== 'Selesai').length}</div><div class="kpi-sub muted">${DATA.work_order_maintenance.length} total</div></div>
        <div class="kpi"><div class="kpi-head"><span>Laporan Hari Ini</span><i class="ri ri-file-list-3-line"></i></div><div class="kpi-value">${DATA.laporan_housekeeping.length}</div><div class="kpi-sub muted">Rata² rating ${(U.sumBy(DATA.laporan_housekeeping, 'rating') / DATA.laporan_housekeeping.length).toFixed(1)}/5</div></div>
        <div class="kpi"><div class="kpi-head"><span>Penalti Aktif</span><i class="ri ri-error-warning-line"></i></div><div class="kpi-value">${DATA.penalty_kerusakan.filter(p => p.status !== 'Lunas').length}</div><div class="kpi-sub muted">${U.fmtIDRShort(U.sumBy(DATA.penalty_kerusakan.filter(p => p.status !== 'Lunas'), 'denda'))}</div></div>
      </div>

      <div class="tabs" id="opsTabs">
        <div class="tab active" data-tab="housekeeping">Housekeeping</div>
        <div class="tab" data-tab="workorder">Work Orders</div>
        <div class="tab" data-tab="penalty">Penalti</div>
      </div>
      <div id="opsPanel"></div>
    `;
    bindTabs(hash || 'housekeeping');
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#opsTabs .tab');
    const panel = document.getElementById('opsPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      C.destroyAll();
      ({ housekeeping, workorder, penalty })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  function housekeeping(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Jadwal</div></div>
          <div id="jhTable"></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Status Penyelesaian</div></div>
          <div class="chart-wrap"><canvas id="hkDonut"></canvas></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-file-list-3-line"></i>Laporan Housekeeping</div></div>
        <div class="grid grid-3" style="gap:10px;">
          ${DATA.laporan_housekeeping.slice(0, 9).map(l => `
            <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:10px;overflow:hidden;">
              <img src="${l.foto}" style="width:100%;height:80px;object-fit:cover;"/>
              <div style="padding:10px;">
                <div class="bold tiny">${l.area}</div>
                <div class="muted tiny">${l.karyawan_nama}</div>
                <div class="row mt-8" style="justify-content:space-between;">
                  <span class="tiny"><i class="ri-star-fill" style="color:var(--warn);"></i> ${l.rating}/5</span>
                  <span class="tiny muted">${l.durasi_aktual_menit} mnt</span>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    `;
    T.build(document.getElementById('jhTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'area', label: 'Area' },
        { key: 'karyawan_nama', label: 'Petugas' },
        { key: 'tgl_jadwal', label: 'Tanggal', render: r => U.fmtDate(r.tgl_jadwal) },
        { key: 'jam_mulai', label: 'Jam' },
        { key: 'tipe', label: 'Tipe' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status, r.status) },
      ],
      data: DATA.jadwal_housekeeping, pageSize: 8,
      searchKeys: ['area', 'karyawan_nama'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'tipe', label: 'Tipe' }],
    });
    const stat = U.countBy(DATA.jadwal_housekeeping, 'status');
    C.donut(document.getElementById('hkDonut'), Object.keys(stat), Object.values(stat));
  }

  function workorder(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Distribusi Status</div></div>
          <div class="chart-wrap"><canvas id="woStat"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-bar-chart-line"></i>Berdasarkan Prioritas</div></div>
          <div class="chart-wrap"><canvas id="woPri"></canvas></div>
        </div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Work Order</div></div><div id="woTable"></div></div>
    `;
    const stat = U.countBy(DATA.work_order_maintenance, 'status');
    C.donut(document.getElementById('woStat'), Object.keys(stat), Object.values(stat));
    const pri = U.countBy(DATA.work_order_maintenance, 'prioritas');
    C.bar(document.getElementById('woPri'), Object.keys(pri), [{ label: 'WO', data: Object.values(pri) }], { legend: false });

    T.build(document.getElementById('woTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'deskripsi', label: 'Deskripsi' },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'kategori', label: 'Kategori' },
        { key: 'vendor_nama', label: 'Vendor' },
        { key: 'prioritas', label: 'Prioritas', render: r => U.pill(r.prioritas === 'Kritis' ? 'red' : (r.prioritas === 'Tinggi' ? 'amber' : 'neutral'), r.prioritas) },
        { key: 'tgl_dilaporkan', label: 'Lapor', render: r => U.fmtDate(r.tgl_dilaporkan) },
        { key: 'biaya', label: 'Biaya', align: 'right', render: r => r.biaya ? U.fmtIDRShort(r.biaya) : '-' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Selesai' ? 'selesai' : (r.status === 'Dalam Proses' ? 'menunggu' : 'dijadwalkan'), r.status) },
      ],
      data: DATA.work_order_maintenance, pageSize: 10,
      searchKeys: ['deskripsi', 'unit_kode', 'vendor_nama'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'kategori', label: 'Kategori' }, { key: 'prioritas', label: 'Prioritas' }],
    });
  }

  function penalty(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Status Penalti</div></div>
          <div class="chart-wrap"><canvas id="penaltyDonut"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-money-dollar-circle-line"></i>Total Denda</div></div>
          <div class="row" style="gap:14px;align-items:center;height:100%;">
            <div style="flex:1;">
              <div class="muted tiny">Total Denda</div>
              <div class="bold" style="font-size:28px;">${U.fmtIDRShort(U.sumBy(DATA.penalty_kerusakan, 'denda'))}</div>
              <div class="muted tiny mt-8">${DATA.penalty_kerusakan.length} kasus tercatat</div>
            </div>
            <div style="flex:1;text-align:center;">
              <i class="ri-error-warning-line" style="font-size:64px;color:var(--c-slate);"></i>
            </div>
          </div>
        </div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Penalti Kerusakan</div></div><div id="penaltyTable"></div></div>
    `;
    const stat = U.countBy(DATA.penalty_kerusakan, 'status');
    C.donut(document.getElementById('penaltyDonut'), Object.keys(stat), Object.values(stat));
    T.build(document.getElementById('penaltyTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'penghuni_nama', label: 'Penghuni' },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'deskripsi', label: 'Deskripsi' },
        { key: 'tgl_kejadian', label: 'Tanggal', render: r => U.fmtDate(r.tgl_kejadian) },
        { key: 'denda', label: 'Denda', align: 'right', render: r => U.fmtIDR(r.denda) },
        { key: 'status', label: 'Status', render: r => U.pill(r.status, r.status) },
      ],
      data: DATA.penalty_kerusakan, pageSize: 10,
      searchKeys: ['penghuni_nama', 'deskripsi', 'unit_kode'],
      filters: [{ key: 'status', label: 'Status' }],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.operations = { render, title: 'Operations' };
})(window);
