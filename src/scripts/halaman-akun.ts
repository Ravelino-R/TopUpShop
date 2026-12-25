import { gudang, pasangForm, pengguna, perbaruiMenu } from './akun';
import { keluar } from '../lib/akun.mjs';
import { ambil } from '../lib/pesanan.mjs';

const el = (id: string) => document.getElementById(id)!;
function tampil() {
  const p = pengguna();
  el('tamu').hidden = !!p;
  el('profil').hidden = !p;
  if (!p) return;
  el('profil-judul').textContent = `Halo, ${p.nama}`;
  el('profil-email').textContent = p.email;
  el('profil-jumlah').textContent = `${ambil(gudang, p.email).length} transaksi`;
}
pasangForm(el('tamu').querySelector<HTMLElement>('[data-akun]')!, () => { tampil(); el('profil-judul').focus(); });
el('keluar').addEventListener('click', () => {
  keluar(gudang);
  perbaruiMenu();
  tampil();
  el('masuk-email').focus();
});
addEventListener('storage', tampil);
addEventListener('pageshow', tampil);
tampil();
