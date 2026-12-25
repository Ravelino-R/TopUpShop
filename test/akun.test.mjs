import test from 'node:test';
import assert from 'node:assert/strict';
import { daftar, masuk, keluar, sesi, cekDaftar } from '../src/lib/akun.mjs';
import { ambil, simpan, cari, hapus } from '../src/lib/pesanan.mjs';

const gudang = () => { const d = {}; return { d, getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; } }; };
const budi = { nama: ' Budi Santoso ', email: ' Budi@Contoh.com ', sandi: 'rahasia-demo' };

test('daftar langsung masuk; email dirapikan; kata sandi tidak tersimpan polos', async () => {
  const g = gudang();
  assert.deepEqual(await daftar(g, budi), {});
  assert.deepEqual(sesi(g), { nama: 'Budi Santoso', email: 'budi@contoh.com' });
  assert.ok(!JSON.stringify(g.d).includes('rahasia-demo'));
});

test('isian daftar yang salah ditolak per kolom', () => {
  assert.deepEqual(Object.keys(cekDaftar({ nama: ' ', email: 'budi', sandi: 'pendek' })), ['nama', 'email', 'sandi']);
  assert.deepEqual(cekDaftar(budi), {});
});

test('email yang sama tidak bisa didaftarkan dua kali, dan akun lama tidak tertimpa', async () => {
  const g = gudang();
  await daftar(g, budi);
  keluar(g);
  assert.match((await daftar(g, { ...budi, email: 'BUDI@contoh.com', sandi: 'sandi-lain-1' })).email, /sudah terdaftar/);
  assert.equal(sesi(g), null);
  assert.deepEqual(await masuk(g, { email: 'budi@contoh.com', sandi: 'rahasia-demo' }), {});
});

test('masuk: email atau sandi salah memberi pesan yang sama', async () => {
  const g = gudang();
  await daftar(g, budi);
  keluar(g);
  const a = await masuk(g, { email: 'budi@contoh.com', sandi: 'salah-sekali' });
  const b = await masuk(g, { email: 'siapa@contoh.com', sandi: 'rahasia-demo' });
  assert.ok(a.umum);
  assert.deepEqual(a, b);
  assert.equal(sesi(g), null);
});

test('data rusak atau penyimpanan diblokir tidak membuat halaman gagal', async () => {
  const g = gudang();
  g.setItem('topupshop-akun', '{rusak');
  g.setItem('topupshop-sesi', 'budi@contoh.com');
  assert.equal(sesi(g), null);
  assert.deepEqual(await daftar(g, budi), {});
  const mati = { getItem() { throw Error(); }, setItem() { throw Error(); }, removeItem() { throw Error(); } };
  assert.equal(sesi(mati), null);
  assert.match((await daftar(mati, budi)).umum, /penyimpanan/);
  assert.equal(sesi(null), null);
  assert.match((await daftar(null, budi)).umum, /penyimpanan/);
  keluar(null);
});

test('riwayat terpisah per akun; nomor struk tetap bisa dicari', () => {
  const g = gudang();
  simpan(g, { nomor: 'TUS-1', pemilik: 'a@x.id' });
  simpan(g, { nomor: 'TUS-2', pemilik: 'b@x.id' });
  assert.deepEqual(ambil(g, 'a@x.id').map((p) => p.nomor), ['TUS-1']);
  assert.equal(cari(g, 'tus-2').nomor, 'TUS-2');
  hapus(g, 'a@x.id');
  assert.deepEqual(ambil(g).map((p) => p.nomor), ['TUS-2']);
});
