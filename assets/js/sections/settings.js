/* Settings ============================================== */
(function (global) {
  'use strict';

  function render(root) {
    const isDark = document.documentElement.dataset.theme === 'dark';
    root.innerHTML = `
      <div class="section-head"><div><h1>Settings &amp; Theme</h1><p>Sesuaikan tampilan dashboard. Perubahan tersimpan di localStorage.</p></div></div>

      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-palette-line"></i>Tampilan</div></div>
          <div class="setting-row">
            <div><div class="sr-title">Tema Gelap</div><div class="sr-sub">Aktifkan dark mode untuk kenyamanan visual.</div></div>
            <div class="switch ${isDark ? 'on' : ''}" id="setTheme"></div>
          </div>
          <div class="setting-row">
            <div><div class="sr-title">Sidebar Compact</div><div class="sr-sub">Sembunyikan label, hanya menampilkan ikon.</div></div>
            <div class="switch ${document.querySelector('.app').classList.contains('collapsed') ? 'on' : ''}" id="setCompact"></div>
          </div>
          <div class="setting-row">
            <div><div class="sr-title">Animasi UI</div><div class="sr-sub">Transisi halus pada drawer & tabs.</div></div>
            <div class="switch on"></div>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title"><i class="ri-information-line"></i>Tentang</div></div>
          <dl class="dl">
            <dt>Produk</dt><dd>CityHouse Graha PMS</dd>
            <dt>Versi</dt><dd>v1.0.0 (mock)</dd>
            <dt>Build</dt><dd class="mono">${new Date().toISOString().slice(0, 10)}</dd>
            <dt>Pengelola</dt><dd>PT Graha Pratama Surakarta</dd>
            <dt>Lisensi</dt><dd>Internal — proof of concept</dd>
          </dl>
          <div class="divider"></div>
          <div class="muted tiny">Dashboard ini bersifat statis (client-side only). Tidak ada backend, API, atau database connection. Semua data adalah mock data.</div>
        </div>
      </div>

      <div class="card mb-16">
        <div class="card-head"><div class="card-title"><i class="ri-database-2-line"></i>Cakupan Data</div></div>
        <div class="grid grid-3" style="gap:8px;">
          ${tableCoverage().map(t => `
            <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:12px;">
              <div class="row" style="justify-content:space-between;"><span class="bold">${t.name}</span><span class="mono">${t.count}</span></div>
              <div class="muted tiny">${t.repr.join(' · ')}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('setTheme').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('theme', next);
      document.getElementById('themeToggle').querySelector('i').className = `ri ${next === 'dark' ? 'ri-moon-line' : 'ri-sun-line'}`;
      document.getElementById('setTheme').classList.toggle('on');
    });
    document.getElementById('setCompact').addEventListener('click', () => {
      document.querySelector('.app').classList.toggle('collapsed');
      document.getElementById('setCompact').classList.toggle('on');
    });
  }

  function tableCoverage() {
    return [
      { name: 'gedung', count: DATA.gedung.length, repr: ['Building Cards', 'Site Map', 'Stack Vis'] },
      { name: 'lantai', count: DATA.lantai.length, repr: ['Stack Vis', 'Tabel', 'Floor Plan'] },
      { name: 'tipe_unit', count: DATA.tipe_unit.length, repr: ['Cards', 'Bar Chart', 'Tabel'] },
      { name: 'unit', count: DATA.unit.length, repr: ['Tabel', 'Drawer', 'Floor Plan'] },
      { name: 'denah_unit', count: DATA.denah_unit.length, repr: ['Tabel', 'Drawer SVG'] },
      { name: 'departemen', count: DATA.departemen.length, repr: ['Org Tree', 'Cards'] },
      { name: 'jabatan', count: DATA.jabatan.length, repr: ['Tabel', 'Bar Chart'] },
      { name: 'karyawan', count: DATA.karyawan.length, repr: ['Tabel', 'Profile Drawer'] },
      { name: 'penghuni', count: DATA.penghuni.length, repr: ['Cards', 'Tabel', 'Drawer'] },
      { name: 'penghuni_tetap', count: DATA.penghuni_tetap.length, repr: ['Tabel'] },
      { name: 'penghuni_sementara', count: DATA.penghuni_sementara.length, repr: ['Tabel'] },
      { name: 'pengunjung', count: DATA.pengunjung.length, repr: ['Tabel', 'Timeline', 'Donut'] },
      { name: 'kontrak_sewa', count: DATA.kontrak_sewa.length, repr: ['Tabel', 'KPI'] },
      { name: 'tagihan', count: DATA.tagihan.length, repr: ['Tabel', 'Charts'] },
      { name: 'tagihan_sewa', count: DATA.tagihan_sewa.length, repr: ['Drawer'] },
      { name: 'tagihan_ipl', count: DATA.tagihan_ipl.length, repr: ['Drawer'] },
      { name: 'tagihan_listrik', count: DATA.tagihan_listrik.length, repr: ['Drawer', 'Tabel'] },
      { name: 'tagihan_air', count: DATA.tagihan_air.length, repr: ['Drawer', 'Tabel'] },
      { name: 'pembayaran', count: DATA.pembayaran.length, repr: ['Tabel', 'Donut Chart'] },
      { name: 'trafo_listrik', count: DATA.trafo_listrik.length, repr: ['Cards', 'Meters'] },
      { name: 'meteran_listrik', count: DATA.meteran_listrik.length, repr: ['Tabel'] },
      { name: 'log_pemakaian_listrik', count: DATA.log_pemakaian_listrik.length, repr: ['Trend', 'Heatmap'] },
      { name: 'sumber_air', count: DATA.sumber_air.length, repr: ['Cards'] },
      { name: 'meteran_air', count: DATA.meteran_air.length, repr: ['Tabel'] },
      { name: 'log_pemakaian_air', count: DATA.log_pemakaian_air.length, repr: ['Trend Chart'] },
      { name: 'sensor_suhu', count: DATA.sensor_suhu.length, repr: ['Cards'] },
      { name: 'log_suhu', count: DATA.log_suhu.length, repr: ['Multi-line Chart', 'Tabel'] },
      { name: 'fasilitas', count: DATA.fasilitas.length, repr: ['Cards', 'Tabel'] },
      { name: 'lift', count: DATA.lift.length, repr: ['Cards', 'KPI'] },
      { name: 'log_status_lift', count: DATA.log_status_lift.length, repr: ['Tabel', 'Bar Chart'] },
      { name: 'status_fasilitas', count: DATA.status_fasilitas.length, repr: ['Timeline', 'Tabel'] },
      { name: 'jadwal_housekeeping', count: DATA.jadwal_housekeeping.length, repr: ['Tabel', 'Donut'] },
      { name: 'laporan_housekeeping', count: DATA.laporan_housekeeping.length, repr: ['Photo Cards'] },
      { name: 'vendor', count: DATA.vendor.length, repr: ['Cards', 'Drawer'] },
      { name: 'work_order_maintenance', count: DATA.work_order_maintenance.length, repr: ['Tabel', 'Pipeline'] },
      { name: 'penalty_kerusakan', count: DATA.penalty_kerusakan.length, repr: ['Tabel', 'Donut'] },
      { name: 'aset_properti', count: DATA.aset_properti.length, repr: ['Tabel', 'Drawer'] },
      { name: 'parkir', count: DATA.parkir.length, repr: ['Grid Layout', 'Tabel'] },
      { name: 'log_parkir', count: DATA.log_parkir.length, repr: ['Tabel'] },
      { name: 'notifikasi', count: DATA.notifikasi.length, repr: ['Center', 'Charts'] },
    ];
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.settings = { render, title: 'Settings & Theme' };
})(window);
