/* Residents ===================================================== */
(function (global) {
  'use strict';

  function render(root, hash) {
    const totalP = DATA.penghuni.length;
    const tetap = DATA.penghuni.filter(p => p.tipe === 'Tetap').length;
    const sement = DATA.penghuni.filter(p => p.tipe === 'Sementara').length;
    const tamu = DATA.pengunjung.filter(v => v.status === 'Berlangsung').length;
    root.innerHTML = `
      <div class="section-head"><div><h1>Residents</h1><p>Penghuni tetap, sementara, pengunjung, serta kontrak sewa.</p></div>
        <div class="actions"><button class="btn"><i class="ri-user-add-line"></i> Tambah Penghuni</button></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Total Penghuni</span><i class="ri ri-group-line"></i></div><div class="kpi-value">${totalP}</div><div class="kpi-sub muted">Aktif terdaftar</div></div>
        <div class="kpi"><div class="kpi-head"><span>Penghuni Tetap</span><i class="ri ri-home-heart-line"></i></div><div class="kpi-value">${tetap}</div><div class="kpi-sub muted">Kontrak tahunan</div></div>
        <div class="kpi"><div class="kpi-head"><span>Penghuni Sementara</span><i class="ri ri-suitcase-line"></i></div><div class="kpi-value">${sement}</div><div class="kpi-sub muted">Short-stay</div></div>
        <div class="kpi"><div class="kpi-head"><span>Tamu Berlangsung</span><i class="ri ri-user-3-line"></i></div><div class="kpi-value">${tamu}</div><div class="kpi-sub muted">Hari ini</div></div>
      </div>

      <div class="tabs" id="resTabs">
        <div class="tab active" data-tab="all">Semua</div>
        <div class="tab" data-tab="tetap">Tetap</div>
        <div class="tab" data-tab="sementara">Sementara</div>
        <div class="tab" data-tab="tamu">Pengunjung</div>
        <div class="tab" data-tab="kontrak">Kontrak Sewa</div>
      </div>
      <div id="resPanel"></div>
    `;
    bindTabs(hash || 'all');
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#resTabs .tab');
    const panel = document.getElementById('resPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      C.destroyAll();
      ({ all, tetap, sementara, tamu, kontrak })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  function all(panel) {
    panel.innerHTML = `
      <div class="grid grid-3 mb-16">
        ${DATA.penghuni.slice(0, 6).map(p => `
          <div class="person-card" data-id="${p.id}">
            <img src="${p.foto}" alt=""/>
            <div>
              <div class="pc-name">${p.nama}</div>
              <div class="pc-sub">${p.tipe} · Unit ${p.unit_kode || '-'}</div>
            </div>
            <div class="pc-meta">${U.pill(p.status, p.status)}</div>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Penghuni</div></div>
        <div id="phTable"></div>
      </div>`;
    panel.querySelectorAll('.person-card').forEach(c => c.addEventListener('click', () => {
      const p = DATA.penghuni.find(x => x.id === c.dataset.id);
      D.penghuniDrawer(p);
    }));
    T.build(document.getElementById('phTable'), {
      columns: [
        { key: 'avatar', label: '', sortable: false, render: r => `<div class="avatar"><img src="${r.foto}"/></div>` },
        { key: 'nama', label: 'Nama' },
        { key: 'tipe', label: 'Tipe', render: r => U.pill(r.tipe, r.tipe) },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode || '-'}</span>` },
        { key: 'pekerjaan', label: 'Pekerjaan' },
        { key: 'kota_asal', label: 'Asal' },
        { key: 'telepon', label: 'Telepon' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status, r.status) },
      ],
      data: DATA.penghuni,
      pageSize: 12,
      searchKeys: ['nama', 'unit_kode', 'pekerjaan', 'kota_asal'],
      filters: [{ key: 'tipe', label: 'Tipe' }, { key: 'status', label: 'Status' }],
      rowAction: (r) => D.penghuniDrawer(r),
    });
  }

  function tetap(panel) {
    panel.innerHTML = `<div class="card"><div class="card-head"><div class="card-title"><i class="ri-home-heart-line"></i>Penghuni Tetap</div></div><div id="ptTable"></div></div>`;
    const data = DATA.penghuni_tetap.map(t => {
      const p = DATA.penghuni.find(x => x.id === t.penghuni_id);
      return { ...t, _p: p };
    });
    T.build(document.getElementById('ptTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama', render: r => `<div class="avatar"><img src="${r._p.foto}"/><span>${r._p.nama}</span></div>` },
        { key: 'unit', label: 'Unit', render: r => `<span class="mono">${r._p.unit_kode || '-'}</span>`, sortable: false },
        { key: 'pemilik', label: 'Status' },
        { key: 'tgl_mulai_huni', label: 'Mulai Huni', render: r => U.fmtDate(r.tgl_mulai_huni) },
        { key: 'keluarga_count', label: 'Keluarga', align: 'right' },
        { key: 'catatan', label: 'Catatan' },
      ],
      data, pageSize: 10,
      searchKeys: [(r) => r._p.nama],
      rowAction: (r) => D.penghuniDrawer(r._p),
    });
  }

  function sementara(panel) {
    panel.innerHTML = `<div class="card"><div class="card-head"><div class="card-title"><i class="ri-suitcase-line"></i>Penghuni Sementara</div></div><div id="psTable"></div></div>`;
    const data = DATA.penghuni_sementara.map(t => ({ ...t, _p: DATA.penghuni.find(x => x.id === t.penghuni_id) }));
    T.build(document.getElementById('psTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama', render: r => `<div class="avatar"><img src="${r._p.foto}"/><span>${r._p.nama}</span></div>` },
        { key: 'unit', label: 'Unit', render: r => `<span class="mono">${r._p.unit_kode || '-'}</span>`, sortable: false },
        { key: 'tgl_mulai', label: 'Mulai', render: r => U.fmtDate(r.tgl_mulai) },
        { key: 'tgl_selesai', label: 'Selesai', render: r => U.fmtDate(r.tgl_selesai) },
        { key: 'durasi_hari', label: 'Durasi (hari)', align: 'right' },
        { key: 'tujuan', label: 'Tujuan' },
      ],
      data, pageSize: 10,
      searchKeys: [(r) => r._p.nama, 'tujuan'],
      filters: [{ key: 'tujuan', label: 'Tujuan' }],
      rowAction: (r) => D.penghuniDrawer(r._p),
    });
  }

  function tamu(panel) {
    panel.innerHTML = `
      <div class="grid grid-3 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pulse-line"></i>Tamu per Hari (14 hari)</div></div>
          <div class="chart-wrap"><canvas id="visitorsTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Tujuan Kunjungan</div></div>
          <div class="chart-wrap"><canvas id="visitorsPurpose"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-time-line"></i>Tamu Aktif Sekarang</div></div>
          ${DATA.pengunjung.filter(v => v.status === 'Berlangsung').slice(0, 5).map(v => `<div class="list-row"><i class="ri-user-3-line"></i><div><div class="lr-title">${v.nama}</div><div class="lr-sub">Host: ${v.host_nama}</div></div><div class="lr-meta">${U.fmtDateTime(v.jam_masuk)}</div></div>`).join('') || '<div class="empty-state"><i class="ri-inbox-line"></i><div class="empty-state-title">Tidak ada tamu aktif</div></div>'}
        </div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Log Pengunjung</div></div><div id="visitorTable"></div></div>`;

    const days14 = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (13 - i));
      return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    });
    const counts = days14.map(() => 1 + Math.floor(Math.random() * 6));
    C.bar(document.getElementById('visitorsTrend'), days14, [{ label: 'Kunjungan', data: counts }], { legend: false });
    const purpose = U.countBy(DATA.pengunjung, 'tujuan');
    C.donut(document.getElementById('visitorsPurpose'), Object.keys(purpose), Object.values(purpose));

    T.build(document.getElementById('visitorTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama Tamu' },
        { key: 'host_nama', label: 'Host' },
        { key: 'unit_id', label: 'Unit', render: r => `<span class="mono">${DATA.unit.find(u => u.id === r.unit_id)?.kode || '-'}</span>` },
        { key: 'tujuan', label: 'Tujuan' },
        { key: 'jam_masuk', label: 'Masuk', render: r => U.fmtDateTime(r.jam_masuk) },
        { key: 'jam_keluar', label: 'Keluar', render: r => r.jam_keluar ? U.fmtDateTime(r.jam_keluar) : '<span class="muted">-</span>' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Berlangsung' ? 'menunggu' : 'selesai', r.status) },
      ],
      data: DATA.pengunjung,
      pageSize: 10,
      searchKeys: ['nama', 'host_nama', 'tujuan'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'tujuan', label: 'Tujuan' }],
    });
  }

  function kontrak(panel) {
    panel.innerHTML = `
      <div class="grid grid-4 mb-16">
        ${[
          { l: 'Kontrak Aktif', v: DATA.kontrak_sewa.filter(k => k.status === 'Aktif').length, i: 'ri-file-text-line' },
          { l: 'Akan Berakhir', v: DATA.kontrak_sewa.filter(k => k.status === 'Akan Berakhir').length, i: 'ri-calendar-event-line' },
          { l: 'Selesai', v: DATA.kontrak_sewa.filter(k => k.status === 'Selesai').length, i: 'ri-check-double-line' },
          { l: 'Total Deposit', v: U.fmtIDRShort(U.sumBy(DATA.kontrak_sewa, 'deposit')), i: 'ri-bank-line' },
        ].map(k => `<div class="kpi"><div class="kpi-head"><span>${k.l}</span><i class="ri ${k.i}"></i></div><div class="kpi-value">${k.v}</div></div>`).join('')}
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Kontrak Sewa</div></div><div id="kontrakTable"></div></div>`;
    T.build(document.getElementById('kontrakTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'penghuni_nama', label: 'Penghuni' },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'mulai', label: 'Mulai', render: r => U.fmtDate(r.mulai) },
        { key: 'akhir', label: 'Akhir', render: r => U.fmtDate(r.akhir) },
        { key: 'durasi_bulan', label: 'Durasi', align: 'right', render: r => r.durasi_bulan + ' bln' },
        { key: 'harga_sewa_bulanan', label: 'Sewa/bln', align: 'right', render: r => U.fmtIDRShort(r.harga_sewa_bulanan) },
        { key: 'deposit', label: 'Deposit', align: 'right', render: r => U.fmtIDRShort(r.deposit) },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Akan Berakhir' ? 'menunggu' : (r.status === 'Selesai' ? 'selesai' : 'aktif'), r.status) },
      ],
      data: DATA.kontrak_sewa,
      pageSize: 10,
      searchKeys: ['penghuni_nama', 'unit_kode'],
      filters: [{ key: 'status', label: 'Status' }],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.residents = { render, title: 'Residents' };
})(window);
