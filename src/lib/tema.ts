import type { TemaId } from "@/lib/tipe";
import "@/styles/lembut.css";

/**
 * Tema tampilan. Tema diterapkan dengan menimpa variabel CSS di `:root`
 * (lihat `src/index.css`). Tema `krem` adalah tema bawaan dan tidak menimpa apa pun,
 * jadi tampilannya sama persis dengan sebelum ada pilihan tema.
 *
 * Yang ikut berubah: latar, kartu, garis, dan warna aksen berbasis variabel.
 * Yang tetap: tombol emas, tab aktif, dan warna Tailwind tetap (`gold-*`, `ink-*`).
 *
 * Tema `lembut` juga mengubah bentuk (kartu, tombol, menu bawah) dan font lewat `src/styles/lembut.css`,
 * yang hanya aktif saat `<html data-tema="lembut">`.
 */
export interface DefinisiTema {
  id: TemaId;
  label: string;
  /** Tiga warna contoh untuk pratinjau di halaman Pengaturan: latar, kartu, aksen. */
  contoh: [string, string, string];
  /** Warna bilah status di HP. Kosong = pakai `--surface`. */
  warnaBilah?: string;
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
  {
    id: "lembut",
    label: "Biru Lembut",
    contoh: ["#e3e8f8", "#ffffff", "#f6b99e"],
    warnaBilah: "#eef1fc",
    variabel: {
      "--bg": "#e8ecf9",
      "--surface": "rgb(255 255 255 / 0.72)",
      "--surface-2": "rgb(255 255 255 / 0.9)",
      "--tint": "#f1f3fc",
      "--border": "rgb(255 255 255 / 0.9)",
      "--border-strong": "rgb(150 160 200 / 0.28)",
      "--dash": "rgb(150 160 200 / 0.3)",
      "--text": "#17171c",
      "--text-soft": "#4a4d63",
      "--muted": "#8b8fa3",
      "--gold": "#f6b99e",
      "--gold-strong": "#5b64c9",
      "--gold-soft": "#fde3d3",
      "--terra": "#d9825f",
      "--tan": "#b4bcea",
      "--radius": "28px",
      "--radius-sm": "18px",
      "--shadow-sm": "0 2px 8px rgb(120 130 180 / 0.12)",
      "--shadow": "0 6px 20px rgb(120 130 180 / 0.14)",
      "--shadow-up": "none",
    },
  },
];

/** Semua variabel yang mungkin ditimpa oleh salah satu tema (untuk dibersihkan saat ganti). */
const SEMUA_VARIABEL = Array.from(new Set(DAFTAR_TEMA.flatMap((t) => Object.keys(t.variabel))));

export function cariTema(id: string | null | undefined): DefinisiTema {
  return DAFTAR_TEMA.find((t) => t.id === id) ?? DAFTAR_TEMA[0];
}

/** Font Outfit untuk tema `lembut`, dimuat dari Google Fonts hanya saat tema itu dipakai. Kalau gagal dimuat, font sistem yang tampil. */
function pastikanFontOutfit(): void {
  const id = "rb-font-outfit";
  if (document.getElementById(id)) return;
  const tautan = document.createElement("link");
  tautan.id = id;
  tautan.rel = "stylesheet";
  tautan.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap";
  document.head.appendChild(tautan);
}

/** Terapkan tema ke halaman. Aman dipanggil berulang. */
export function terapkanTema(id: TemaId): void {
  const tema = cariTema(id);
  const root = document.documentElement;
  SEMUA_VARIABEL.forEach((v) => root.style.removeProperty(v));
  Object.entries(tema.variabel).forEach(([k, v]) => root.style.setProperty(k, v));
  root.dataset.tema = tema.id;
  if (tema.id === "lembut") pastikanFontOutfit();

  // Warna bilah status di HP mengikuti latar tema
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = tema.warnaBilah ?? tema.variabel["--surface"] ?? "#fdfbf6";
}
