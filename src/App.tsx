import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import type { Session } from "@supabase/supabase-js";
import {
  BarChart3,
  Flower2,
  LogOut,
  Moon,
  ReceiptText,
  Settings,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useKeyboardTerbuka } from "@/lib/keyboard";
import { logoDipakai } from "@/lib/nota";
import { APP_NAME, cn } from "@/lib/utils";
import { usePengaturan } from "@/store/pengaturan";
import { Button } from "@/components/ui/button";
import { ToastProvider } from "@/components/toast";
import { Memuat } from "@/components/common";
import BatasGalat from "@/components/BatasGalat";
import LoginPage from "@/pages/LoginPage";

// Halaman dimuat saat dibuka saja, supaya layar pertama cepat tampil di HP
const KatalogPage = lazy(() => import("@/pages/KatalogPage"));
const JualPage = lazy(() => import("@/pages/JualPage"));
const RiwayatPage = lazy(() => import("@/pages/RiwayatPage"));
const LaporanPage = lazy(() => import("@/pages/LaporanPage"));
const PengaturanPage = lazy(() => import("@/pages/PengaturanPage"));

type TabMenu = "jual" | "katalog" | "riwayat" | "laporan";
// Pengaturan dibuka dari ikon roda gigi di kepala, bukan dari menu bawah
type TabId = TabMenu | "pengaturan";

// Jual adalah halaman utama: urutan pertama dan tab bawaan
const TAB: { id: TabMenu; label: string; ikon: LucideIcon }[] = [
  { id: "jual", label: "Jual", ikon: ShoppingBag },
  { id: "katalog", label: "Katalog", ikon: Flower2 },
  { id: "riwayat", label: "Riwayat", ikon: ReceiptText },
  { id: "laporan", label: "Laporan", ikon: BarChart3 },
];

// Tab disimpan di URL (#jual, #katalog, ...) supaya refresh dan tombol Back berfungsi
function tabDariHash(): TabId {
  const h = window.location.hash.replace("#", "");
  if (h === "pengaturan") return "pengaturan";
  return TAB.find((t) => t.id === h)?.id ?? "jual";
}

export default function App() {
  return (
    <ToastProvider>
      <Gerbang />
    </ToastProvider>
  );
}

function Gerbang() {
  const [sesi, setSesi] = useState<Session | null | undefined>(undefined); // undefined = sedang cek
  const [diizinkan, setDiizinkan] = useState<boolean | null>(null); // null = sedang cek

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesi(data.session ?? null));
    const { data: langganan } = supabase.auth.onAuthStateChange((_e, s) => setSesi(s ?? null));
    return () => langganan.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sesi) {
      setDiizinkan(null);
      return;
    }
    let batal = false;
    supabase.rpc("rb_is_admin").then(({ data, error }) => {
      if (!batal) setDiizinkan(error ? false : data === true);
    });
    return () => {
      batal = true;
    };
  }, [sesi]);

  if (sesi === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Memuat spinner />
      </div>
    );
  }
  if (!sesi) return <LoginPage />;
  if (diizinkan === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Memuat spinner />
      </div>
    );
  }
  if (!diizinkan) return <TidakDiizinkan email={sesi.user?.email} />;
  return <Beranda />;
}

function TidakDiizinkan({ email }: { email?: string }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <div className="sk-card sk-dash space-y-3 p-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Akun belum diizinkan</h1>
        <p className="text-sm text-ink-700">
          Akun <b>{email}</b> belum terdaftar untuk memakai {APP_NAME}. Hubungi pemilik aplikasi.
        </p>
        <Button variant="cream" className="w-full" onClick={() => supabase.auth.signOut()}>
          <LogOut className="h-4 w-4" /> Keluar
        </Button>
      </div>
    </div>
  );
}

/**
 * Logo di kepala: logo kustom dari Pengaturan kalau ada, kalau tidak logo bawaan (`logo.png` di repo).
 * Logo berupa PNG transparan, jadi tampil langsung di kepala tanpa kotak atau bingkai.
 * Kalau gambarnya gagal dimuat, tampil ikon bulan.
 */
function LogoMerek() {
  const logo = usePengaturan((s) => s.pengaturan.logo);
  const [gagal, setGagal] = useState(false);
  if (!gagal) {
    return (
      <img
        src={logoDipakai(logo)}
        alt=""
        onError={() => setGagal(true)}
        className="h-9 w-auto max-w-[84px] shrink-0 object-contain"
      />
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-200 to-gold-400 shadow-[0_6px_16px_-6px_rgba(160,120,30,0.55)]">
      <Moon className="h-5 w-5 text-white" strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

/** Nama elemen bersama untuk sorotan menu aktif (lihat ::view-transition-group(menu-aktif) di index.css). */
const SOROTAN_MENU = { viewTransitionName: "menu-aktif" } as CSSProperties;

/** Halaman yang isinya daftar: item masuk bergantian sendiri, jadi tidak perlu animasi masuk untuk seluruh halaman. */
const HALAMAN_DAFTAR: TabId[] = ["katalog", "riwayat", "laporan"];

/**
 * Ganti halaman dengan View Transitions supaya sorotan menu bergeser mulus.
 * Browser tanpa dukungan, atau pengguna yang memilih gerak dikurangi: langsung ganti tanpa animasi.
 */
function gantiHalaman(ubah: () => void) {
  const mulai = (document as Document & { startViewTransition?: (panggil: () => void) => unknown }).startViewTransition;
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!mulai || kurangiGerak) {
    ubah();
    return;
  }
  mulai.call(document, () => {
    flushSync(ubah);
  });
}

function Beranda() {
  const [tab, setTab] = useState<TabId>(tabDariHash);
  // Tab menu terakhir yang dibuka, supaya roda gigi bisa mengembalikan ke sana dari Pengaturan
  const [tabSebelum, setTabSebelum] = useState<TabMenu>("jual");
  const [versiData, setVersiData] = useState(0); // naik tiap ada penjualan baru
  // Saat keyboard terbuka, menu bawah disembunyikan supaya kolom yang diketik tidak terhimpit
  const keyboardTerbuka = useKeyboardTerbuka();

  useEffect(() => {
    const ikuti = () => gantiHalaman(() => setTab(tabDariHash()));
    window.addEventListener("hashchange", ikuti);
    return () => window.removeEventListener("hashchange", ikuti);
  }, []);

  useEffect(() => {
    if (tab !== "pengaturan") setTabSebelum(tab);
  }, [tab]);

  function pilihTab(id: TabId) {
    if (id === tab) return;
    window.location.hash = id;
  }

  // Roda gigi: buka Pengaturan, dan kalau sudah di Pengaturan, kembali ke tab sebelumnya
  function togelPengaturan() {
    window.location.hash = tab === "pengaturan" ? tabSebelum : "pengaturan";
  }

  const diPengaturan = tab === "pengaturan";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <header
        className="sk-header sticky top-0 z-30 px-4 pb-3"
        // Jarak atas 12px ditambah area aman layar (takik), supaya logo tidak mepet tepi atas.
        // Kelas pt-safe tidak dipakai di sini karena menimpa padding atas.
        style={{ paddingTop: "calc(max(env(safe-area-inset-top), 0px) + 12px)" }}
      >
        <div className="flex items-center gap-3">
          <LogoMerek />
          <h1 className="flex min-w-0 flex-1 items-center text-lg font-bold leading-tight tracking-tight">
            <span className="truncate bg-gradient-to-r from-ink-900 to-gold-600 bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={togelPengaturan}
            aria-label={diPengaturan ? "Tutup pengaturan" : "Pengaturan"}
            aria-current={diPengaturan ? "page" : undefined}
            className={cn("h-9 w-9", diPengaturan && "bg-gold-100 text-ink-900 hover:bg-gold-100")}
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 pb-32 pt-5">
        <div key={tab} className={HALAMAN_DAFTAR.includes(tab) ? undefined : "rb-pop"}>
          <BatasGalat key={tab}>
            <Suspense fallback={<Memuat />}>
              {tab === "jual" && <JualPage onTersimpan={() => setVersiData((v) => v + 1)} />}
              {tab === "katalog" && <KatalogPage />}
              {tab === "riwayat" && <RiwayatPage versi={versiData} />}
              {tab === "laporan" && <LaporanPage versi={versiData} />}
              {tab === "pengaturan" && <PengaturanPage />}
            </Suspense>
          </BatasGalat>
        </div>
      </main>

      {!keyboardTerbuka && (
        <nav className="sk-nav pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md" aria-label="Menu utama">
          <ul className="grid grid-cols-4 gap-1.5 px-3 pt-2">
            {TAB.map((t) => {
              const aktif = tab === t.id;
              const Ikon = t.ikon;
              return (
                <li key={t.id}>
                  <button
                    onClick={() => pilihTab(t.id)}
                    aria-current={aktif ? "page" : undefined}
                    style={aktif ? SOROTAN_MENU : undefined}
                    className={`flex w-full flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-semibold ${
                      aktif ? "sk-nav-active" : "sk-nav-item"
                    }`}
                  >
                    <Ikon className="h-5 w-5" strokeWidth={aktif ? 2.1 : 1.7} />
                    {t.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
