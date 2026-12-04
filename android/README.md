# Catatan Rembulan (APK WebView)

Cangkang Android sederhana yang membuka web Rembulan di dalam WebView. Seluruh fitur dan tampilan tetap dari web (`https://coronakamuh.github.io/rembulan/`, lihat `app/src/main/res/values/strings.xml`), jadi pembaruan web langsung berlaku tanpa memasang APK baru. APK hanya perlu dibuat ulang kalau cangkang ini atau `logo.png` berubah.

- Nama aplikasi: **Catatan Rembulan**, paket `com.rembulan.catatan`, minimal Android 10.
- Ikon: dibuat otomatis dari `logo.png` di akar repo oleh `buat-ikon.sh` (ImageMagick) saat build.
- Pilih foto (katalog, logo nota) memakai pemilih berkas bawaan HP.
- Unduhan di web (nota PNG, Cadangkan JSON, Ekspor Excel) disimpan lewat jembatan JavaScript: gambar ke Galeri (`Pictures/Catatan Rembulan`), lainnya ke folder Download.
- Kalau tidak ada internet, muncul halaman "Tidak ada koneksi" dengan tombol Coba lagi.
- Tombol bagikan bawaan HP (`navigator.share`) belum didukung WebView; aplikasi web otomatis jatuh ke simpan berkas.

## Mengunduh APK
GitHub Actions (`.github/workflows/android-apk.yml`) membangun APK dan menerbitkannya di Releases dengan alamat tetap:

`https://github.com/coronakamuh/rembulan/releases/download/apk-terbaru/CatatanRembulan.apk`

Jalankan manual lewat tab Actions, pilih **Build APK Catatan Rembulan**, lalu **Run workflow**. Build otomatis jalan lagi kalau isi `android/` atau `logo.png` berubah.

## Tanda tangan (penting untuk pembaruan)
Tanpa kunci sendiri, APK ditandatangani kunci debug yang **berbeda di setiap build**. Android menolak menimpa aplikasi yang tandatangannya beda, jadi sebelum memasang APK baru, hapus dulu versi lama (pengaturan nota di HP ikut hilang; data penjualan aman di Supabase).

Untuk pembaruan yang bisa menimpa, buat satu kunci tetap sekali saja dan simpan sebagai Secrets repo (Settings, Secrets and variables, Actions):

```
keytool -genkeypair -v -keystore rembulan.jks -alias rembulan -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 rembulan.jks   # isi untuk ANDROID_KEYSTORE_BASE64
```

Secrets yang dibaca workflow: `ANDROID_KEYSTORE_BASE64` dan `ANDROID_KEYSTORE_PASSWORD` (wajib). `ANDROID_KEY_ALIAS` (bawaan `rembulan`) dan `ANDROID_KEY_PASSWORD` (bawaan sama dengan kata sandi keystore) opsional. Simpan berkas `rembulan.jks` dan kata sandinya di tempat aman; kalau hilang, pembaruan berikutnya tidak bisa menimpa aplikasi yang sudah terpasang.

Status 2026-12-04: rahasia `ANDROID_KEYSTORE_BASE64` dan `ANDROID_KEYSTORE_PASSWORD` sudah diisi pemilik repo; APK memakai kunci tetap (alias `rembulan`). Cadangan `rembulan.jks` disimpan pemilik.
