import type { CSSProperties } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const APP_VERSION = "v1.22.2";
export const APP_NAME = "Rembulan Florist";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Urutan masuk item daftar (kelas `rb-masuk`): tiap item tampil 400 md setelah item sebelumnya.
 * Dibatasi 5 (jeda terlama 2 detik) supaya daftar panjang tidak menunggu terlalu lama.
 */
export function urutan(i: number): CSSProperties {
  return { "--i": Math.min(Math.max(i, 0), 5) } as CSSProperties;
}

// Supaya impor lama `@/lib/utils` tetap jalan. Impor baru sebaiknya langsung
// dari `@/lib/format` atau `@/lib/foto`.
export * from "./format";
export * from "./foto";
