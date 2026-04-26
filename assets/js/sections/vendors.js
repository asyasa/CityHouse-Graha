/* Vendors ============================================== */
(function (global) {
  'use strict';

  function render(root) {
    root.innerHTML = `
      <div class="section-head"><div><h1>Vendors</h1><p>Mitra layanan & SLA. Kategori, performa, dan riwayat work order.</p></div></div>

      <div class="grid grid-4 mb-16">
        <div class="kpi"><div class="kpi-head"><span>Total Vendor</span><i class="ri ri-store-2-line"></i></div><div class="kpi-value">${DATA.vendor.length}</div><div class="kpi-sub muted">${DATA.vendor.filter(v => v.kontrak_aktif).length} kontrak aktif</div></div>
        <div class="kpi"><div class="kpi-head"><span>Rating Rata²</span><i class="ri ri-star-line"></i></div><div class="kpi-value">${(U.sumBy(DATA.vendor, 'rating') / DATA.vendor.length).toFixed(2)}</div><div class="kpi-sub muted">dari skala 5</div></div>
        <div class="kpi"><div class="kpi-head"><span>SLA Rata²</span><i class="ri ri-time-line"></i></div><div class="kpi-value">${(U.sumBy(DATA.vendor, 'sla_jam') / DATA.vendor.length).toFixed(0)} jam</div><div class="kpi-sub muted">target resolusi</div></div>
        <div class="kpi"><div class="kpi-head"><span>WO Aktif</span><i class="ri ri-tools-line"></i></div><div class="kpi-value">${DATA.work_order_maintenance.filter(w => w.status !== 'Selesai').length}</div><div class="kpi-sub muted">untuk semua vendor</div></div>
      </div>

      <div class="grid grid-3 mb-16">
        ${DATA.vendor.map(v => {
          const woCount = DATA.work_order_maintenance.filter(w => w.vendor_id === v.id).length;
          return `
            <div class="card vendor-card" data-id="${v.id}" style="cursor:pointer;">
              <div class="row gap-12">
                <img src="${v.foto}" style="width:56px;height:56px;border-radius:10px;object-fit:cover;border:1px solid var(--border);"/>
                <div class="flex-1">
                  <div class="bold">${v.nama}</div>
                  <div class="muted tiny">${v.kategori}</div>
                  <div class="row gap-4 mt-8">
                    ${v.kontrak_aktif ? U.pill('aktif', 'Aktif') : U.pill('neutral', 'Tidak Aktif')}
                    <span class="pill neutral"><span class="dot"></span><i class="ri-star-fill" style="color:var(--warn);font-size:10px;"></i> ${v.rating}</span>
                  </div>
                </div>
              </div>
              <div class="divider"></div>
              <div class="row" style="justify-content:space-between;font-size:12px;">
                <div><span class="muted tiny">SLA</span><div class="bold">${v.sla_jam} jam</div></div>
                <div><span class="muted tiny">WO Total</span><div class="bold">${woCount}</div></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card"><div class="card-head"><div class="card-title"><i class="ri-table-line"></i>Daftar Vendor</div></div><div id="vendorTable"></div></div>
    `;

    document.querySelectorAll('.vendor-card').forEach(c => c.addEventListener('click', () => {
      const v = DATA.vendor.find(x => x.id === c.dataset.id);
      D.vendorDrawer(v);
    }));

    T.build(document.getElementById('vendorTable'), {
      columns: [
        { key: 'id', label: 'ID', render: r => `<span class="mono">${r.id}</span>` },
        { key: 'nama', label: 'Nama' },
        { key: 'kategori', label: 'Kategori' },
        { key: 'kontak', label: 'Kontak' },
        { key: 'telepon', label: 'Telepon' },
        { key: 'rating', label: 'Rating', align: 'right' },
        { key: 'sla_jam', label: 'SLA (jam)', align: 'right' },
        { key: 'kontrak_aktif', label: 'Status', render: r => U.pill(r.kontrak_aktif ? 'aktif' : 'neutral', r.kontrak_aktif ? 'Aktif' : 'Tidak Aktif') },
      ],
      data: DATA.vendor, pageSize: 10,
      searchKeys: ['nama', 'kategori', 'kontak'],
      filters: [{ key: 'kategori', label: 'Kategori' }],
      rowAction: (r) => D.vendorDrawer(r),
    });
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.vendors = { render, title: 'Vendors' };
})(window);
