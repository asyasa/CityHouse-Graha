# Surakarta CityHouse Graha — Property Management Dashboard

A premium, fully static, client-side BI-style dashboard mock for **Apartemen & Wisma Surakarta CityHouse Graha**.

The dashboard surfaces every entity of a 40-table property management database as interactive UI: KPI cards, BI charts, operational tables, drawers, modals, an interactive floor plan, and a dedicated denah / site map.

## Highlights

- **15 sections** — Overview, BI & Analytics, Building & Units, Residents, Billing, Utilities, Operations, Maintenance, Facilities, Parking, Staff & Organization, Vendors, Notifications, Floor Plan / Denah, Settings.
- **All 40 database tables** are represented through tables, summary cards, KPIs, charts, drawers, modals, timelines, or relational visualizations.
- **Interactive floor plan** with SVG layout, building/floor selectors, hover tooltips, click-to-detail, and a compact site map / building stack.
- **Light & dark themes** with persistent preference, no gradients, premium muted palette.
- **Fully static** — pure HTML, CSS, and vanilla JavaScript. No framework, no Tailwind, no Bootstrap, no backend.

## Stack

- HTML5 + CSS (custom design system, CSS variables for theming)
- Vanilla JavaScript (single-page hash-routed app)
- [Chart.js 4.4.4](https://www.chartjs.org/) via CDN for charts
- [Remix Icon 4.5](https://remixicon.com/) via CDN for iconography
- Mock data generated deterministically in `assets/js/data/mock.js`

## Color Palette

| Token | Hex |
|-------|-----|
| Coffee Bean | `#1c0f13` |
| Slate Grey  | `#6e7e85` |
| Ash Grey    | `#b7cece` |
| Pale Slate  | `#bbbac6` |
| Alabaster Grey | `#e2e2e2` |

## Project Structure

```
index.html
assets/
├── css/
│   ├── main.css            # base layout, sidebar, topbar, theme tokens
│   ├── components.css      # cards, KPI, pills, tables, drawer, modal, etc.
│   └── floorplan.css       # floor plan canvas, unit blocks, site map
└── js/
    ├── data/mock.js        # all 40 tables (deterministic mock dataset)
    ├── components/
    │   ├── util.js         # formatters, DOM helpers, drawer/modal/tooltip
    │   ├── charts.js       # Chart.js wrappers (line, bar, donut, radar, …)
    │   ├── table.js        # interactive data table (search, sort, filter, paginate)
    │   ├── drawer.js       # domain detail drawers (unit, resident, vendor, …)
    │   └── sidebar.js      # tree navigation builder
    ├── sections/           # one file per dashboard section
    │   ├── overview.js
    │   ├── bi.js
    │   ├── building.js
    │   ├── residents.js
    │   ├── billing.js
    │   ├── utilities.js
    │   ├── operations.js
    │   ├── maintenance.js
    │   ├── facilities.js
    │   ├── parking.js
    │   ├── staff.js
    │   ├── vendors.js
    │   ├── notifications.js
    │   ├── floorplan.js
    │   └── settings.js
    └── app.js              # router + theme + sidebar wiring
```

## Running Locally

No build step is required. Serve the project root with any static HTTP server:

```bash
# Python 3
python3 -m http.server 8000

# Node (via npx)
npx serve .
```

Then open [http://localhost:8000](http://localhost:8000) in a modern browser.

## Database Coverage

All 40 tables are surfaced in the UI:

`gedung`, `lantai`, `tipe_unit`, `unit`, `denah_unit`,
`departemen`, `jabatan`, `karyawan`,
`penghuni`, `penghuni_tetap`, `penghuni_sementara`, `pengunjung`, `kontrak_sewa`,
`tagihan`, `tagihan_sewa`, `tagihan_ipl`, `tagihan_listrik`, `tagihan_air`, `pembayaran`,
`trafo_listrik`, `meteran_listrik`, `log_pemakaian_listrik`,
`sumber_air`, `meteran_air`, `log_pemakaian_air`,
`sensor_suhu`, `log_suhu`,
`fasilitas`, `lift`, `log_status_lift`, `status_fasilitas`,
`jadwal_housekeeping`, `laporan_housekeeping`,
`vendor`, `work_order_maintenance`, `penalty_kerusakan`, `aset_properti`,
`parkir`, `log_parkir`,
`notifikasi`.

A coverage matrix is also rendered inside the **Settings** section of the dashboard.

## Keyboard Shortcuts

- `/` — focus global search (top bar). Press `Enter` to navigate to the first match.
- `Esc` — close any open drawer or modal.

## License

This is a static UI mock prepared for demonstration purposes for Surakarta CityHouse Graha.
