import { semuaGame, promo, bayar, url, type Pesanan } from '../site';
import { cekAkun, hitung, namaPaket, nomorStruk, promoHari, rapikan, rupiah } from '../lib/harga.mjs';
import { simpan } from '../lib/pesanan.mjs';
import { isiStruk } from './struk';
import { gudang, pasangForm, pengguna } from './akun';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const form = el<HTMLFormElement>('mesin');
const game = semuaGame.find((g) => g.id === form.dataset.game)!;
const kertas = el('kertas');
const dialog = el<HTMLDialogElement>('dialog');
const disentuh = new Set<string>();
let selesai: Pesanan | null = null;

function baca() {
  const d = new FormData(form);
  const akun = Object.fromEntries(game.akun.map((k) => [k.key, rapikan(k, d.get(k.key))]));
  const paket = game.paket.find((p) => String(p.jumlah) === d.get('nominal'));
  const metode = bayar.find((b) => b.id === d.get('metode')) ?? null;
  const h = hitung({ harga: paket?.harga ?? 0, metode, kode: String(d.get('kode') ?? ''), promo: promoHari(promo) });
  return { akun, paket, metode, h, salahAkun: cekAkun(game, akun) as Record<string, string> };
}

function pesanan(s: ReturnType<typeof baca>): Omit<Pesanan, 'nomor' | 'waktu'> {
  const { h } = s;
  return {
    idGame: game.id, game: game.nama, akun: Object.values(s.akun).filter(Boolean).join(' / '),
    paket: s.paket ? namaPaket(game, s.paket) : '', metode: s.metode?.nama ?? '',
    kode: h.kode, harga: h.harga, diskon: h.diskon, biaya: h.biaya, total: h.total,
  };
}

function tulisSalah(id: string, pesan: string) {
  el(`e-${id}`).textContent = pesan;
  document.getElementById(`a-${id}`)?.setAttribute('aria-invalid', String(!!pesan));
}

function perbarui(semua = false) {
  if (selesai) return;
  const s = baca();
  // Kolom akun baru dinilai setelah ditinggalkan, supaya tidak menegur orang yang sedang mengetik.
  game.akun.forEach((k) => tulisSalah(k.key, semua || disentuh.has(k.key) ? s.salahAkun[k.key] ?? '' : ''));
  tulisSalah('nominal', semua && !s.paket ? 'Tekan salah satu nominal.' : '');
  const pesanMetode = s.paket ? s.h.pesanMetode : '';
  tulisSalah('metode', pesanMetode || (semua && !s.metode ? 'Pilih cara bayar.' : ''));
  el('e-kode').textContent = s.paket ? s.h.pesanPromo || (s.h.diskon ? `${s.h.kode} terpasang, hemat ${rupiah(s.h.diskon)}.` : '') : '';
  el('e-kode').classList.toggle('salah', !!(s.paket && s.h.pesanPromo));

  const siap = [!Object.keys(s.salahAkun).length, !!s.paket, !!s.metode && !pesanMetode];
  [...el('lampu').children].forEach((l, i) => l.classList.toggle('nyala', siap[i]));
  const teks = ['Isi akun dulu', 'Tekan nominalnya', 'Pilih cara bayar'][siap.indexOf(false)] ?? `Siap, total ${rupiah(s.h.total)}`;
  if (el('pesan').textContent !== teks) el('pesan').textContent = teks;
  el('kasir-total').textContent = s.paket ? rupiah(s.h.total) : '-';

  if (isiStruk(kertas, pesanan(s)) && !tenang.matches) {
    kertas.firstElementChild!.animate([{ transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 260, easing: 'steps(5)' });
  }
  return { ...s, siap };
}

form.addEventListener('input', () => perbarui());
form.addEventListener('focusout', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.value && game.akun.some((k) => k.key === t.name)) { disentuh.add(t.name); perbarui(); }
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (selesai) return;
  const s = perbarui(true)!;
  const gagal = s.siap.indexOf(false);
  if (gagal >= 0) {
    const panel = el(['p-akun', 'p-nominal', 'p-metode'][gagal]);
    const tuju = panel.querySelector<HTMLElement>('[aria-invalid="true"]') ?? panel.querySelector<HTMLElement>('input:checked, input')!;
    tuju.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'center', behavior: tenang.matches ? 'auto' : 'smooth' });
    return;
  }
  if (!pengguna()) { dialogAkun.showModal(); el('masuk-email').focus(); return; }
  bukaBayar();
});

/* Wajib masuk sebelum bayar; setelah berhasil langsung lanjut ke pembayaran */
const dialogAkun = el<HTMLDialogElement>('dialog-akun');
const tombolBayar = document.querySelectorAll<HTMLButtonElement>('[type="submit"][form="mesin"]');
const labelBayar = () => tombolBayar.forEach((b) => (b.textContent = pengguna() ? 'Bayar (simulasi)' : 'Masuk untuk bayar'));
pasangForm(dialogAkun, () => { dialogAkun.close(); labelBayar(); bukaBayar(); });
el('da-batal').addEventListener('click', () => dialogAkun.close());
addEventListener('storage', labelBayar);
addEventListener('pageshow', labelBayar);
labelBayar();

function bukaBayar() {
  const s = baca();
  const m = s.metode!;
  el('d-teks').textContent = {
    QRIS: 'Di toko asli, kode QR untuk dipindai muncul di sini.',
    'E-wallet': `Di toko asli, aplikasi ${m.nama} terbuka untuk konfirmasi.`,
    'Transfer bank': `Di toko asli, nomor virtual account ${m.nama} muncul di sini.`,
    Pulsa: `Di toko asli, pulsa ${m.nama} dipotong setelah konfirmasi SMS.`,
  }[m.grup] ?? '';
  el('d-qr').hidden = m.id !== 'qris';
  el('d-total').textContent = rupiah(s.h.total);
  dialog.showModal();
}

el('d-batal').addEventListener('click', () => dialog.close());
el('d-ya').addEventListener('click', () => {
  const pembeli = pengguna();
  if (!pembeli) { dialog.close(); labelBayar(); dialogAkun.showModal(); return; } // keluar lewat tab lain
  const s = baca();
  selesai = { ...pesanan(s), pemilik: pembeli.email, nomor: nomorStruk(), waktu: new Date().toISOString() };
  const tersimpan = simpan(gudang, selesai);
  dialog.close();
  isiStruk(kertas, selesai);
  kunci(true);
  el('pesan').textContent = 'Berhasil, ambil struknya';
  el('selesai').querySelector('p')!.textContent = tersimpan
    ? 'Simpan nomor struk untuk mengecek transaksi.'
    : 'Browser ini memblokir penyimpanan, jadi struk tidak bisa dicek lagi nanti.';
  el<HTMLAnchorElement>('ke-cek').href = `${url('cek/')}?nomor=${selesai.nomor}`;
  kertas.focus({ preventScroll: true });
  kertas.scrollIntoView({ block: 'center', behavior: tenang.matches ? 'auto' : 'smooth' });
  hujanKoin();
});

function kunci(ya: boolean) {
  form.querySelectorAll('fieldset').forEach((f) => (f.disabled = ya));
  el('bayar').hidden = ya;
  el('kasir').hidden = ya;
  el('selesai').hidden = !ya;
  if (!ya) el('salin').textContent = 'Salin nomor struk';
}

el('salin').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(selesai!.nomor); el('salin').textContent = 'Tersalin'; }
  catch { el('salin').textContent = selesai!.nomor; }
});
el('lagi').addEventListener('click', () => {
  selesai = null;
  kunci(false);
  form.querySelectorAll<HTMLInputElement>('[name="nominal"]').forEach((r) => (r.checked = false));
  perbarui();
  const nominal = form.querySelector<HTMLInputElement>('[name="nominal"]')!;
  nominal.focus({ preventScroll: true });
  el('p-nominal').scrollIntoView({ block: 'center' });
});

function hujanKoin() {
  if (tenang.matches) return;
  const wadah = document.createElement('div');
  wadah.className = 'koin-wadah';
  wadah.setAttribute('aria-hidden', 'true');
  document.body.append(wadah);
  const jatuh = Array.from({ length: 36 }, () => {
    const k = document.createElement('i');
    k.style.left = `${Math.random() * 100}%`;
    wadah.append(k);
    const putar = 360 + Math.random() * 900;
    return k.animate(
      [{ transform: 'translateY(-12vh) rotateY(0)' }, { transform: `translateY(112vh) rotateY(${putar}deg)` }],
      { duration: 1100 + Math.random() * 900, delay: Math.random() * 700, easing: 'cubic-bezier(.45,.05,.85,.6)', fill: 'both' },
    ).finished;
  });
  Promise.allSettled(jatuh).then(() => wadah.remove());
}

/* Pola mirip QR untuk pajangan: tiga kotak sudut dan titik tetap, bukan kode yang sah */
function gambarQr() {
  let d = '';
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const sudut = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    if (!sudut && (x * 7 + y * 13 + x * y * 3) % 5 < 2) d += `M${x} ${y}h1v1h-1z`;
  }
  for (const [x, y] of [[0, 0], [14, 0], [0, 14]]) d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  const jalur = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  jalur.setAttribute('d', d);
  el('d-qr').firstElementChild!.append(jalur);
}
gambarQr();

const dariUrl = new URLSearchParams(location.search).get('nominal');
form.querySelectorAll<HTMLInputElement>('[name="nominal"]').forEach((r) => { if (r.value === dariUrl) r.checked = true; });
try {
  const kode = el<HTMLInputElement>('kode');
  kode.value ||= sessionStorage.getItem('topupshop-promo') ?? '';
} catch { /* diblokir browser */ }
perbarui();
