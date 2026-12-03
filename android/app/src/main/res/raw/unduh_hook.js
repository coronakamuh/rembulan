(function () {
  if (window.__rbUnduhHook) return;
  window.__rbUnduhHook = true;
  // Unduhan di aplikasi memakai tautan blob dengan atribut download; WebView tidak menyimpannya sendiri.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (!a || !a.href || a.href.indexOf('blob:') !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    var nama = a.getAttribute('download') || 'berkas';
    fetch(a.href)
      .then(function (r) { return r.blob(); })
      .then(function (b) {
        var fr = new FileReader();
        fr.onloadend = function () { window.AndroidRembulan.simpan(fr.result, nama); };
        fr.readAsDataURL(b);
      });
  }, true);
})();
