/* ============================================================
 * Sidebar tree navigation builder
 * ============================================================ */
(function (global) {
  'use strict';

  const NAV = [
    {
      label: 'MAIN', section: true,
    },
    { label: 'Overview', icon: 'ri-dashboard-line', route: 'overview' },
    {
      label: 'BI & Analytics', icon: 'ri-bar-chart-2-line', route: 'bi',
      children: [
        { label: 'Operasional', route: 'bi#operational' },
        { label: 'Keuangan', route: 'bi#financial' },
        { label: 'Utilitas', route: 'bi#utility' },
      ],
    },
    {
      label: 'Building & Units', icon: 'ri-building-4-line', route: 'building',
      children: [
        { label: 'Gedung', route: 'building#gedung' },
        { label: 'Lantai', route: 'building#lantai' },
        { label: 'Tipe Unit', route: 'building#tipe' },
        { label: 'Unit', route: 'building#unit' },
        { label: 'Denah Unit', route: 'building#denah' },
      ],
    },
    {
      label: 'Residents', icon: 'ri-group-line', route: 'residents',
      children: [
        { label: 'Penghuni Tetap', route: 'residents#tetap' },
        { label: 'Penghuni Sementara', route: 'residents#sementara' },
        { label: 'Pengunjung', route: 'residents#tamu' },
        { label: 'Kontrak Sewa', route: 'residents#kontrak' },
      ],
    },
    {
      label: 'Billing', icon: 'ri-bill-line', route: 'billing',
      children: [
        { label: 'Sewa', route: 'billing#sewa' },
        { label: 'IPL', route: 'billing#ipl' },
        { label: 'Listrik', route: 'billing#listrik' },
        { label: 'Air', route: 'billing#air' },
        { label: 'Pembayaran', route: 'billing#pembayaran' },
      ],
    },
    {
      label: 'Utilities', icon: 'ri-flashlight-line', route: 'utilities',
      children: [
        { label: 'Trafo & Meter Listrik', route: 'utilities#listrik' },
        { label: 'Sumber & Meter Air', route: 'utilities#air' },
        { label: 'Sensor Suhu', route: 'utilities#suhu' },
      ],
    },
    {
      label: 'Operations', icon: 'ri-tools-line', route: 'operations',
      children: [
        { label: 'Housekeeping', route: 'operations#housekeeping' },
        { label: 'Work Orders', route: 'operations#workorder' },
        { label: 'Penalti Kerusakan', route: 'operations#penalty' },
      ],
    },
    { label: 'Maintenance', icon: 'ri-hammer-line', route: 'maintenance' },
    {
      label: 'Facilities', icon: 'ri-community-line', route: 'facilities',
      children: [
        { label: 'Fasilitas Umum', route: 'facilities#fasilitas' },
        { label: 'Lift', route: 'facilities#lift' },
        { label: 'Status Fasilitas', route: 'facilities#status' },
      ],
    },
    { label: 'Parking', icon: 'ri-parking-box-line', route: 'parking' },
    {
      label: 'Staff & Organization', icon: 'ri-team-line', route: 'staff',
      children: [
        { label: 'Departemen', route: 'staff#departemen' },
        { label: 'Jabatan', route: 'staff#jabatan' },
        { label: 'Karyawan', route: 'staff#karyawan' },
      ],
    },
    { label: 'Vendors', icon: 'ri-store-2-line', route: 'vendors' },
    { label: 'Notifications', icon: 'ri-notification-3-line', route: 'notifications' },
    { label: 'WORKSPACE', section: true },
    { label: 'Floor Plan / Denah', icon: 'ri-layout-grid-line', route: 'floorplan' },
    { label: 'Settings & Theme', icon: 'ri-settings-3-line', route: 'settings' },
  ];

  function buildSidebar(onNavigate) {
    const tree = document.getElementById('navTree');
    tree.innerHTML = '';

    NAV.forEach((node) => {
      if (node.section) {
        const lbl = document.createElement('div');
        lbl.className = 'nav-section-label';
        lbl.textContent = node.label;
        tree.appendChild(lbl);
        return;
      }
      const group = document.createElement('div');
      group.className = 'nav-group';
      group.dataset.route = node.route.split('#')[0];
      const item = document.createElement('div');
      item.className = 'nav-item';
      item.innerHTML = `<i class="ri ${node.icon || 'ri-circle-line'}"></i><span class="nav-label">${node.label}</span>${node.children ? '<i class="ri ri-arrow-right-s-line nav-caret"></i>' : ''}`;
      item.addEventListener('click', (e) => {
        if (node.children && e.target.closest('.nav-caret')) {
          group.classList.toggle('open');
          return;
        }
        onNavigate(node.route);
        if (node.children) group.classList.add('open');
      });
      group.appendChild(item);

      if (node.children) {
        const childWrap = document.createElement('div');
        childWrap.className = 'nav-children';
        node.children.forEach((c) => {
          const ci = document.createElement('div');
          ci.className = 'nav-item';
          ci.dataset.route = c.route;
          ci.innerHTML = `<i class="ri ri-subtract-line" style="font-size:11px;opacity:0.6;"></i><span class="nav-label">${c.label}</span>`;
          ci.addEventListener('click', () => onNavigate(c.route));
          childWrap.appendChild(ci);
        });
        group.appendChild(childWrap);
      }
      tree.appendChild(group);
    });
  }

  function setActive(route) {
    const base = route.split('#')[0];
    document.querySelectorAll('.nav-group').forEach(g => {
      g.classList.toggle('active-group', g.dataset.route === base);
    });
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    // top-level
    const topGroup = document.querySelector(`.nav-group[data-route="${base}"]`);
    if (topGroup) topGroup.querySelector('.nav-item').classList.add('active');
    // child
    document.querySelectorAll('.nav-children .nav-item').forEach(ci => {
      if (ci.dataset.route === route) {
        ci.classList.add('active');
        ci.closest('.nav-group').classList.add('open');
      }
    });
  }

  global.SB = { build: buildSidebar, setActive, NAV };
})(window);
