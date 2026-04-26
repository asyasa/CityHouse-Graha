/* Utilities ===================================================== */
(function (global) {
  'use strict';

  function render(root, hash) {
    root.innerHTML = `
      <div class="section-head"><div><h1>Utilities</h1><p>Trafo, meter listrik, sumber & meter air, sensor suhu — beserta log pemakaian.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Trafo Aktif</span><i class="ri ri-flashlight-line"></i></div><div class="kpi-value">${DATA.trafo_listrik.filter(t => t.status === 'Normal').length}/${DATA.trafo_listrik.length}</div><div class="kpi-sub muted">Beban rata-rata ${(U.sumBy(DATA.trafo_listrik, 'beban_persen') / DATA.trafo_listrik.length).toFixed(0)}%</div></div>
        <div class="kpi"><div class="kpi-head"><span>Sumber Air</span><i class="ri ri-drop-line"></i></div><div class="kpi-value">${DATA.sumber_air.filter(s => s.status === 'Normal').length}/${DATA.sumber_air.length}</div><div class="kpi-sub muted">PDAM & sumur bor</div></div>
        <div class="kpi"><div class="kpi-head"><span>Sensor Suhu</span><i class="ri ri-temp-cold-line"></i></div><div class="kpi-value">${DATA.sensor_suhu.length}</div><div class="kpi-sub muted">${DATA.sensor_suhu.filter(s => s.status !== 'Normal').length} gangguan</div></div>
        <div class="kpi"><div class="kpi-head"><span>Meter Listrik</span><i class="ri ri-dashboard-2-line"></i></div><div class="kpi-value">${DATA.meteran_listrik.length}</div><div class="kpi-sub muted">${DATA.meteran_air.length} meter air</div></div>
      </div>

      <div class="tabs" id="utilTabs">
        <div class="tab active" data-tab="listrik">Listrik</div>
        <div class="tab" data-tab="air">Air</div>
        <div class="tab" data-tab="suhu">Sensor Suhu</div>
      </div>
      <div id="utilPanel"></div>
    `;
    bindTabs(hash || 'listrik');
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#utilTabs .tab');
    const panel = document.getElementById('utilPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      C.destroyAll();
      ({ listrik, air, suhu })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  function listrik(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-line-chart-line"></i>Tren Pemakaian Listrik 30 hari</div></div>
          <div class="chart-wrap"><canvas id="elecTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-flashlight-line"></i>Status Trafo</div></div>
          <div class="grid grid-1" style="gap:8px;">
            ${DATA.trafo_listrik.map(t => `
              <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:10px;padding:10px;" data-tip="${t.pabrikan} · Tegangan ${t.tegangan_kv} kV">
                <div class="row" style="justify-content:space-between;">
                  <div><strong>${t.id}</strong> · ${t.pabrikan} <span class="muted tiny">${DATA.gedung.find(g => g.id === t.gedung_id)?.nama.split('—').pop().trim()}</span></div>
                  ${U.pill(t.status === 'Normal' ? 'aktif' : 'maintenance', t.status)}
                </div>
                <div class="row mt-8" style="gap:14px;">
                  <div class="tiny muted">Kapasitas</div><div class="bold">${t.kapasitas_kva} kVA</div>
                  <div class="tiny muted" style="margin-left:8px;">Beban</div>
                  <div style="flex:1;display:flex;align-items:center;gap:8px;"><div class="meter"><span style="width:${t.beban_persen}%"></span></div><span class="tiny mono">${t.beban_persen}%</span></div>
                </div>
                <div class="row mt-8" style="gap:14px;">
                  <div class="tiny muted">Suhu Oli</div><div class="bold">${t.suhu_oli_c}°C</div>
                  <div class="tiny muted" style="margin-left:8px;">Tahun</div><div class="bold">${t.tahun_pasang}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="grid grid-1-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Meter Listrik</div></div>
          <div id="elecMeterTable"></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-history-line"></i>Log Pemakaian Listrik (sample)</div></div>
          <div id="elecLogTable"></div>
        </div>
      </div>
    `;
    const days30 = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (29 - i)); return d.getDate();
    });
    const dayTotals = days30.map((_, i) => {
      const date = new Date(); date.setDate(date.getDate() - (29 - i));
      const ds = date.toISOString().slice(0, 10);
      return DATA.log_pemakaian_listrik.filter(l => l.waktu === ds).reduce((s, x) => s + x.kwh, 0);
    });
    C.line(document.getElementById('elecTrend'), days30, [{ label: 'kWh total', data: dayTotals, fill: true }], { legend: false });

    T.build(document.getElementById('elecMeterTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'no_meter', label: 'No. Meter', render: r => `<span class="mono">${r.no_meter}</span>` },
        { key: 'pabrikan', label: 'Pabrikan' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Aktif' ? 'aktif' : 'gangguan', r.status) },
      ],
      data: DATA.meteran_listrik, pageSize: 8,
      searchKeys: ['unit_kode', 'no_meter'],
      filters: [{ key: 'status', label: 'Status' }, { key: 'pabrikan', label: 'Pabrikan' }],
    });
    T.build(document.getElementById('elecLogTable'), {
      columns: [
        { key: 'meteran_id', label: 'Meter', render: r => `<span class="mono">${r.meteran_id}</span>` },
        { key: 'unit_id', label: 'Unit', render: r => `<span class="mono">${DATA.unit.find(u => u.id === r.unit_id)?.kode || r.unit_id}</span>` },
        { key: 'waktu', label: 'Tanggal', render: r => U.fmtDate(r.waktu) },
        { key: 'kwh', label: 'kWh', align: 'right' },
      ],
      data: DATA.log_pemakaian_listrik, pageSize: 10,
      searchKeys: ['meteran_id'],
    });
  }

  function air(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-line-chart-line"></i>Tren Pemakaian Air 30 hari</div></div>
          <div class="chart-wrap"><canvas id="airTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-drop-line"></i>Sumber Air</div></div>
          <div class="grid grid-1" style="gap:8px;">
            ${DATA.sumber_air.map(s => `
              <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:10px;padding:10px;">
                <div class="row" style="justify-content:space-between;">
                  <div><strong>${s.id}</strong> · ${s.tipe} <span class="muted tiny">${DATA.gedung.find(g => g.id === s.gedung_id)?.nama.split('—').pop().trim()}</span></div>
                  ${U.pill(s.status === 'Normal' ? 'aktif' : 'maintenance', s.status)}
                </div>
                <div class="row mt-8" style="gap:14px;">
                  <div class="tiny muted">Kapasitas</div><div class="bold">${s.kapasitas_m3} m³</div>
                  <div class="tiny muted" style="margin-left:8px;">Tekanan</div><div class="bold">${s.tekanan_bar} bar</div>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
      <div class="grid grid-1-2 mb-16">
        <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Meter Air</div></div><div id="airMeterTable"></div></div>
        <div class="card"><div class="card-head"><div class="card-title"><i class="ri-history-line"></i>Log Pemakaian Air</div></div><div id="airLogTable"></div></div>
      </div>
    `;
    const days30 = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (29 - i)); return d.getDate();
    });
    const dayTotals = days30.map((_, i) => {
      const date = new Date(); date.setDate(date.getDate() - (29 - i));
      const ds = date.toISOString().slice(0, 10);
      return DATA.log_pemakaian_air.filter(l => l.waktu === ds).reduce((s, x) => s + x.m3, 0);
    });
    C.line(document.getElementById('airTrend'), days30, [{ label: 'm³ total', data: dayTotals, fill: true, color: U.palette().slate }], { legend: false });

    T.build(document.getElementById('airMeterTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'unit_kode', label: 'Unit', render: r => `<span class="mono">${r.unit_kode}</span>` },
        { key: 'no_meter', label: 'No. Meter', render: r => `<span class="mono">${r.no_meter}</span>` },
        { key: 'sumber_id', label: 'Sumber' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Aktif' ? 'aktif' : 'gangguan', r.status) },
      ],
      data: DATA.meteran_air, pageSize: 8, searchKeys: ['unit_kode', 'no_meter'],
    });
    T.build(document.getElementById('airLogTable'), {
      columns: [
        { key: 'meteran_id', label: 'Meter', render: r => `<span class="mono">${r.meteran_id}</span>` },
        { key: 'unit_id', label: 'Unit', render: r => `<span class="mono">${DATA.unit.find(u => u.id === r.unit_id)?.kode || r.unit_id}</span>` },
        { key: 'waktu', label: 'Tanggal', render: r => U.fmtDate(r.waktu) },
        { key: 'm3', label: 'm³', align: 'right' },
      ],
      data: DATA.log_pemakaian_air, pageSize: 10, searchKeys: ['meteran_id'],
    });
  }

  function suhu(panel) {
    panel.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-line-chart-line"></i>Tren Suhu 24 jam</div></div>
          <div class="chart-wrap"><canvas id="suhuTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-temp-cold-line"></i>Sensor Aktif</div></div>
          <div class="grid grid-2" style="gap:8px;">
            ${DATA.sensor_suhu.map(s => `
              <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:10px;padding:10px;">
                <div class="row" style="justify-content:space-between;">
                  <div><strong>${s.id.split('-').pop()}</strong> <span class="muted tiny">${s.lokasi}</span></div>
                  ${U.pill(s.status === 'Normal' ? 'aktif' : 'gangguan', s.status)}
                </div>
                <div class="row mt-8" style="gap:14px;">
                  <div><span class="muted tiny">Suhu</span><div class="bold" style="font-size:18px;">${s.nilai_terkini_c}°C</div></div>
                  <div><span class="muted tiny">Tipe</span><div class="bold">${s.tipe}</div></div>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-history-line"></i>Log Suhu</div></div><div id="suhuLogTable"></div></div>
    `;
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const sensorIds = DATA.sensor_suhu.slice(0, 4).map(s => s.id);
    const datasets = sensorIds.map((sid, idx) => ({
      label: sid.replace('SS-', ''),
      data: hours.map((_, h) => {
        const want = DATA.log_suhu.filter(l => l.sensor_id === sid).slice(-24);
        return want[h]?.suhu_c || 25 + Math.sin(h / 4) * 4;
      }),
    }));
    C.line(document.getElementById('suhuTrend'), hours, datasets);

    T.build(document.getElementById('suhuLogTable'), {
      columns: [
        { key: 'sensor_id', label: 'Sensor', render: r => `<span class="mono">${r.sensor_id}</span>` },
        { key: 'waktu', label: 'Waktu', render: r => U.fmtDateTime(r.waktu) },
        { key: 'suhu_c', label: 'Suhu (°C)', align: 'right' },
      ],
      data: DATA.log_suhu, pageSize: 12, searchKeys: ['sensor_id'],
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.utilities = { render, title: 'Utilities' };
})(window);
