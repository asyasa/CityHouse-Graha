/* Building & Units ============================================== */
(function (global) {
  'use strict';

  function render(root, hash) {
    root.innerHTML = `
      <div class="section-head">
        <div><h1>Building &amp; Units</h1><p>Struktur properti — gedung, lantai, tipe unit, unit, dan denah unit.</p></div>
        <div class="actions"><button class="btn"><i class="ri-add-line"></i> Tambah Unit</button></div>
      </div>

      <div class="tabs" id="bldgTabs">
        <div class="tab active" data-tab="gedung">Gedung</div>
        <div class="tab" data-tab="lantai">Lantai</div>
        <div class="tab" data-tab="tipe">Tipe Unit</div>
        <div class="tab" data-tab="unit">Unit</div>
        <div class="tab" data-tab="denah">Denah Unit</div>
      </div>
      <div id="bldgPanel"></div>
    `;
    bindTabs(hash || 'gedung');
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#bldgTabs .tab');
    const panel = document.getElementById('bldgPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      C.destroyAll();
      ({ gedung, lantai, tipe, unit, denah })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  /* --------- Gedung --------- */
  function gedung(panel) {
    const cards = DATA.gedung.map(g => {
      const totalUnit = DATA.unit.filter(u => u.gedung_id === g.id).length;
      const dihuni = DATA.unit.filter(u => u.gedung_id === g.id && u.status === 'Dihuni').length;
      const occ = ((dihuni / totalUnit) * 100).toFixed(0);
      return `
        <div class="building-card" data-id="${g.id}">
          <div class="img"><img src="${g.foto}" alt=""/></div>
          <div class="body">
            <div class="row" style="justify-content:space-between;">
              <h3>${g.nama}</h3>
              ${U.pill(g.status, g.status)}
            </div>
            <div class="sub"><i class="ri-map-pin-2-line"></i> ${g.alamat}</div>
            <div class="stats">
              <div><strong>${g.jumlah_lantai}</strong> Lantai</div>
              <div><strong>${totalUnit}</strong> Unit</div>
              <div><strong>${occ}%</strong> Hunian</div>
              <div><strong>${g.luas_total_m2.toLocaleString('id-ID')}</strong> m²</div>
            </div>
          </div>
        </div>`;
    }).join('');
    panel.innerHTML = `<div class="grid grid-3">${cards}</div>
      <div class="card mt-16">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Gedung</div></div>
        <div id="gedungTable"></div>
      </div>`;
    panel.querySelectorAll('.building-card').forEach(c => {
      c.addEventListener('click', () => {
        const g = DATA.gedung.find(x => x.id === c.dataset.id);
        const lantaiList = DATA.lantai.filter(l => l.gedung_id === g.id);
        const html = `
          <img src="${g.foto}" alt="" style="width:100%;height:160px;object-fit:cover;border-radius:10px;margin-bottom:12px;border:1px solid var(--border);"/>
          <h3 style="margin:0 0 4px;font-size:18px;font-weight:700;">${g.nama}</h3>
          <div class="muted mb-12">${g.alamat}</div>
          <dl class="dl">
            <dt>ID</dt><dd class="mono">${g.id}</dd>
            <dt>Tipe</dt><dd>${g.tipe}</dd>
            <dt>Pengelola</dt><dd>${g.pengelola}</dd>
            <dt>Tahun</dt><dd>${g.tahun_dibangun}</dd>
            <dt>Luas Total</dt><dd>${g.luas_total_m2.toLocaleString('id-ID')} m²</dd>
            <dt>Jumlah Lantai</dt><dd>${g.jumlah_lantai}</dd>
            <dt>Status</dt><dd>${U.pill(g.status, g.status)}</dd>
          </dl>
          <div class="divider"></div>
          <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Lantai</h4>
          <div class="grid grid-2" style="gap:6px;">
            ${lantaiList.map(l => `<div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:12px;">
              <div class="bold">${l.nama}</div>
              <div class="muted tiny">${l.peruntukan} · ${l.jumlah_unit} unit · ${l.luas_m2} m²</div>
            </div>`).join('')}
          </div>`;
        U.drawer.open('Detail Gedung', html);
      });
    });

    T.build(document.getElementById('gedungTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama' },
        { key: 'tipe', label: 'Tipe' },
        { key: 'jumlah_lantai', label: 'Lantai', align: 'right' },
        { key: 'luas_total_m2', label: 'Luas (m²)', align: 'right', render: r => r.luas_total_m2.toLocaleString('id-ID') },
        { key: 'tahun_dibangun', label: 'Dibangun', align: 'right' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status, r.status) },
      ],
      data: DATA.gedung,
      pageSize: 5,
      searchKeys: ['nama', 'alamat'],
    });
  }

  /* --------- Lantai --------- */
  function lantai(panel) {
    panel.innerHTML = `
      <div class="grid grid-3 mb-16">
        ${DATA.gedung.map(g => `
          <div class="card">
            <div class="card-head"><div class="card-title"><i class="ri-stack-line"></i>${g.nama.split('—').pop().trim()}</div><span class="card-sub">${g.jumlah_lantai} lantai</span></div>
            <div class="stack" id="stack-${g.id}"></div>
          </div>`).join('')}
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Lantai</div></div>
        <div id="lantaiTable"></div>
      </div>`;
    DATA.gedung.forEach(g => {
      const wrap = document.getElementById(`stack-${g.id}`);
      const lts = DATA.lantai.filter(l => l.gedung_id === g.id).sort((a, b) => b.nomor - a.nomor);
      wrap.innerHTML = lts.map(l => {
        const units = DATA.unit.filter(u => u.lantai_id === l.id);
        const cells = units.map(u => `<span class="stack-cell ${u.status.toLowerCase()}" data-tip="${u.kode} · ${u.status} · ${u.tipe_unit_nama}"></span>`).join('');
        const dihuni = units.filter(u => u.status === 'Dihuni').length;
        return `<div class="stack-row" data-id="${l.id}"><div class="stack-label">L${l.nomor}</div><div class="stack-bar">${cells}</div><div class="muted tiny right">${dihuni}/${units.length}</div></div>`;
      }).join('');
    });

    T.build(document.getElementById('lantaiTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'gedung_id', label: 'Gedung', render: r => DATA.gedung.find(g => g.id === r.gedung_id)?.nama.split('—').pop().trim() },
        { key: 'nama', label: 'Nama' },
        { key: 'nomor', label: 'No.', align: 'right' },
        { key: 'jumlah_unit', label: 'Unit', align: 'right' },
        { key: 'luas_m2', label: 'Luas (m²)', align: 'right' },
        { key: 'peruntukan', label: 'Peruntukan' },
      ],
      data: DATA.lantai,
      pageSize: 8,
      searchKeys: ['nama', 'peruntukan'],
      filters: [{ key: 'gedung_id', label: 'Gedung', options: DATA.gedung.map(g => g.id) }],
    });
  }

  /* --------- Tipe Unit --------- */
  function tipe(panel) {
    panel.innerHTML = `
      <div class="grid grid-3 mb-16">
        ${DATA.tipe_unit.map(t => {
          const count = DATA.unit.filter(u => u.tipe_unit_id === t.id).length;
          return `
            <div class="card">
              <div class="row" style="gap:10px;">
                <i class="ri-layout-2-line" style="font-size:24px;color:var(--c-slate);"></i>
                <div class="flex-1">
                  <div class="bold">${t.nama}</div>
                  <div class="muted tiny">${t.luas_m2} m² · ${t.kapasitas} orang</div>
                </div>
                <div class="bold" style="font-size:18px;">${count}</div>
              </div>
              <div class="divider"></div>
              <div class="muted tiny">${t.fitur}</div>
              <div class="row mt-8" style="justify-content:space-between;">
                <div><span class="muted tiny">Sewa</span><div class="bold">${U.fmtIDR(t.harga_sewa)}</div></div>
                <div><span class="muted tiny">IPL</span><div class="bold">${U.fmtIDR(t.harga_ipl)}</div></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Tipe Unit</div></div>
        <div id="tipeTable"></div>
      </div>`;

    T.build(document.getElementById('tipeTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama' },
        { key: 'luas_m2', label: 'Luas', align: 'right' },
        { key: 'kapasitas', label: 'Kapasitas', align: 'right' },
        { key: 'harga_sewa', label: 'Sewa/bln', align: 'right', render: r => U.fmtIDR(r.harga_sewa) },
        { key: 'harga_ipl', label: 'IPL', align: 'right', render: r => U.fmtIDR(r.harga_ipl) },
        { key: 'fitur', label: 'Fitur' },
      ],
      data: DATA.tipe_unit,
      pageSize: 8,
      searchKeys: ['nama', 'fitur'],
    });
  }

  /* --------- Unit --------- */
  function unit(panel) {
    panel.innerHTML = `
      <div class="grid grid-4 mb-16">
        ${[
          { l: 'Total Unit', v: DATA.unit.length, i: 'ri-building-2-line' },
          { l: 'Dihuni', v: DATA.unit.filter(u => u.status === 'Dihuni').length, i: 'ri-home-heart-line' },
          { l: 'Tersedia', v: DATA.unit.filter(u => u.status === 'Tersedia').length, i: 'ri-home-line' },
          { l: 'Maintenance/Renovasi', v: DATA.unit.filter(u => ['Maintenance', 'Renovasi'].includes(u.status)).length, i: 'ri-tools-line' },
        ].map(k => `<div class="kpi"><div class="kpi-head"><span>${k.l}</span><i class="ri ${k.i}"></i></div><div class="kpi-value">${k.v}</div></div>`).join('')}
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Unit</div></div>
        <div id="unitTable"></div>
      </div>`;

    T.build(document.getElementById('unitTable'), {
      columns: [
        { key: 'kode', label: 'Kode', render: r => `<span class="mono">${r.kode}</span>` },
        { key: 'gedung_id', label: 'Gedung' },
        { key: 'tipe_unit_nama', label: 'Tipe' },
        { key: 'luas_m2', label: 'Luas (m²)', align: 'right' },
        { key: 'view', label: 'View' },
        { key: 'kondisi', label: 'Kondisi' },
        { key: 'status', label: 'Status', render: r => U.pill(r.status, r.status) },
      ],
      data: DATA.unit,
      pageSize: 12,
      searchKeys: ['kode', 'tipe_unit_nama'],
      filters: [
        { key: 'gedung_id', label: 'Gedung', options: DATA.gedung.map(g => g.id) },
        { key: 'status', label: 'Status' },
        { key: 'tipe_unit_id', label: 'Tipe' },
      ],
      rowAction: (r) => D.unitDrawer(r),
    });
  }

  /* --------- Denah Unit --------- */
  function denah(panel) {
    panel.innerHTML = `
      <div class="card mb-16">
        <div class="card-head"><div class="card-title"><i class="ri-information-line"></i>Tentang Denah Unit</div></div>
        <p class="muted">Setiap unit memiliki versi denah arsitektur sebagai referensi layout. Klik baris untuk menampilkan visual denah pada drawer.</p>
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Versi Denah Unit</div></div>
        <div id="denahTable"></div>
      </div>`;
    T.build(document.getElementById('denahTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'unit_id', label: 'Unit', render: r => DATA.unit.find(u => u.id === r.unit_id)?.kode || r.unit_id },
        { key: 'layout', label: 'Layout' },
        { key: 'versi', label: 'Versi' },
        { key: 'last_update', label: 'Update', render: r => U.fmtDate(r.last_update) },
        { key: 'catatan', label: 'Catatan' },
      ],
      data: DATA.denah_unit,
      pageSize: 12,
      searchKeys: ['unit_id', 'layout'],
      filters: [{ key: 'layout', label: 'Layout' }, { key: 'versi', label: 'Versi' }],
      rowAction: (r) => {
        const u = DATA.unit.find(x => x.id === r.unit_id);
        if (!u) return;
        const html = `
          <h3 style="margin:0 0 8px;font-size:16px;font-weight:700;">Denah ${u.kode}</h3>
          <div class="muted mb-12">${r.layout} · ${r.versi}</div>
          <svg viewBox="0 0 320 220" style="width:100%;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;">
            <rect x="10" y="10" width="300" height="200" fill="none" stroke="var(--border-strong)" stroke-width="2"/>
            <rect x="20" y="20" width="140" height="120" fill="var(--c-ash)" opacity="0.4"/>
            <text x="90" y="80" text-anchor="middle" font-size="11" fill="var(--text)">Living</text>
            <rect x="170" y="20" width="80" height="60" fill="var(--c-pale)" opacity="0.5"/>
            <text x="210" y="55" text-anchor="middle" font-size="10" fill="var(--text)">Kamar 1</text>
            <rect x="260" y="20" width="50" height="60" fill="var(--c-slate)" opacity="0.4"/>
            <text x="285" y="55" text-anchor="middle" font-size="10" fill="var(--text)">Bath</text>
            <rect x="170" y="90" width="140" height="60" fill="var(--c-pale)" opacity="0.5"/>
            <text x="240" y="125" text-anchor="middle" font-size="10" fill="var(--text)">Kamar 2</text>
            <rect x="20" y="150" width="290" height="50" fill="var(--c-ash)" opacity="0.3"/>
            <text x="165" y="180" text-anchor="middle" font-size="11" fill="var(--text)">Dapur · Balkon</text>
          </svg>
          <div class="divider"></div>
          ${`<dl class="dl"><dt>Unit</dt><dd>${u.kode}</dd><dt>Tipe</dt><dd>${u.tipe_unit_nama}</dd><dt>Luas</dt><dd>${u.luas_m2} m²</dd><dt>Catatan</dt><dd>${r.catatan}</dd></dl>`}
        `;
        U.drawer.open('Denah Unit', html);
      },
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.building = { render, title: 'Building & Units' };
})(window);
