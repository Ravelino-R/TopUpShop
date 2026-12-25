import type { Pesanan } from '../site';
import { ambil, cari, hapus } from '../lib/pesanan.mjs';
import { rupiah } from '../lib/harga.mjs';
import { isiStruk } from './struk';
import { gudang, pengguna } from './akun';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const nomor = el<HTMLInputElement>('nomor');

function buka(n: string) {
  const p = cari(gudang, n) as Pesanan | undefined;
  el('hasil').hidden = !p;
  el('cek-pesan').textContent = p ? '' : n.trim() ? 'Nomor ini tidak ada di browser ini. Periksa lagi, atau buka dari perangkat yang dipakai membeli.' : 'Tulis nomor struknya dulu.';
  if (!p) return;
  nomor.value = p.nomor;
  isiStruk(el('kertas'), p);
  el('kertas').focus({ preventScroll: true });
  el('hasil').scrollIntoView({ block: 'nearest' });
}

function daftar() {
  const p = pengguna();
  const semua = (p ? ambil(gudang, p.email) : []) as Pesanan[];
  el('riwayat-tamu').hidden = !!p;
  el('riwayat-kosong').hidden = !p || semua.length > 0;
  el('hapus').hidden = !semua.length;
  el('riwayat').replaceChildren(...semua.map((p) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    for (const t of [p.game, p.paket, rupiah(p.total), p.nomor]) {
      const s = document.createElement('span');
      s.textContent = t;
      b.append(s);
    }
    b.addEventListener('click', () => buka(p.nomor));
    li.append(b);
    return li;
  }));
}

el('cek').addEventListener('submit', (e) => { e.preventDefault(); buka(nomor.value); });
el('hapus').addEventListener('click', () => {
  if (!confirm('Hapus semua riwayat akun ini?')) return;
  const p = pengguna();
  if (p) hapus(gudang, p.email);
  el('hasil').hidden = true;
  daftar();
  nomor.focus();
});
daftar();
addEventListener('storage', daftar);
addEventListener('pageshow', daftar);
const dariUrl = new URLSearchParams(location.search).get('nomor');
if (dariUrl) buka(dariUrl);
