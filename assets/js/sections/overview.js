/* Overview section ============================================ */
(function (global) {
  'use strict';

  function render(root) {
    const totalUnit = DATA.unit.length;
    const dihuni = DATA.unit.filter(u => u.status === 'Dihuni').length;
    const tersedia = DATA.unit.filter(u => u.status === 'Tersedia').length;
    const occRate = ((dihuni / totalUnit) * 100).toFixed(1);
    const totalPenghuni = DATA.penghuni.length;
    const tagihanLunas = DATA.tagihan.filter(t => t.status === 'Lunas');
    const revenue = U.sumBy(tagihanLunas, 'total');
    const outstanding = U.sumBy(DATA.tagihan.filter(t => t.status !== 'Lunas'), 'total');
    const woAktif = DATA.work_order_maintenance.filter(w => w.status !== 'Selesai').length;
    const fasilitasMaint = DATA.fasilitas.filter(f => f.status === 'Maintenance').length;
    const parkirIsi = DATA.parkir.filter(p => p.status === 'Terisi').length;
    const parkirTotal = DATA.parkir.length;

    const head = `
      <div class="section-head">
        <div>
          <h1>Overview</h1>
          <p>Ringkasan operasional dan keuangan Surakarta CityHouse Graha — diperbarui ${U.fmtDate(new Date())}.</p>
        </div>
        <div class="actions">
          <button class="btn ghost"><i class="ri-calendar-line"></i> April 2025</button>
          <button class="btn"><i class="ri-download-2-line"></i> Export</button>
          <button class="btn primary"><i class="ri-add-line"></i> Tambah Catatan</button>
        </div>
      </div>
    `;

    const hero = `
      <div class="hero mb-16">
        <img class="hero-img" src="${DATA.gedung[0].foto}" alt=""/>
        <div class="hero-text">
          <div class="row gap-8 mb-8">
            <span class="pill aktif"><span class="dot"></span>Operasional Normal</span>
            <span class="pill neutral"><span class="dot"></span>3 Gedung</span>
            <span class="pill info"><span class="dot"></span>${DATA.lantai.length} Lantai</span>
          </div>
          <h2>Surakarta CityHouse Graha — Apartemen & Wisma</h2>
          <div class="meta">
            <span><i class="ri-map-pin-2-line"></i> Surakarta, Jawa Tengah</span>
            <span><i class="ri-user-3-line"></i> ${totalPenghuni} penghuni terdaftar</span>
            <span><i class="ri-team-line"></i> ${DATA.karyawan.length} karyawan</span>
            <span><i class="ri-store-2-line"></i> ${DATA.vendor.length} vendor</span>
          </div>
        </div>
        <div class="hero-stats">
          <div class="s"><div class="s-val">${occRate}%</div><div class="s-lbl">Hunian</div></div>
          <div class="s"><div class="s-val">${U.fmtIDRShort(revenue)}</div><div class="s-lbl">Revenue</div></div>
          <div class="s"><div class="s-val">${woAktif}</div><div class="s-lbl">WO Aktif</div></div>
        </div>
      </div>
    `;

    const kpis = [
      { icon: 'ri-building-2-line', label: 'Total Unit', value: totalUnit, sub: `${dihuni} dihuni · ${tersedia} tersedia`, delta: '+2.4%', up: true, spark: 'sparkUnit' },
      { icon: 'ri-home-heart-line', label: 'Tingkat Hunian', value: occRate + '%', sub: 'Target: 80%', delta: '+3.1%', up: true, spark: 'sparkOcc' },
      { icon: 'ri-wallet-3-line', label: 'Revenue Bulan Ini', value: U.fmtIDRShort(revenue), sub: 'Total tagihan lunas', delta: '+8.5%', up: true, spark: 'sparkRev' },
      { icon: 'ri-error-warning-line', label: 'Tagihan Outstanding', value: U.fmtIDRShort(outstanding), sub: `${DATA.tagihan.filter(t => t.status !== 'Lunas').length} tagihan`, delta: '-4.2%', up: true, spark: 'sparkOut' },
      { icon: 'ri-tools-line', label: 'Work Order Aktif', value: woAktif, sub: `${DATA.work_order_maintenance.length} total tiket`, delta: '+2', up: false, spark: 'sparkWo' },
      { icon: 'ri-parking-box-line', label: 'Parkir Terisi', value: `${parkirIsi}/${parkirTotal}`, sub: ((parkirIsi / parkirTotal) * 100).toFixed(0) + '% utilisasi', delta: '+1.8%', up: true, spark: 'sparkPark' },
    ];
    const kpiHtml = kpis.map(k => `
      <div class="kpi" data-tip="${k.label}">
        <div class="kpi-head"><span>${k.label}</span><i class="ri ${k.icon}"></i></div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-sub"><span class="kpi-delta ${k.up ? 'up' : 'down'}"><i class="ri ${k.up ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}"></i>${k.delta}</span><span>${k.sub}</span></div>
        <canvas class="kpi-spark" id="${k.spark}"></canvas>
      </div>
    `).join('');

    root.innerHTML = head + hero + `<div class="grid grid-3 mb-16">${kpiHtml}</div>` + `
      <div class="grid grid-2-1 mb-16">
        <div class="card">
          <div class="card-head">
            <div class="card-title"><i class="ri-line-chart-line"></i>Tren Revenue 12 Bulan</div>
            <div class="row gap-8"><span class="pill aktif"><span class="dot"></span>Lunas</span><span class="pill menunggu"><span class="dot"></span>Outstanding</span></div>
          </div>
          <div class="chart-wrap lg"><canvas id="ovTrend"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head">
            <div class="card-title"><i class="ri-pie-chart-2-line"></i>Status Unit</div>
          </div>
          <div class="chart-wrap"><canvas id="ovUnitDonut"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head">
            <div class="card-title"><i class="ri-building-line"></i>Komposisi Hunian per Gedung</div>
          </div>
          <div class="chart-wrap"><canvas id="ovBldg"></canvas></div>
        </div>
        <div class="card">
          <div class="card-head">
            <div class="card-title"><i class="ri-time-line"></i>Aktivitas Terkini</div>
            <span class="card-action">Lihat semua <i class="ri-arrow-right-s-line"></i></span>
          </div>
          <div class="timeline" id="ovTimeline"></div>
        </div>
      </div>

      <div class="grid grid-3 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-pulse-line"></i>Financial Health Score</div></div>
          <div class="row" style="align-items:center;gap:18px;">
            <div style="position:relative;width:120px;height:120px;">
              <canvas id="ovFhs"></canvas>
              <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;">
                <div style="font-size:24px;font-weight:700;">82</div>
                <div class="tiny muted">/ 100</div>
              </div>
            </div>
            <div style="flex:1;">
              <div class="tiny muted">Berdasarkan revenue, on-time payment rate, occupancy, dan operational uptime.</div>
              <div class="mt-12">
                <div class="tiny muted mb-8">Komponen utama</div>
                <div style="display:flex;justify-content:space-between;font-size:12px;"><span>On-time pay</span><strong>89%</strong></div>
                <div class="progress mt-8"><span style="width:89%"></span></div>
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px;"><span>Occupancy</span><strong>${occRate}%</strong></div>
                <div class="progress mt-8"><span style="width:${occRate}%"></span></div>
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-temp-cold-line"></i>Status Sensor & Lift</div></div>
          <div class="row" style="gap:14px;">
            <div style="flex:1;text-align:center;background:var(--bg-soft);padding:14px;border-radius:10px;">
              <i class="ri-temp-hot-line" style="font-size:24px;color:var(--c-slate);"></i>
              <div class="bold mt-8" style="font-size:18px;">${DATA.sensor_suhu.filter(s => s.status === 'Normal').length}/${DATA.sensor_suhu.length}</div>
              <div class="tiny muted">Sensor Normal</div>
            </div>
            <div style="flex:1;text-align:center;background:var(--bg-soft);padding:14px;border-radius:10px;">
              <i class="ri-arrow-up-down-line" style="font-size:24px;color:var(--c-slate);"></i>
              <div class="bold mt-8" style="font-size:18px;">${DATA.lift.filter(l => l.status === 'Normal').length}/${DATA.lift.length}</div>
              <div class="tiny muted">Lift Normal</div>
            </div>
          </div>
          <div class="mt-12 timeline" style="padding-left:22px;">
            ${DATA.log_status_lift.slice(0, 4).map(l => `
              <div class="timeline-item">
                <div class="ti-meta">${U.fmtDate(l.waktu)} <span class="pill ${l.status === 'Normal' ? 'aktif' : 'maintenance'}"><span class="dot"></span>${l.status}</span></div>
                <div class="ti-title">${DATA.lift.find(x => x.id === l.lift_id)?.kode || l.lift_id}</div>
                <div class="ti-desc">${l.deskripsi}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-notification-3-line"></i>Notifikasi Penting</div></div>
          ${DATA.notifikasi.slice(0, 5).map(n => `
            <div class="list-row">
              <i class="${n.icon}"></i>
              <div>
                <div class="lr-title">${n.judul}</div>
                <div class="lr-sub">${n.target_nama} · ${n.kanal}</div>
              </div>
              <div class="lr-meta">${U.fmtDate(n.waktu)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Mount charts
    const monthsLabels = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(); d.setMonth(d.getMonth() - (11 - i));
      return d.toLocaleDateString('id-ID', { month: 'short' });
    });
    const trend = monthsLabels.map((_, i) => 380 + Math.sin(i / 1.7) * 90 + i * 8);
    const out = monthsLabels.map((_, i) => 90 - Math.cos(i / 1.4) * 30 + i * 1.5);
    C.line(document.getElementById('ovTrend'), monthsLabels, [
      { label: 'Revenue (Rp jt)', data: trend, fill: true },
      { label: 'Outstanding (Rp jt)', data: out, fill: true, color: U.palette().slate },
    ]);

    const unitCounts = U.countBy(DATA.unit, 'status');
    C.donut(document.getElementById('ovUnitDonut'),
      Object.keys(unitCounts), Object.values(unitCounts));

    const byB = DATA.gedung.map(g => ({
      label: g.nama.split('—').pop().trim(),
      dihuni: DATA.unit.filter(u => u.gedung_id === g.id && u.status === 'Dihuni').length,
      tersedia: DATA.unit.filter(u => u.gedung_id === g.id && u.status === 'Tersedia').length,
      maint: DATA.unit.filter(u => u.gedung_id === g.id && ['Maintenance', 'Renovasi', 'Kosong'].includes(u.status)).length,
    }));
    C.stacked(document.getElementById('ovBldg'), byB.map(b => b.label), [
      { label: 'Dihuni', data: byB.map(b => b.dihuni) },
      { label: 'Tersedia', data: byB.map(b => b.tersedia) },
      { label: 'Maint/Renov/Kosong', data: byB.map(b => b.maint) },
    ]);

    // Sparklines
    kpis.forEach((k) => {
      const c = document.getElementById(k.spark);
      if (c) C.sparkline(c, Array.from({ length: 10 }, () => Math.random() * 50 + 20), U.palette().slate);
    });

    // Health score donut
    C.donut(document.getElementById('ovFhs'), ['Score', 'Sisa'], [82, 18], { cutout: '78%', legendPos: 'right' });
    // Hide its legend (overrides)
    setTimeout(() => {
      const fhs = Chart.getChart('ovFhs');
      if (fhs) { fhs.options.plugins.legend.display = false; fhs.update(); }
    }, 0);

    // Timeline (operational)
    const tl = document.getElementById('ovTimeline');
    const events = [
      ...DATA.pembayaran.slice(0, 3).map(p => ({ icon: 'ri-bank-card-line', title: `Pembayaran diterima — ${p.metode}`, desc: `${p.no_referensi} · ${U.fmtIDR(p.jumlah)}`, time: p.tanggal, status: 'Lunas' })),
      ...DATA.work_order_maintenance.slice(0, 3).map(w => ({ icon: 'ri-tools-line', title: `Work Order: ${w.deskripsi}`, desc: `${w.vendor_nama} · ${w.unit_kode}`, time: w.tgl_dilaporkan, status: w.status })),
      ...DATA.notifikasi.slice(0, 2).map(n => ({ icon: n.icon, title: n.judul, desc: n.pesan, time: n.waktu, status: n.tingkat })),
    ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 8);
    tl.innerHTML = events.map(e => `
      <div class="timeline-item">
        <div class="ti-meta">${U.fmtDateTime(e.time)} ${U.pill(e.status, e.status)}</div>
        <div class="ti-title"><i class="${e.icon}" style="margin-right:6px;color:var(--text-muted);"></i>${e.title}</div>
        <div class="ti-desc">${e.desc}</div>
      </div>
    `).join('');
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.overview = { render, title: 'Overview' };
})(window);
