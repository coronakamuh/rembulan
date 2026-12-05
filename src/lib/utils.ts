import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const APP_VERSION = "v1.16.1";
export const APP_NAME = "Rembulan Florist";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Supaya impor lama `@/lib/utils` tetap jalan. Impor baru sebaiknya langsung
// dari `@/lib/format` atau `@/lib/foto`.
export * from "./format";
export * from "./foto";

