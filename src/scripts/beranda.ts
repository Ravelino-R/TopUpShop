import { semuaGame, promo, url } from '../site';
import { cariGame, dapatApa, namaPaket, promoHari, rupiah, sisaHari } from '../lib/harga.mjs';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const rak = el('rak-isi');
const butir = [...rak.querySelectorAll<HTMLLIElement>('li')];

/* Cari dan saring */
const form = el<HTMLFormElement>('cari');
function saring() {
  const d = new FormData(form);
  const kena = new Set(cariGame(semuaGame, String(d.get('kata')), String(d.get('kategori'))).map((g) => g.id));
  butir.forEach((li) => (li.hidden = !kena.has(li.dataset.id!)));
  el('jumlah').textContent = `${kena.size} kaset di rak`;
  el('kosong').hidden = kena.size > 0;
  rak.parentElement!.hidden = kena.size === 0;
  susun();
  const pertama = butir.find((li) => !li.hidden);
  if (pertama) tampil(pertama);
}
form.addEventListener('input', saring);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  butir.find((li) => !li.hidden)?.querySelector('a')?.focus();
});
el('reset').addEventListener('click', () => { form.reset(); saring(); el('kata').focus(); });

/* Layar mesin mengikuti kaset yang ditunjuk */
let aktif = '';
function tampil(li: HTMLLIElement) {
  const g = semuaGame.find((x) => x.id === li.dataset.id);
  if (!g || g.id === aktif) return;
  aktif = g.id;
  tandaiPilihan();
  el('layar-gambar').replaceChildren(li.querySelector('img')!.cloneNode(true));
  el('layar-nama').textContent = g.nama;
  el('layar-harga').textContent = `Mulai ${rupiah(g.paket[0].harga)}`;
  el<HTMLAnchorElement>('layar-tombol').href = url(`game/${g.id}/`);
}
const tandaiPilihan = () => rak.querySelectorAll('li').forEach((b) => b.classList.toggle('dipilih', b.dataset.id === aktif));
rak.addEventListener('focusin', (e) => tampil((e.target as Element).closest('li')!));

/* Miring mengikuti kursor */
let miring: HTMLElement | null = null;
function tegak() {
  miring?.style.removeProperty('--rx');
  miring?.style.removeProperty('--ry');
  miring = null;
}
rak.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || seret) return;
  const li = (e.target as Element).closest('li');
  if (!li) return;
  tampil(li);
  if (tenang.matches) return;
  const k = li.querySelector<HTMLElement>('.kaset')!;
  if (k !== miring) tegak();
  miring = k;
  const r = li.getBoundingClientRect();
  k.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 32}deg`);
  k.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 22}deg`);
});
rak.addEventListener('pointerleave', tegak);

/* Rak tanpa ujung: salinan kaset di kiri dan kanan, lalu posisi dilompatkan satu putaran saat keluar
   dari bagian tengah. Isinya sama persis, jadi lompatannya tidak terlihat. */
let putaran = 0; // lebar satu putaran; 0 berarti rak biasa
function susun() {
  rak.querySelectorAll('.salinan').forEach((s) => s.remove());
  putaran = 0;
  const tampak = butir.filter((li) => !li.hidden);
  if (tampak.length >= 6) { // hasil saringan yang sedikit tidak diulang, supaya tidak terkesan banyak
    const salin = () => tampak.map((li) => {
      const s = li.cloneNode(true) as HTMLLIElement;
      s.classList.add('salinan');
      s.setAttribute('aria-hidden', 'true');
      s.querySelector('a')!.tabIndex = -1;
      return s;
    });
    const kiri = salin();
    rak.prepend(...kiri);
    putaran = tampak[0].offsetLeft - kiri[0].offsetLeft;
    for (let i = 0; i < Math.ceil(rak.clientWidth / putaran); i++) rak.append(...salin());
  }
  rak.scrollLeft = putaran;
  tandaiPilihan();
  cekGeser();
}
/** Kembalikan ke putaran tengah; hasilnya jarak lompatan. */
function tengahkan() {
  if (!putaran) return 0;
  const x = rak.scrollLeft;
  const lompat = Math.floor((x - putaran) / putaran) * -putaran;
  if (lompat) rak.scrollLeft = x + lompat;
  return lompat;
}

/* Geser rak: tarik dengan tetikus, atau tombol panah */
let seret = false, mulaiX = 0, mulaiGeser = 0, ditekan = false;
rak.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button) return;
  ditekan = true; seret = false; mulaiX = e.clientX; mulaiGeser = rak.scrollLeft;
});
addEventListener('pointermove', (e) => {
  if (!ditekan) return;
  if (!seret && Math.abs(e.clientX - mulaiX) < 6) return;
  seret = true;
  rak.classList.add('ditarik');
  rak.scrollLeft = mulaiGeser - (e.clientX - mulaiX);
  mulaiGeser += tengahkan();
});
const lepas = () => {
  ditekan = false;
  rak.classList.remove('ditarik');
  setTimeout(() => (seret = false)); // setelah click, supaya tarikan tidak membuka halaman
};
addEventListener('pointerup', lepas);
addEventListener('pointercancel', lepas);
rak.addEventListener('click', (e) => {
  if (seret) return e.preventDefault();
  const li = (e.target as Element).closest('li');
  if (li) terbang(li);
}, true);

const panah = [...document.querySelectorAll<HTMLButtonElement>('[data-geser]')];
panah.forEach((b) => b.addEventListener('click', () => {
  tengahkan();
  rak.scrollBy({ left: Number(b.dataset.geser) * Math.min(rak.clientWidth * 0.7, putaran * 0.9 || Infinity), behavior: tenang.matches ? 'auto' : 'smooth' });
}));
function cekGeser() {
  const sisa = rak.scrollWidth - rak.clientWidth;
  panah[0].disabled = !putaran && rak.scrollLeft < 4;
  panah[1].disabled = !putaran && rak.scrollLeft > sisa - 4;
}
let diam = 0;
rak.addEventListener('scroll', () => {
  cekGeser();
  // Tunggu geseran berhenti supaya luncuran jari tidak terputus, kecuali ujungnya sudah dekat.
  clearTimeout(diam);
  const sisa = rak.scrollWidth - rak.clientWidth;
  if (rak.scrollLeft < 4 || rak.scrollLeft > sisa - 4) tengahkan();
  else diam = window.setTimeout(() => { if (!ditekan) tengahkan(); }, 150);
}, { passive: true });
let lebar = innerWidth;
addEventListener('resize', () => { if (innerWidth !== lebar) { lebar = innerWidth; susun(); } });

/* Kaset yang dipilih terbang ke mesin di halaman berikutnya (view transition antarhalaman) */
function terbang(li: HTMLLIElement) {
  document.querySelectorAll<HTMLElement>('.kaset').forEach((k) => (k.style.viewTransitionName = ''));
  li.querySelector<HTMLElement>('.kaset')!.style.viewTransitionName = 'kaset';
}
el('layar-tombol').addEventListener('click', () => {
  const sama = [...rak.querySelectorAll<HTMLLIElement>('li:not([hidden])')].filter((b) => b.dataset.id === aktif);
  const li = sama.find((b) => { const r = b.getBoundingClientRect(); const k = rak.getBoundingClientRect(); return r.left >= k.left && r.right <= k.right; }) ?? sama[0];
  if (li) terbang(li);
});

/* Promo */
const jam = el('jam');
const kodeKaret = [...document.querySelectorAll<HTMLButtonElement>('[data-kode]')];
function tandai() {
  const berlaku = promoHari(promo).map((p) => p.kode);
  let dipakai: string | null = null;
  try { dipakai = sessionStorage.getItem('topupshop-promo'); } catch { /* diblokir */ }
  kodeKaret.forEach((b) => {
    const ya = b.dataset.kode === dipakai;
    b.closest('li')!.hidden = !berlaku.includes(b.dataset.kode!);
    b.setAttribute('aria-pressed', String(ya));
    b.querySelector('.aksi')!.textContent = ya ? 'Diambil' : 'Ambil';
  });
}
kodeKaret.forEach((b) => b.addEventListener('click', () => {
  const lepasKode = b.getAttribute('aria-pressed') === 'true';
  try {
    if (lepasKode) sessionStorage.removeItem('topupshop-promo');
    else sessionStorage.setItem('topupshop-promo', b.dataset.kode!);
    el('promo-status').textContent = lepasKode ? 'Promo dilepas.' : `${b.dataset.kode} akan terpasang otomatis di mesin.`;
  } catch { el('promo-status').textContent = `Ketik ${b.dataset.kode} saat membayar.`; }
  tandai();
}));
tandai();
let tanggal = new Date().getDate();
function detak() {
  jam.textContent = sisaHari();
  if (tanggal !== new Date().getDate()) { tanggal = new Date().getDate(); tandai(); }
}
detak();
setInterval(detak, 1000);

/* Punya uang segini, dapat apa? */
const uang = el<HTMLInputElement>('uang');
function hitungUang() {
  const n = Number(uang.value);
  uang.style.setProperty('--isi', `${((n - 10000) / 490000) * 100}%`);
  el('uang-nilai').textContent = rupiah(n);
  el('dapat').querySelectorAll<HTMLLIElement>('li').forEach((li) => {
    const g = semuaGame.find((x) => x.id === li.dataset.id)!;
    const p = dapatApa(g, n);
    li.classList.toggle('kurang', !p);
    li.querySelector('a')!.href = url(`game/${g.id}/`) + (p ? `?nominal=${p.jumlah}` : '');
    li.querySelector('.dapat-isi')!.textContent = p ? namaPaket(g, p) : `Mulai ${rupiah(g.paket[0].harga)}`;
  });
}
uang.addEventListener('input', hitungUang);

saring(); // browser bisa mengembalikan isian lama saat tombol kembali dipakai
hitungUang();
addEventListener('pageshow', tandai);
