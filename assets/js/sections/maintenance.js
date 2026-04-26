/* Maintenance & Asset (combines work_order, asset, penalty) ====================== */
(function (global) {
  'use strict';

  function render(root) {
    root.innerHTML = `
      <div class="section-head"><div><h1>Maintenance &amp; Aset</h1><p>Pipeline tiket maintenance, register aset properti, dan akuntabilitas kerusakan.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Tiket Aktif</span><i class="ri ri-tools-line"></i></div><div class="kpi-value">${DATA.work_order_maintenance.filter(w => w.status !== 'Selesai').length}</div><div class="kpi-sub muted">${DATA.work_order_maintenance.filter(w => w.prioritas === 'Kritis').length} kritis</div></div>
        <div class="kpi"><div class="kpi-head"><span>SLA Compliance</span><i class="ri ri-time-line"></i></div><div class="kpi-value">87%</div><div class="kpi-sub muted">Rata² resolusi 18 jam</div></div>
        <div class="kpi"><div class="kpi-head"><span>Total Aset</span><i class="ri ri-archive-line"></i></div><div class="kpi-value">${DATA.aset_properti.length}</div><div class="kpi-sub muted">${U.fmtIDRShort(U.sumBy(DATA.aset_properti, 'nilai_buku'))} nilai buku</div></div>
        <div class="kpi"><div class="kpi-head"><span>Penalti Tertagih</span><i class="ri ri-error-warning-line"></i></div><div class="kpi-value">${U.fmtIDRShort(U.sumBy(DATA.penalty_kerusakan.filter(p => p.status === 'Lunas'), 'denda'))}</div><div class="kpi-sub muted">${DATA.penalty_kerusakan.filter(p => p.status === 'Lunas').length} kasus terselesaikan</div></div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Pipeline Tiket</div></div>
          <div class="chart-wrap"><canvas id="mtPipe"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-bar-chart-line"></i>Biaya Maintenance per Kategori</div></div>
          <div class="chart-wrap"><canvas id="mtCost"></canvas></div>
        </div>
      </div>

      <div class="grid grid-1-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-shield-check-line"></i>Akuntabilitas Kerusakan</div></div>
          ${DATA.penalty_kerusakan.slice(0, 6).map(p => `
            <div class="list-row">
              <i class="ri-error-warning-line"></i>
              <div><div class="lr-title">${p.deskripsi}</div><div class="lr-sub">${p.penghuni_nama} · ${p.unit_kode}</div></div>
              <div class="lr-meta">${U.fmtIDRShort(p.denda)} ${U.pill(p.status, p.status)}</div>
            </div>
          `).join('')}
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-archive-line"></i>Register Aset Properti</div></div>
          <div id="asetTable"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Riwayat Work Orders</div></div>
        <div id="mtWoTable"></div>
      </div>
    `;
    const pipe = U.countBy(DATA.work_order_maintenance, 'status');
    C.donut(document.getElementById('mtPipe'), Object.keys(pipe), Object.values(pipe));

    const byCat = {};
    DATA.work_order_maintenance.forEach(w => { if (w.biaya) byCat[w.kategori] = (byCat[w.kategori] || 0) + w.biaya; });
    C.bar(document.getElementById('mtCost'), Object.keys(byCat), [{ label: 'Biaya (Rp)', data: Object.values(byCat) }], { legend: false });

    T.build(document.getElementById('asetTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'nama', label: 'Aset' },
        { key: 'merek', label: 'Merek' },
        { key: 'kondisi', label: 'Kondisi', render: r => U.pill(r.kondisi === 'Baik' ? 'aktif' : (r.kondisi === 'Rusak Ringan' ? 'amber' : 'menunggu'), r.kondisi) },
        { key: 'nilai_buku', label: 'Nilai', align: 'right', render: r => U.fmtIDRShort(r.nilai_buku) },
        { key: 'tgl_pengadaan', label: 'Pengadaan', render: r => U.fmtDate(r.tgl_pengadaan) },
      ],
      data: DATA.aset_properti, pageSize: 10,
      searchKeys: ['nama', 'merek', 'unit_kode'],
      filters: [{ key: 'kondisi', label: 'Kondisi' }],
    });
    T.build(document.getElementById('mtWoTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'deskripsi', label: 'Deskripsi' },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'kategori', label: 'Kategori' },
        { key: 'vendor_nama', label: 'Vendor' },
        { key: 'tgl_dilaporkan', label: 'Lapor', render: r => U.fmtDate(r.tgl_dilaporkan) },
        { key: 'tgl_selesai', label: 'Selesai', render: r => r.tgl_selesai ? U.fmtDate(r.tgl_selesai) : '-' },
        { key: 'biaya', label: 'Biaya', align: 'right', render: r => r.biaya ? U.fmtIDR(r.biaya) : '-' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Selesai' ? 'selesai' : (r.status === 'Dalam Proses' ? 'menunggu' : 'dijadwalkan'), r.status) },
      ],
      data: DATA.work_order_maintenance, pageSize: 10,
      searchKeys: ['deskripsi', 'unit_kode', 'vendor_nama'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'kategori', label: 'Kategori' }],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.maintenance = { render, title: 'Maintenance' };
})(window);
