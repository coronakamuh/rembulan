import { toPng } from "html-to-image";

const opsiGambar = {
  pixelRatio: 3,
  backgroundColor: "#ffffff",
  cacheBust: true,
};

/* Ubah elemen nota menjadi gambar PNG (data URL). */
export async function buatPng(node: HTMLElement): Promise<string> {
  // Render pertama sebagai pemanasan: Safari iPhone kadang belum memuat font/gambar.
  await toPng(node, opsiGambar);
  return toPng(node, opsiGambar);
}

export async function dataUrlKeBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export function namaFile(nama: string | null | undefined, tanggal: string): string {
  const bersih = String(nama || "")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `Nota-Rembulan-${bersih || "pembeli"}-${tanggal}`;
}

export function unduh(blob: Blob, nama: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export type HasilBagikan = "ok" | "batal" | "tidak-didukung";

/* Buka menu bagikan bawaan HP (simpan ke Foto, kirim WhatsApp, dll). */
export async function bagikan(blob: Blob, nama: string, tipe: string): Promise<HasilBagikan> {
  const file = new File([blob], nama, { type: tipe });
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) {
    return "tidak-didukung";
  }
  try {
    await navigator.share({ files: [file], title: "Nota Rembulan" });
    return "ok";
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") return "batal";
    throw e;
  }
}
