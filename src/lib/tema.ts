import type { TemaId } from "@/lib/tipe";

/**
 * Tema tampilan. Tema diterapkan dengan menimpa variabel CSS di `:root`
 * (lihat `src/index.css`). Tema `krem` adalah tema bawaan dan tidak menimpa apa pun,
 * jadi tampilannya sama persis dengan sebelum ada pilihan tema.
 *
 * Yang ikut berubah: latar, kartu, garis, dan warna aksen berbasis variabel.
 * Yang tetap: tombol emas, tab aktif, dan warna Tailwind tetap (`gold-*`, `ink-*`).
 */
export interface DefinisiTema {
  id: TemaId;
  label: string;
  /** Tiga warna contoh untuk pratinjau di halaman Pengaturan: latar, kartu, aksen. */
  contoh: [string, string, string];
  /** Variabel CSS yang ditimpa. Kosong = pakai nilai di index.css. */
  variabel: Record<string, string>;
}

export const DAFTAR_TEMA: DefinisiTema[] = [
  {
    id: "krem",
    label: "Krem & Emas",
    contoh: ["#ece6d6", "#fdfbf6", "#d9b04a"],
    variabel: {},
  },
  {
    id: "sage",
    label: "Hijau Sage",
    contoh: ["#e3e8dc", "#f8faf5", "#8fa876"],
    variabel: {
      "--bg": "#e3e8dc",
      "--surface": "#f8faf5",
      "--tint": "#eef2e8",
      "--border": "#dde4d3",
      "--border-strong": "#cfd8c2",
      "--dash": "#c4cfb4",
      "--muted": "#76836a",
      "--gold": "#8fa876",
      "--gold-strong": "#5f7a48",
      "--gold-soft": "#e2ebd4",
      "--tan": "#c3d0ad",
    },
  },
  {
    id: "mawar",
    label: "Mawar Muda",
    contoh: ["#f1e3e1", "#fdf8f6", "#d98e86"],
    variabel: {
      "--bg": "#f1e3e1",
      "--surface": "#fdf8f6",
      "--tint": "#f7ebe8",
      "--border": "#f0dcd8",
      "--border-strong": "#e6cac4",
      "--dash": "#dfbdb6",
      "--muted": "#97766f",
      "--gold": "#d98e86",
      "--gold-strong": "#b4625a",
      "--gold-soft": "#f6dcd8",
      "--tan": "#e6bdb6",
    },
  },
];

/** Semua variabel yang mungkin ditimpa oleh salah satu tema (untuk dibersihkan saat ganti). */
const SEMUA_VARIABEL = Array.from(new Set(DAFTAR_TEMA.flatMap((t) => Object.keys(t.variabel))));

export function cariTema(id: string | null | undefined): DefinisiTema {
  return DAFTAR_TEMA.find((t) => t.id === id) ?? DAFTAR_TEMA[0];
}

/** Terapkan tema ke halaman. Aman dipanggil berulang. */
export function terapkanTema(id: TemaId): void {
  const tema = cariTema(id);
  const root = document.documentElement;
  SEMUA_VARIABEL.forEach((v) => root.style.removeProperty(v));
  Object.entries(tema.variabel).forEach(([k, v]) => root.style.setProperty(k, v));
  root.dataset.tema = tema.id;

  // Warna bilah status di HP mengikuti latar tema
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = tema.variabel["--surface"] ?? "#fdfbf6";
}
