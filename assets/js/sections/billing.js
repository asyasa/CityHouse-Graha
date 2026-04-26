/* Billing ======================================================== */
(function (global) {
  'use strict';

  function render(root, hash) {
    const lunas = DATA.tagihan.filter(t => t.status === 'Lunas');
    const menunggu = DATA.tagihan.filter(t => t.status === 'Menunggu');
    const terlambat = DATA.tagihan.filter(t => t.status === 'Terlambat');

    root.innerHTML = `
      <div class="section-head">
        <div><h1>Billing</h1><p>Tagihan sewa, IPL, listrik, air, dan pembayaran terverifikasi.</p></div>
        <div class="actions"><button class="btn"><i class="ri-add-line"></i> Tambah Tagihan</button></div>
      </div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Total Revenue (Lunas)</span><i class="ri ri-wallet-3-line"></i></div><div class="kpi-value">${U.fmtIDRShort(U.sumBy(lunas, 'total'))}</div><div class="kpi-sub"><span class="kpi-delta up"><i class="ri ri-arrow-up-line"></i>+8.4%</span><span>${lunas.length} tagihan</span></div></div>
        <div class="kpi"><div class="kpi-head"><span>Outstanding</span><i class="ri ri-error-warning-line"></i></div><div class="kpi-value">${U.fmtIDRShort(U.sumBy(menunggu, 'total') + U.sumBy(terlambat, 'total'))}</div><div class="kpi-sub muted">${menunggu.length + terlambat.length} tagihan</div></div>
        <div class="kpi"><div class="kpi-head"><span>Terlambat</span><i class="ri ri-time-line"></i></div><div class="kpi-value">${terlambat.length}</div><div class="kpi-sub muted">${U.fmtIDRShort(U.sumBy(terlambat, 'total'))}</div></div>
        <div class="kpi"><div class="kpi-head"><span>Pembayaran</span><i class="ri ri-bank-card-line"></i></div><div class="kpi-value">${DATA.pembayaran.length}</div><div class="kpi-sub muted">Terverifikasi</div></div>
      </div>

      <div class="grid grid-2-1 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-line-chart-line"></i>Tren Penagihan vs Pembayaran</div></div>
          <div class="chart-wrap lg"><canvas id="billTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-2-line"></i>Distribusi Status</div></div>
          <div class="chart-wrap lg"><canvas id="billDonut"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-bar-chart-line"></i>Komposisi per Jenis</div></div>
          <div class="chart-wrap"><canvas id="billJenis"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-bank-card-line"></i>Metode Pembayaran</div></div>
          <div class="chart-wrap"><canvas id="billPay"></canvas></div>
        </div>
      </div>

      <div class="tabs" id="billTabs">
        <div class="tab active" data-tab="all">Semua Tagihan</div>
        <div class="tab" data-tab="sewa">Sewa</div>
        <div class="tab" data-tab="ipl">IPL</div>
        <div class="tab" data-tab="listrik">Listrik</div>
        <div class="tab" data-tab="air">Air</div>
        <div class="tab" data-tab="pembayaran">Pembayaran</div>
      </div>
      <div id="billPanel"></div>
    `;
    mountCharts();
    bindTabs(hash || 'all');
  }

  function mountCharts() {
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(); d.setMonth(d.getMonth() - (11 - i));
      return d.toLocaleDateString('id-ID', { month: 'short' });
    });
    C.line(document.getElementById('billTrend'), months, [
      { label: 'Tagihan (Rp jt)', data: months.map((_, i) => 480 + Math.sin(i / 1.5) * 80 + i * 10), fill: true },
      { label: 'Pembayaran (Rp jt)', data: months.map((_, i) => 420 + Math.cos(i / 1.6) * 70 + i * 8), fill: true, color: U.palette().slate },
    ]);
    const stat = U.countBy(DATA.tagihan, 'status');
    C.donut(document.getElementById('billDonut'), Object.keys(stat), Object.values(stat));

    const jenis = U.groupBy(DATA.tagihan, 'jenis');
    const labels = Object.keys(jenis);
    C.stacked(document.getElementById('billJenis'), labels, [
      { label: 'Lunas', data: labels.map(l => U.sumBy(jenis[l].filter(t => t.status === 'Lunas'), 'total') / 1e6) },
      { label: 'Menunggu', data: labels.map(l => U.sumBy(jenis[l].filter(t => t.status === 'Menunggu'), 'total') / 1e6) },
      { label: 'Terlambat', data: labels.map(l => U.sumBy(jenis[l].filter(t => t.status === 'Terlambat'), 'total') / 1e6) },
    ]);
    const payMethods = U.countBy(DATA.pembayaran, 'metode');
    C.donut(document.getElementById('billPay'), Object.keys(payMethods), Object.values(payMethods));
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#billTabs .tab');
    const panel = document.getElementById('billPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      ({ all, sewa, ipl, listrik, air, pembayaran })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  function commonTagihanCols() {
    return [
      { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
      { key: 'periode', label: 'Periode' },
      { key: 'penghuni_nama', label: 'Penghuni' },
      { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
      { key: 'jenis', label: 'Jenis' },
      { key: 'total', label: 'Total', align: 'right', render: r => U.fmtIDR(r.total) },
      { key: 'jatuh_tempo', label: 'Jatuh Tempo', render: r => U.fmtDate(r.jatuh_tempo) },
      { key: 'status', label: 'Status', render: r => U.pill(r.status, r.status) },
    ];
  }

  function tagihanRowAction(r) {
    const sub = r.jenis === 'Sewa' ? DATA.tagihan_sewa.find(x => x.tagihan_id === r.id)
      : r.jenis === 'IPL' ? DATA.tagihan_ipl.find(x => x.tagihan_id === r.id)
      : r.jenis === 'Listrik' ? DATA.tagihan_listrik.find(x => x.tagihan_id === r.id)
      : r.jenis === 'Air' ? DATA.tagihan_air.find(x => x.tagihan_id === r.id) : null;
    const pay = DATA.pembayaran.find(x => x.tagihan_id === r.id);
    const html = `
      <h3 style="margin:0 0 4px;font-size:18px;font-weight:700;">Tagihan ${r.id}</h3>
      <div class="muted mb-12">${r.jenis} · Periode ${r.periode}</div>
      ${U.pill(r.status, r.status)}
      <div class="divider"></div>
      <dl class="dl">
        <dt>Penghuni</dt><dd>${r.penghuni_nama}</dd>
        <dt>Unit</dt><dd>${r.unit_kode}</dd>
        <dt>Total</dt><dd><strong>${U.fmtIDR(r.total)}</strong></dd>
        <dt>Tgl Terbit</dt><dd>${U.fmtDate(r.tgl_terbit)}</dd>
        <dt>Jatuh Tempo</dt><dd>${U.fmtDate(r.jatuh_tempo)}</dd>
      </dl>
      ${sub ? `<div class="divider"></div><h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Detail ${r.jenis}</h4>
        <dl class="dl">${Object.entries(sub).filter(([k]) => !['id', 'tagihan_id'].includes(k)).map(([k, v]) => `<dt>${k.replace(/_/g, ' ')}</dt><dd>${typeof v === 'number' ? v.toLocaleString('id-ID') : v}</dd>`).join('')}</dl>` : ''}
      ${pay ? `<div class="divider"></div><h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Pembayaran</h4>
        <dl class="dl"><dt>Metode</dt><dd>${pay.metode}</dd><dt>Jumlah</dt><dd>${U.fmtIDR(pay.jumlah)}</dd><dt>Tanggal</dt><dd>${U.fmtDate(pay.tanggal)}</dd><dt>No. Referensi</dt><dd class="mono">${pay.no_referensi}</dd><dt>Status</dt><dd>${U.pill(pay.status, pay.status)}</dd></dl>` : ''}
    `;
    U.drawer.open('Detail Tagihan', html);
  }

  function all(panel) {
    panel.innerHTML = `<div class="card"><div id="billTable"></div></div>`;
    T.build(document.getElementById('billTable'), {
      columns: commonTagihanCols(),
      data: DATA.tagihan,
      pageSize: 12,
      searchKeys: ['penghuni_nama', 'unit_kode', 'id'],
      filters: [
        { key: 'jenis', label: 'Jenis' },
        { key: 'status', label: 'Status' },
        { key: 'periode', label: 'Periode' },
      ],
      rowAction: tagihanRowAction,
    });
  }
  function sewa(panel) {
    panel.innerHTML = `<div class="card"><div id="billTable"></div></div>`;
    T.build(document.getElementById('billTable'), {
      columns: commonTagihanCols(),
      data: DATA.tagihan.filter(t => t.jenis === 'Sewa'),
      pageSize: 12, searchKeys: ['penghuni_nama', 'unit_kode'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'periode', label: 'Periode' }],
      rowAction: tagihanRowAction,
    });
  }
  function ipl(panel) {
    panel.innerHTML = `<div class="card"><div id="billTable"></div></div>`;
    T.build(document.getElementById('billTable'), {
      columns: commonTagihanCols(),
      data: DATA.tagihan.filter(t => t.jenis === 'IPL'),
      pageSize: 12, searchKeys: ['penghuni_nama', 'unit_kode'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'periode', label: 'Periode' }],
      rowAction: tagihanRowAction,
    });
  }
  function listrik(panel) {
    panel.innerHTML = `<div class="card"><div id="billTable"></div></div>`;
    T.build(document.getElementById('billTable'), {
      columns: [...commonTagihanCols(),
        { key: 'kwh', label: 'kWh', align: 'right', render: r => DATA.tagihan_listrik.find(x => x.tagihan_id === r.id)?.kwh_pakai ?? '-', sortable: false },
      ],
      data: DATA.tagihan.filter(t => t.jenis === 'Listrik'),
      pageSize: 12, searchKeys: ['penghuni_nama', 'unit_kode'],
      filters: [{ key: 'status', label: 'Status' }],
      rowAction: tagihanRowAction,
    });
  }
  function air(panel) {
    panel.innerHTML = `<div class="card"><div id="billTable"></div></div>`;
    T.build(document.getElementById('billTable'), {
      columns: [...commonTagihanCols(),
        { key: 'm3', label: 'm³', align: 'right', render: r => DATA.tagihan_air.find(x => x.tagihan_id === r.id)?.m3_pakai ?? '-', sortable: false },
      ],
      data: DATA.tagihan.filter(t => t.jenis === 'Air'),
      pageSize: 12, searchKeys: ['penghuni_nama', 'unit_kode'],
      filters: [{ key: 'status', label: 'Status' }],
      rowAction: tagihanRowAction,
    });
  }
  function pembayaran(panel) {
    panel.innerHTML = `<div class="card"><div id="payTable"></div></div>`;
    T.build(document.getElementById('payTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'tagihan_id', label: 'Tagihan', render: r => `<span class="mono">${r.tagihan_id}</span>` },
        { key: 'penghuni_nama', label: 'Penghuni' },
        { key: 'metode', label: 'Metode' },
        { key: 'jumlah', label: 'Jumlah', align: 'right', render: r => U.fmtIDR(r.jumlah) },
        { key: 'tanggal', label: 'Tanggal', render: r => U.fmtDate(r.tanggal) },
        { key: 'no_referensi', label: 'Ref', render: r => `<span class="mono">${r.no_referensi}</span>` },
        { key: 'status', label: 'Status', render: r => U.pill('aktif', r.status) },
      ],
      data: DATA.pembayaran, pageSize: 12,
      searchKeys: ['penghuni_nama', 'tagihan_id', 'no_referensi'],
      filters: [{ key: 'metode', label: 'Metode' }],
      rowAction: (r) => tagihanRowAction(DATA.tagihan.find(t => t.id === r.tagihan_id)),
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.billing = { render, title: 'Billing' };
})(window);
