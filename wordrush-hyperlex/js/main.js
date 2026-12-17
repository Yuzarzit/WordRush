/* Arranque: activa el modo sin conexión / instalable y abre el menú. */
(function () {
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); WR.ui.setInstall(e); });
  document.documentElement.lang = WR.store.data.settings.ui;
  WR.ui.menu();
})();
