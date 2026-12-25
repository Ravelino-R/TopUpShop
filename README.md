# TopUpShop

Demo web top up game yang bekerja seperti mesin mainan: pilih kaset di rak, isi akun, tekan nominal, lalu struknya tercetak. Pembayarannya simulasi. Rancangan: `docs/rancangan.md`.

![Beranda dengan rak kaset dan layar mesin](docs/gambar/beranda.jpg)

![Halaman Genshin Impact dengan mesin dan struk](docs/gambar/mesin.jpg)

## Perintah

Perlu Node.js 22.23.4 atau lebih baru. Kalau Node dipasang lewat fnm, tambahkan `fnm exec --using=default` di depan, misalnya `fnm exec --using=default npm.cmd run dev`.

- `npm ci`: pasang kebutuhan proyek.
- `npm run dev`: jalankan di komputer sendiri.
- `npm test`: uji hitungan harga, promo, isian akun, masuk dan daftar, dan data game.
- `npm run build`: hasil akhir di `dist`. Isi `URL` dengan alamat situs, dan `BASE` bila situs ada di subfolder, misalnya `/TopUpShop`.

## Mengubah isi

| Apa | File |
| --- | --- |
| Game, harga, dan kolom akun | `src/data/games.json` |
| Ikon game (persegi, 400 x 400) | `public/ikon/` |
| Kode promo (tiga berlaku tiap hari, bergilir) | `src/data/promo.json` |
| Cara bayar dan biayanya | `src/data/bayar.json` |
| Nama situs dan pembuat | `src/data/settings.json` |
| Warna dan huruf | bagian atas `src/styles/site.css` |

**Menambah game:** salin satu blok di `games.json`, ganti isinya, lalu simpan ikonnya sebagai `public/ikon/<id>.webp`. `npm test` memberi tahu kalau ada yang kurang.

## Batasan

Semua harga hanya contoh. Tidak ada server, pembayaran asli, atau pemeriksaan akun ke game.

Pembeli harus masuk sebelum membayar, tetapi akunnya akun demo: data akun dan riwayat hanya tersimpan di browser yang dipakai, tidak terbawa ke perangkat lain, dan kata sandi yang lupa tidak bisa dipulihkan. Kata sandi disimpan dalam bentuk acak (PBKDF2), tetapi pemeriksaannya berjalan di browser sehingga bisa dilewati. Toko sungguhan butuh server untuk ini. Kodenya di `src/lib/akun.mjs`.

Akun hanya jalan di `https` atau `localhost`. TopUpShop tidak berafiliasi dengan penerbit game mana pun.

## Ikon game

Ikon dan logo adalah milik penerbitnya dan dipakai untuk mengenali game di demo ini. Diambil 25 Desember 2026 dari halaman App Store masing-masing aplikasi, kecuali Valorant (playvalorant.com) dan Google Play (gstatic.com milik Google). Untuk toko sungguhan, minta izin atau pakai materi dari program mitra penerbit.
