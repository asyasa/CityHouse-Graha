/* ============================================================
 * Mock data — Surakarta CityHouse Graha
 * Covers 40 tables with realistic relationships.
 * Pure client-side data; no backend.
 * ============================================================ */
(function (global) {
  'use strict';

  /* ---------- helpers ---------- */
  const rand = (min, max) => Math.random() * (max - min) + min;
  const irand = (min, max) => Math.floor(rand(min, max + 1));
  const pick = (arr) => arr[irand(0, arr.length - 1)];
  const seed = (() => { let s = 42; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
  const sirand = (min, max) => Math.floor(seed() * (max - min + 1)) + min;
  const spick = (arr) => arr[sirand(0, arr.length - 1)];

  const today = new Date('2025-04-26T08:00:00');
  const fmtDate = (d) => d.toISOString().slice(0, 10);
  const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const daysFromNow = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };

  /* ---------- 1. gedung (buildings) ---------- */
  const gedung = [
    {
      id: 'GD-01',
      nama: 'CityHouse Graha — Tower Surya',
      tipe: 'Apartemen',
      alamat: 'Jl. Slamet Riyadi No. 142, Laweyan, Surakarta',
      jumlah_lantai: 12,
      tahun_dibangun: 2018,
      luas_total_m2: 8400,
      foto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=900&h=520&fit=crop',
      status: 'Aktif',
      pengelola: 'PT Graha Pratama Surakarta',
    },
    {
      id: 'GD-02',
      nama: 'CityHouse Graha — Tower Kartika',
      tipe: 'Apartemen',
      alamat: 'Jl. Adi Sucipto No. 88, Manahan, Surakarta',
      jumlah_lantai: 10,
      tahun_dibangun: 2020,
      luas_total_m2: 6900,
      foto: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=900&h=520&fit=crop',
      status: 'Aktif',
      pengelola: 'PT Graha Pratama Surakarta',
    },
    {
      id: 'GD-03',
      nama: 'Wisma Joglo Lestari',
      tipe: 'Wisma',
      alamat: 'Jl. Ir. Sutami No. 36, Jebres, Surakarta',
      jumlah_lantai: 4,
      tahun_dibangun: 2016,
      luas_total_m2: 2800,
      foto: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&h=520&fit=crop',
      status: 'Aktif',
      pengelola: 'PT Graha Pratama Surakarta',
    },
  ];

  /* ---------- 3. tipe_unit ---------- */
  const tipe_unit = [
    { id: 'TU-01', nama: 'Studio', luas_m2: 24, harga_sewa: 3200000, harga_ipl: 280000, kapasitas: 2, fitur: 'AC, kitchenette, balkon kecil' },
    { id: 'TU-02', nama: '1 Bedroom', luas_m2: 36, harga_sewa: 4800000, harga_ipl: 360000, kapasitas: 2, fitur: 'AC, kitchenette, balkon, ruang tamu' },
    { id: 'TU-03', nama: '2 Bedroom', luas_m2: 54, harga_sewa: 7200000, harga_ipl: 540000, kapasitas: 4, fitur: 'AC, dapur, 2 kamar, balkon' },
    { id: 'TU-04', nama: '3 Bedroom', luas_m2: 78, harga_sewa: 10500000, harga_ipl: 720000, kapasitas: 6, fitur: 'AC, dapur, 3 kamar, ruang keluarga, balkon' },
    { id: 'TU-05', nama: 'Penthouse', luas_m2: 120, harga_sewa: 18500000, harga_ipl: 1100000, kapasitas: 8, fitur: 'AC, dapur, 4 kamar, rooftop pribadi' },
    { id: 'TU-06', nama: 'Wisma Single', luas_m2: 16, harga_sewa: 1800000, harga_ipl: 120000, kapasitas: 1, fitur: 'AC, kamar mandi dalam' },
    { id: 'TU-07', nama: 'Wisma Twin', luas_m2: 22, harga_sewa: 2400000, harga_ipl: 160000, kapasitas: 2, fitur: 'AC, kamar mandi dalam, 2 single bed' },
  ];

  /* ---------- 2. lantai (floors) ---------- */
  const lantai = [];
  gedung.forEach((g) => {
    for (let i = 1; i <= g.jumlah_lantai; i++) {
      lantai.push({
        id: `LT-${g.id}-${String(i).padStart(2, '0')}`,
        gedung_id: g.id,
        nomor: i,
        nama: i === 1 ? 'Ground Floor' : `Lantai ${i}`,
        jumlah_unit: g.tipe === 'Wisma' ? 8 : (i === 1 ? 4 : 8),
        luas_m2: g.tipe === 'Wisma' ? 700 : 720,
        peruntukan: i === 1 ? 'Lobby & Komersial' : (i === g.jumlah_lantai ? 'Hunian Premium' : 'Hunian'),
      });
    }
  });

  /* ---------- 4. unit ---------- */
  const unit = [];
  const statusUnitOpts = ['Dihuni', 'Dihuni', 'Dihuni', 'Dihuni', 'Tersedia', 'Tersedia', 'Kosong', 'Maintenance', 'Renovasi'];
  lantai.forEach((lt) => {
    const g = gedung.find(x => x.id === lt.gedung_id);
    const isWisma = g.tipe === 'Wisma';
    const tipeOpts = isWisma ? ['TU-06', 'TU-07'] : (lt.nomor === g.jumlah_lantai ? ['TU-04', 'TU-05'] : (lt.nomor <= 3 ? ['TU-01', 'TU-02'] : ['TU-02', 'TU-03', 'TU-04']));
    const count = isWisma ? 8 : (lt.nomor === 1 ? 4 : 8);
    for (let i = 1; i <= count; i++) {
      const tu = spick(tipeOpts);
      const tuObj = tipe_unit.find(t => t.id === tu);
      unit.push({
        id: `UN-${g.id}-${String(lt.nomor).padStart(2, '0')}-${String(i).padStart(2, '0')}`,
        kode: `${g.id.split('-')[1]}-${String(lt.nomor).padStart(2, '0')}${String(i).padStart(2, '0')}`,
        lantai_id: lt.id,
        gedung_id: g.id,
        tipe_unit_id: tu,
        tipe_unit_nama: tuObj.nama,
        luas_m2: tuObj.luas_m2,
        status: spick(statusUnitOpts),
        kondisi: spick(['Baik', 'Baik', 'Baik', 'Perlu Perbaikan', 'Sangat Baik']),
        view: spick(['Kota', 'Taman', 'Gunung', 'Kolam']),
        foto: spick([
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=600&h=400&fit=crop',
        ]),
      });
    }
  });

  /* ---------- 5. denah_unit ---------- */
  const denah_unit = unit.slice(0, 80).map((u, idx) => ({
    id: `DN-${u.id}`,
    unit_id: u.id,
    layout: spick(['Open Plan', 'L-Shape', 'Linear', 'Square']),
    versi: idx % 3 === 0 ? 'v2.1' : 'v1.0',
    last_update: fmtDate(daysAgo(sirand(10, 360))),
    catatan: 'Denah disetujui oleh tim arsitektur.',
  }));

  /* ---------- 6. departemen ---------- */
  const departemen = [
    { id: 'DEP-01', nama: 'Operasional', deskripsi: 'Pengelolaan harian gedung & layanan penghuni', kepala: 'KR-005' },
    { id: 'DEP-02', nama: 'Keuangan', deskripsi: 'Penagihan, pembayaran, pelaporan keuangan', kepala: 'KR-009' },
    { id: 'DEP-03', nama: 'Teknik & Maintenance', deskripsi: 'Perawatan utilitas, lift, dan perbaikan', kepala: 'KR-013' },
    { id: 'DEP-04', nama: 'Housekeeping', deskripsi: 'Kebersihan ruang publik & unit', kepala: 'KR-018' },
    { id: 'DEP-05', nama: 'Keamanan', deskripsi: 'Pengamanan & monitoring CCTV', kepala: 'KR-022' },
    { id: 'DEP-06', nama: 'Customer Relations', deskripsi: 'Layanan penghuni & resepsionis', kepala: 'KR-026' },
  ];

  /* ---------- 7. jabatan ---------- */
  const jabatan = [
    { id: 'JB-01', departemen_id: 'DEP-01', nama: 'Property Manager', level: 1 },
    { id: 'JB-02', departemen_id: 'DEP-01', nama: 'Operations Lead', level: 2 },
    { id: 'JB-03', departemen_id: 'DEP-02', nama: 'Finance Manager', level: 1 },
    { id: 'JB-04', departemen_id: 'DEP-02', nama: 'Billing Officer', level: 2 },
    { id: 'JB-05', departemen_id: 'DEP-02', nama: 'Cashier', level: 3 },
    { id: 'JB-06', departemen_id: 'DEP-03', nama: 'Chief Engineer', level: 1 },
    { id: 'JB-07', departemen_id: 'DEP-03', nama: 'Teknisi Listrik', level: 3 },
    { id: 'JB-08', departemen_id: 'DEP-03', nama: 'Teknisi AC', level: 3 },
    { id: 'JB-09', departemen_id: 'DEP-03', nama: 'Teknisi Plumbing', level: 3 },
    { id: 'JB-10', departemen_id: 'DEP-04', nama: 'Housekeeping Supervisor', level: 2 },
    { id: 'JB-11', departemen_id: 'DEP-04', nama: 'Cleaning Staff', level: 3 },
    { id: 'JB-12', departemen_id: 'DEP-05', nama: 'Security Supervisor', level: 2 },
    { id: 'JB-13', departemen_id: 'DEP-05', nama: 'Security Guard', level: 3 },
    { id: 'JB-14', departemen_id: 'DEP-06', nama: 'CR Lead', level: 2 },
    { id: 'JB-15', departemen_id: 'DEP-06', nama: 'Resepsionis', level: 3 },
  ];

  /* ---------- 8. karyawan ---------- */
  const namaKaryawan = [
    'Agus Pranoto','Bayu Adyatma','Citra Larasati','Dewi Anggraini','Eko Hartono',
    'Fitri Maharani','Gilang Saputra','Hesti Wulandari','Indra Permana','Joko Susilo',
    'Kartika Sari','Lukman Hakim','Maya Kusuma','Nina Pratiwi','Oki Setiawan',
    'Putra Wijaya','Qori Ramadhani','Rahmat Hidayat','Siti Nurhaliza','Tono Subroto',
    'Umar Bakri','Vera Anjani','Wahyu Nugroho','Xena Pradipta','Yusuf Maulana',
    'Zahra Azzahra','Andi Wibowo','Bambang Gunawan','Cahaya Dewi','Dimas Prasetyo',
  ];
  const karyawan = namaKaryawan.map((nama, idx) => {
    const j = jabatan[idx % jabatan.length];
    return {
      id: `KR-${String(idx + 1).padStart(3, '0')}',`.replace(",'", "'").replace("'", ""),
      jabatan_id: j.id,
      jabatan_nama: j.nama,
      departemen_id: j.departemen_id,
      nama: nama,
      foto: `https://i.pravatar.cc/100?img=${(idx % 70) + 1}`,
      email: nama.toLowerCase().replace(/\s+/g, '.') + '@cityhouse.id',
      telepon: `08${irand(11, 99)}-${irand(1000, 9999)}-${irand(1000, 9999)}`,
      tgl_masuk: fmtDate(daysAgo(sirand(60, 1500))),
      status: sirand(0, 10) > 0 ? 'Aktif' : 'Cuti',
      shift: spick(['Pagi', 'Siang', 'Malam', 'Reguler']),
    };
  });
  // Fix the IDs (generated above had issues - regenerate cleanly)
  karyawan.forEach((k, idx) => { k.id = `KR-${String(idx + 1).padStart(3, '0')}`; });

  /* ---------- 9-12. penghuni & subtypes ---------- */
  const namaPenghuni = [
    'Andini Permata','Bagus Setiawan','Cynthia Halim','Doni Sulaiman','Eliana Widjaja',
    'Farhan Yusuf','Gita Anjani','Hendra Wijaya','Ika Pratiwi','Jonas Sembiring',
    'Krisna Adipura','Lia Kartini','Mahdi Rahman','Nadya Salsabila','Octavianus Lim',
    'Putri Maharani','Qisya Ananda','Rian Pradana','Sasha Salma','Tio Pramudya',
    'Ulil Albab','Vania Rachma','Wahyu Pratama','Xena Asoka','Yuni Lestari',
    'Zahra Putri','Aldi Maulana','Bunga Citra','Caca Handika','Dewangga Prabu',
    'Erni Sulastri','Fariz Ahmad','Geraldi Putra','Hilda Aprilia','Iwan Fauzan',
    'Jihan Aulia','Kemal Reza','Lulu Anjani','Melati Indah','Naufal Akbar',
    'Olivia Sagita','Panca Wijoyo','Qonita Larasati','Reza Maulana','Salma Aulia',
    'Trisna Dewi','Untung Suropati','Viona Aulia','Wira Adi','Xerin Audi',
  ];
  const dihuniUnits = unit.filter(u => u.status === 'Dihuni');
  const penghuni = namaPenghuni.map((nama, idx) => {
    const u = dihuniUnits[idx % dihuniUnits.length];
    const tipe = idx < dihuniUnits.length * 0.7 ? 'Tetap' : 'Sementara';
    return {
      id: `PH-${String(idx + 1).padStart(3, '0')}`,
      nama,
      foto: `https://i.pravatar.cc/100?img=${((idx * 3 + 5) % 70) + 1}`,
      ktp: `33720${irand(10000000, 99999999)}`,
      tipe,
      unit_id: u ? u.id : null,
      unit_kode: u ? u.kode : null,
      gedung_id: u ? u.gedung_id : null,
      telepon: `08${irand(11, 99)}-${irand(1000, 9999)}-${irand(1000, 9999)}`,
      email: nama.toLowerCase().replace(/\s+/g, '.') + '@mail.com',
      tgl_lahir: fmtDate(daysAgo(sirand(7000, 25000))),
      pekerjaan: spick(['Karyawan Swasta', 'Wirausaha', 'PNS', 'Mahasiswa', 'Profesional', 'Konsultan']),
      kota_asal: spick(['Surakarta','Yogyakarta','Semarang','Jakarta','Bandung','Surabaya','Klaten']),
      status: 'Aktif',
    };
  });

  const penghuni_tetap = penghuni.filter(p => p.tipe === 'Tetap').map((p, idx) => ({
    id: `PT-${String(idx + 1).padStart(3, '0')}`,
    penghuni_id: p.id,
    tgl_mulai_huni: fmtDate(daysAgo(sirand(60, 1200))),
    keluarga_count: sirand(1, 4),
    pemilik: sirand(0, 1) ? 'Pemilik' : 'Penyewa Jangka Panjang',
    catatan: 'Penghuni tetap dengan kontrak diperpanjang otomatis.',
  }));

  const penghuni_sementara = penghuni.filter(p => p.tipe === 'Sementara').map((p, idx) => ({
    id: `PS-${String(idx + 1).padStart(3, '0')}`,
    penghuni_id: p.id,
    tgl_mulai: fmtDate(daysAgo(sirand(5, 90))),
    tgl_selesai: fmtDate(daysFromNow(sirand(5, 120))),
    durasi_hari: sirand(7, 180),
    tujuan: spick(['Bisnis', 'Studi', 'Liburan', 'Penugasan Kantor']),
  }));

  /* ---------- 12. pengunjung ---------- */
  const pengunjung = [];
  for (let i = 0; i < 36; i++) {
    const host = pick(penghuni);
    const masuk = daysAgo(sirand(0, 14));
    masuk.setHours(sirand(8, 20), sirand(0, 59));
    const keluar = new Date(masuk); keluar.setHours(keluar.getHours() + sirand(1, 6));
    pengunjung.push({
      id: `VS-${String(i + 1).padStart(3, '0')}`,
      nama: spick(['Tamu Keluarga', 'Kerabat', 'Rekan Kerja', 'Pengantar', 'Tamu Bisnis']) + ' ' + spick(['A','B','C','D']),
      no_identitas: `33720${irand(1000000,9999999)}`,
      host_penghuni_id: host.id,
      host_nama: host.nama,
      unit_id: host.unit_id,
      tujuan: spick(['Kunjungan keluarga','Bisnis','Servis','Pengantaran','Sosial']),
      jam_masuk: masuk.toISOString(),
      jam_keluar: sirand(0, 9) > 0 ? keluar.toISOString() : null,
      status: sirand(0, 9) > 0 ? 'Selesai' : 'Berlangsung',
    });
  }

  /* ---------- 13. kontrak_sewa ---------- */
  const kontrak_sewa = penghuni.map((p, idx) => {
    const u = unit.find(x => x.id === p.unit_id);
    if (!u) return null;
    const t = tipe_unit.find(x => x.id === u.tipe_unit_id);
    const mulai = daysAgo(sirand(30, 800));
    const akhir = new Date(mulai); akhir.setMonth(akhir.getMonth() + (p.tipe === 'Tetap' ? 12 : sirand(1, 6)));
    return {
      id: `KS-${String(idx + 1).padStart(3, '0')}`,
      penghuni_id: p.id,
      penghuni_nama: p.nama,
      unit_id: u.id,
      unit_kode: u.kode,
      mulai: fmtDate(mulai),
      akhir: fmtDate(akhir),
      durasi_bulan: p.tipe === 'Tetap' ? 12 : sirand(1, 6),
      harga_sewa_bulanan: t.harga_sewa,
      deposit: t.harga_sewa * 2,
      status: akhir < today ? 'Selesai' : (akhir < daysFromNow(30) ? 'Akan Berakhir' : 'Aktif'),
      tanda_tangan: 'Digital signed',
    };
  }).filter(Boolean);

  /* ---------- 14-19. tagihan & sub & pembayaran ---------- */
  const tagihan = [];
  const tagihan_sewa = [];
  const tagihan_ipl = [];
  const tagihan_listrik = [];
  const tagihan_air = [];
  const pembayaran = [];
  let tgIdx = 0, paIdx = 0;
  const monthsBack = [4, 3, 2, 1, 0];

  penghuni.forEach((p) => {
    const u = unit.find(x => x.id === p.unit_id);
    if (!u) return;
    const t = tipe_unit.find(x => x.id === u.tipe_unit_id);
    monthsBack.forEach((mb) => {
      const periode = new Date(today); periode.setMonth(periode.getMonth() - mb); periode.setDate(1);
      const periodeStr = `${periode.getFullYear()}-${String(periode.getMonth() + 1).padStart(2, '0')}`;
      const jatuh = new Date(periode); jatuh.setDate(20);
      ['Sewa', 'IPL', 'Listrik', 'Air'].forEach((jenis) => {
        let total = 0;
        if (jenis === 'Sewa') total = t.harga_sewa;
        if (jenis === 'IPL') total = t.harga_ipl;
        if (jenis === 'Listrik') total = sirand(150, 700) * 1450;
        if (jenis === 'Air') total = sirand(8, 35) * 18000;
        const isPaid = mb >= 1 ? sirand(0, 10) > 1 : sirand(0, 10) > 5;
        const isLate = !isPaid && jatuh < today;
        const status = isPaid ? 'Lunas' : (isLate ? 'Terlambat' : 'Menunggu');
        tgIdx++;
        const tagId = `TG-${String(tgIdx).padStart(5, '0')}`;
        tagihan.push({
          id: tagId, jenis, penghuni_id: p.id, penghuni_nama: p.nama,
          unit_id: u.id, unit_kode: u.kode, gedung_id: u.gedung_id,
          periode: periodeStr, total, jatuh_tempo: fmtDate(jatuh),
          tgl_terbit: fmtDate(periode), status,
        });
        if (jenis === 'Sewa') {
          tagihan_sewa.push({ id: `TGS-${tagId}`, tagihan_id: tagId, kontrak_id: kontrak_sewa.find(k => k.penghuni_id === p.id)?.id || '-', sewa_bulanan: t.harga_sewa });
        }
        if (jenis === 'IPL') {
          tagihan_ipl.push({ id: `TGI-${tagId}`, tagihan_id: tagId, biaya_dasar: t.harga_ipl, layanan: 'Pengelolaan & Kebersihan' });
        }
        if (jenis === 'Listrik') {
          const kwh = sirand(150, 700);
          tagihan_listrik.push({ id: `TGL-${tagId}`, tagihan_id: tagId, kwh_pakai: kwh, tarif_per_kwh: 1450, biaya_admin: 5000 });
        }
        if (jenis === 'Air') {
          const m3 = sirand(8, 35);
          tagihan_air.push({ id: `TGA-${tagId}`, tagihan_id: tagId, m3_pakai: m3, tarif_per_m3: 18000, biaya_admin: 3500 });
        }
        if (isPaid) {
          paIdx++;
          const tglBayar = new Date(jatuh); tglBayar.setDate(jatuh.getDate() - sirand(0, 5));
          pembayaran.push({
            id: `PB-${String(paIdx).padStart(5, '0')}`,
            tagihan_id: tagId,
            penghuni_id: p.id,
            penghuni_nama: p.nama,
            metode: spick(['Transfer Bank', 'Virtual Account', 'E-Wallet', 'Tunai']),
            jumlah: total,
            tanggal: fmtDate(tglBayar),
            status: 'Terverifikasi',
            no_referensi: `REF-${irand(100000, 999999)}`,
          });
        }
      });
    });
  });

  /* ---------- 20-22. listrik utilities ---------- */
  const trafo_listrik = gedung.map((g, idx) => ({
    id: `TR-${String(idx + 1).padStart(2, '0')}`,
    gedung_id: g.id,
    kapasitas_kva: sirand(8, 16) * 100,
    tegangan_kv: 20,
    pabrikan: spick(['Schneider', 'ABB', 'Siemens', 'Mitsubishi']),
    tahun_pasang: 2018,
    status: spick(['Normal', 'Normal', 'Normal', 'Maintenance']),
    suhu_oli_c: sirand(45, 75),
    beban_persen: sirand(40, 88),
  }));

  const meteran_listrik = unit.map((u, idx) => ({
    id: `ML-${String(idx + 1).padStart(4, '0')}`,
    unit_id: u.id,
    unit_kode: u.kode,
    trafo_id: trafo_listrik.find(t => t.gedung_id === u.gedung_id)?.id,
    no_meter: `EM${irand(100000, 999999)}`,
    pabrikan: spick(['Itron', 'Landis+Gyr', 'EDMI']),
    pasang: fmtDate(daysAgo(sirand(180, 1500))),
    status: spick(['Aktif', 'Aktif', 'Aktif', 'Gangguan']),
  }));

  const log_pemakaian_listrik = [];
  // Sample 2000 entries spanning 30 days for first 80 meters
  meteran_listrik.slice(0, 80).forEach((m, mi) => {
    for (let d = 29; d >= 0; d--) {
      const date = daysAgo(d);
      const kwh = +(sirand(8, 28) + sirand(0, 15) / 10).toFixed(2);
      log_pemakaian_listrik.push({
        id: `LL-${mi}-${d}`,
        meteran_id: m.id,
        unit_id: m.unit_id,
        waktu: fmtDate(date),
        kwh: kwh,
      });
    }
  });

  /* ---------- 23-25. air utilities ---------- */
  const sumber_air = [
    { id: 'SA-01', gedung_id: 'GD-01', tipe: 'PDAM', kapasitas_m3: 600, status: 'Normal', tekanan_bar: 3.4 },
    { id: 'SA-02', gedung_id: 'GD-01', tipe: 'Sumur Bor', kapasitas_m3: 200, status: 'Normal', tekanan_bar: 2.8 },
    { id: 'SA-03', gedung_id: 'GD-02', tipe: 'PDAM', kapasitas_m3: 480, status: 'Normal', tekanan_bar: 3.1 },
    { id: 'SA-04', gedung_id: 'GD-03', tipe: 'PDAM', kapasitas_m3: 220, status: 'Maintenance', tekanan_bar: 2.0 },
  ];
  const meteran_air = unit.map((u, idx) => ({
    id: `MA-${String(idx + 1).padStart(4, '0')}`,
    unit_id: u.id,
    unit_kode: u.kode,
    sumber_id: sumber_air.find(s => s.gedung_id === u.gedung_id)?.id,
    no_meter: `WM${irand(100000, 999999)}`,
    pasang: fmtDate(daysAgo(sirand(180, 1500))),
    status: spick(['Aktif', 'Aktif', 'Aktif', 'Gangguan']),
  }));
  const log_pemakaian_air = [];
  meteran_air.slice(0, 60).forEach((m, mi) => {
    for (let d = 29; d >= 0; d--) {
      log_pemakaian_air.push({
        id: `LA-${mi}-${d}`,
        meteran_id: m.id,
        unit_id: m.unit_id,
        waktu: fmtDate(daysAgo(d)),
        m3: +(sirand(2, 12) + sirand(0, 9) / 10).toFixed(2),
      });
    }
  });

  /* ---------- 26-27. sensor suhu & log ---------- */
  const sensor_suhu = [];
  gedung.forEach((g) => {
    for (let i = 1; i <= Math.min(g.jumlah_lantai, 6); i++) {
      sensor_suhu.push({
        id: `SS-${g.id}-${i}`,
        gedung_id: g.id,
        lantai_id: lantai.find(l => l.gedung_id === g.id && l.nomor === i)?.id,
        lokasi: spick(['Koridor', 'Lobby Lantai', 'Ruang Mesin', 'R. Genset', 'Rooftop', 'Ruang MEP']),
        tipe: spick(['DHT22', 'PT100', 'BME280']),
        status: spick(['Normal', 'Normal', 'Normal', 'Normal', 'Gangguan']),
        nilai_terkini_c: +(sirand(22, 35) + sirand(0, 9) / 10).toFixed(1),
      });
    }
  });
  const log_suhu = [];
  sensor_suhu.forEach((s, si) => {
    for (let h = 23; h >= 0; h--) {
      const t = new Date(today); t.setHours(t.getHours() - h);
      log_suhu.push({
        id: `LS-${si}-${h}`,
        sensor_id: s.id,
        waktu: t.toISOString(),
        suhu_c: +(sirand(22, 35) + sirand(0, 9) / 10).toFixed(1),
      });
    }
  });

  /* ---------- 28. fasilitas ---------- */
  const fasilitasNames = [
    { nama: 'Kolam Renang', icon: 'ri-contrast-drop-line', img: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&h=400&fit=crop' },
    { nama: 'Gym & Fitness', icon: 'ri-run-line', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&h=400&fit=crop' },
    { nama: 'Co-working Lounge', icon: 'ri-macbook-line', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop' },
    { nama: 'Function Hall', icon: 'ri-presentation-line', img: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=600&h=400&fit=crop' },
    { nama: 'Rooftop Garden', icon: 'ri-plant-line', img: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&h=400&fit=crop' },
    { nama: 'Mini Market', icon: 'ri-shopping-cart-line', img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=600&h=400&fit=crop' },
    { nama: 'Children Playground', icon: 'ri-game-line', img: 'https://images.unsplash.com/photo-1568580880-0651de54e5fb?w=600&h=400&fit=crop' },
    { nama: 'Laundry Service', icon: 'ri-shirt-line', img: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=600&h=400&fit=crop' },
    { nama: 'Mushola', icon: 'ri-building-2-line', img: 'https://images.unsplash.com/photo-1540202404-1b927e27fa8b?w=600&h=400&fit=crop' },
    { nama: 'Lobby Cafe', icon: 'ri-cup-line', img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop' },
  ];
  const fasilitas = [];
  gedung.forEach((g, gi) => {
    fasilitasNames.forEach((f, fi) => {
      if (gi === 2 && fi > 5) return; // Wisma has fewer
      fasilitas.push({
        id: `FAS-${g.id}-${String(fi + 1).padStart(2, '0')}`,
        gedung_id: g.id,
        nama: f.nama,
        icon: f.icon,
        foto: f.img,
        kapasitas: sirand(10, 80),
        jam_operasional: '06:00 - 22:00',
        status: spick(['Aktif', 'Aktif', 'Aktif', 'Aktif', 'Maintenance']),
        lantai: spick(['Ground', 'Lantai 2', 'Rooftop', 'Basement']),
      });
    });
  });

  /* ---------- 29-30. lift & log status ---------- */
  const lift = [];
  gedung.forEach((g) => {
    if (g.tipe === 'Wisma') return;
    for (let i = 1; i <= 3; i++) {
      lift.push({
        id: `LF-${g.id}-${i}`,
        gedung_id: g.id,
        kode: `LIFT-${g.id.split('-')[1]}-${String.fromCharCode(64 + i)}`,
        kapasitas_kg: spick([800, 1000, 1350]),
        kapasitas_orang: spick([10, 13, 17]),
        pabrikan: spick(['Otis', 'KONE', 'Schindler', 'Mitsubishi']),
        status: spick(['Normal', 'Normal', 'Normal', 'Maintenance', 'Gangguan']),
        terakhir_servis: fmtDate(daysAgo(sirand(7, 90))),
      });
    }
  });
  const log_status_lift = [];
  lift.forEach((lf, li) => {
    for (let d = 29; d >= 0; d--) {
      const ev = sirand(0, 100);
      if (ev > 80) {
        log_status_lift.push({
          id: `LSL-${li}-${d}`,
          lift_id: lf.id,
          waktu: fmtDate(daysAgo(d)),
          status: spick(['Normal', 'Inspeksi', 'Maintenance', 'Gangguan Sensor', 'Reset']),
          deskripsi: spick(['Operasi normal', 'Pemeriksaan rutin', 'Penggantian kabel', 'Reset sistem', 'Kalibrasi sensor pintu']),
          oleh: pick(karyawan).nama,
        });
      }
    }
  });

  /* ---------- 31. status_fasilitas ---------- */
  const status_fasilitas = [];
  fasilitas.forEach((f, fi) => {
    for (let d = 9; d >= 0; d--) {
      status_fasilitas.push({
        id: `SF-${fi}-${d}`,
        fasilitas_id: f.id,
        waktu: fmtDate(daysAgo(d)),
        status: spick(['Aktif', 'Aktif', 'Aktif', 'Aktif', 'Maintenance', 'Gangguan']),
        oleh: pick(karyawan).nama,
        catatan: spick(['Operasi normal', 'Pengecekan rutin', 'Pembersihan area', 'Perbaikan minor', 'Inspeksi keselamatan']),
      });
    }
  });

  /* ---------- 32-33. housekeeping ---------- */
  const jadwal_housekeeping = [];
  const hkStaff = karyawan.filter(k => ['JB-10', 'JB-11'].includes(k.jabatan_id));
  const areas = ['Lobby Tower Surya', 'Lobby Tower Kartika', 'Koridor Lt 3 Tower Surya', 'Koridor Lt 5 Kartika', 'Function Hall', 'Rooftop Garden', 'Gym Tower Surya', 'Pool Deck', 'Lift Lobby', 'Toilet Umum'];
  for (let i = 0; i < 30; i++) {
    const tgl = daysAgo(sirand(0, 14));
    const status = tgl < today ? spick(['Selesai', 'Selesai', 'Selesai', 'Dalam Proses', 'Dijadwalkan']) : 'Dijadwalkan';
    jadwal_housekeeping.push({
      id: `JH-${String(i + 1).padStart(3, '0')}`,
      karyawan_id: pick(hkStaff)?.id || 'KR-018',
      karyawan_nama: pick(hkStaff)?.nama || '-',
      area: spick(areas),
      tgl_jadwal: fmtDate(tgl),
      jam_mulai: `${String(sirand(7, 16)).padStart(2, '0')}:00`,
      durasi_menit: sirand(30, 180),
      tipe: spick(['Cleaning Reguler', 'Deep Clean', 'Inspeksi', 'Persiapan Acara']),
      status,
    });
  }
  const laporan_housekeeping = jadwal_housekeeping.filter(j => j.status === 'Selesai').map((j, idx) => ({
    id: `LH-${String(idx + 1).padStart(3, '0')}`,
    jadwal_id: j.id,
    karyawan_nama: j.karyawan_nama,
    area: j.area,
    waktu_selesai: j.tgl_jadwal,
    durasi_aktual_menit: sirand(j.durasi_menit - 15, j.durasi_menit + 30),
    rating: sirand(3, 5),
    catatan: spick(['Selesai sesuai standar', 'Ada keluhan minor namun tertangani', 'Sangat bersih, penghuni puas', 'Perlu peralatan tambahan']),
    foto: spick(['https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=300&h=200&fit=crop','https://images.unsplash.com/photo-1581578017093-cd30fce4eeb7?w=300&h=200&fit=crop']),
  }));

  /* ---------- 34. vendor ---------- */
  const vendor = [
    { id: 'VD-01', nama: 'CV Surya Teknik Mandiri', kategori: 'Listrik', kontak: 'Bapak Surya', telepon: '0271-555-0011', email: 'surya@suryateknik.id', rating: 4.7, sla_jam: 6, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=200&h=200&fit=crop' },
    { id: 'VD-02', nama: 'PT Aqua Rekayasa', kategori: 'Plumbing', kontak: 'Ibu Wati', telepon: '0271-555-0022', email: 'wati@aquarekayasa.co.id', rating: 4.5, sla_jam: 8, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=200&h=200&fit=crop' },
    { id: 'VD-03', nama: 'CV Sejuk Abadi', kategori: 'AC & HVAC', kontak: 'Bapak Hartono', telepon: '0271-555-0033', email: 'hartono@sejukabadi.id', rating: 4.3, sla_jam: 12, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1597149961419-a8e65fcb29be?w=200&h=200&fit=crop' },
    { id: 'VD-04', nama: 'PT Lift Service Indonesia', kategori: 'Lift', kontak: 'Bapak Joko', telepon: '021-555-0044', email: 'joko@liftservice.co.id', rating: 4.8, sla_jam: 4, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1593696140826-c58b021acf8b?w=200&h=200&fit=crop' },
    { id: 'VD-05', nama: 'CV Bersih Sejahtera', kategori: 'Cleaning Supplies', kontak: 'Ibu Rini', telepon: '0271-555-0055', email: 'rini@bersih.id', rating: 4.2, sla_jam: 24, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=200&fit=crop' },
    { id: 'VD-06', nama: 'PT Pest Control Nusantara', kategori: 'Pest Control', kontak: 'Bapak Indra', telepon: '021-555-0066', email: 'indra@pestcontrol.id', rating: 4.6, sla_jam: 24, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1569163139394-de4798aa62b6?w=200&h=200&fit=crop' },
    { id: 'VD-07', nama: 'CV Taman Hijau', kategori: 'Landscape', kontak: 'Ibu Sari', telepon: '0271-555-0077', email: 'sari@tamanhijau.id', rating: 4.4, sla_jam: 48, kontrak_aktif: false, foto: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=200&h=200&fit=crop' },
    { id: 'VD-08', nama: 'PT Genset Prima', kategori: 'Genset & Power', kontak: 'Bapak Ahmad', telepon: '021-555-0088', email: 'ahmad@gensetprima.id', rating: 4.5, sla_jam: 6, kontrak_aktif: true, foto: 'https://images.unsplash.com/photo-1581090700227-1e37b190418e?w=200&h=200&fit=crop' },
  ];

  /* ---------- 35. work_order_maintenance ---------- */
  const work_order_maintenance = [];
  const woProblems = ['AC bocor air', 'Kran wastafel rusak', 'Lampu koridor mati', 'Pintu lift sensor error', 'Saluran air tersumbat', 'Genset perlu service', 'Pompa air bermasalah', 'Kebocoran atap', 'Sensor suhu tidak akurat', 'Meteran listrik mati'];
  for (let i = 0; i < 24; i++) {
    const v = pick(vendor);
    const u = pick(unit);
    const waktu = daysAgo(sirand(0, 30));
    const stat = waktu < daysAgo(7) ? spick(['Selesai', 'Selesai', 'Selesai', 'Dalam Proses']) : spick(['Dalam Proses', 'Dijadwalkan', 'Menunggu', 'Selesai']);
    work_order_maintenance.push({
      id: `WO-${String(i + 1).padStart(4, '0')}`,
      vendor_id: v.id,
      vendor_nama: v.nama,
      kategori: v.kategori,
      unit_id: u.id,
      unit_kode: u.kode,
      gedung_id: u.gedung_id,
      deskripsi: spick(woProblems),
      prioritas: spick(['Rendah', 'Sedang', 'Tinggi', 'Kritis']),
      tgl_dilaporkan: fmtDate(waktu),
      tgl_target: fmtDate(daysFromNow(sirand(-2, 7))),
      tgl_selesai: stat === 'Selesai' ? fmtDate(daysAgo(sirand(0, 5))) : null,
      biaya: stat === 'Selesai' ? sirand(150, 2500) * 1000 : null,
      status: stat,
      pelapor: pick(penghuni).nama,
    });
  }

  /* ---------- 36. penalty_kerusakan ---------- */
  const penalty_kerusakan = [];
  for (let i = 0; i < 12; i++) {
    const p = pick(penghuni);
    penalty_kerusakan.push({
      id: `PN-${String(i + 1).padStart(3, '0')}`,
      penghuni_id: p.id,
      penghuni_nama: p.nama,
      unit_id: p.unit_id,
      unit_kode: p.unit_kode,
      deskripsi: spick(['Kerusakan dinding ruang tamu', 'Pintu kamar mandi rusak', 'AC unit indoor pecah', 'Wastafel pecah', 'Lantai kayu tergores', 'Cat dinding tercoret']),
      tgl_kejadian: fmtDate(daysAgo(sirand(7, 60))),
      denda: sirand(200, 1500) * 1000,
      status: spick(['Lunas', 'Menunggu', 'Terlambat', 'Lunas']),
      keterangan: 'Sesuai SOP penalti kerusakan unit.',
    });
  }

  /* ---------- 37. aset_properti ---------- */
  const asetNames = ['Sofa 3-seater', 'Smart TV 55"', 'Mesin Cuci', 'Kulkas 2-pintu', 'Microwave', 'Air Conditioner', 'Water Heater', 'Lampu Gantung', 'Karpet Ruang Tamu', 'Meja Kerja', 'Lemari Pakaian', 'Kompor Induksi'];
  const aset_properti = [];
  unit.slice(0, 100).forEach((u, idx) => {
    const count = sirand(2, 5);
    for (let i = 0; i < count; i++) {
      aset_properti.push({
        id: `AS-${String(aset_properti.length + 1).padStart(4, '0')}`,
        unit_id: u.id,
        unit_kode: u.kode,
        nama: spick(asetNames),
        merek: spick(['Samsung', 'Panasonic', 'Sharp', 'LG', 'Daikin', 'IKEA', 'Olympic', 'Polytron']),
        kondisi: spick(['Baik', 'Baik', 'Baik', 'Perlu Perawatan', 'Rusak Ringan']),
        nilai_buku: sirand(500, 8000) * 1000,
        tgl_pengadaan: fmtDate(daysAgo(sirand(60, 1500))),
      });
    }
  });

  /* ---------- 38-39. parkir & log_parkir ---------- */
  const parkir = [];
  gedung.forEach((g) => {
    const count = g.tipe === 'Wisma' ? 24 : 80;
    for (let i = 1; i <= count; i++) {
      const tipe = i % 5 === 0 ? 'Motor' : 'Mobil';
      parkir.push({
        id: `PK-${g.id}-${String(i).padStart(3, '0')}`,
        gedung_id: g.id,
        kode_slot: `${g.id.split('-')[1]}-${tipe[0]}-${String(i).padStart(3, '0')}`,
        tipe,
        zona: spick(['B1', 'B2', 'GF']),
        status: spick(['Terisi', 'Terisi', 'Terisi', 'Tersedia', 'Reserved']),
        reserved_for: sirand(0, 8) > 6 ? pick(penghuni).nama : null,
      });
    }
  });
  const log_parkir = [];
  for (let i = 0; i < 200; i++) {
    const slot = pick(parkir);
    const masuk = daysAgo(sirand(0, 7)); masuk.setHours(sirand(6, 22), sirand(0, 59));
    const keluar = new Date(masuk); keluar.setHours(keluar.getHours() + sirand(1, 12));
    const isOut = sirand(0, 9) > 1;
    log_parkir.push({
      id: `LP-${String(i + 1).padStart(4, '0')}`,
      parkir_id: slot.id,
      kode_slot: slot.kode_slot,
      gedung_id: slot.gedung_id,
      kendaraan: `${spick(['B','AD','AB','AA','D','H'])} ${irand(1000, 9999)} ${spick(['XYZ','ABC','DEF','GHI','JKL','MNO','PQR'])}`,
      tipe: slot.tipe,
      jam_masuk: masuk.toISOString(),
      jam_keluar: isOut ? keluar.toISOString() : null,
      durasi_menit: isOut ? Math.round((keluar - masuk) / 60000) : null,
      tarif: isOut ? sirand(2, 25) * 1000 : null,
      pemilik_jenis: spick(['Penghuni', 'Penghuni', 'Tamu', 'Karyawan']),
    });
  }

  /* ---------- 40. notifikasi ---------- */
  const notifTypes = [
    { judul: 'Tagihan jatuh tempo', icon: 'ri-bill-line', kanal: 'Email', target: 'Penghuni' },
    { judul: 'Pembayaran terverifikasi', icon: 'ri-checkbox-circle-line', kanal: 'Aplikasi', target: 'Penghuni' },
    { judul: 'Maintenance dijadwalkan', icon: 'ri-tools-line', kanal: 'SMS', target: 'Penghuni' },
    { judul: 'Tamu menunggu di lobby', icon: 'ri-user-3-line', kanal: 'Aplikasi', target: 'Penghuni' },
    { judul: 'Lift gangguan terdeteksi', icon: 'ri-alarm-warning-line', kanal: 'Aplikasi', target: 'Staff' },
    { judul: 'Suhu ruang mesin tinggi', icon: 'ri-temp-hot-line', kanal: 'Aplikasi', target: 'Staff' },
    { judul: 'Stok housekeeping menipis', icon: 'ri-shopping-bag-line', kanal: 'Email', target: 'Staff' },
    { judul: 'Kontrak akan berakhir', icon: 'ri-calendar-event-line', kanal: 'Email', target: 'Penghuni' },
    { judul: 'Parkir reservasi dikonfirmasi', icon: 'ri-car-line', kanal: 'Aplikasi', target: 'Penghuni' },
    { judul: 'Inspeksi fasilitas selesai', icon: 'ri-shield-check-line', kanal: 'Aplikasi', target: 'Staff' },
  ];
  const notifikasi = [];
  for (let i = 0; i < 30; i++) {
    const t = spick(notifTypes);
    const target = t.target === 'Penghuni' ? pick(penghuni) : pick(karyawan);
    notifikasi.push({
      id: `NT-${String(i + 1).padStart(3, '0')}`,
      judul: t.judul,
      pesan: `Detail terkait ${t.judul.toLowerCase()} untuk ${target.nama}.`,
      target_type: t.target,
      target_id: target.id,
      target_nama: target.nama,
      kanal: t.kanal,
      icon: t.icon,
      tingkat: spick(['Info', 'Info', 'Peringatan', 'Penting']),
      waktu: daysAgo(sirand(0, 14)).toISOString(),
      dibaca: sirand(0, 9) > 4,
    });
  }

  /* ---------- expose ---------- */
  global.DATA = {
    gedung, lantai, tipe_unit, unit, denah_unit,
    departemen, jabatan, karyawan,
    penghuni, penghuni_tetap, penghuni_sementara, pengunjung, kontrak_sewa,
    tagihan, tagihan_sewa, tagihan_ipl, tagihan_listrik, tagihan_air, pembayaran,
    trafo_listrik, meteran_listrik, log_pemakaian_listrik,
    sumber_air, meteran_air, log_pemakaian_air,
    sensor_suhu, log_suhu,
    fasilitas, lift, log_status_lift, status_fasilitas,
    jadwal_housekeeping, laporan_housekeeping,
    vendor, work_order_maintenance, penalty_kerusakan, aset_properti,
    parkir, log_parkir,
    notifikasi,
  };
})(window);
