# dompet-keluarga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/tatsuyakenta77-arch/dompet-keluarga/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/tatsuyakenta77-arch/dompet-keluarga/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**DompetKeluarga** — situs anggaran rumah tangga untuk keluarga Indonesia. Berjalan sepenuhnya dari file statis, tanpa jaringan: buka `app/index.html` di browser desktop atau HP.

## Yang bisa dilakukan

- **Dashboard** — ringkasan November 2026: pemasukan Rp14.500.000, pengeluaran Rp8.195.000, sisa Rp6.305.000 (43% ditabung), diagram donat pengeluaran per kategori, tren 5 bulan, transaksi terbaru, dan tiga langkah hemat minggu ini.
- **Transaksi** — tambah, ubah, dan hapus pemasukan/pengeluaran; saring berdasarkan jenis dan kategori; cari berdasarkan keterangan. Perubahan langsung mengubah Dashboard, Anggaran, dan Laporan.
- **Anggaran** — anggaran per kategori dengan progress bar vs realisasi (Belanja Harian 122% dan Kesehatan 127% sedang melewati anggaran), plus formulir ubah anggaran.
- **Laporan** — tren pemasukan vs pengeluaran Juli–November 2026, rincian pengeluaran per kategori, dan tabel perbandingan bulanan.
- **Tujuan** — empat target tabungan (Dana Darurat, Liburan ke Bali, DP Rumah, Laptop Anak) dengan progress dan formulir tambah tabungan serta tujuan baru.
- **Pengaturan** — ganti nama keluarga, unduh transaksi sebagai CSV, dan kembalikan data contoh.

Data contoh keluarga Prasetyo tersimpan hanya di `localStorage` browser — tidak ada data yang dikirim ke mana pun. Semua angka di setiap halaman dihitung dari transaksi yang sama, jadi tidak pernah berbeda.

## Run it

```sh
node serve.ts
```

Lalu buka http://localhost:8080. Atau jalankan program entri untuk menulis hasil ke `/output`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

- `app/index.html` — kerangka situs dan navigasi
- `app/style.css` — seluruh gaya (palet hijau daun + krem)
- `app/data.js` — data contoh: 30 transaksi November 2026, anggaran, riwayat bulanan, tujuan
- `app/store.js` — state di localStorage dan semua hitungan (total, per kategori, tren)
- `app/charts.js` — grafik canvas yang digambar tangan (donat, batang berkelompok, batang horizontal)
- `app/views.js` — enam halaman hash-routed
- `app/main.js` — router
- `main.ts` — program entri: menyalin `app/` dan `screenshots/` ke `/output` dan menulis `dossier.json`
- `screenshots/` — 4 render asli Chromium headless (3 desktop 1280×800, 1 HP 390×844)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
