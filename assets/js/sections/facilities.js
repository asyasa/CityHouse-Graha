/* Facilities ===================================================== */
(function (global) {
  'use strict';

  function render(root, hash) {
    root.innerHTML = `
      <div class="section-head"><div><h1>Facilities</h1><p>Fasilitas umum, lift, log status — beserta inspeksi rutin.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Fasilitas</span><i class="ri ri-community-line"></i></div><div class="kpi-value">${DATA.fasilitas.length}</div><div class="kpi-sub muted">${DATA.fasilitas.filter(f => f.status === 'Aktif').length} aktif</div></div>
        <div class="kpi"><div class="kpi-head"><span>Lift</span><i class="ri ri-arrow-up-down-line"></i></div><div class="kpi-value">${DATA.lift.length}</div><div class="kpi-sub muted">${DATA.lift.filter(l => l.status === 'Normal').length} normal</div></div>
        <div class="kpi"><div class="kpi-head"><span>Insiden 30 hari</span><i class="ri ri-alarm-warning-line"></i></div><div class="kpi-value">${DATA.log_status_lift.filter(l => l.status !== 'Normal').length}</div><div class="kpi-sub muted">tertangani SLA 4 jam</div></div>
        <div class="kpi"><div class="kpi-head"><span>Inspeksi</span><i class="ri ri-shield-check-line"></i></div><div class="kpi-value">${DATA.status_fasilitas.length}</div><div class="kpi-sub muted">10 hari terakhir</div></div>
      </div>

      <div class="tabs" id="facTabs">
        <div class="tab active" data-tab="fasilitas">Fasilitas Umum</div>
        <div class="tab" data-tab="lift">Lift</div>
        <div class="tab" data-tab="status">Status Fasilitas</div>
      </div>
      <div id="facPanel"></div>
    `;
    bindTabs(hash || 'fasilitas');
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#facTabs .tab');
    const panel = document.getElementById('facPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      C.destroyAll();
      ({ fasilitas, lift, status })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  function fasilitas(panel) {
    panel.innerHTML = `
      <div class="grid grid-3 mb-16">
        ${DATA.fasilitas.map(f => `
          <div class="building-card">
            <div class="img"><img src="${f.foto}" alt=""/></div>
            <div class="body">
              <div class="row" style="justify-content:space-between;">
                <h3><i class="${f.icon}" style="margin-right:6px;color:var(--text-muted);"></i>${f.nama}</h3>
                ${U.pill(f.status === 'Aktif' ? 'aktif' : 'maintenance', f.status)}
              </div>
              <div class="sub">${DATA.gedung.find(g => g.id === f.gedung_id)?.nama.split('—').pop().trim()} · ${f.lantai}</div>
              <div class="stats">
                <div><strong>${f.kapasitas}</strong> Kapasitas</div>
                <div><strong>${f.jam_operasional}</strong></div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Fasilitas</div></div><div id="fasTable"></div></div>
    `;
    T.build(document.getElementById('fasTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama', render: r => `<i class="${r.icon}" style="margin-right:6px;color:var(--text-muted);"></i>${r.nama}` },
        { key: 'gedung_id', label: 'Gedung' },
        { key: 'lantai', label: 'Lantai' },
        { key: 'kapasitas', label: 'Kapasitas', align: 'right' },
        { key: 'jam_operasional', label: 'Jam Operasi' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Aktif' ? 'aktif' : 'maintenance', r.status) },
      ],
      data: DATA.fasilitas, pageSize: 10,
      searchKeys: ['nama'], filters: [{ key: 'status', label: 'Status' }, { key: 'gedung_id', label: 'Gedung' }],
    });
  }

  function lift(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        ${DATA.lift.map(l => `
          <div class="card">
            <div class="row" style="justify-content:space-between;">
              <div>
                <div class="bold" style="font-size:15px;"><i class="ri-arrow-up-down-line" style="margin-right:6px;color:var(--text-muted);"></i>${l.kode}</div>
                <div class="muted tiny">${DATA.gedung.find(g => g.id === l.gedung_id)?.nama.split('—').pop().trim()} · ${l.pabrikan}</div>
              </div>
              ${U.pill(l.status === 'Normal' ? 'aktif' : (l.status === 'Maintenance' ? 'maintenance' : 'gangguan'), l.status)}
            </div>
            <div class="divider"></div>
            <dl class="dl"><dt>Kapasitas</dt><dd>${l.kapasitas_kg} kg / ${l.kapasitas_orang} org</dd><dt>Servis Terakhir</dt><dd>${U.fmtDate(l.terakhir_servis)}</dd></dl>
          </div>
        `).join('')}
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-history-line"></i>Log Status Lift</div></div><div id="liftLogTable"></div></div>
    `;
    T.build(document.getElementById('liftLogTable'), {
      columns: [
        { key: 'lift_id', label: 'Lift', render: r => DATA.lift.find(x => x.id === r.lift_id)?.kode || r.lift_id },
        { key: 'waktu', label: 'Waktu', render: r => U.fmtDate(r.waktu) },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Normal' ? 'aktif' : 'maintenance', r.status) },
        { key: 'deskripsi', label: 'Deskripsi' },
        { key: 'oleh', label: 'Oleh' },
      ],
      data: DATA.log_status_lift, pageSize: 10,
      searchKeys: ['lift_id', 'deskripsi'],
      filters: [{ key: 'status', label: 'Status' }],
    });
  }

  function status(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-line"></i>Status Fasilitas</div></div>
          <div class="chart-wrap"><canvas id="sfDonut"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-time-line"></i>Inspeksi Terakhir</div></div>
          <div class="timeline">
            ${DATA.status_fasilitas.slice(0, 6).map(s => `
              <div class="timeline-item">
                <div class="ti-meta">${U.fmtDate(s.waktu)} ${U.pill(s.status === 'Aktif' ? 'aktif' : 'maintenance', s.status)}</div>
                <div class="ti-title">${DATA.fasilitas.find(f => f.id === s.fasilitas_id)?.nama || s.fasilitas_id}</div>
                <div class="ti-desc">${s.catatan} — ${s.oleh}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Riwayat Status Fasilitas</div></div><div id="sfTable"></div></div>
    `;
    const stat = U.countBy(DATA.status_fasilitas, 'status');
    C.donut(document.getElementById('sfDonut'), Object.keys(stat), Object.values(stat));
    T.build(document.getElementById('sfTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'fasilitas_id', label: 'Fasilitas', render: r => DATA.fasilitas.find(f => f.id === r.fasilitas_id)?.nama },
        { key: 'waktu', label: 'Waktu', render: r => U.fmtDate(r.waktu) },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Aktif' ? 'aktif' : (r.status === 'Maintenance' ? 'maintenance' : 'gangguan'), r.status) },
        { key: 'oleh', label: 'Oleh' },
        { key: 'catatan', label: 'Catatan' },
      ],
      data: DATA.status_fasilitas, pageSize: 10,
      searchKeys: ['catatan', 'oleh'],
      filters: [{ key: 'status', label: 'Status' }],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.facilities = { render, title: 'Facilities' };
})(window);
