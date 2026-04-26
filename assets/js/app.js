/* ============================================================
 * App orchestrator: routing, theme, sidebar
 * ============================================================ */
(function () {
  'use strict';

  const ROUTES = {
    overview: SECTIONS.overview,
    bi: SECTIONS.bi,
    building: SECTIONS.building,
    residents: SECTIONS.residents,
    billing: SECTIONS.billing,
    utilities: SECTIONS.utilities,
    operations: SECTIONS.operations,
    maintenance: SECTIONS.maintenance,
    facilities: SECTIONS.facilities,
    parking: SECTIONS.parking,
    staff: SECTIONS.staff,
    vendors: SECTIONS.vendors,
    notifications: SECTIONS.notifications,
    floorplan: SECTIONS.floorplan,
    settings: SECTIONS.settings,
  };

  function navigate(route) {
    const [base, hash] = route.split('#');
    const section = ROUTES[base];
    if (!section) {
      console.warn('Unknown route', route);
      return navigate('overview');
    }
    C.destroyAll();
    const content = document.getElementById('content');
    content.innerHTML = '';
    content.scrollTop = 0;
    section.render(content, hash);
    SB.setActive(route);
    setBreadcrumb(base, hash, section.title);
    location.hash = `#/${route}`;
    document.querySelector('.app').classList.remove('sidebar-open');
  }

  function setBreadcrumb(base, hash, title) {
    const bc = document.getElementById('breadcrumb');
    bc.innerHTML = `
      <i class="ri-home-2-line" style="color:var(--text-muted);"></i>
      <span class="sep">/</span>
      <span class="crumb">CityHouse Graha</span>
      <span class="sep">/</span>
      <span class="crumb active">${title}${hash ? ' · ' + hash.charAt(0).toUpperCase() + hash.slice(1) : ''}</span>
    `;
  }

  /* Theme */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const icon = document.getElementById('themeToggle').querySelector('i');
    icon.className = `ri ${t === 'dark' ? 'ri-moon-line' : 'ri-sun-line'}`;
    // Re-render charts on current page after theme change for color consistency
    const route = (location.hash || '#/overview').replace('#/', '');
    setTimeout(() => navigate(route), 30);
  }
  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', next);
    applyTheme(next);
  });

  /* Sidebar build */
  SB.build(navigate);

  /* Sidebar toggle */
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    document.querySelector('.app').classList.toggle('collapsed');
  });
  document.getElementById('openSidebar')?.addEventListener('click', () => {
    document.querySelector('.app').classList.toggle('sidebar-open');
  });

  /* Notif panel */
  const notifPanel = document.getElementById('notifPanel');
  document.getElementById('notifBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    notifPanel.classList.toggle('show');
    if (notifPanel.classList.contains('show') && !notifPanel.dataset.built) {
      notifPanel.dataset.built = '1';
      notifPanel.innerHTML = `
        <div style="padding:12px 14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
          <strong>Notifikasi</strong>
          <a class="muted tiny" style="cursor:pointer;" onclick="window.location.hash='#/notifications';document.getElementById('notifPanel').classList.remove('show');">Lihat semua</a>
        </div>
        <div style="overflow-y:auto;flex:1;">
          ${DATA.notifikasi.slice(0, 8).map(n => `
            <div class="list-row" style="border-radius:0;padding:10px 14px;">
              <i class="${n.icon}"></i>
              <div><div class="lr-title">${n.judul}</div><div class="lr-sub">${n.target_nama}</div></div>
              <div class="lr-meta">${U.fmtDate(n.waktu)}</div>
            </div>`).join('')}
        </div>
      `;
    }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#notifBtn') && !e.target.closest('#notifPanel')) notifPanel.classList.remove('show');
  });
  document.getElementById('notifDot').textContent = DATA.notifikasi.filter(n => !n.dibaca).length;

  /* Search box: navigate to first matching section */
  const searchInput = document.getElementById('globalSearch');
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault(); searchInput.focus();
    }
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = searchInput.value.toLowerCase().trim();
    if (!q) return;
    const u = DATA.unit.find(u => u.kode.toLowerCase().includes(q));
    if (u) { navigate('building#unit'); setTimeout(() => D.unitDrawer(u), 200); return; }
    const p = DATA.penghuni.find(p => p.nama.toLowerCase().includes(q));
    if (p) { navigate('residents#all'); setTimeout(() => D.penghuniDrawer(p), 200); return; }
    if (q.includes('tagih')) navigate('billing');
    else if (q.includes('lift')) navigate('facilities#lift');
    else if (q.includes('parkir')) navigate('parking');
    else if (q.includes('vendor')) navigate('vendors');
    else navigate('overview');
  });

  /* Initialize */
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.dataset.theme = savedTheme;
  document.getElementById('themeToggle').querySelector('i').className = `ri ${savedTheme === 'dark' ? 'ri-moon-line' : 'ri-sun-line'}`;

  const initial = (location.hash || '#/overview').replace('#/', '') || 'overview';
  navigate(initial);

  window.addEventListener('hashchange', () => {
    const r = (location.hash || '#/overview').replace('#/', '');
    if (r) navigate(r);
  });
})();
