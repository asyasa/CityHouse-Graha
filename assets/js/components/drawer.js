/* ============================================================
 * Domain-specific drawer renderers (unit, penghuni, etc.)
 * ============================================================ */
(function (global) {
  'use strict';

  const dl = (rows) => `<dl class="dl">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v == null ? '-' : v}</dd>`).join('')}</dl>`;

  function unitDrawer(unit) {
    const lt = DATA.lantai.find(l => l.id === unit.lantai_id);
    const g = DATA.gedung.find(x => x.id === unit.gedung_id);
    const tu = DATA.tipe_unit.find(t => t.id === unit.tipe_unit_id);
    const denah = DATA.denah_unit.find(d => d.unit_id === unit.id);
    const penghuni = DATA.penghuni.filter(p => p.unit_id === unit.id);
    const kontrak = DATA.kontrak_sewa.filter(k => k.unit_id === unit.id);
    const tagihan = DATA.tagihan.filter(t => t.unit_id === unit.id).slice(0, 6);
    const aset = DATA.aset_properti.filter(a => a.unit_id === unit.id);

    const html = `
      <img src="${unit.foto}" alt="" style="width:100%;height:160px;object-fit:cover;border-radius:10px;margin-bottom:12px;border:1px solid var(--border);"/>
      <div class="row gap-8 mb-12">
        ${U.pill(unit.status, unit.status)}
        <span class="pill neutral"><span class="dot"></span>${unit.tipe_unit_nama}</span>
        <span class="pill info"><span class="dot"></span>View: ${unit.view}</span>
      </div>
      <h3 style="margin:0 0 4px;font-size:18px;font-weight:700;">Unit ${unit.kode}</h3>
      <div class="muted mb-12" style="font-size:13px;">${g?.nama || ''} · ${lt?.nama || ''} · ${unit.luas_m2} m²</div>
      ${dl([
        ['ID Unit', `<span class="mono">${unit.id}</span>`],
        ['Tipe Unit', `${tu?.nama || ''} · ${tu?.fitur || ''}`],
        ['Kapasitas', `${tu?.kapasitas || '-'} orang`],
        ['Harga Sewa', U.fmtIDR(tu?.harga_sewa)],
        ['IPL', U.fmtIDR(tu?.harga_ipl)],
        ['Kondisi', unit.kondisi],
        ['Lantai', lt?.nama],
        ['Gedung', g?.nama],
        ['Denah', denah ? `${denah.layout} · ${denah.versi}` : '-'],
      ])}

      ${penghuni.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Penghuni Saat Ini</h4>
        ${penghuni.map(p => `
          <div class="person-card mb-8">
            <img src="${p.foto}" alt=""/>
            <div>
              <div class="pc-name">${p.nama}</div>
              <div class="pc-sub">${p.tipe} · ${p.pekerjaan}</div>
            </div>
            <div class="pc-meta">${U.pill(p.status, p.status)}</div>
          </div>
        `).join('')}
      ` : ''}

      ${kontrak.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Kontrak Sewa</h4>
        ${kontrak.map(k => `
          <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:8px;">
            <div class="row" style="justify-content:space-between;">
              <div><strong>${k.id}</strong> <span class="muted tiny">· ${k.durasi_bulan} bln</span></div>
              ${U.pill(k.status, k.status)}
            </div>
            <div class="muted tiny mt-8">${U.fmtDate(k.mulai)} → ${U.fmtDate(k.akhir)} · ${U.fmtIDR(k.harga_sewa_bulanan)}/bln</div>
          </div>
        `).join('')}
      ` : ''}

      ${tagihan.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Tagihan Terbaru</h4>
        <table class="data" style="font-size:12px;">
          <thead><tr><th>Periode</th><th>Jenis</th><th class="right">Total</th><th>Status</th></tr></thead>
          <tbody>${tagihan.map(t => `<tr><td>${t.periode}</td><td>${t.jenis}</td><td class="right num">${U.fmtIDRShort(t.total)}</td><td>${U.pill(t.status, t.status)}</td></tr>`).join('')}</tbody>
        </table>
      ` : ''}

      ${aset.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Aset Properti (${aset.length})</h4>
        <div class="grid grid-2" style="gap:8px;">
          ${aset.map(a => `
            <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:12px;">
              <div class="bold">${a.nama}</div>
              <div class="muted tiny">${a.merek} · ${a.kondisi}</div>
              <div class="tiny mt-8">${U.fmtIDR(a.nilai_buku)}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
    U.drawer.open(`Detail Unit ${unit.kode}`, html);
  }

  function penghuniDrawer(p) {
    const u = DATA.unit.find(x => x.id === p.unit_id);
    const k = DATA.kontrak_sewa.find(x => x.penghuni_id === p.id);
    const tagihan = DATA.tagihan.filter(t => t.penghuni_id === p.id).slice(0, 8);
    const visits = DATA.pengunjung.filter(v => v.host_penghuni_id === p.id);
    const penalty = DATA.penalty_kerusakan.filter(x => x.penghuni_id === p.id);
    const tetap = DATA.penghuni_tetap.find(x => x.penghuni_id === p.id);
    const sementara = DATA.penghuni_sementara.find(x => x.penghuni_id === p.id);

    const html = `
      <div class="row gap-12 mb-12">
        <img src="${p.foto}" alt="" style="width:72px;height:72px;border-radius:50%;border:2px solid var(--border);"/>
        <div class="flex-1">
          <h3 style="margin:0 0 2px;font-size:18px;font-weight:700;">${p.nama}</h3>
          <div class="muted" style="font-size:13px;">${p.pekerjaan} · ${p.kota_asal}</div>
          <div class="row gap-8 mt-8">
            ${U.pill(p.tipe, p.tipe)}
            ${U.pill(p.status, p.status)}
            <span class="pill neutral"><span class="dot"></span>Unit ${p.unit_kode || '-'}</span>
          </div>
        </div>
      </div>
      ${dl([
        ['ID Penghuni', `<span class="mono">${p.id}</span>`],
        ['No. Identitas', `<span class="mono">${p.ktp}</span>`],
        ['Telepon', p.telepon],
        ['Email', p.email],
        ['Tgl Lahir', U.fmtDate(p.tgl_lahir)],
        ['Tipe', p.tipe],
        ['Unit', p.unit_kode || '-'],
      ])}
      ${tetap ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Penghuni Tetap</h4>
        ${dl([['Mulai Huni', U.fmtDate(tetap.tgl_mulai_huni)], ['Anggota Keluarga', tetap.keluarga_count + ' orang'], ['Status Pemilik', tetap.pemilik]])}
      ` : ''}
      ${sementara ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Penghuni Sementara</h4>
        ${dl([['Mulai', U.fmtDate(sementara.tgl_mulai)], ['Selesai', U.fmtDate(sementara.tgl_selesai)], ['Durasi', sementara.durasi_hari + ' hari'], ['Tujuan', sementara.tujuan]])}
      ` : ''}
      ${k ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Kontrak</h4>
        ${dl([['No. Kontrak', `<span class="mono">${k.id}</span>`], ['Periode', `${U.fmtDate(k.mulai)} → ${U.fmtDate(k.akhir)}`], ['Sewa', U.fmtIDR(k.harga_sewa_bulanan) + ' /bln'], ['Deposit', U.fmtIDR(k.deposit)], ['Status', U.pill(k.status, k.status)]])}
      ` : ''}
      ${tagihan.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Tagihan</h4>
        <table class="data" style="font-size:12px;">
          <thead><tr><th>Periode</th><th>Jenis</th><th class="right">Total</th><th>Status</th></tr></thead>
          <tbody>${tagihan.map(t => `<tr><td>${t.periode}</td><td>${t.jenis}</td><td class="right num">${U.fmtIDRShort(t.total)}</td><td>${U.pill(t.status, t.status)}</td></tr>`).join('')}</tbody>
        </table>
      ` : ''}
      ${visits.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Pengunjung Terkait (${visits.length})</h4>
        ${visits.slice(0, 5).map(v => `<div class="list-row"><i class="ri-user-3-line"></i><div><div class="lr-title">${v.nama}</div><div class="lr-sub">${v.tujuan}</div></div><div class="lr-meta">${U.fmtDateTime(v.jam_masuk)}</div></div>`).join('')}
      ` : ''}
      ${penalty.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Penalti Kerusakan</h4>
        ${penalty.map(p => `<div class="list-row"><i class="ri-error-warning-line"></i><div><div class="lr-title">${p.deskripsi}</div><div class="lr-sub">${U.fmtDate(p.tgl_kejadian)} · ${U.fmtIDR(p.denda)}</div></div>${U.pill(p.status, p.status)}</div>`).join('')}
      ` : ''}
    `;
    U.drawer.open(`Profil Penghuni`, html);
  }

  function vendorDrawer(v) {
    const wo = DATA.work_order_maintenance.filter(w => w.vendor_id === v.id);
    const html = `
      <div class="row gap-12 mb-12">
        <img src="${v.foto}" alt="" style="width:72px;height:72px;border-radius:10px;object-fit:cover;border:1px solid var(--border);"/>
        <div class="flex-1">
          <h3 style="margin:0 0 2px;font-size:18px;font-weight:700;">${v.nama}</h3>
          <div class="muted" style="font-size:13px;">${v.kategori}</div>
          <div class="row gap-8 mt-8">
            ${U.pill(v.kontrak_aktif ? 'Aktif' : 'Tidak Aktif', v.kontrak_aktif ? 'Kontrak Aktif' : 'Kontrak Tidak Aktif')}
            <span class="pill neutral"><span class="dot"></span>Rating ${v.rating}/5</span>
            <span class="pill info"><span class="dot"></span>SLA ${v.sla_jam} jam</span>
          </div>
        </div>
      </div>
      ${dl([['ID Vendor', `<span class="mono">${v.id}</span>`], ['Kontak', v.kontak], ['Telepon', v.telepon], ['Email', v.email]])}
      ${wo.length ? `
        <div class="divider"></div>
        <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Work Order Riwayat (${wo.length})</h4>
        <table class="data" style="font-size:12px;">
          <thead><tr><th>ID</th><th>Deskripsi</th><th>Unit</th><th>Status</th></tr></thead>
          <tbody>${wo.slice(0, 8).map(w => `<tr><td class="mono">${w.id}</td><td>${w.deskripsi}</td><td>${w.unit_kode}</td><td>${U.pill(w.status, w.status)}</td></tr>`).join('')}</tbody>
        </table>
      ` : ''}
    `;
    U.drawer.open(`Vendor`, html);
  }

  global.D = { unitDrawer, penghuniDrawer, vendorDrawer };
})(window);
