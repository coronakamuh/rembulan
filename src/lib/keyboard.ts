import { useEffect, useState } from "react";

/**
 * `true` kalau keyboard layar sedang terbuka: ada kolom isian yang fokus DAN tinggi layar yang terlihat
 * menyusut jauh dari tinggi terbesar yang pernah terlihat. Dipakai untuk menyembunyikan bar yang
 * menempel di bawah (menu dan total) supaya tidak menutupi kolom yang sedang diketik.
 * Dua syarat itu dipakai bersamaan karena menutup keyboard dengan tombol Kembali tidak selalu
 * melepas fokus kolom isian.
 */
export function useKeyboardTerbuka(): boolean {
  const [terbuka, setTerbuka] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    const tinggiSekarang = () => vv?.height ?? window.innerHeight;
    let maks = Math.max(window.innerHeight, tinggiSekarang());
    let timer: number | undefined;

    const cek = () => {
      const tinggi = tinggiSekarang();
      if (tinggi > maks) maks = tinggi;
      const el = document.activeElement;
      const mengetik = el instanceof HTMLElement && el.matches("input, textarea, [contenteditable='true']");
      setTerbuka(mengetik && tinggi < maks * 0.8);
    };
    const cekTunda = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(cek, 60);
    };
    const putar = () => {
      // Layar diputar: ukuran terbesar yang diingat ikut diukur ulang
      window.setTimeout(() => {
        maks = Math.max(window.innerHeight, tinggiSekarang());
        cek();
      }, 300);
    };

    vv?.addEventListener("resize", cek);
    window.addEventListener("resize", cek);
    window.addEventListener("orientationchange", putar);
    document.addEventListener("focusin", cekTunda);
    document.addEventListener("focusout", cekTunda);
    return () => {
      window.clearTimeout(timer);
      vv?.removeEventListener("resize", cek);
      window.removeEventListener("resize", cek);
      window.removeEventListener("orientationchange", putar);
      document.removeEventListener("focusin", cekTunda);
      document.removeEventListener("focusout", cekTunda);
    };
  }, []);

  return terbuka;
}
