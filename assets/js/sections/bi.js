/* BI & Analytics — chart-heavy =================================== */
(function (global) {
  'use strict';

  function render(root) {
    root.innerHTML = `
      <div class="section-head">
        <div>
          <h1>BI &amp; Analytics</h1>
          <p>Wawasan menyeluruh dari operasional, keuangan, dan utilitas. Semua tabel disajikan secara visual.</p>
        </div>
        <div class="actions">
          <select class="btn ghost"><option>Semua Gedung</option>${DATA.gedung.map(g => `<option>${g.nama}</option>`).join('')}</select>
          <button class="btn"><i class="ri-calendar-line"></i> 30 hari</button>
        </div>
      </div>

      <div class="grid grid-4 mb-16">
        ${kpiHeader().join('')}
      </div>

      <div class="grid grid-2-1 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-line-chart-line"></i>Revenue vs Outstanding (12 bulan)</div></div>
          <div class="chart-wrap lg"><canvas id="biRevTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pie-chart-2-line"></i>Distribusi Status Tagihan</div></div>
          <div class="chart-wrap lg"><canvas id="biTagihanStatus"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-bar-chart-grouped-line"></i>Komposisi Tagihan per Jenis</div></div>
          <div class="chart-wrap"><canvas id="biTagihanJenis"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-stack-line"></i>Hunian per Tipe Unit</div></div>
          <div class="chart-wrap"><canvas id="biTipeUnit"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-flashlight-line"></i>Tren Pemakaian Listrik (30 hari)</div></div>
          <div class="chart-wrap"><canvas id="biListrik"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-drop-line"></i>Tren Pemakaian Air (30 hari)</div></div>
          <div class="chart-wrap"><canvas id="biAir"></canvas></div>
        </div>
      </div>

      <div class="grid grid-3 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-temp-cold-line"></i>Sebaran Suhu Ruang (24 jam)</div></div>
          <div class="chart-wrap"><canvas id="biSuhu"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-arrow-up-down-line"></i>Frekuensi Insiden Lift</div></div>
          <div class="chart-wrap"><canvas id="biLift"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-shield-check-line"></i>Status Fasilitas</div></div>
          <div class="chart-wrap"><canvas id="biFas"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-tools-line"></i>Maintenance Tickets — Status & Prioritas</div></div>
          <div class="chart-wrap"><canvas id="biWO"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-radar-line"></i>Performa Operasional Multi-Dimensi</div></div>
          <div class="chart-wrap"><canvas id="biRadar"></canvas></div>
        </div>
      </div>

      <div class="grid grid-3 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-team-line"></i>Komposisi Penghuni</div></div>
          <div class="chart-wrap"><canvas id="biPenghuni"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-group-line"></i>Karyawan per Departemen</div></div>
          <div class="chart-wrap"><canvas id="biDept"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-store-2-line"></i>Vendor per Kategori</div></div>
          <div class="chart-wrap"><canvas id="biVendor"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-parking-box-line"></i>Utilisasi Parkir (Mingguan)</div></div>
          <div class="chart-wrap"><canvas id="biParkir"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-broom-line"></i>Housekeeping — Penyelesaian Mingguan</div></div>
          <div class="chart-wrap"><canvas id="biHK"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-fire-line"></i>Heatmap Pemakaian Listrik per Jam</div></div>
          ${heatmapHTML()}
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-error-warning-line"></i>Penalti & Notifikasi</div></div>
          <div class="chart-wrap"><canvas id="biPenalty"></canvas></div>
        </div>
      </div>
    `;

    mount();
  }

  function kpiHeader() {
    const dihuni = DATA.unit.filter(u => u.status === 'Dihuni').length;
    const total = DATA.unit.length;
    const occ = ((dihuni / total) * 100).toFixed(1);
    const vacancy = (((total - dihuni) / total) * 100).toFixed(1);
    const onTime = (DATA.pembayaran.length / DATA.tagihan.filter(t => t.status === 'Lunas').length * 100).toFixed(0);
    const incidents = DATA.log_status_lift.filter(l => l.status !== 'Normal').length;
    return [
      { i: 'ri-home-heart-line', l: 'Tingkat Hunian', v: occ + '%', s: 'Target 80%', d: '+3.1%', up: true },
      { i: 'ri-home-2-line', l: 'Tingkat Kekosongan', v: vacancy + '%', s: 'Termasuk maintenance', d: '-3.1%', up: true },
      { i: 'ri-checkbox-circle-line', l: 'On-time Payment', v: onTime + '%', s: 'Verified', d: '+2.0%', up: true },
      { i: 'ri-alarm-warning-line', l: 'Insiden Operasional', v: incidents, s: '30 hari terakhir', d: '-12%', up: true },
    ].map(k => `
      <div class="kpi" data-tip="${k.l}">
        <div class="kpi-head"><span>${k.l}</span><i class="ri ${k.i}"></i></div>
        <div class="kpi-value">${k.v}</div>
        <div class="kpi-sub"><span class="kpi-delta ${k.up ? 'up' : 'down'}"><i class="ri ${k.up ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}"></i>${k.d}</span><span>${k.s}</span></div>
      </div>`);
  }

  function heatmapHTML() {
    const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    let html = '<div class="heatmap" style="margin-top:6px;"><div></div>';
    for (let h = 0; h < 24; h++) html += `<div class="hh center">${h}</div>`;
    days.forEach(d => {
      html += `<div class="hl">${d}</div>`;
      for (let h = 0; h < 24; h++) {
        const intensity = (Math.sin(h / 3) + 1) / 2 * (h >= 7 && h <= 21 ? 0.7 : 0.25) + Math.random() * 0.2;
        const op = (intensity * 0.85 + 0.15).toFixed(2);
        html += `<div class="cell" style="opacity:${op};" data-tip="${d} ${h}:00 — ${(intensity * 1200).toFixed(0)} kWh"></div>`;
      }
    });
    html += '</div>';
    return html;
  }

  function mount() {
    const p = U.palette();
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(); d.setMonth(d.getMonth() - (11 - i));
      return d.toLocaleDateString('id-ID', { month: 'short' });
    });
    C.line(document.getElementById('biRevTrend'), months, [
      { label: 'Revenue (Rp jt)', data: months.map((_, i) => 380 + Math.sin(i / 1.5) * 90 + i * 9), fill: true },
      { label: 'Outstanding (Rp jt)', data: months.map((_, i) => 90 - Math.cos(i / 1.4) * 35 + i * 1.5), fill: true, color: p.slate },
    ]);

    const tagihanStatus = U.countBy(DATA.tagihan, 'status');
    C.donut(document.getElementById('biTagihanStatus'),
      Object.keys(tagihanStatus), Object.values(tagihanStatus));

    const tjenis = U.groupBy(DATA.tagihan, 'jenis');
    const jenisLabels = Object.keys(tjenis);
    C.stacked(document.getElementById('biTagihanJenis'), jenisLabels, [
      { label: 'Lunas', data: jenisLabels.map(j => tjenis[j].filter(t => t.status === 'Lunas').length) },
      { label: 'Menunggu', data: jenisLabels.map(j => tjenis[j].filter(t => t.status === 'Menunggu').length) },
      { label: 'Terlambat', data: jenisLabels.map(j => tjenis[j].filter(t => t.status === 'Terlambat').length) },
    ]);

    const tu = DATA.tipe_unit.map(t => ({
      label: t.nama,
      total: DATA.unit.filter(u => u.tipe_unit_id === t.id).length,
      dihuni: DATA.unit.filter(u => u.tipe_unit_id === t.id && u.status === 'Dihuni').length,
    }));
    C.bar(document.getElementById('biTipeUnit'), tu.map(x => x.label), [
      { label: 'Total', data: tu.map(x => x.total), color: p.ash },
      { label: 'Dihuni', data: tu.map(x => x.dihuni), color: p.coffee },
    ]);

    // Listrik 30d
    const days30 = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (29 - i));
      return d.getDate();
    });
    const listrikTotal = days30.map((_, i) => 4500 + Math.sin(i / 3) * 800 + Math.random() * 300);
    C.line(document.getElementById('biListrik'), days30, [
      { label: 'kWh', data: listrikTotal, fill: true, color: p.coffee },
    ], { legend: false });

    const airTotal = days30.map((_, i) => 220 + Math.cos(i / 2.4) * 35 + Math.random() * 18);
    C.line(document.getElementById('biAir'), days30, [
      { label: 'm³', data: airTotal, fill: true, color: p.slate },
    ], { legend: false });

    // Suhu 24h - sample average
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const avgT = hours.map((_, i) => 24 + Math.sin((i - 6) / 4) * 5 + Math.random() * 1);
    const maxT = avgT.map(v => v + 3 + Math.random());
    const minT = avgT.map(v => v - 2 - Math.random());
    C.line(document.getElementById('biSuhu'), hours, [
      { label: 'Max', data: maxT, color: p.danger, borderDash: [4, 4] },
      { label: 'Avg', data: avgT, fill: true },
      { label: 'Min', data: minT, color: p.ash },
    ]);

    // Lift incidents
    const liftIncByCode = {};
    DATA.log_status_lift.forEach(l => {
      if (l.status !== 'Normal') {
        const code = DATA.lift.find(x => x.id === l.lift_id)?.kode || l.lift_id;
        liftIncByCode[code] = (liftIncByCode[code] || 0) + 1;
      }
    });
    const liftLbl = Object.keys(liftIncByCode); const liftVal = Object.values(liftIncByCode);
    C.bar(document.getElementById('biLift'), liftLbl, [{ label: 'Insiden', data: liftVal, color: p.slate }], { legend: false });

    const fasStat = U.countBy(DATA.fasilitas, 'status');
    C.donut(document.getElementById('biFas'), Object.keys(fasStat), Object.values(fasStat));

    // WO
    const woStatus = U.countBy(DATA.work_order_maintenance, 'status');
    C.bar(document.getElementById('biWO'), Object.keys(woStatus), [{ label: 'WO', data: Object.values(woStatus) }], { legend: false });

    // Radar
    C.radar(document.getElementById('biRadar'), ['Hunian', 'Pendapatan', 'On-time', 'Maintenance', 'Housekeeping', 'Energi', 'Keamanan'],
      [
        { label: 'Saat ini', data: [82, 78, 89, 71, 86, 74, 92] },
        { label: 'Target', data: [80, 80, 90, 85, 90, 85, 90], color: p.slate },
      ]
    );

    // Penghuni
    const phByType = U.countBy(DATA.penghuni, 'tipe');
    phByType['Pengunjung Aktif'] = DATA.pengunjung.filter(v => v.status === 'Berlangsung').length;
    C.donut(document.getElementById('biPenghuni'), Object.keys(phByType), Object.values(phByType));

    // Dept
    const deptCount = DATA.departemen.map(d => ({ label: d.nama, count: DATA.karyawan.filter(k => k.departemen_id === d.id).length }));
    C.bar(document.getElementById('biDept'), deptCount.map(d => d.label), [{ label: 'Karyawan', data: deptCount.map(d => d.count), color: p.coffee }], { legend: false, indexAxis: 'y' });

    const vendorByCat = U.countBy(DATA.vendor, 'kategori');
    C.donut(document.getElementById('biVendor'), Object.keys(vendorByCat), Object.values(vendorByCat));

    // Parkir mingguan
    const wkdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    C.bar(document.getElementById('biParkir'), wkdays, [
      { label: 'Mobil', data: wkdays.map(() => 50 + Math.random() * 30) },
      { label: 'Motor', data: wkdays.map(() => 30 + Math.random() * 18), color: p.slate },
    ]);

    // Housekeeping completion
    const hkData = wkdays.map(() => ({
      done: 4 + Math.round(Math.random() * 4), open: 1 + Math.round(Math.random() * 3),
    }));
    C.stacked(document.getElementById('biHK'), wkdays, [
      { label: 'Selesai', data: hkData.map(d => d.done), color: p.coffee },
      { label: 'Belum', data: hkData.map(d => d.open), color: p.ash },
    ]);

    // Penalty + notifikasi
    const penaltyByStatus = U.countBy(DATA.penalty_kerusakan, 'status');
    C.bar(document.getElementById('biPenalty'),
      Object.keys(penaltyByStatus),
      [{ label: 'Penalti', data: Object.values(penaltyByStatus) }, { label: 'Notifikasi tingkat tinggi', data: Object.keys(penaltyByStatus).map(() => DATA.notifikasi.filter(n => n.tingkat === 'Penting').length / Object.keys(penaltyByStatus).length), color: p.slate }]
    );
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.bi = { render, title: 'BI & Analytics' };
})(window);
