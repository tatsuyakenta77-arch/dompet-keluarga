/* DompetKeluarga — data contoh keluarga Prasetyo, November 2026.
   Semua angka konsisten: total pengeluaran November adalah jumlah transaksi di bawah ini
   (Rp8.195.000), pemasukan Rp14.500.000, sisa Rp6.305.000. Riwayat Juli–Oktober dipakai
   grafik tren dan perbandingan bulan. */
window.DK_DATA = {
  household: "Keluarga Prasetyo",
  members: "Ayah, Ibu, dan dua anak (Jakarta)",
  monthLabel: "November 2026",
  monthKey: "2026-11",
  currency: "Rp",

  expenseCategories: [
    "Belanja Harian", "Makan & Minum", "Transport", "Listrik & Air",
    "Internet & HP", "Pendidikan", "Kesehatan", "Hiburan", "Cicilan & Hutang", "Lainnya"
  ],
  incomeCategories: ["Gaji", "Freelance", "Lainnya"],

  budgets: {
    "Belanja Harian": 2800000,
    "Makan & Minum": 750000,
    "Transport": 600000,
    "Listrik & Air": 500000,
    "Internet & HP": 450000,
    "Pendidikan": 600000,
    "Kesehatan": 500000,
    "Hiburan": 350000,
    "Cicilan & Hutang": 1250000,
    "Lainnya": 200000
  },

  /* Riwayat bulanan (bulan selesai): pemasukan vs pengeluaran. */
  history: [
    { month: "Jul 2026", income: 14200000, expense: 10850000 },
    { month: "Agu 2026", income: 14500000, expense: 11300000 },
    { month: "Sep 2026", income: 14500000, expense: 10950000 },
    { month: "Okt 2026", income: 15100000, expense: 11620000 }
  ],

  goals: [
    { id: "g1", name: "Dana Darurat", target: 30000000, saved: 18750000, note: "6 bulan biaya hidup — jaga-jaga bila ada hal tak terduga." },
    { id: "g2", name: "Liburan Keluarga ke Bali", target: 8000000, saved: 5200000, note: "Berangkat saat libur sekolah Desember — tiket dan hotel." },
    { id: "g3", name: "DP Rumah", target: 50000000, saved: 12400000, note: "Menabung Rp1.500.000 setiap bulan dari sisa anggaran." },
    { id: "g4", name: "Laptop untuk Anak", target: 7500000, saved: 7500000, note: "Tercapai! Dibeli 18 November 2026 untuk belajar dan tugas sekolah." }
  ],

  transactions: [
    { id: "t01", date: "2026-11-01", type: "income", category: "Gaji", desc: "Gaji bulanan Ayah", amount: 12500000 },
    { id: "t02", date: "2026-11-02", type: "expense", category: "Belanja Harian", desc: "Pasar tradisional — sayur, ayam, buah", amount: 385000 },
    { id: "t03", date: "2026-11-03", type: "expense", category: "Transport", desc: "Bensin motor", amount: 50000 },
    { id: "t04", date: "2026-11-03", type: "expense", category: "Makan & Minum", desc: "Warteg — makan siang", amount: 45000 },
    { id: "t05", date: "2026-11-04", type: "expense", category: "Belanja Harian", desc: "Supermarket mingguan", amount: 642000 },
    { id: "t06", date: "2026-11-05", type: "expense", category: "Internet & HP", desc: "Paket data keluarga", amount: 150000 },
    { id: "t07", date: "2026-11-06", type: "expense", category: "Pendidikan", desc: "Les matematika anak", amount: 350000 },
    { id: "t08", date: "2026-11-07", type: "expense", category: "Makan & Minum", desc: "Kopi dan sarapan", amount: 62000 },
    { id: "t09", date: "2026-11-08", type: "expense", category: "Transport", desc: "Tol dan parkir", amount: 85000 },
    { id: "t10", date: "2026-11-09", type: "expense", category: "Belanja Harian", desc: "Pasar tradisional — ikan, telur, beras", amount: 412000 },
    { id: "t11", date: "2026-11-10", type: "expense", category: "Listrik & Air", desc: "Token listrik", amount: 300000 },
    { id: "t12", date: "2026-11-10", type: "expense", category: "Internet & HP", desc: "WiFi rumah bulanan", amount: 275000 },
    { id: "t13", date: "2026-11-11", type: "expense", category: "Hiburan", desc: "Bioskop keluarga", amount: 240000 },
    { id: "t14", date: "2026-11-12", type: "expense", category: "Kesehatan", desc: "Vitamin dan obat", amount: 185000 },
    { id: "t15", date: "2026-11-13", type: "expense", category: "Belanja Harian", desc: "Supermarket mingguan", amount: 588000 },
    { id: "t16", date: "2026-11-14", type: "expense", category: "Makan & Minum", desc: "Makan malam di resto", amount: 320000 },
    { id: "t17", date: "2026-11-15", type: "expense", category: "Transport", desc: "Bensin motor", amount: 50000 },
    { id: "t18", date: "2026-11-15", type: "income", category: "Freelance", desc: "Proyek desain lepas Ibu", amount: 2000000 },
    { id: "t19", date: "2026-11-16", type: "expense", category: "Pendidikan", desc: "Buku dan alat tulis anak", amount: 210000 },
    { id: "t20", date: "2026-11-17", type: "expense", category: "Belanja Harian", desc: "Pasar tradisional — sayur dan lauk", amount: 398000 },
    { id: "t21", date: "2026-11-18", type: "expense", category: "Listrik & Air", desc: "Air PDAM", amount: 145000 },
    { id: "t22", date: "2026-11-19", type: "expense", category: "Makan & Minum", desc: "Pesan antar — makan malam", amount: 96000 },
    { id: "t23", date: "2026-11-20", type: "expense", category: "Cicilan & Hutang", desc: "Cicilan motor bulanan", amount: 1250000 },
    { id: "t24", date: "2026-11-21", type: "expense", category: "Belanja Harian", desc: "Supermarket mingguan", amount: 615000 },
    { id: "t25", date: "2026-11-22", type: "expense", category: "Hiburan", desc: "Langganan streaming", amount: 79000 },
    { id: "t26", date: "2026-11-23", type: "expense", category: "Transport", desc: "Servis motor berkala", amount: 275000 },
    { id: "t27", date: "2026-11-24", type: "expense", category: "Kesehatan", desc: "Periksa gigi anak", amount: 450000 },
    { id: "t28", date: "2026-11-25", type: "expense", category: "Belanja Harian", desc: "Pasar tradisional — beras dan minyak", amount: 375000 },
    { id: "t29", date: "2026-11-26", type: "expense", category: "Makan & Minum", desc: "Belanja kopi", amount: 88000 },
    { id: "t30", date: "2026-11-26", type: "expense", category: "Lainnya", desc: "Iuran RT dan kebersihan", amount: 75000 }
  ]
};
