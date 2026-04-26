/* Floor Plan / Denah - interactive ============================== */
(function (global) {
  'use strict';

  let state = { buildingId: 'GD-01', floor: 5, zoom: 1, selected: null };

  function render(root) {
    state.buildingId = state.buildingId || 'GD-01';
    const g = DATA.gedung.find(x => x.id === state.buildingId);
    state.floor = Math.min(state.floor, g.jumlah_lantai);

    root.innerHTML = `
      <div class="section-head">
        <div><h1>Floor Plan / Denah</h1><p>Interaktif — pilih gedung, lantai, dan unit untuk melihat detail. Setiap blok unit menampilkan status dan informasi penghuni saat di-hover.</p></div>
        <div class="actions">
          <select class="btn ghost" id="fpBldg">${DATA.gedung.map(b => `<option value="${b.id}" ${b.id === state.buildingId ? 'selected' : ''}>${b.nama}</option>`).join('')}</select>
        </div>
      </div>

      <div class="site-map mb-16">
        <div class="card-head"><div class="card-title"><i class="ri-stack-line"></i>Site Map · Building Stack</div><div class="legend">
          <span class="lg"><span class="sw" style="background:var(--c-coffee)"></span>Hunian dominan</span>
          <span class="lg"><span class="sw" style="background:var(--c-ash)"></span>Tersedia</span>
          <span class="lg"><span class="sw" style="background:var(--c-pale)"></span>Kosong</span>
          <span class="lg"><span class="sw" style="background:var(--warn)"></span>Maintenance</span>
        </div></div>
        <div class="bldg-stack">
          ${DATA.gedung.map(b => {
            const lts = DATA.lantai.filter(l => l.gedung_id === b.id).sort((x, y) => y.nomor - x.nomor);
            return `
              <div class="bldg-tower" data-id="${b.id}">
                <div class="label">${b.nama.split('—').pop().trim()}</div>
                ${lts.map(l => {
                  const us = DATA.unit.filter(u => u.lantai_id === l.id);
                  const dom = (() => {
                    const c = U.countBy(us, 'status');
                    return Object.keys(c).reduce((a, b) => c[a] >= c[b] ? a : b, 'Dihuni');
                  })();
                  const dihuni = us.filter(u => u.status === 'Dihuni').length;
                  const cls = dom === 'Dihuni' ? 'ground' : (dom === 'Tersedia' ? '' : '');
                  const bg = dom === 'Dihuni' ? 'var(--c-slate)' : (dom === 'Tersedia' ? 'var(--c-ash)' : (dom === 'Maintenance' ? 'var(--warn)' : 'var(--c-pale)'));
                  return `<div class="floor ${cls}" style="background:${bg};" data-tip="${l.nama}\n${dihuni}/${us.length} dihuni\n${l.peruntukan}" data-id="${l.id}">
                    <span>L${l.nomor}</span><span class="occ">${dihuni}/${us.length}</span>
                  </div>`;
                }).join('')}
              </div>`;
          }).join('')}
        </div>
      </div>

      <div class="fp-toolbar">
        <div class="fp-controls">
          <button id="fpFit" data-tip="Fit"><i class="ri-fullscreen-line"></i></button>
          <button id="fpZoomIn" data-tip="Zoom in"><i class="ri-zoom-in-line"></i></button>
          <button id="fpZoomOut" data-tip="Zoom out"><i class="ri-zoom-out-line"></i></button>
        </div>
        <div class="muted tiny">Klik unit untuk membuka detail · hover untuk info cepat</div>
      </div>

      <div class="fp-stage">
        <div class="fp-canvas" id="fpCanvas"></div>
        <div class="fp-side">
          <div class="panel">
            <h4>Pilih Lantai</h4>
            <div class="fp-floor-list" id="fpFloorList"></div>
          </div>
          <div class="panel">
            <h4>Legenda</h4>
            <div class="fp-legend">
              <span class="lg"><span class="sw" style="background:var(--c-coffee)"></span>Dihuni</span>
              <span class="lg"><span class="sw" style="background:var(--c-ash)"></span>Tersedia</span>
              <span class="lg"><span class="sw" style="background:var(--c-pale)"></span>Kosong</span>
              <span class="lg"><span class="sw" style="background:var(--warn)"></span>Maintenance</span>
              <span class="lg"><span class="sw" style="background:var(--c-slate)"></span>Renovasi</span>
              <span class="lg"><span class="sw" style="background:var(--c-alabaster);border:1px dashed var(--c-slate)"></span>Reserved</span>
            </div>
          </div>
          <div class="panel fp-detail" id="fpDetail">
            <h4>Detail Unit</h4>
            <div class="muted tiny">Pilih sebuah unit pada denah.</div>
          </div>
        </div>
      </div>
    `;

    // bind controls
    document.getElementById('fpBldg').addEventListener('change', (e) => {
      state.buildingId = e.target.value;
      const g = DATA.gedung.find(x => x.id === state.buildingId);
      state.floor = Math.min(state.floor, g.jumlah_lantai);
      drawFloorList();
      drawCanvas();
    });
    document.getElementById('fpFit').addEventListener('click', () => { state.zoom = 1; updateZoom(); });
    document.getElementById('fpZoomIn').addEventListener('click', () => { state.zoom = Math.min(2.5, state.zoom * 1.2); updateZoom(); });
    document.getElementById('fpZoomOut').addEventListener('click', () => { state.zoom = Math.max(0.5, state.zoom / 1.2); updateZoom(); });

    // building stack click
    document.querySelectorAll('.bldg-tower').forEach(t => {
      t.addEventListener('click', (e) => {
        const fl = e.target.closest('.floor');
        state.buildingId = t.dataset.id;
        if (fl) {
          const lt = DATA.lantai.find(l => l.id === fl.dataset.id);
          if (lt) state.floor = lt.nomor;
        }
        document.getElementById('fpBldg').value = state.buildingId;
        drawFloorList();
        drawCanvas();
      });
    });

    drawFloorList();
    drawCanvas();
  }

  function drawFloorList() {
    const g = DATA.gedung.find(x => x.id === state.buildingId);
    const lts = DATA.lantai.filter(l => l.gedung_id === state.buildingId).sort((a, b) => b.nomor - a.nomor);
    const list = document.getElementById('fpFloorList');
    list.innerHTML = lts.map(l => {
      const us = DATA.unit.filter(u => u.lantai_id === l.id);
      const dihuni = us.filter(u => u.status === 'Dihuni').length;
      return `<div class="item ${l.nomor === state.floor ? 'active' : ''}" data-floor="${l.nomor}">
        <span><span class="num">L${l.nomor}</span> ${l.peruntukan}</span>
        <span class="muted tiny">${dihuni}/${us.length}</span>
      </div>`;
    }).join('');
    list.querySelectorAll('.item').forEach(it => it.addEventListener('click', () => {
      state.floor = +it.dataset.floor;
      drawFloorList();
      drawCanvas();
    }));
  }

  function updateZoom() {
    const svg = document.querySelector('.fp-svg');
    if (svg) svg.style.transform = `scale(${state.zoom})`;
  }

  function drawCanvas() {
    const g = DATA.gedung.find(x => x.id === state.buildingId);
    const lt = DATA.lantai.find(l => l.gedung_id === state.buildingId && l.nomor === state.floor);
    if (!lt) return;
    const units = DATA.unit.filter(u => u.lantai_id === lt.id);

    // Layout planning
    const isWisma = g.tipe === 'Wisma';
    const cols = isWisma ? 4 : (units.length <= 4 ? units.length : Math.ceil(units.length / 2));
    const rows = units.length <= cols ? 1 : 2;

    // box size
    const cellW = 140, cellH = 110, gap = 12, corridorH = 56;
    const padding = 50;
    const totalW = padding * 2 + cellW * cols + gap * (cols - 1);
    // Layout: row1 - corridor - row2 if rows==2, otherwise just one row
    const totalH = padding * 2 + (rows === 2 ? cellH * 2 + corridorH : cellH) + 80;

    const canvas = document.getElementById('fpCanvas');
    canvas.innerHTML = '';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fp-svg');
    svg.setAttribute('viewBox', `0 0 ${totalW} ${totalH}`);
    svg.setAttribute('width', totalW);
    svg.setAttribute('height', totalH);
    svg.style.transform = `scale(${state.zoom})`;

    // Outer wall
    const outline = svgEl('rect', { x: padding - 24, y: padding - 24, width: totalW - 2 * (padding - 24), height: totalH - 2 * (padding - 24), fill: 'none', stroke: 'var(--border-strong)', 'stroke-width': 3, rx: 8 });
    svg.appendChild(outline);

    // Header label
    svg.appendChild(svgEl('text', { x: padding, y: padding - 30, 'font-size': 14, 'font-weight': '700', fill: 'var(--text)' }, `${g.nama.split('—').pop().trim()} · Lantai ${state.floor}${state.floor === g.jumlah_lantai ? ' (Top)' : ''}`));

    // Service zone (lift, stairs) on the left side
    const svcX = padding;
    const svcY = padding + (rows === 2 ? cellH + corridorH / 2 - 28 : cellH / 2 - 20);
    if (!isWisma) {
      svg.appendChild(svgEl('rect', { class: 'fp-lift', x: svcX - 32, y: padding, width: 28, height: 60, rx: 4 }));
      svg.appendChild(svgEl('text', { x: svcX - 18, y: padding + 32, 'text-anchor': 'middle', class: 'fp-label' }, 'LIFT'));
      svg.appendChild(svgEl('rect', { class: 'fp-lift', x: svcX - 32, y: padding + 70, width: 28, height: 60, rx: 4 }));
      svg.appendChild(svgEl('text', { x: svcX - 18, y: padding + 102, 'text-anchor': 'middle', class: 'fp-label' }, 'LIFT'));
      svg.appendChild(svgEl('rect', { class: 'fp-stair', x: svcX - 32, y: padding + 140, width: 28, height: 50, rx: 4 }));
      svg.appendChild(svgEl('text', { x: svcX - 18, y: padding + 170, 'text-anchor': 'middle', class: 'fp-label' }, 'STAIR'));
    } else {
      svg.appendChild(svgEl('rect', { class: 'fp-stair', x: svcX - 32, y: padding, width: 28, height: 80, rx: 4 }));
      svg.appendChild(svgEl('text', { x: svcX - 18, y: padding + 44, 'text-anchor': 'middle', class: 'fp-label' }, 'STAIR'));
    }

    // Lobby on the right side (top floor) - rooftop / lounge
    if (state.floor === g.jumlah_lantai && !isWisma) {
      svg.appendChild(svgEl('rect', { class: 'fp-lobby', x: totalW - padding + 4, y: padding, width: 28, height: 90, rx: 4 }));
      svg.appendChild(svgEl('text', { x: totalW - padding + 18, y: padding + 50, 'text-anchor': 'middle', class: 'fp-svc-label' }, 'ROOF'));
    } else if (state.floor === 1) {
      svg.appendChild(svgEl('rect', { class: 'fp-lobby', x: totalW - padding + 4, y: padding, width: 28, height: 90, rx: 4 }));
      svg.appendChild(svgEl('text', { x: totalW - padding + 18, y: padding + 50, 'text-anchor': 'middle', class: 'fp-svc-label' }, 'LOBBY'));
    }

    // Corridor
    if (rows === 2) {
      const corrY = padding + cellH;
      svg.appendChild(svgEl('rect', { class: 'fp-corridor', x: padding - 6, y: corrY, width: totalW - 2 * padding + 12, height: corridorH, rx: 4 }));
      svg.appendChild(svgEl('text', { x: padding + 12, y: corrY + corridorH / 2 + 4, class: 'fp-svc-label' }, 'KORIDOR'));
    } else {
      const corrY = padding + cellH + 8;
      svg.appendChild(svgEl('rect', { class: 'fp-corridor', x: padding - 6, y: corrY, width: totalW - 2 * padding + 12, height: 28, rx: 4 }));
      svg.appendChild(svgEl('text', { x: padding + 12, y: corrY + 18, class: 'fp-svc-label' }, 'KORIDOR'));
    }

    // Units
    units.forEach((u, idx) => {
      const row = rows === 2 ? (idx < cols ? 0 : 1) : 0;
      const col = rows === 2 ? (idx < cols ? idx : idx - cols) : idx;
      const x = padding + col * (cellW + gap);
      const y = padding + (row === 1 ? cellH + corridorH : 0);
      const grp = svgEl('g', { class: 'fp-unit-group', 'data-id': u.id, style: 'cursor:pointer;' });
      const cls = ['fp-unit', u.status.toLowerCase()].join(' ');
      const rect = svgEl('rect', {
        class: cls,
        x, y, width: cellW, height: cellH, rx: 6,
        'stroke-width': 1.5,
        opacity: 0.92,
      });
      grp.appendChild(rect);
      // Inner room hint - balcony
      const balH = 14;
      grp.appendChild(svgEl('rect', { x: x + 6, y: y + cellH - balH - 6, width: cellW - 12, height: balH, fill: 'var(--c-alabaster)', opacity: 0.4, rx: 3 }));
      // Door notch
      grp.appendChild(svgEl('rect', { x: x + cellW / 2 - 6, y: row === 1 ? y - 3 : y + cellH - 3, width: 12, height: 6, fill: 'var(--surface)', stroke: 'var(--border-strong)' }));
      // Label
      grp.appendChild(svgEl('text', { x: x + 10, y: y + 18, class: 'fp-label', 'font-weight': '700', 'font-size': 10 }, u.kode));
      grp.appendChild(svgEl('text', { x: x + 10, y: y + 32, class: 'fp-label', 'font-size': 9 }, u.tipe_unit_nama));
      grp.appendChild(svgEl('text', { x: x + cellW - 10, y: y + cellH - 22, class: 'fp-label', 'text-anchor': 'end', 'font-size': 9 }, u.luas_m2 + ' m²'));

      const ph = DATA.penghuni.find(p => p.unit_id === u.id);
      const tip = `${u.kode} · ${u.tipe_unit_nama}\n${u.status}${ph ? ' · ' + ph.nama : ''}\n${u.luas_m2} m² · view ${u.view}\nKondisi: ${u.kondisi}`;
      grp.setAttribute('data-tip', tip);
      grp.addEventListener('click', () => {
        state.selected = u.id;
        showDetail(u);
        // re-mark selection
        svg.querySelectorAll('.fp-unit').forEach(r => r.classList.remove('selected'));
        rect.classList.add('selected');
      });
      svg.appendChild(grp);
    });

    canvas.appendChild(svg);
  }

  function showDetail(u) {
    const lt = DATA.lantai.find(l => l.id === u.lantai_id);
    const g = DATA.gedung.find(x => x.id === u.gedung_id);
    const tu = DATA.tipe_unit.find(t => t.id === u.tipe_unit_id);
    const ph = DATA.penghuni.find(p => p.unit_id === u.id);
    const det = document.getElementById('fpDetail');
    det.innerHTML = `
      <h4>Unit ${u.kode}</h4>
      <div class="sub">${g.nama.split('—').pop().trim()} · ${lt.nama}</div>
      <div class="img" style="background-image:url('${u.foto}');"></div>
      <div class="row gap-4 mb-8">${U.pill(u.status, u.status)}<span class="pill neutral"><span class="dot"></span>${u.tipe_unit_nama}</span></div>
      <dl class="dl">
        <dt>Luas</dt><dd>${u.luas_m2} m²</dd>
        <dt>View</dt><dd>${u.view}</dd>
        <dt>Kondisi</dt><dd>${u.kondisi}</dd>
        <dt>Sewa</dt><dd>${U.fmtIDRShort(tu.harga_sewa)}/bln</dd>
        ${ph ? `<dt>Penghuni</dt><dd>${ph.nama}</dd>` : ''}
      </dl>
      <button class="btn primary mt-12" id="fpOpenDrawer" style="width:100%;justify-content:center;"><i class="ri-eye-line"></i> Lihat Detail Lengkap</button>
    `;
    document.getElementById('fpOpenDrawer').addEventListener('click', () => D.unitDrawer(u));
  }

  function svgEl(tag, attrs = {}, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (text != null) el.textContent = text;
    return el;
  }

  global.SECTIONS = global.SECTIONS || {};
  global.SECTIONS.floorplan = { render, title: 'Floor Plan / Denah' };
})(window);
