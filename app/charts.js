/* DompetKeluarga — grafik canvas yang digambar tangan dari data (tanpa library).
   Donat untuk porsi kategori, dan batang berkelompok untuk tren pemasukan vs pengeluaran. */
(function () {
  var PALETTE = ["#1f6b3d", "#d97706", "#2563eb", "#7c3aed", "#c0392b", "#0e7490", "#65a30d", "#db2777", "#475569", "#a16207"];

  function setup(canvas, heightCss) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
    var h = heightCss || 260;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = h + "px";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function donut(canvas, slices) {
    var s = setup(canvas, 260);
    var ctx = s.ctx, total = 0;
    slices.forEach(function (x) { total += x.value; });
    if (!total) {
      ctx.fillStyle = "#5d6f63"; ctx.font = "14px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Belum ada pengeluaran bulan ini.", s.w / 2, s.h / 2);
      return;
    }
    var cx = s.w / 2, cy = s.h / 2, r = Math.min(s.w, s.h) / 2 - 14, inner = r * 0.58;
    var a0 = -Math.PI / 2;
    slices.forEach(function (x, i) {
      var a1 = a0 + (x.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fill();
      a0 = a1;
    });
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#173f2c"; ctx.font = "700 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Total keluar", cx, cy - 8);
    ctx.font = "800 17px sans-serif";
    ctx.fillText(window.DK.fmtShort(total), cx, cy + 14);
  }

  function groupedBars(canvas, rows) {
    var s = setup(canvas, 280);
    var ctx = s.ctx;
    var padL = 52, padB = 30, padT = 14, padR = 10;
    var maxV = 0;
    rows.forEach(function (r) { maxV = Math.max(maxV, r.income, r.expense); });
    maxV = Math.ceil(maxV / 5000000) * 5000000;
    var plotW = s.w - padL - padR, plotH = s.h - padT - padB;
    ctx.strokeStyle = "#dfe7de"; ctx.fillStyle = "#5d6f63"; ctx.font = "11px sans-serif"; ctx.textAlign = "right";
    var steps = 4;
    for (var i = 0; i <= steps; i++) {
      var y = padT + plotH - (plotH * i / steps);
      var v = maxV * i / steps;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(s.w - padR, y); ctx.stroke();
      ctx.fillText("Rp" + (v / 1000000).toLocaleString("id-ID") + " jt", padL - 6, y + 4);
    }
    var groupW = plotW / rows.length;
    rows.forEach(function (r, gi) {
      var bw = Math.min(30, (groupW - 24) / 2);
      var x0 = padL + gi * groupW + (groupW - bw * 2 - 6) / 2;
      var bars = [
        { v: r.income, color: "#27864d" },
        { v: r.expense, color: "#c0392b" }
      ];
      bars.forEach(function (b, bi) {
        var bh = plotH * b.v / maxV;
        ctx.fillStyle = b.color;
        roundTop(ctx, x0 + bi * (bw + 6), padT + plotH - bh, bw, bh, 3);
      });
      ctx.fillStyle = "#1d2b22"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(r.month, padL + gi * groupW + groupW / 2, s.h - 10);
    });
  }

  function roundTop(ctx, x, y, w, h, r) {
    if (h <= 0) return;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  function hbars(canvas, rows) {
    /* Baris horizontal: label kiri, batang, nilai kanan. */
    var rowH = 34, h = rows.length * rowH + 8;
    var s = setup(canvas, h);
    var ctx = s.ctx;
    var maxV = 0;
    rows.forEach(function (r) { maxV = Math.max(maxV, r.value); });
    if (!maxV) maxV = 1;
    var labelW = 150, valW = 92;
    rows.forEach(function (r, i) {
      var y = 8 + i * rowH;
      ctx.fillStyle = "#1d2b22"; ctx.font = "12px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(r.label.length > 18 ? r.label.slice(0, 17) + "…" : r.label, 0, y + 15);
      var bw = (s.w - labelW - valW) * r.value / maxV;
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fillRect(labelW, y + 4, Math.max(bw, 2), 16);
      ctx.fillStyle = "#1d2b22"; ctx.textAlign = "left";
      ctx.fillText(window.DK.fmtShort(r.value), labelW + bw + 8, y + 17);
    });
  }

  window.DKCharts = { donut: donut, groupedBars: groupedBars, hbars: hbars, PALETTE: PALETTE };
})();
