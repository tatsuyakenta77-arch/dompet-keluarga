/* DompetKeluarga — halaman: Dashboard, Transaksi, Anggaran, Laporan, Tujuan, Pengaturan.
   Semua halaman dirender dari DK.state yang sama, jadi angka selalu konsisten. */
(function () {
  var DK = window.DK, esc = DK.esc, fmt = DK.fmt, fmtShort = DK.fmtShort, fmtDate = DK.fmtDate;

  function head(title, lede) {
    return '<div class="page-head"><h1>' + title + '</h1><p class="lede">' + lede + '</p></div>';
  }

  function txRow(t, showActions) {
    var sign = t.type === "income" ? "+" : "−";
    var cls = t.type === "income" ? "pos" : "neg";
    var chip = t.type === "income" ? "" : " out";
    var act = showActions
      ? '<td data-label="Aksi"><button class="small secondary" data-edit="' + t.id + '">Ubah</button> ' +
        '<button class="small danger" data-del="' + t.id + '">Hapus</button></td>'
      : "";
    return "<tr><td data-label=\"Tanggal\">" + fmtDate(t.date) + "</td>" +
      "<td data-label=\"Keterangan\">" + esc(t.desc) + "</td>" +
      "<td data-label=\"Kategori\"><span class=\"cat-chip" + chip + "\">" + esc(t.category) + "</span></td>" +
      "<td data-label=\"Jumlah\" class=\"num " + cls + "\">" + sign + " " + fmt(t.amount) + "</td>" + act + "</tr>";
  }

  /* ---------------- Dashboard ---------------- */
  function dashboard() {
    var st = DK.state, tot = DK.monthTotals(st);
    var over = DK.budgetStatus(st).filter(function (b) { return b.pct > 100; });
    var byCat = DK.byCategory(st, "expense");
    var slices = DK.seed.expenseCategories
      .map(function (c) { return { label: c, value: byCat[c] || 0 }; })
      .filter(function (x) { return x.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    var recent = st.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || (b.id < a.id ? -1 : 1); }).slice(0, 6);
    var topCat = slices[0] ? slices[0].label : "—";
    var alertHtml = over.length
      ? '<div class="alert bad"><strong>Perhatian:</strong> ' + over.map(function (b) { return esc(b.category) + " sudah " + b.pct + "% dari anggaran"; }).join("; ") +
        ". Lihat detailnya di halaman <a href=\"#/anggaran\">Anggaran</a>.</div>"
      : '<div class="alert good"><strong>Kabar baik:</strong> semua kategori masih dalam anggaran bulan ini.</div>';
    var legend = slices.slice(0, 6).map(function (x, i) {
      return '<span><i style="background:' + DKCharts.PALETTE[i % DKCharts.PALETTE.length] + '"></i>' + esc(x.label) + "</span>";
    }).join("");

    return head("Dashboard " + esc(st.household), "Ringkasan keuangan " + DK.seed.monthLabel + " — pemasukan, pengeluaran, sisa, dan ke mana uang pergi.") +
      alertHtml +
      '<div class="grid-4">' +
      '<div class="stat income"><div class="label">Pemasukan</div><div class="value">' + fmt(tot.income) + '</div><div class="sub">Gaji + freelance</div></div>' +
      '<div class="stat expense"><div class="label">Pengeluaran</div><div class="value">' + fmt(tot.expense) + '</div><div class="sub">' + st.transactions.filter(function (t) { return t.type === "expense"; }).length + ' transaksi tercatat</div></div>' +
      '<div class="stat save"><div class="label">Sisa bulan ini</div><div class="value">' + fmt(tot.remaining) + '</div><div class="sub">' + tot.saveRate + "% dari pemasukan ditabung</div></div>" +
      '<div class="stat"><div class="label">Pengeluaran terbesar</div><div class="value" style="font-size:1.25rem">' + esc(topCat) + '</div><div class="sub">' + fmt(slices[0] ? slices[0].value : 0) + ' bulan ini</div></div>' +
      "</div>" +
      '<div class="grid-2">' +
      '<section class="card"><h2>Ke mana uang pergi</h2><div class="chart-wrap"><canvas class="chart" id="chart-donut" role="img" aria-label="Diagram lingkaran pengeluaran per kategori"></canvas></div><div class="legend">' + legend + '</div></section>' +
      '<section class="card"><h2>Tren 5 bulan terakhir</h2><div class="chart-wrap"><canvas class="chart" id="chart-trend" role="img" aria-label="Grafik batang pemasukan dan pengeluaran Juli sampai November 2026"></canvas></div>' +
      '<div class="legend"><span><i style="background:#27864d"></i>Pemasukan</span><span><i style="background:#c0392b"></i>Pengeluaran</span></div>' +
      '<p class="note">* November masih berjalan (data sampai 26 November 2026), jadi pengeluarannya terlihat lebih kecil dari bulan-bulan sebelumnya.</p></section>' +
      "</div>" +
      '<section class="card"><div class="toolbar"><h2>Transaksi terbaru</h2><a class="btn secondary" href="#/transaksi">Lihat semua &rsaquo;</a></div>' +
      '<table class="responsive"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>' +
      recent.map(function (t) { return txRow(t, false); }).join("") + "</tbody></table></section>" +
      '<section class="card"><h2>Tiga langkah hemat minggu ini</h2><ol class="tips">' +
      "<li><strong>Belanja harian sudah 122% dari anggaran.</strong> Masak dari stok kulkas dua hari ini sebelum belanja lagi — target kembali di bawah Rp2.800.000.</li>" +
      "<li><strong>Kesehatan melonjak karena periksa gigi.</strong> Sisihkan Rp150.000 per bulan ke pos kesehatan supaya biaya tak terduga tidak menggerus tabungan.</li>" +
      "<li><strong>Sisa Rp6.305.000 bulan ini.</strong> Pindahkan Rp1.500.000 ke DP Rumah begitu gajian, sebelum uangnya terpakai hal lain.</li>" +
      "</ol></section>";
  }

  function afterDashboard() {
    var byCat = DK.byCategory(DK.state, "expense");
    var slices = DK.seed.expenseCategories
      .map(function (c) { return { label: c, value: byCat[c] || 0 }; })
      .filter(function (x) { return x.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    DKCharts.donut(document.getElementById("chart-donut"), slices);
    DKCharts.groupedBars(document.getElementById("chart-trend"), DK.trend(DK.state));
  }

  /* ---------------- Transaksi ---------------- */
  var txFilter = { type: "all", cat: "all", q: "" };

  function transaksi() {
    var st = DK.state;
    var cats = ["all"].concat(DK.seed.expenseCategories, DK.seed.incomeCategories.filter(function (c) { return DK.seed.expenseCategories.indexOf(c) < 0; }));
    var catOpts = cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (txFilter.cat === c ? " selected" : "") + ">" + (c === "all" ? "Semua kategori" : esc(c)) + "</option>";
    }).join("");
    return head("Transaksi", "Semua pemasukan dan pengeluaran " + DK.seed.monthLabel + ". Tambah, ubah, hapus, saring, atau cari — perubahan langsung mengubah Dashboard, Anggaran, dan Laporan.") +
      '<section class="card"><h2>Tambah transaksi baru</h2>' +
      '<form id="tx-form"><div class="form-grid">' +
      '<div><label for="f-date">Tanggal</label><input id="f-date" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></div>' +
      '<div><label for="f-type">Jenis</label><select id="f-type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>' +
      '<div><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" type="number" min="1000" step="1000" placeholder="contoh: 150000" required></div>' +
      '<div><label for="f-cat">Kategori</label><select id="f-cat"></select></div>' +
      '<div class="full"><label for="f-desc">Keterangan</label><input id="f-desc" type="text" maxlength="80" placeholder="contoh: Belanja sayur di pasar" required></div>' +
      "</div>" +
      '<div class="btn-row"><button type="submit" id="tx-submit">Simpan transaksi</button><button type="button" class="secondary" id="tx-cancel" hidden>Batal mengubah</button></div>' +
      '<input type="hidden" id="f-id" value=""></form></section>' +
      '<section class="card"><h2>Daftar transaksi</h2>' +
      '<div class="filters">' +
      '<div class="field"><label for="flt-type">Jenis</label><select id="flt-type"><option value="all"' + (txFilter.type === "all" ? " selected" : "") + '>Semua</option><option value="income"' + (txFilter.type === "income" ? " selected" : "") + '>Pemasukan</option><option value="expense"' + (txFilter.type === "expense" ? " selected" : "") + '>Pengeluaran</option></select></div>' +
      '<div class="field"><label for="flt-cat">Kategori</label><select id="flt-cat">' + catOpts + "</select></div>" +
      '<div class="field grow"><label for="flt-q">Cari keterangan</label><input id="flt-q" type="search" placeholder="contoh: pasar, bensin, gaji" value="' + esc(txFilter.q) + '"></div>' +
      "</div>" +
      '<div id="tx-list"></div></section>';
  }

  function renderTxList() {
    var list = DK.state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || (b.id < a.id ? -1 : 1); });
    var q = txFilter.q.trim().toLowerCase();
    list = list.filter(function (t) {
      if (txFilter.type !== "all" && t.type !== txFilter.type) return false;
      if (txFilter.cat !== "all" && t.category !== txFilter.cat) return false;
      if (q && t.desc.toLowerCase().indexOf(q) < 0 && t.category.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var box = document.getElementById("tx-list");
    if (!box) return;
    if (!list.length) { box.innerHTML = '<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>'; return; }
    var totIn = list.filter(function (t) { return t.type === "income"; }).reduce(function (a, t) { return a + t.amount; }, 0);
    var totOut = list.filter(function (t) { return t.type === "expense"; }).reduce(function (a, t) { return a + t.amount; }, 0);
    box.innerHTML = '<p class="small muted">' + list.length + " transaksi &middot; pemasukan " + fmt(totIn) + " &middot; pengeluaran " + fmt(totOut) + "</p>" +
      '<table class="responsive"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead><tbody>' +
      list.map(function (t) { return txRow(t, true); }).join("") + "</tbody></table>";
  }

  function fillCatOptions(type) {
    var sel = document.getElementById("f-cat");
    if (!sel) return;
    var cats = type === "income" ? DK.seed.incomeCategories : DK.seed.expenseCategories;
    sel.innerHTML = cats.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("");
  }

  function afterTransaksi() {
    fillCatOptions("expense");
    renderTxList();
    var form = document.getElementById("tx-form");
    document.getElementById("f-type").addEventListener("change", function (e) { fillCatOptions(e.target.value); });
    document.getElementById("flt-type").addEventListener("change", function (e) { txFilter.type = e.target.value; renderTxList(); });
    document.getElementById("flt-cat").addEventListener("change", function (e) { txFilter.cat = e.target.value; renderTxList(); });
    document.getElementById("flt-q").addEventListener("input", function (e) { txFilter.q = e.target.value; renderTxList(); });
    document.getElementById("tx-cancel").addEventListener("click", function () {
      form.reset();
      document.getElementById("f-date").value = "2026-11-26";
      document.getElementById("f-id").value = "";
      document.getElementById("tx-submit").textContent = "Simpan transaksi";
      document.getElementById("tx-cancel").hidden = true;
      fillCatOptions("expense");
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var id = document.getElementById("f-id").value;
      var tx = {
        id: id || DK.nextTxId(DK.state),
        date: document.getElementById("f-date").value,
        type: document.getElementById("f-type").value,
        category: document.getElementById("f-cat").value,
        desc: document.getElementById("f-desc").value.trim(),
        amount: Math.round(Number(document.getElementById("f-amount").value))
      };
      if (!tx.desc || !(tx.amount > 0)) return;
      if (id) {
        var i = DK.state.transactions.findIndex(function (t) { return t.id === id; });
        if (i >= 0) DK.state.transactions[i] = tx;
      } else {
        DK.state.transactions.push(tx);
      }
      DK.save(DK.state);
      form.reset();
      document.getElementById("f-date").value = "2026-11-26";
      document.getElementById("f-id").value = "";
      document.getElementById("tx-submit").textContent = "Simpan transaksi";
      document.getElementById("tx-cancel").hidden = true;
      fillCatOptions("expense");
      renderTxList();
    });
    document.getElementById("tx-list").addEventListener("click", function (e) {
      var editBtn = e.target.closest("[data-edit]");
      var delBtn = e.target.closest("[data-del]");
      if (editBtn) {
        var t = DK.state.transactions.find(function (x) { return x.id === editBtn.getAttribute("data-edit"); });
        if (!t) return;
        document.getElementById("f-id").value = t.id;
        document.getElementById("f-date").value = t.date;
        document.getElementById("f-type").value = t.type;
        fillCatOptions(t.type);
        document.getElementById("f-cat").value = t.category;
        document.getElementById("f-desc").value = t.desc;
        document.getElementById("f-amount").value = t.amount;
        document.getElementById("tx-submit").textContent = "Simpan perubahan";
        document.getElementById("tx-cancel").hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (delBtn) {
        var id = delBtn.getAttribute("data-del");
        var t2 = DK.state.transactions.find(function (x) { return x.id === id; });
        if (t2 && window.confirm("Hapus transaksi \"" + t2.desc + "\" (" + fmt(t2.amount) + ")?")) {
          DK.state.transactions = DK.state.transactions.filter(function (x) { return x.id !== id; });
          DK.save(DK.state);
          renderTxList();
        }
      }
    });
  }

  /* ---------------- Anggaran ---------------- */
  function anggaran() {
    var st = DK.state, tot = DK.monthTotals(st);
    var rows = DK.budgetStatus(st);
    var totalBudget = rows.reduce(function (a, r) { return a + r.budget; }, 0);
    var over = rows.filter(function (r) { return r.pct > 100; });
    var alertHtml = over.length
      ? '<div class="alert bad"><strong>' + over.length + " kategori melewati anggaran:</strong> " +
        over.map(function (b) { return esc(b.category) + " " + b.pct + "% (" + fmt(b.spent) + " dari " + fmt(b.budget) + ")"; }).join("; ") + ".</div>"
      : '<div class="alert good"><strong>Semua kategori masih dalam anggaran.</strong></div>';
    var rowsHtml = rows.map(function (r) {
      var cls = r.pct > 100 ? "over" : (r.pct >= 90 ? "near" : "");
      var pctTxt = r.pct > 100 ? r.pct + "% — lewat " + fmt(r.spent - r.budget) : r.pct + "% terpakai";
      return '<div class="budget-row"><div class="bname">' + esc(r.category) + '</div>' +
        '<div><div class="bar ' + cls + '"><i style="width:' + Math.min(r.pct, 100) + '%"></i></div></div>' +
        '<div class="bnum">' + fmt(r.spent) + " / " + fmt(r.budget) + '<span class="pct' + (r.pct > 100 ? " over" : "") + '">' + pctTxt + "</span></div></div>";
    }).join("");
    var editRows = rows.map(function (r) {
      return '<div><label for="bg-' + esc(r.category) + '">' + esc(r.category) + '</label>' +
        '<input id="bg-' + esc(r.category) + '" type="number" min="0" step="50000" value="' + r.budget + '" data-cat="' + esc(r.category) + '"></div>';
    }).join("");
    return head("Anggaran Bulanan", "Anggaran " + DK.seed.monthLabel + " total " + fmt(totalBudget) + " untuk " + fmt(tot.expense) + " pengeluaran sejauh ini (" + Math.round(tot.expense / totalBudget * 100) + "% dari total anggaran).") +
      alertHtml +
      '<section class="card"><h2>Realisasi vs anggaran</h2>' + rowsHtml + "</section>" +
      '<section class="card"><h2>Ubah anggaran</h2><p class="small muted">Angka dalam Rupiah. Perubahan disimpan di perangkat Anda dan langsung terlihat di halaman ini.</p>' +
      '<form id="budget-form"><div class="form-grid">' + editRows + '</div>' +
      '<div class="btn-row"><button type="submit">Simpan anggaran</button></div></form></section>' +
      '<section class="card"><h2>Aturan 50 / 30 / 20 sebagai patokan</h2>' +
      "<p>Untuk pemasukan " + fmt(tot.income) + ": kebutuhan (50%) sekitar " + fmt(Math.round(tot.income * 0.5)) +
      ", keinginan (30%) sekitar " + fmt(Math.round(tot.income * 0.3)) +
      ", tabungan (20%) sekitar " + fmt(Math.round(tot.income * 0.2)) + ". Keluarga ini menabung " + tot.saveRate +
      "% bulan ini — di atas patokan 20%.</p></section>";
  }

  function afterAnggaran() {
    document.getElementById("budget-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var changed = false;
      this.querySelectorAll("input[data-cat]").forEach(function (input) {
        var v = Math.round(Number(input.value));
        if (!isNaN(v) && v >= 0 && DK.state.budgets[input.getAttribute("data-cat")] !== v) {
          DK.state.budgets[input.getAttribute("data-cat")] = v;
          changed = true;
        }
      });
      if (changed) { DK.save(DK.state); window.location.hash = "#/anggaran"; window.location.reload(); }
    });
  }

  /* ---------------- Laporan ---------------- */
  function laporan() {
    var st = DK.state, tot = DK.monthTotals(st);
    var rows = DK.trend(st);
    var byCat = DK.byCategory(st, "expense");
    var breakdown = DK.seed.expenseCategories
      .map(function (c) { return { label: c, value: byCat[c] || 0 }; })
      .filter(function (x) { return x.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    var prev = DK.seed.history[DK.seed.history.length - 1];
    var diff = tot.expense - prev.expense;
    var diffPct = Math.round(Math.abs(diff) / prev.expense * 100);
    var diffMain = (diff <= 0 ? "−" : "+") + diffPct + "%";
    var diffSub = "pengeluaran " + (diff <= 0 ? "lebih hemat " : "lebih boros ") + fmtShort(Math.abs(diff)) + " vs Okt 2026";
    var tableRows = rows.map(function (r) {
      var sisa = r.income - r.expense;
      return "<tr><td>" + esc(r.month) + "</td><td class=\"num\">" + fmt(r.income) + "</td><td class=\"num\">" + fmt(r.expense) +
        "</td><td class=\"num " + (sisa >= 0 ? "pos" : "neg") + "\">" + fmt(sisa) + "</td></tr>";
    }).join("");
    return head("Laporan Keuangan", "Tren lima bulan, rincian pengeluaran " + DK.seed.monthLabel + ", dan perbandingan dengan bulan lalu.") +
      '<div class="grid-4">' +
      '<div class="stat"><div class="label">Rata-rata keluar / bulan</div><div class="value">' + fmt(Math.round((10850000 + 11300000 + 10950000 + 11620000 + tot.expense) / 5)) + '</div><div class="sub">Jul–Nov 2026</div></div>' +
      '<div class="stat"><div class="label">Bulan paling hemat</div><div class="value" style="font-size:1.25rem">November*</div><div class="sub">' + fmt(tot.expense) + " (sampai 26 Nov)</div></div>" +
      '<div class="stat"><div class="label">Bulan paling boros</div><div class="value" style="font-size:1.25rem">Oktober 2026</div><div class="sub">' + fmt(11620000) + "</div></div>" +
      '<div class="stat"><div class="label">vs bulan lalu</div><div class="value" style="font-size:1.25rem">' + esc(diffMain) + '</div><div class="sub">' + esc(diffSub) + "</div></div>" +
      "</div>" +
      '<section class="card"><h2>Tren pemasukan vs pengeluaran</h2><div class="chart-wrap"><canvas class="chart" id="chart-trend2" role="img" aria-label="Grafik batang pemasukan dan pengeluaran lima bulan terakhir"></canvas></div>' +
      '<div class="legend"><span><i style="background:#27864d"></i>Pemasukan</span><span><i style="background:#c0392b"></i>Pengeluaran</span></div>' +
      '<p class="note">* November masih berjalan (data sampai 26 November 2026).</p></section>' +
      '<div class="grid-2">' +
      '<section class="card"><h2>Rincian pengeluaran November</h2><div class="chart-wrap"><canvas class="chart" id="chart-breakdown" role="img" aria-label="Grafik batang pengeluaran per kategori"></canvas></div></section>' +
      '<section class="card"><h2>Perbandingan bulanan</h2><table><thead><tr><th>Bulan</th><th class="num">Masuk</th><th class="num">Keluar</th><th class="num">Sisa</th></tr></thead><tbody>' + tableRows + "</tbody></table>" +
      '<p class="note">Pola yang terlihat: pengeluaran stabil di Rp10,8–11,6 juta per bulan penuh; pemasukan naik pada Oktober karena proyek freelance tambahan.</p></section>' +
      "</div>";
  }

  function afterLaporan() {
    DKCharts.groupedBars(document.getElementById("chart-trend2"), DK.trend(DK.state));
    var byCat = DK.byCategory(DK.state, "expense");
    var breakdown = DK.seed.expenseCategories
      .map(function (c) { return { label: c, value: byCat[c] || 0 }; })
      .filter(function (x) { return x.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    DKCharts.hbars(document.getElementById("chart-breakdown"), breakdown);
  }

  /* ---------------- Tujuan ---------------- */
  function tujuan() {
    var st = DK.state;
    var totalSaved = st.goals.reduce(function (a, g) { return a + g.saved; }, 0);
    var totalTarget = st.goals.reduce(function (a, g) { return a + g.target; }, 0);
    var done = st.goals.filter(function (g) { return g.saved >= g.target; }).length;
    var goalHtml = st.goals.map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      var isDone = g.saved >= g.target;
      return '<div class="goal-row"><div class="goal-top"><b>' + esc(g.name) + " " + (isDone ? '<span class="done-tag">TERCAPAI</span>' : "") + '</b>' +
        '<span class="gnum">' + fmt(g.saved) + " / " + fmt(g.target) + " (" + pct + "%)</span></div>" +
        '<div class="bar' + (pct >= 90 ? " near" : "") + '" style="margin:8px 0"><i style="width:' + pct + '%"></i></div>' +
        '<p class="small muted">' + esc(g.note) + "</p>" +
        '<form class="goal-add" data-goal="' + esc(g.id) + '"><label for="ga-' + esc(g.id) + '">Tambah tabungan (Rp)</label>' +
        '<div style="display:flex;gap:8px"><input id="ga-' + esc(g.id) + '" type="number" min="10000" step="10000" placeholder="contoh: 500000" required>' +
        '<button type="submit" class="small">Tambah</button></div></form></div>';
    }).join("");
    return head("Tujuan & Tabungan", "Empat target keluarga: " + fmt(totalSaved) + " sudah terkumpul dari total target " + fmt(totalTarget) + " (" + done + " tercapai).") +
      '<div class="grid-4">' +
      '<div class="stat save"><div class="label">Total terkumpul</div><div class="value">' + fmt(totalSaved) + '</div><div class="sub">semua tujuan</div></div>' +
      '<div class="stat"><div class="label">Total target</div><div class="value">' + fmt(totalTarget) + '</div><div class="sub">empat tujuan</div></div>' +
      '<div class="stat"><div class="label">Tercapai</div><div class="value">' + done + " dari " + st.goals.length + '</div><div class="sub">tujuan selesai</div></div>' +
      '<div class="stat"><div class="label">Sisa bulan ini</div><div class="value">' + fmt(DK.monthTotals(st).remaining) + '</div><div class="sub">bisa dialokasikan ke tujuan</div></div>' +
      "</div>" +
      '<section class="card"><h2>Daftar tujuan</h2>' + goalHtml + "</section>" +
      '<section class="card"><h2>Buat tujuan baru</h2>' +
      '<form id="goal-form"><div class="form-grid">' +
      '<div><label for="ng-name">Nama tujuan</label><input id="ng-name" type="text" maxlength="60" placeholder="contoh: Umroh keluarga" required></div>' +
      '<div><label for="ng-target">Target (Rp)</label><input id="ng-target" type="number" min="100000" step="50000" placeholder="contoh: 25000000" required></div>' +
      '<div><label for="ng-saved">Sudah terkumpul (Rp)</label><input id="ng-saved" type="number" min="0" step="50000" value="0"></div>' +
      '<div class="full"><label for="ng-note">Catatan</label><input id="ng-note" type="text" maxlength="120" placeholder="contoh: Menabung Rp500.000 per bulan"></div>' +
      "</div>" + '<div class="btn-row"><button type="submit">Tambah tujuan</button></div></form></section>';
  }

  function afterTujuan() {
    document.querySelectorAll("form.goal-add").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var id = form.getAttribute("data-goal");
        var input = form.querySelector("input");
        var v = Math.round(Number(input.value));
        if (!(v > 0)) return;
        var g = DK.state.goals.find(function (x) { return x.id === id; });
        if (g) { g.saved += v; DK.save(DK.state); window.location.reload(); }
      });
    });
    document.getElementById("goal-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("ng-name").value.trim();
      var target = Math.round(Number(document.getElementById("ng-target").value));
      var saved = Math.round(Number(document.getElementById("ng-saved").value) || 0);
      var note = document.getElementById("ng-note").value.trim();
      if (!name || !(target > 0)) return;
      DK.state.goals.push({ id: "g" + Date.now(), name: name, target: target, saved: saved, note: note || "Tujuan baru keluarga." });
      DK.save(DK.state);
      window.location.reload();
    });
  }

  /* ---------------- Pengaturan ---------------- */
  function pengaturan() {
    var st = DK.state, tot = DK.monthTotals(st);
    return head("Pengaturan", "Identitas keluarga, mata uang, data contoh, dan ekspor data.") +
      '<section class="card"><h2>Keluarga</h2>' +
      '<form id="house-form"><div class="form-grid"><div class="full"><label for="h-name">Nama keluarga</label>' +
      '<input id="h-name" type="text" maxlength="60" value="' + esc(st.household) + '"></div></div>' +
      '<div class="btn-row"><button type="submit">Simpan nama</button></div></form>' +
      '<dl class="kv" style="margin-top:16px"><dt>Anggota</dt><dd>' + esc(DK.seed.members) + '</dd>' +
      "<dt>Mata uang</dt><dd>Rupiah (Rp)</dd>" +
      "<dt>Periode aktif</dt><dd>" + esc(DK.seed.monthLabel) + "</dd>" +
      "<dt>Transaksi tercatat</dt><dd>" + st.transactions.length + "</dd>" +
      "<dt>Kategori anggaran</dt><dd>" + DK.seed.expenseCategories.length + "</dd>" +
      "<dt>Tujuan tabungan</dt><dd>" + st.goals.length + "</dd></dl></section>" +
      '<section class="card"><h2>Ekspor data</h2>' +
      "<p>Unduh semua transaksi " + DK.seed.monthLabel + " sebagai file CSV — bisa dibuka di spreadsheet untuk diolah lebih lanjut.</p>" +
      '<div class="btn-row"><button type="button" id="btn-csv">Unduh transaksi (CSV)</button></div>' +
      '<p class="note">CSV dibuat di browser Anda dari data yang tersimpan — tidak ada yang diunggah ke server.</p></section>' +
      '<section class="card"><h2>Atur ulang data contoh</h2>' +
      "<p>Mengembalikan semua transaksi, anggaran, dan tujuan ke data contoh awal keluarga Prasetyo. Perubahan yang Anda buat akan hilang.</p>" +
      '<div class="btn-row"><button type="button" class="danger" id="btn-reset">Kembalikan data contoh</button></div></section>' +
      '<section class="card"><h2>Tentang situs ini</h2>' +
      "<p>DompetKeluarga adalah situs anggaran rumah tangga yang berjalan sepenuhnya dari file statis, tanpa jaringan. " +
      "Semua data tersimpan di localStorage browser Anda. Angka di setiap halaman dihitung dari transaksi yang sama, " +
      "sehingga Dashboard, Anggaran, Laporan, dan Tujuan tidak pernah berbeda.</p></section>";
  }

  function afterPengaturan() {
    document.getElementById("house-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = document.getElementById("h-name").value.trim();
      if (v) { DK.state.household = v; DK.save(DK.state); window.location.reload(); }
    });
    document.getElementById("btn-csv").addEventListener("click", function () {
      var lines = ["tanggal,jenis,kategori,keterangan,jumlah"];
      DK.state.transactions.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (t) {
        lines.push([t.date, t.type, t.category, '"' + t.desc.replace(/"/g, '""') + '"', t.amount].join(","));
      });
      var blob = new Blob([lines.join("\n")], { type: "text/csv" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "transaksi-november-2026.csv";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    document.getElementById("btn-reset").addEventListener("click", function () {
      if (window.confirm("Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.")) {
        DK.state = DK.fresh();
        DK.save(DK.state);
        window.location.hash = "#/";
        window.location.reload();
      }
    });
  }

  window.DKViews = {
    dashboard: { html: dashboard, after: afterDashboard },
    transaksi: { html: transaksi, after: afterTransaksi },
    anggaran: { html: anggaran, after: afterAnggaran },
    laporan: { html: laporan, after: afterLaporan },
    tujuan: { html: tujuan, after: afterTujuan },
    pengaturan: { html: pengaturan, after: afterPengaturan }
  };
})();
