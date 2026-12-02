import { useEffect, useState } from "react";
import { BarChart3, Flower2, LogOut, Moon, ReceiptText, ShoppingBag } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { APP_NAME, APP_VERSION } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ToastProvider } from "@/components/toast";
import { Konfirmasi, Memuat } from "@/components/common";
import Login from "@/pages/Login";
import Katalog from "@/pages/Katalog";
import Jual from "@/pages/Jual";
import Riwayat from "@/pages/Riwayat";
import Laporan from "@/pages/Laporan";

const TAB = [
  { id: "katalog", label: "Katalog", ikon: Flower2 },
  { id: "jual", label: "Jual", ikon: ShoppingBag },
  { id: "riwayat", label: "Riwayat", ikon: ReceiptText },
  { id: "laporan", label: "Laporan", ikon: BarChart3 },
];

// Tab disimpan di URL (#katalog, #jual, ...) supaya refresh dan tombol Back berfungsi
function tabDariHash() {
  const h = window.location.hash.replace("#", "");
  return TAB.some((t) => t.id === h) ? h : "katalog";
}

export default function App() {
  return (
    <ToastProvider>
      <Gerbang />
    </ToastProvider>
  );
}

function Gerbang() {
  const [sesi, setSesi] = useState(undefined); // undefined = sedang cek
  const [diizinkan, setDiizinkan] = useState(null); // null = sedang cek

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
        <Memuat />
      </div>
    );
  }
  if (!sesi) return <Login />;
  if (diizinkan === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Memuat />
      </div>
    );
  }
  if (!diizinkan) return <TidakDiizinkan email={sesi.user?.email} />;
  return <Beranda email={sesi.user?.email} />;
}

function TidakDiizinkan({ email }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <div className="sk-card space-y-3 p-6 text-center">
        <h1 className="font-display text-2xl font-bold text-ink-900">Akun belum diizinkan</h1>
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

function Beranda() {
  const [tab, setTab] = useState(tabDariHash);
  const [versiData, setVersiData] = useState(0); // naik tiap ada penjualan baru
  const [bukaKeluar, setBukaKeluar] = useState(false);

  useEffect(() => {
    const ikuti = () => setTab(tabDariHash());
    window.addEventListener("hashchange", ikuti);
    return () => window.removeEventListener("hashchange", ikuti);
  }, []);

  function pilihTab(id) {
    if (id === tab) return;
    window.location.hash = id;
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <header className="pt-safe sticky top-0 z-30 border-b border-cream-300/60 bg-cream-100/85 px-4 pb-2.5 pt-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="sk-plate flex h-10 w-10 items-center justify-center rounded-full text-ink-900">
            <Moon className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div className="flex-1 leading-tight">
            <h1 className="font-display text-xl font-bold text-ink-900">{APP_NAME}</h1>
            <p className="text-xs text-ink-700/70">{APP_VERSION}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setBukaKeluar(true)} aria-label="Keluar">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 pb-28 pt-4">
        <div key={tab} className="rb-pop">
          {tab === "katalog" && <Katalog />}
          {tab === "jual" && (
            <Jual keKatalog={() => pilihTab("katalog")} onTersimpan={() => setVersiData((v) => v + 1)} />
          )}
          {tab === "riwayat" && <Riwayat versi={versiData} />}
          {tab === "laporan" && <Laporan versi={versiData} />}
        </div>
      </main>

      <nav className="sk-nav pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md" aria-label="Menu utama">
        <ul className="grid grid-cols-4 gap-1 px-2 pt-2">
          {TAB.map((t) => {
            const aktif = tab === t.id;
            const Ikon = t.ikon;
            return (
              <li key={t.id}>
                <button
                  onClick={() => pilihTab(t.id)}
                  aria-current={aktif ? "page" : undefined}
                  className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-2 text-xs font-semibold transition-colors ${
                    aktif ? "sk-gold" : "sk-nav-item"
                  }`}
                >
                  <Ikon className="h-5 w-5" strokeWidth={aktif ? 2.2 : 1.8} />
                  {t.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <Konfirmasi
        buka={bukaKeluar}
        onTutup={() => setBukaKeluar(false)}
        judul="Keluar dari akun?"
        teks="Kamu perlu login lagi untuk memakai aplikasi."
        labelYa="Ya, keluar"
        onYa={() => supabase.auth.signOut()}
      />
    </div>
  );
}
