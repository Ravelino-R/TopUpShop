# Rencana kerja TopUpShop

Rancangan: `docs/rancangan.md`. Dikerjakan berurutan dalam satu sesi.

1. **Data dan hitungan.** `src/data/*.json`, `src/lib/harga.mjs`, `src/lib/pesanan.mjs`. Selesai bila `npm test` lulus.
2. **Beranda.** `Kaset.astro`, `Gambar.astro`, `index.astro`, `scripts/beranda.ts`. Selesai bila cari, filter, geser, layar mesin, promo, dan penggeser uang bekerja.
3. **Mesin top up.** `game/[id].astro`, `scripts/mesin.ts`. Selesai bila isian salah ditolak, struk mengikuti pilihan, dan pesanan simulasi tersimpan.
4. **Cek transaksi, 404, README.** Selesai bila nomor struk dari langkah 3 ditemukan.
5. **Uji browser** di desktop dan ponsel, termasuk keyboard dan konsol.

Yang paling rawan: kode promo huruf kecil, nominal diganti setelah promo dipasang, ID berspasi, riwayat browser rusak, metode bayar dengan minimal belanja.
