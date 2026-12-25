/** @param {number} n */
export const angka = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
/** @param {number} n */
export const rupiah = (n) => `Rp${angka(n)}`;

export const namaPaket = (game, paket) =>
  game.kategori === 'voucher' ? `Voucher ${rupiah(paket.jumlah)}` : `${angka(paket.jumlah)} ${game.satuan}`;

export const biayaTeks = (m) => (m.persen ? `+${String(m.persen).replace('.', ',')}%` : `+${rupiah(m.tetap)}`);

/** Hitung satu pesanan. Promo atau metode yang tidak memenuhi syarat memberi pesan, bukan error.
 * @param {{ harga: number, metode?: { nama: string, persen: number, tetap: number, min: number } | null, kode?: string, promo?: any[] }} pesanan */
export function hitung({ harga, metode = null, kode = '', promo = [] }) {
  const rapi = kode.trim().toUpperCase();
  const p = promo.find((x) => x.kode === rapi);
  let pesanPromo = '';
  let diskon = 0;
  if (rapi && !p) pesanPromo = `Kode ${rapi} tidak berlaku hari ini.`;
  else if (p && harga < p.min) pesanPromo = `${p.kode} berlaku mulai belanja ${rupiah(p.min)}.`;
  else if (p) diskon = Math.min(harga, p.maks, Math.floor((harga * p.persen) / 100) + p.tetap);
  const dasar = harga - diskon;
  const pesanMetode = metode && harga < metode.min ? `${metode.nama} berlaku mulai belanja ${rupiah(metode.min)}.` : '';
  // Persen dikali 10 dulu supaya 0,7% tidak terkena galat pecahan.
  const biaya = metode ? Math.ceil((dasar * Math.round(metode.persen * 10)) / 1000) + metode.tetap : 0;
  return { harga, diskon, biaya, total: dasar + biaya, kode: diskon ? rapi : '', pesanPromo, pesanMetode };
}

export const rapikan = (kolom, nilai) => (kolom.angka ? String(nilai ?? '').replace(/\s+/g, '') : String(nilai ?? '').trim());

/** Pesan salah per kolom; objek kosong berarti benar. */
export function cekAkun(game, nilai) {
  const salah = {};
  for (const k of game.akun) {
    const v = rapikan(k, nilai[k.key]);
    if (k.opsi) { if (!k.opsi.includes(v)) salah[k.key] = `Pilih ${k.label.toLowerCase()} dulu.`; }
    else if (!new RegExp(k.pola).test(v)) salah[k.key] = v ? k.pesan : `${k.label} belum diisi.`;
  }
  return salah;
}

/** @template {{ nama: string, penerbit: string, kategori: string }} T
 * @param {T[]} games @param {string} kata @param {string} kategori */
export function cariGame(games, kata, kategori) {
  const q = kata.trim().toLowerCase();
  return games.filter((g) => (kategori === 'semua' || g.kategori === kategori) && `${g.nama} ${g.penerbit}`.toLowerCase().includes(q));
}

/** Paket termahal yang masih masuk anggaran, atau null. */
export const dapatApa = (game, uang) => game.paket.filter((p) => p.harga <= uang).at(-1) ?? null;

/** Tiga promo yang berlaku hari ini; daftarnya bergilir satu per hari.
 * @template T @param {T[]} promo */
export function promoHari(promo, kini = new Date()) {
  const hari = Math.floor(Date.UTC(kini.getFullYear(), kini.getMonth(), kini.getDate()) / 864e5);
  return promo.filter((_, i) => (i + hari) % promo.length < 3);
}

/** Sisa waktu sampai tengah malam, JJ:MM:DD. */
export function sisaHari(kini = new Date()) {
  const besok = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + 1);
  const d = Math.max(0, Math.round((besok.getTime() - kini.getTime()) / 1000));
  return [d / 3600, (d % 3600) / 60, d % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
}

const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa I, O, 0, 1 supaya tidak tertukar
export function nomorStruk(kini = new Date()) {
  const dua = (n) => String(n).padStart(2, '0');
  const acak = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => HURUF[b % 32]).join('');
  return `TUS-${dua(kini.getDate())}${dua(kini.getMonth() + 1)}${dua(kini.getFullYear() % 100)}-${acak}`;
}
