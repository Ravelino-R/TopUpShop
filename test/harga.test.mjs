import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { hitung, cekAkun, rapikan, cariGame, dapatApa, namaPaket, sisaHari, promoHari, nomorStruk, rupiah } from '../src/lib/harga.mjs';
import { ambil, simpan, cari } from '../src/lib/pesanan.mjs';

const baca = (n) => JSON.parse(readFileSync(new URL(`../src/data/${n}.json`, import.meta.url)));
const games = baca('games'), promo = baca('promo'), bayar = baca('bayar');
const m = (id) => bayar.find((b) => b.id === id);
const g = (id) => games.find((x) => x.id === id);

test('total tanpa promo memakai biaya yang dibulatkan ke atas', () => {
  const h = hitung({ harga: 23500, metode: m('qris'), promo });
  assert.deepEqual([h.diskon, h.biaya, h.total], [0, 165, 23665]); // 0,7% x 23.500 = 164,5
  assert.equal(hitung({ harga: 50000, metode: m('gopay'), promo }).biaya, 1000);
  assert.equal(hitung({ harga: 23500, metode: m('bca'), promo }).total, 27500);
});

test('promo: huruf kecil dan spasi diterima, diskon dibatasi, biaya setelah diskon', () => {
  const h = hitung({ harga: 100000, metode: m('gopay'), kode: ' hemat5 ', promo });
  assert.deepEqual([h.kode, h.diskon, h.biaya, h.total], ['HEMAT5', 5000, 1900, 96900]);
  assert.equal(hitung({ harga: 935000, kode: 'HEMAT5', promo }).diskon, 10000);
});

test('promo ditolak bila tidak dikenal atau belanja kurang', () => {
  const kurang = hitung({ harga: 8000, kode: 'HEMAT5', promo });
  assert.equal(kurang.diskon, 0);
  assert.match(kurang.pesanPromo, /Rp20\.000/);
  assert.match(hitung({ harga: 8000, kode: 'NGASAL', promo }).pesanPromo, /tidak berlaku hari ini/);
  assert.equal(hitung({ harga: 8000, kode: '  ', promo }).pesanPromo, '');
});

test('diskon tidak pernah melebihi harga', () => {
  const h = hitung({ harga: 1000, kode: 'X', promo: [{ kode: 'X', persen: 0, tetap: 3000, maks: 3000, min: 0 }] });
  assert.equal(h.total, 0);
});

test('metode bayar di bawah minimal diberi pesan', () => {
  assert.match(hitung({ harga: 8000, metode: m('bca'), promo }).pesanMetode, /Rp10\.000/);
  assert.equal(hitung({ harga: 10000, metode: m('bca'), promo }).pesanMetode, '');
});

test('akun: spasi di ID angka dibuang, isian salah ditolak', () => {
  const ml = g('mobile-legends');
  assert.equal(rapikan(ml.akun[0], ' 1234 5678 '), '12345678');
  assert.deepEqual(cekAkun(ml, { id: '1234 5678', zona: '2045' }), {});
  assert.deepEqual(Object.keys(cekAkun(ml, { id: 'abc', zona: '' })), ['id', 'zona']);
  assert.deepEqual(cekAkun(g('valorant'), { id: 'Nama Saya#ID1' }), {});
  assert.deepEqual(Object.keys(cekAkun(g('valorant'), { id: 'NamaSaya' })), ['id']);
  assert.deepEqual(Object.keys(cekAkun(g('genshin-impact'), { id: '812345678', server: 'Mars' })), ['server']);
});

test('cari game menurut nama, penerbit, dan kategori', () => {
  assert.deepEqual(cariGame(games, 'mobile legend', 'semua').map((x) => x.id), ['mobile-legends']);
  assert.equal(cariGame(games, 'HOYO', 'semua').length, 2);
  assert.equal(cariGame(games, '', 'voucher').length, 2);
  assert.equal(cariGame(games, 'zzz', 'semua').length, 0);
});

test('dapat apa: paket termahal yang masih cukup', () => {
  assert.equal(dapatApa(g('mobile-legends'), 50000).jumlah, 172);
  assert.equal(dapatApa(g('valorant'), 50000), null);
  assert.equal(namaPaket(g('mobile-legends'), { jumlah: 2195 }), '2.195 Diamond');
  assert.equal(namaPaket(g('steam-wallet'), { jumlah: 12000 }), 'Voucher Rp12.000');
});

test('promo bergilir tiap hari, selalu tiga, dan semua kebagian', () => {
  const kode = (tgl) => promoHari(promo, new Date(2026, 11, tgl, 23, 59)).map((p) => p.kode).join();
  const lima = [25, 26, 27, 28, 29].map(kode);
  assert.ok(lima.every((k) => k.split(',').length === 3));
  assert.equal(new Set(lima).size, 5);
  assert.equal(new Set(lima.join().split(',')).size, promo.length);
  assert.equal(kode(25), kode(30));
});

test('waktu dan nomor struk', () => {
  assert.equal(sisaHari(new Date(2026, 11, 25, 23, 59, 50)), '00:00:10');
  assert.equal(sisaHari(new Date(2026, 11, 25, 0, 0, 0)), '24:00:00');
  assert.match(nomorStruk(new Date(2026, 11, 5)), /^TUS-051226-[A-HJ-NP-Z2-9]{5}$/);
  assert.equal(rupiah(1234567), 'Rp1.234.567');
});

const gudang = (isi) => ({ isi, getItem() { return this.isi ?? null; }, setItem(_, v) { this.isi = v; }, removeItem() { this.isi = null; } });

test('riwayat: simpan, cari, dan tahan data rusak', () => {
  const s = gudang();
  assert.equal(simpan(s, { nomor: 'TUS-251226-AAAAA' }), true);
  simpan(s, { nomor: 'TUS-251226-BBBBB' });
  assert.deepEqual(ambil(s).map((p) => p.nomor), ['TUS-251226-BBBBB', 'TUS-251226-AAAAA']);
  assert.equal(cari(s, ' tus-251226-aaaaa ').nomor, 'TUS-251226-AAAAA');
  assert.equal(cari(s, 'TUS-0'), undefined);
  assert.deepEqual(ambil(gudang('{rusak')), []);
  assert.deepEqual(ambil(gudang('{"a":1}')), []);
  assert.deepEqual(ambil(gudang('[null,3]')), []);
  assert.equal(simpan({ getItem() { throw Error(); }, setItem() { throw Error(); } }, { nomor: 'x' }), false);
});

test('data game lengkap dan contoh akunnya lolos pemeriksaan sendiri', () => {
  assert.equal(new Set(games.map((x) => x.id)).size, games.length);
  for (const x of games) {
    assert.ok(['ponsel', 'pc', 'voucher'].includes(x.kategori), x.id);
    assert.ok(existsSync(new URL(`../public/ikon/${x.id}.webp`, import.meta.url)), `${x.id} belum punya ikon`);
    x.paket.forEach((p, i) => assert.ok(p.harga > 0 && (i === 0 || p.harga > x.paket[i - 1].harga), `${x.id}: harga harus naik`));
    const contoh = Object.fromEntries(x.akun.map((a) => [a.key, a.opsi ? a.opsi[0] : a.contoh]));
    assert.deepEqual(cekAkun(x, contoh), {}, x.id);
  }
  for (const p of promo) assert.equal(p.kode, p.kode.toUpperCase());
});
