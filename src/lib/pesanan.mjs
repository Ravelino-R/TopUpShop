// Riwayat pesanan simulasi di browser pembeli. Penyimpanan yang rusak atau diblokir dianggap kosong.
const KUNCI = 'topupshop-pesanan';

/** Semua pesanan, atau hanya milik satu email. @param {string} [pemilik] */
export function ambil(gudang, pemilik) {
  try {
    const isi = JSON.parse(gudang.getItem(KUNCI) ?? '[]');
    return Array.isArray(isi) ? isi.filter((p) => typeof p?.nomor === 'string' && (!pemilik || p.pemilik === pemilik)) : [];
  } catch { return []; }
}

export function simpan(gudang, pesanan) {
  try { gudang.setItem(KUNCI, JSON.stringify([pesanan, ...ambil(gudang)].slice(0, 100))); return true; }
  catch { return false; }
}

export const cari = (gudang, nomor) => ambil(gudang).find((p) => p.nomor === nomor.trim().toUpperCase());

/** Hapus riwayat milik satu akun saja. */
export function hapus(gudang, pemilik) {
  try { gudang.setItem(KUNCI, JSON.stringify(ambil(gudang).filter((p) => p.pemilik !== pemilik))); } catch { /* tidak ada yang tersimpan */ }
}
