/* DompetKeluarga — router hash dan boot. Rute: #/ #/transaksi #/anggaran #/laporan #/tujuan #/pengaturan */
(function () {
  var app = document.getElementById("app");
  var navLinks = document.querySelectorAll(".mainnav a");

  function route() {
    var hash = window.location.hash || "#/";
    var name = hash.replace(/^#\/?/, "").split("/")[0] || "";
    var page = window.DKViews[name] || window.DKViews.dashboard;
    if (!window.DKViews[name]) name = "";
    app.innerHTML = page.html();
    navLinks.forEach(function (a) {
      a.classList.toggle("active", (a.getAttribute("data-route") || "") === name);
    });
    document.getElementById("month-badge").textContent = window.DK.seed.monthLabel;
    window.scrollTo(0, 0);
    if (page.after) page.after();
  }

  window.addEventListener("hashchange", route);
  route();
})();
