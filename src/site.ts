import games from './data/games.json';
import promo from './data/promo.json';
import bayar from './data/bayar.json';
import settings from './data/settings.json';

export interface Kolom { key: string; label: string; contoh?: string; angka?: boolean; jenis?: 'email'; pola?: string; pesan?: string; opsi?: string[] }
export interface Paket { jumlah: number; harga: number }
export interface Game { id: string; nama: string; penerbit: string; kategori: string; satuan: string; warna: string; bantuan: string; akun: Kolom[]; paket: Paket[] }
export interface Pesanan { pemilik?: string; nomor: string; waktu: string; idGame: string; game: string; akun: string; paket: string; metode: string; kode: string; harga: number; diskon: number; biaya: number; total: number }

export const semuaGame = games as Game[];
export { promo, bayar, settings };

const akar = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const url = (p = '') => akar + p;
