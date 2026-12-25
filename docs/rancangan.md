# Rancangan TopUpShop (disetujui 2026-12-25)

**Tujuan:** demo portofolio web top up game, dengan alur seperti Codashop dan Ourastore tetapi lebih interaktif.

**Pendekatan yang dipilih:** situs statis dengan pembayaran simulasi.
**Tidak dipilih:** pesanan lewat WhatsApp (diproses manual); toko otomatis (butuh server, payment gateway, dan pemasok).

**Bukan bagian proyek ini:** server, pembayaran asli, cek nama akun ke server game.

**Perubahan 2026-12-25:** kaset memakai ikon resmi tiap game atas permintaan pemilik proyek, menggantikan ilustrasi buatan sendiri. Sumbernya tercatat di `README.md`.

## Gagasan: mesin top up
Tampilan cerah seperti mesin mainan: dinding lavender, mesin ungu, tombol kuning, layar ungu malam (awalnya mint dan merah, diganti 2026-12-25 atas permintaan).

- **Beranda:** rak kaset yang berputar tanpa ujung dan miring mengikuti kursor, pencarian langsung, filter kategori, layar mesin yang menampilkan game yang ditunjuk, promo dengan hitung mundur sampai tengah malam, dan penggeser "punya uang segini, dapat apa?".
- **Halaman game:** kaset masuk ke mesin; isi akun, tekan nominal, pilih pembayaran. Struk tercetak langsung.
- **Bayar:** dialog simulasi berlabel jelas, koin jatuh, struk lunas.
- **Cek transaksi:** cari nomor struk; data hanya di browser pembeli.

## Aturan hitung (`src/lib/harga.mjs`, diuji di `test/`)
- Diskon dihitung dari harga, dibatasi maksimalnya, dan tidak pernah melebihi harga.
- Biaya pembayaran dihitung dari harga setelah diskon, dibulatkan ke atas.
- Promo di bawah belanja minimal ditolak dengan pesan jelas.
- Tiga promo berlaku tiap hari dan daftarnya bergilir tengah malam.
- Kode promo tidak peka huruf besar atau spasi. Spasi di ID angka dibuang.
- Wajib masuk sebelum bayar (ditambahkan 25 Desember 2026). Akun demo tersimpan di browser; melihat dan mengisi mesin tetap bebas, dan isian tidak hilang saat diminta masuk. Riwayat terpisah per akun.
- Riwayat yang rusak di browser dianggap kosong, bukan membuat halaman gagal.

## Teknis
Astro statis, data JSON, tanpa database. Tes memakai `node --test`. Animasi dimatikan untuk `prefers-reduced-motion`.
