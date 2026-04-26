/* ============================================================
 * Reusable interactive data table.
 * config = {
 *   columns: [{ key, label, render?, sortable?, align?, tip? }],
 *   data: array,
 *   pageSize: number,
 *   filters: [{ key, label, options?: array, getValue?: row => v }],
 *   rowAction: (row) => void  // optional click handler
 *   searchKeys: [string]
 *   onRender: (filteredRows) => void
 *   toolbarExtra: HTMLElement
 *   emptyText?: string
 * }
 * ============================================================ */
(function (global) {
  'use strict';

  function buildTable(container, config) {
    const state = {
      query: '',
      sortKey: null,
      sortDir: 'asc',
      filters: {},
      page: 1,
      pageSize: config.pageSize || 10,
    };

    container.classList.add('table-wrap');
    container.innerHTML = '';

    const toolbar = document.createElement('div');
    toolbar.className = 'table-toolbar';

    if (config.searchKeys && config.searchKeys.length) {
      const search = document.createElement('div');
      search.className = 'search';
      search.innerHTML = `<i class="ri-search-line"></i><input type="text" placeholder="Cari..."/>`;
      const input = search.querySelector('input');
      input.addEventListener('input', () => { state.query = input.value.toLowerCase(); state.page = 1; render(); });
      toolbar.appendChild(search);
    }

    if (config.filters) {
      config.filters.forEach((f) => {
        const sel = document.createElement('select');
        const allLabel = document.createElement('option');
        allLabel.value = ''; allLabel.textContent = `Semua ${f.label}`;
        sel.appendChild(allLabel);
        let opts = f.options;
        if (!opts) {
          const set = new Set();
          config.data.forEach(r => {
            const v = f.getValue ? f.getValue(r) : r[f.key];
            if (v != null) set.add(v);
          });
          opts = Array.from(set).sort();
        }
        opts.forEach(o => {
          const opt = document.createElement('option');
          opt.value = o; opt.textContent = o;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', () => { state.filters[f.key] = sel.value; state.page = 1; render(); });
        toolbar.appendChild(sel);
      });
    }

    const spacer = document.createElement('div');
    spacer.className = 'toolbar-spacer';
    toolbar.appendChild(spacer);

    if (config.toolbarExtra) toolbar.appendChild(config.toolbarExtra);

    const exportBtn = document.createElement('button');
    exportBtn.className = 'btn ghost';
    exportBtn.innerHTML = `<i class="ri-download-2-line"></i> Export`;
    exportBtn.addEventListener('click', () => U.modal.open('Export Data', `<p class="muted">Mock UI: data dapat diekspor sebagai CSV/XLSX. Fitur ini akan tersedia ketika dashboard terhubung ke backend.</p>`));
    toolbar.appendChild(exportBtn);

    container.appendChild(toolbar);

    const scrollWrap = document.createElement('div');
    scrollWrap.className = 'table-scroll';
    container.appendChild(scrollWrap);

    const table = document.createElement('table');
    table.className = 'data';
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');

    const headRow = document.createElement('tr');
    config.columns.forEach((c) => {
      const th = document.createElement('th');
      th.innerHTML = `${c.label}${c.sortable !== false ? ' <i class="ri ri-arrow-up-down-line"></i>' : ''}`;
      if (c.align === 'right') th.classList.add('right');
      if (c.tip) th.dataset.tip = c.tip;
      th.addEventListener('click', () => {
        if (c.sortable === false) return;
        if (state.sortKey === c.key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortKey = c.key; state.sortDir = 'asc'; }
        render();
      });
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    table.appendChild(tbody);
    scrollWrap.appendChild(table);

    const pagination = document.createElement('div');
    pagination.className = 'pagination';
    container.appendChild(pagination);

    function render() {
      // filter
      let rows = config.data.slice();
      if (state.query) {
        rows = rows.filter(r => (config.searchKeys || []).some(k => {
          const v = typeof k === 'function' ? k(r) : r[k];
          return v != null && String(v).toLowerCase().includes(state.query);
        }));
      }
      Object.entries(state.filters).forEach(([k, v]) => {
        if (!v) return;
        const f = (config.filters || []).find(x => x.key === k);
        rows = rows.filter(r => {
          const val = f && f.getValue ? f.getValue(r) : r[k];
          return String(val) === String(v);
        });
      });
      // sort
      if (state.sortKey) {
        rows.sort((a, b) => {
          const va = a[state.sortKey], vb = b[state.sortKey];
          if (va == null) return 1; if (vb == null) return -1;
          if (typeof va === 'number') return state.sortDir === 'asc' ? va - vb : vb - va;
          return state.sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
        });
      }
      // paginate
      const total = rows.length;
      const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      const start = (state.page - 1) * state.pageSize;
      const pageRows = rows.slice(start, start + state.pageSize);

      tbody.innerHTML = '';
      if (!pageRows.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = config.columns.length;
        td.innerHTML = `<div class="empty-state"><i class="ri-inbox-line"></i><div class="empty-state-title">${config.emptyText || 'Tidak ada data'}</div><div class="empty-state-sub">Coba ubah pencarian atau filter.</div></div>`;
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        pageRows.forEach((row) => {
          const tr = document.createElement('tr');
          if (row.id) tr.dataset.id = row.id;
          if (row._tip) tr.dataset.tip = row._tip;
          config.columns.forEach((c) => {
            const td = document.createElement('td');
            if (c.align === 'right') td.classList.add('right');
            if (c.cls) td.classList.add(c.cls);
            const v = c.render ? c.render(row) : (row[c.key] ?? '-');
            if (v instanceof Node) td.appendChild(v);
            else td.innerHTML = v;
            tr.appendChild(td);
          });
          if (config.rowAction) tr.addEventListener('click', () => config.rowAction(row));
          tbody.appendChild(tr);
        });
      }

      // pagination
      pagination.innerHTML = '';
      const info = document.createElement('div');
      info.innerHTML = `${total ? (start + 1) + '–' + Math.min(start + state.pageSize, total) : 0} dari ${total} baris`;
      pagination.appendChild(info);
      const pages = document.createElement('div');
      pages.className = 'pages';
      const prev = document.createElement('span'); prev.className = 'page-btn'; prev.innerHTML = '<i class="ri-arrow-left-s-line"></i>';
      prev.addEventListener('click', () => { if (state.page > 1) { state.page--; render(); } });
      pages.appendChild(prev);
      const start_p = Math.max(1, state.page - 2);
      const end_p = Math.min(totalPages, start_p + 4);
      for (let p = start_p; p <= end_p; p++) {
        const b = document.createElement('span');
        b.className = 'page-btn' + (p === state.page ? ' active' : '');
        b.textContent = p;
        b.addEventListener('click', () => { state.page = p; render(); });
        pages.appendChild(b);
      }
      const next = document.createElement('span'); next.className = 'page-btn'; next.innerHTML = '<i class="ri-arrow-right-s-line"></i>';
      next.addEventListener('click', () => { if (state.page < totalPages) { state.page++; render(); } });
      pages.appendChild(next);
      pagination.appendChild(pages);

      if (config.onRender) config.onRender(rows);
    }

    render();
    return { render, getState: () => state };
  }

  global.T = { build: buildTable };
})(window);
