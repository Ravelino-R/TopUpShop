// Akun demo: tersimpan di browser pengunjung, tanpa server. Ini alur untuk pajangan, bukan pengaman
// sungguhan, karena siapa pun yang memegang browser ini bisa mengubah isinya.
const AKUN = 'topupshop-akun';
const SESI = 'topupshop-sesi';
const DIBLOKIR = 'Browser ini memblokir penyimpanan, jadi akun tidak bisa dipakai.';

const rapikanEmail = (e) => String(e ?? '').trim().toLowerCase();
const heks = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');

function semua(gudang) {
  try {
    const isi = JSON.parse(gudang.getItem(AKUN) ?? '[]');
    return Array.isArray(isi) ? isi.filter((a) => typeof a?.email === 'string') : [];
  } catch { return []; }
}

async function acak(sandi, garam) {
  const kode = new TextEncoder();
  const kunci = await crypto.subtle.importKey('raw', kode.encode(sandi), 'PBKDF2', false, ['deriveBits']);
  return heks(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: kode.encode(garam), iterations: 210000 }, kunci, 256));
}

/** @returns {Record<string, string>} pesan per kolom; kosong berarti benar */
export function cekDaftar({ nama, email, sandi }) {
  const salah = {};
  const n = String(nama ?? '').trim();
  if (n.length < 2 || n.length > 40) salah.nama = 'Nama berisi 2 sampai 40 huruf.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rapikanEmail(email))) salah.email = 'Tulis email lengkap, misalnya nama@contoh.com.';
  if (String(sandi ?? '').length < 8) salah.sandi = 'Kata sandi minimal 8 karakter.';
  return salah;
}

/** Buat akun lalu langsung masuk. @returns {Promise<Record<string, string>>} */
export async function daftar(gudang, isian) {
  const salah = cekDaftar(isian);
  if (Object.keys(salah).length) return salah;
  const email = rapikanEmail(isian.email);
  if (semua(gudang).some((a) => a.email === email)) return { email: 'Email ini sudah terdaftar. Pilih Masuk.' };
  if (!globalThis.crypto?.subtle) return { umum: 'Akun hanya bisa dipakai di alamat https.' };
  const garam = heks(crypto.getRandomValues(new Uint8Array(16)));
  const akun = { nama: isian.nama.trim(), email, garam, sandi: await acak(isian.sandi, garam) };
  try {
    gudang.setItem(AKUN, JSON.stringify([...semua(gudang), akun]));
    gudang.setItem(SESI, email);
    return {};
  } catch { return { umum: DIBLOKIR }; }
}

/** @returns {Promise<Record<string, string>>} */
export async function masuk(gudang, { email, sandi }) {
  if (!globalThis.crypto?.subtle) return { umum: 'Akun hanya bisa dipakai di alamat https.' };
  const akun = semua(gudang).find((a) => a.email === rapikanEmail(email));
  if (!akun || (await acak(String(sandi ?? ''), akun.garam)) !== akun.sandi) return { umum: 'Email atau kata sandi salah.' };
  try { gudang.setItem(SESI, akun.email); return {}; } catch { return { umum: DIBLOKIR }; }
}

/** @returns {{ nama: string, email: string } | null} */
export function sesi(gudang) {
  try {
    const email = gudang.getItem(SESI);
    const akun = email && semua(gudang).find((a) => a.email === email);
    return akun ? { nama: String(akun.nama), email: akun.email } : null;
  } catch { return null; }
}

export function keluar(gudang) {
  try { gudang.removeItem(SESI); } catch { /* tidak ada sesi */ }
}
