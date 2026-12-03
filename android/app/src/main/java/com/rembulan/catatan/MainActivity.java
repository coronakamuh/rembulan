package com.rembulan.catatan;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Cangkang WebView untuk Rembulan. Seluruh isi aplikasi dimuat dari alamat web di strings.xml (url_aplikasi),
 * jadi pembaruan web langsung berlaku tanpa memasang APK baru.
 */
public class MainActivity extends Activity {

    private static final int KODE_PILIH_BERKAS = 1001;

    private WebView web;
    private ValueCallback<Uri[]> pemilihBerkas;
    private String urlAplikasi;
    private String skripUnduh = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        urlAplikasi = getString(R.string.url_aplikasi);
        skripUnduh = bacaRaw(R.raw.unduh_hook);

        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // localStorage: sesi login dan pengaturan nota
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        web.addJavascriptInterface(new Jembatan(), "AndroidRembulan");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String hostApp = Uri.parse(urlAplikasi).getHost();
                if (u.getHost() != null && u.getHost().equals(hostApp)) return false;
                // Tautan ke luar aplikasi (WhatsApp, telepon, situs lain) dibuka di aplikasi lain
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (ActivityNotFoundException ignored) {
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                // Pasang penangkap unduhan blob (nota PNG, cadangan JSON, Excel)
                view.evaluateJavascript(skripUnduh, null);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) tampilkanGalat();
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pemilihBerkas != null) pemilihBerkas.onReceiveValue(null);
                pemilihBerkas = callback;
                try {
                    startActivityForResult(params.createIntent(), KODE_PILIH_BERKAS);
                } catch (ActivityNotFoundException e) {
                    pemilihBerkas = null;
                    return false;
                }
                return true;
            }
        });

        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl(urlAplikasi);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == KODE_PILIH_BERKAS) {
            if (pemilihBerkas != null) {
                pemilihBerkas.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
                pemilihBerkas = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("AndroidRembulan");
            web.destroy();
        }
        super.onDestroy();
    }

    private void tampilkanGalat() {
        String html = "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head>"
                + "<body style='font-family:sans-serif;background:#FBF6EA;color:#2E2313;display:flex;"
                + "flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;"
                + "text-align:center;padding:24px;box-sizing:border-box'>"
                + "<h2>Tidak ada koneksi</h2>"
                + "<p>Catatan Rembulan butuh internet. Periksa koneksi, lalu coba lagi.</p>"
                + "<a href='" + urlAplikasi + "' style='background:#D0A63A;color:#2E2313;padding:12px 24px;"
                + "border-radius:12px;text-decoration:none;font-weight:bold'>Coba lagi</a>"
                + "</body></html>";
        web.loadDataWithBaseURL(urlAplikasi, html, "text/html", "UTF-8", null);
    }

    private String bacaRaw(int id) {
        try (InputStream in = getResources().openRawResource(id)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } catch (Exception e) {
            return "";
        }
    }

    private void toast(final String pesan) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, pesan, Toast.LENGTH_LONG).show();
            }
        });
    }

    /** Dipanggil dari JavaScript (lihat res/raw/unduh_hook.js) untuk menyimpan berkas yang diunduh. */
    private class Jembatan {
        @JavascriptInterface
        public void simpan(String dataUrl, String nama) {
            try {
                int koma = dataUrl == null ? -1 : dataUrl.indexOf(',');
                if (koma < 0 || !dataUrl.startsWith("data:")) throw new IllegalArgumentException("bukan data URL");
                String mime = dataUrl.substring(5, koma).split(";")[0];
                if (mime.isEmpty()) mime = "application/octet-stream";
                byte[] isi = Base64.decode(dataUrl.substring(koma + 1), Base64.DEFAULT);
                String bersih = (nama == null || nama.trim().isEmpty() ? "berkas" : nama).replaceAll("[\\\\/:*?\"<>|]", "_");

                boolean gambar = mime.startsWith("image/");
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, bersih);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH,
                        gambar ? Environment.DIRECTORY_PICTURES + "/Catatan Rembulan" : Environment.DIRECTORY_DOWNLOADS);
                Uri koleksi = gambar
                        ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                        : MediaStore.Downloads.EXTERNAL_CONTENT_URI;

                ContentResolver cr = getContentResolver();
                Uri uri = cr.insert(koleksi, v);
                if (uri == null) throw new IllegalStateException("tidak bisa membuat berkas");
                try (OutputStream o = cr.openOutputStream(uri)) {
                    if (o == null) throw new IllegalStateException("tidak bisa menulis berkas");
                    o.write(isi);
                }
                toast((gambar ? "Tersimpan di Galeri: " : "Tersimpan di Download: ") + bersih);
            } catch (Exception e) {
                toast("Gagal menyimpan berkas");
            }
        }
    }
}
