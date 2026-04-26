/* Staff & Organization ===================================== */
(function (global) {
  'use strict';

  function render(root, hash) {
    root.innerHTML = `
      <div class="section-head"><div><h1>Staff &amp; Organization</h1><p>Struktur organisasi: departemen, jabatan, dan direktori karyawan.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Departemen</span><i class="ri ri-organization-chart"></i></div><div class="kpi-value">${DATA.departemen.length}</div><div class="kpi-sub muted">unit kerja</div></div>
        <div class="kpi"><div class="kpi-head"><span>Jabatan</span><i class="ri ri-vip-crown-2-line"></i></div><div class="kpi-value">${DATA.jabatan.length}</div><div class="kpi-sub muted">struktur jenjang</div></div>
        <div class="kpi"><div class="kpi-head"><span>Karyawan</span><i class="ri ri-team-line"></i></div><div class="kpi-value">${DATA.karyawan.length}</div><div class="kpi-sub muted">${DATA.karyawan.filter(k => k.status === 'Aktif').length} aktif</div></div>
        <div class="kpi"><div class="kpi-head"><span>Sedang Cuti</span><i class="ri ri-pause-circle-line"></i></div><div class="kpi-value">${DATA.karyawan.filter(k => k.status === 'Cuti').length}</div><div class="kpi-sub muted">total saat ini</div></div>
      </div>

      <div class="card mb-16">
        <div class="card-head"><div class="card-title"><i class="ri-organization-chart"></i>Struktur Organisasi</div></div>
        <div class="org-tree">
          <div class="org-card" style="background:var(--c-coffee);color:var(--c-alabaster);min-width:200px;text-align:center;">
            <div class="oc-title">Property Manager</div>
            <div class="oc-sub" style="color:var(--c-ash);">${DATA.karyawan.find(k => k.jabatan_id === 'JB-01')?.nama || 'Bayu Adyatma'}</div>
          </div>
          <div class="lvl">
            ${DATA.departemen.map(d => {
              const head = DATA.karyawan.find(k => k.id === d.kepala);
              return `
                <div class="org-card">
                  <div class="oc-title">${d.nama}</div>
                  <div class="oc-sub">${head?.nama || '—'}</div>
                  <div class="muted tiny mt-8">${DATA.karyawan.filter(k => k.departemen_id === d.id).length} karyawan</div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="tabs" id="staffTabs">
        <div class="tab active" data-tab="karyawan">Karyawan</div>
        <div class="tab" data-tab="jabatan">Jabatan</div>
        <div class="tab" data-tab="departemen">Departemen</div>
      </div>
      <div id="staffPanel"></div>
    `;
    bindTabs(hash || 'karyawan');
  }

  function bindTabs(initial) {
    const tabs = document.querySelectorAll('#staffTabs .tab');
    const panel = document.getElementById('staffPanel');
    function activate(name) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
      C.destroyAll();
      ({ karyawan, jabatan, departemen })[name](panel);
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    activate(initial);
  }

  function karyawan(panel) {
    panel.innerHTML = `<div class="card"><div class="card-head"><div class="card-title"><i class="ri-team-line"></i>Direktori Karyawan</div></div><div id="kTable"></div></div>`;
    T.build(document.getElementById('kTable'), {
      columns: [
        { key: 'avatar', label: '', sortable: false, render: r => `<div class="avatar"><img src="${r.foto}"/></div>` },
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama' },
        { key: 'jabatan_nama', label: 'Jabatan' },
        { key: 'departemen_id', label: 'Departemen', render: r => DATA.departemen.find(d => d.id === r.departemen_id)?.nama },
        { key: 'shift', label: 'Shift' },
        { key: 'tgl_masuk', label: 'Bergabung', render: r => U.fmtDate(r.tgl_masuk) },
        { key: 'status', label: 'Status', render: r => U.pill(r.status === 'Aktif' ? 'aktif' : 'menunggu', r.status) },
      ],
      data: DATA.karyawan, pageSize: 12,
      searchKeys: ['nama', 'jabatan_nama'],
      filters: [{ key: 'departemen_id', label: 'Departemen' }, { key: 'shift', label: 'Shift' }, { key: 'status', label: 'Status' }],
      rowAction: (r) => U.drawer.open('Profil Karyawan', `
        <div class="row gap-12 mb-12">
          <img src="${r.foto}" style="width:72px;height:72px;border-radius:50%;border:2px solid var(--border);"/>
          <div class="flex-1"><h3 style="margin:0 0 2px;font-size:18px;">${r.nama}</h3><div class="muted">${r.jabatan_nama}</div></div>
        </div>
        <dl class="dl">
          <dt>ID</dt><dd class="mono">${r.id}</dd>
          <dt>Departemen</dt><dd>${DATA.departemen.find(d => d.id === r.departemen_id)?.nama}</dd>
          <dt>Email</dt><dd>${r.email}</dd>
          <dt>Telepon</dt><dd>${r.telepon}</dd>
          <dt>Tgl Masuk</dt><dd>${U.fmtDate(r.tgl_masuk)}</dd>
          <dt>Shift</dt><dd>${r.shift}</dd>
          <dt>Status</dt><dd>${U.pill(r.status === 'Aktif' ? 'aktif' : 'menunggu', r.status)}</dd>
        </dl>
      `),
    });
  }

  function jabatan(panel) {
    panel.innerHTML = `<div class="card"><div class="card-head"><div class="card-title"><i class="ri-vip-crown-2-line"></i>Jabatan</div></div><div id="jTable"></div></div>`;
    T.build(document.getElementById('jTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama Jabatan' },
        { key: 'departemen_id', label: 'Departemen', render: r => DATA.departemen.find(d => d.id === r.departemen_id)?.nama },
        { key: 'level', label: 'Level', align: 'right' },
        { key: 'count', label: 'Jumlah', align: 'right', render: r => DATA.karyawan.filter(k => k.jabatan_id === r.id).length, sortable: false },
      ],
      data: DATA.jabatan, pageSize: 10,
      searchKeys: ['nama'],
      filters: [{ key: 'departemen_id', label: 'Departemen' }],
    });
  }

  function departemen(panel) {
    panel.innerHTML = `<div class="grid grid-3">${DATA.departemen.map(d => {
      const head = DATA.karyawan.find(k => k.id === d.kepala);
      const list = DATA.karyawan.filter(k => k.departemen_id === d.id).slice(0, 5);
      return `
        <div class="card">
          <div class="row" style="justify-content:space-between;">
            <div><div class="bold">${d.nama}</div><div class="muted tiny">${d.deskripsi}</div></div>
          </div>
          <div class="divider"></div>
          ${head ? `
            <div class="person-card" style="border:0;padding:0;">
              <img src="${head.foto}"/>
              <div><div class="pc-name">${head.nama}</div><div class="pc-sub">Kepala Departemen</div></div>
            </div>` : ''}
          <div class="divider"></div>
          <div class="muted tiny mb-8">${DATA.karyawan.filter(k => k.departemen_id === d.id).length} anggota</div>
          <div class="avatar-group">
            ${list.map(k => `<img src="${k.foto}" data-tip="${k.nama} · ${k.jabatan_nama}"/>`).join('')}
          </div>
        </div>`;
    }).join('')}</div>`;
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.staff = { render, title: 'Staff & Organization' };
})(window);
