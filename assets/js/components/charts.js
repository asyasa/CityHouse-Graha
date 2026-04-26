/* ============================================================
 * Chart helpers built on Chart.js.
 * ============================================================ */
(function (global) {
  'use strict';

  const charts = [];
  const register = (c) => { charts.push(c); return c; };
  const destroyAll = () => { while (charts.length) { try { charts.pop().destroy(); } catch (e) {} } };

  // Apply our palette as Chart.js defaults
  const applyDefaults = () => {
    const p = U.palette();
    Chart.defaults.font.family = "Inter, 'Segoe UI', system-ui, sans-serif";
    Chart.defaults.font.size = 11.5;
    Chart.defaults.color = p.muted;
    Chart.defaults.borderColor = p.border;
    Chart.defaults.plugins.legend.labels.color = p.muted;
    Chart.defaults.plugins.tooltip.backgroundColor = p.coffee;
    Chart.defaults.plugins.tooltip.titleColor = p.alabaster;
    Chart.defaults.plugins.tooltip.bodyColor = p.alabaster;
    Chart.defaults.plugins.tooltip.borderColor = p.border;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 6;
    Chart.defaults.plugins.tooltip.boxPadding = 4;
  };
  applyDefaults();

  const lineGrid = () => ({
    grid: { color: U.palette().border, drawTicks: false },
    border: { display: false },
    ticks: { color: U.palette().muted, padding: 6 },
  });

  const make = (canvas, config) => register(new Chart(canvas, config));

  /* Line / area chart */
  const line = (canvas, labels, datasets, opts = {}) => {
    const p = U.palette();
    const cfg = {
      type: 'line',
      data: {
        labels,
        datasets: datasets.map((d, i) => ({
          tension: 0.34,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBorderWidth: 2,
          pointHoverBorderColor: p.coffee,
          pointHoverBackgroundColor: '#fff',
          fill: d.fill ?? false,
          borderColor: d.color || [p.coffee, p.slate, p.ash, p.pale][i % 4],
          backgroundColor: d.bg || (d.fill ? hexA([p.coffee, p.slate, p.ash, p.pale][i % 4], 0.18) : 'transparent'),
          ...d,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: opts.legend !== false, position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } } },
        scales: { x: lineGrid(), y: lineGrid() },
        ...opts,
      },
    };
    return make(canvas, cfg);
  };

  const bar = (canvas, labels, datasets, opts = {}) => {
    const p = U.palette();
    const cfg = {
      type: 'bar',
      data: {
        labels,
        datasets: datasets.map((d, i) => ({
          borderWidth: 0,
          borderRadius: 5,
          backgroundColor: d.color || [p.coffee, p.slate, p.ash, p.pale][i % 4],
          ...d,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: opts.legend !== false, position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } } },
        scales: {
          x: { ...lineGrid(), grid: { display: false } },
          y: lineGrid(),
        },
        ...opts,
      },
    };
    return make(canvas, cfg);
  };

  const stacked = (canvas, labels, datasets, opts = {}) => {
    const p = U.palette();
    return make(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: datasets.map((d, i) => ({
          backgroundColor: [p.coffee, p.slate, p.ash, p.pale, p.alabaster][i % 5],
          borderWidth: 0, borderRadius: 4, ...d,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } } },
        scales: { x: { stacked: true, grid: { display: false }, ticks: { color: U.palette().muted } }, y: { stacked: true, ...lineGrid() } },
        ...opts,
      },
    });
  };

  const donut = (canvas, labels, values, opts = {}) => {
    const p = U.palette();
    const colors = opts.colors || [p.coffee, p.slate, p.ash, p.pale, p.alabaster, p.warn, p.danger];
    return make(canvas, {
      type: 'doughnut',
      data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }] },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: opts.cutout || '64%',
        plugins: { legend: { position: opts.legendPos || 'right', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } } },
      },
    });
  };

  const pie = (canvas, labels, values, opts = {}) => donut(canvas, labels, values, { ...opts, cutout: 0 });

  const radar = (canvas, labels, datasets, opts = {}) => {
    const p = U.palette();
    return make(canvas, {
      type: 'radar',
      data: {
        labels,
        datasets: datasets.map((d, i) => ({
          borderColor: d.color || [p.coffee, p.slate][i % 2],
          backgroundColor: d.bg || hexA([p.coffee, p.slate][i % 2], 0.18),
          pointBackgroundColor: d.color || p.coffee,
          ...d,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } } },
        scales: { r: { angleLines: { color: U.palette().border }, grid: { color: U.palette().border }, pointLabels: { color: U.palette().muted } } },
      },
    });
  };

  const sparkline = (canvas, values, color) => {
    const p = U.palette();
    return make(canvas, {
      type: 'line',
      data: { labels: values.map((_, i) => i), datasets: [{ data: values, borderColor: color || p.slate, borderWidth: 1.5, pointRadius: 0, fill: true, backgroundColor: hexA(color || p.slate, 0.16), tension: 0.4 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false } } },
    });
  };

  // Convert hex to rgba
  const hexA = (hex, a) => {
    if (!hex) return `rgba(110,126,133,${a})`;
    if (hex.startsWith('rgb')) return hex.replace(/rgb\((.+)\)/, (_, g) => `rgba(${g}, ${a})`);
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const r = parseInt(h.substr(0, 2), 16);
    const g = parseInt(h.substr(2, 2), 16);
    const b = parseInt(h.substr(4, 2), 16);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  };

  global.C = { line, bar, stacked, donut, pie, radar, sparkline, destroyAll, hexA };
})(window);
