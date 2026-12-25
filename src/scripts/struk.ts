import type { Pesanan } from '../site';
import { rupiah } from '../lib/harga.mjs';

/** Tulis isi struk. Nilai yang belum ada ditulis "-"; mengembalikan true bila ada yang berubah. */
export function isiStruk(akar: HTMLElement, p: Partial<Pesanan>) {
  const s: Record<string, string> = {
    nomor: p.nomor ? `${p.nomor}\n${new Date(p.waktu!).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}` : 'Struk sementara',
    game: p.game || '-', akun: p.akun || '-', paket: p.paket || '-', metode: p.metode || '-',
    harga: p.harga ? rupiah(p.harga) : '-',
    diskon: p.diskon ? `-${rupiah(p.diskon)}${p.kode ? ` (${p.kode})` : ''}` : '-',
    biaya: p.metode && p.harga ? rupiah(p.biaya!) : '-',
    total: p.harga ? rupiah(p.total!) : '-',
  };
  let berubah = false;
  for (const [k, v] of Object.entries(s)) {
    const d = akar.querySelector<HTMLElement>(`[data-s="${k}"]`)!;
    if (d.textContent !== v) { d.textContent = v; berubah = true; }
  }
  akar.querySelector<HTMLElement>('[data-b="diskon"]')!.hidden = !p.diskon;
  akar.querySelector<HTMLElement>('[data-s="cap"]')!.hidden = !p.nomor;
  return berubah;
}
