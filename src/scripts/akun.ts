import { daftar, masuk, sesi } from '../lib/akun.mjs';

export const gudang: Storage | null = (() => { try { return localStorage; } catch { return null; } })();
export const pengguna = () => sesi(gudang);

/** Hidupkan form masuk dan daftar; selesai() dipanggil setelah berhasil. */
export function pasangForm(akar: HTMLElement, selesai: () => void) {
  const form = [...akar.querySelectorAll<HTMLFormElement>('form')];
  const pilih = [...akar.querySelectorAll<HTMLButtonElement>('[data-pilih]')];
  pilih.forEach((b) => b.addEventListener('click', () => {
    pilih.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    form.forEach((f) => (f.hidden = f.dataset.mode !== b.dataset.pilih));
  }));

  form.forEach((f) => {
    const kolom = [...f.querySelectorAll<HTMLInputElement>('.kolom input')];
    const umum = f.querySelector<HTMLElement>('[data-umum]')!;
    const tombol = f.querySelector<HTMLButtonElement>('[type="submit"]')!;
    const tulis = (salah: Record<string, string>) => {
      kolom.forEach((k) => {
        document.getElementById(`${k.id}-salah`)!.textContent = salah[k.name] ?? '';
        k.setAttribute('aria-invalid', String(!!salah[k.name]));
      });
      umum.textContent = salah.umum ?? '';
      kolom.find((k) => salah[k.name])?.focus();
    };
    f.querySelector<HTMLInputElement>('[data-lihat]')!.addEventListener('change', (e) => {
      kolom.find((k) => k.name === 'sandi')!.type = (e.target as HTMLInputElement).checked ? 'text' : 'password';
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (tombol.disabled) return;
      tombol.disabled = true;
      const d = Object.fromEntries(new FormData(f)) as { nama: string; email: string; sandi: string };
      try {
        const salah = f.dataset.mode === 'daftar' ? await daftar(gudang, d) : await masuk(gudang, d);
        tulis(salah);
        if (Object.keys(salah).length) return;
        form.forEach((x) => x.reset());
        form.forEach((x) => (x.querySelector<HTMLInputElement>('[name="sandi"]')!.type = 'password'));
        perbaruiMenu();
        selesai();
      } catch { tulis({ umum: 'Belum berhasil. Coba lagi.' }); }
      finally { tombol.disabled = false; }
    });
  });
}

/** Tautan akun di kepala halaman: "Masuk", atau nama depan bila sudah masuk. */
export function perbaruiMenu() {
  const a = document.getElementById('menu-akun')!;
  const p = pengguna();
  a.textContent = p ? p.nama.split(/\s+/)[0] : 'Masuk';
  if (p) a.setAttribute('aria-label', `Akun ${p.nama}`);
  else a.removeAttribute('aria-label');
}
