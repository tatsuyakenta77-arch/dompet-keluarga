/* DompetKeluarga — store: memuat/menyimpan state di localStorage, dan semua hitungan
   (total bulan ini, per kategori, tren) supaya setiap halaman memakai angka yang sama. */
(function () {
  var KEY = "dompetkeluarga-v1";
  var seed = window.DK_DATA;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.transactions) && s.budgets && Array.isArray(s.goals)) return s;
      }
    } catch (e) { /* penyimpanan tidak tersedia: pakai data contoh */ }
    return fresh();
  }

  function fresh() {
    return {
      household: seed.household,
      transactions: clone(seed.transactions),
      budgets: clone(seed.budgets),
      goals: clone(seed.goals)
    };
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
  }

  function sum(list) { return list.reduce(function (a, t) { return a + t.amount; }, 0); }

  function byType(state, type) {
    return state.transactions.filter(function (t) { return t.type === type; });
  }

  function monthTotals(state) {
    var income = sum(byType(state, "income"));
    var expense = sum(byType(state, "expense"));
    return { income: income, expense: expense, remaining: income - expense,
      saveRate: income > 0 ? Math.round((income - expense) / income * 100) : 0 };
  }

  function byCategory(state, type) {
    var out = {};
    state.transactions.forEach(function (t) {
      if (t.type !== type) return;
      out[t.category] = (out[t.category] || 0) + t.amount;
    });
    return out;
  }

  function budgetStatus(state) {
    var actual = byCategory(state, "expense");
    return seed.expenseCategories.map(function (cat) {
      var budget = state.budgets[cat] || 0;
      var spent = actual[cat] || 0;
      return { category: cat, budget: budget, spent: spent,
        pct: budget > 0 ? Math.round(spent / budget * 100) : 0,
        left: budget - spent };
    });
  }

  function trend(state) {
    var cur = monthTotals(state);
    var rows = seed.history.map(function (h) {
      return { month: h.month, income: h.income, expense: h.expense };
    });
    rows.push({ month: "Nov 2026*", income: cur.income, expense: cur.expense });
    return rows;
  }

  function nextTxId(state) {
    var max = 0;
    state.transactions.forEach(function (t) {
      var n = parseInt(String(t.id).replace(/[^0-9]/g, ""), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return "t" + String(max + 1).padStart(2, "0");
  }

  function fmt(n) {
    return "Rp" + Number(n).toLocaleString("id-ID");
  }

  function fmtShort(n) {
    if (Math.abs(n) >= 1000000) return "Rp" + (n / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " jt";
    if (Math.abs(n) >= 1000) return "Rp" + Math.round(n / 1000) + " rb";
    return fmt(n);
  }

  function fmtDate(iso) {
    var parts = iso.split("-");
    var months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return parseInt(parts[2], 10) + " " + months[parseInt(parts[1], 10) - 1] + " " + parts[0];
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  window.DK = {
    KEY: KEY, seed: seed,
    state: load(), fresh: fresh, save: save,
    monthTotals: monthTotals, byCategory: byCategory, budgetStatus: budgetStatus,
    trend: trend, nextTxId: nextTxId,
    fmt: fmt, fmtShort: fmtShort, fmtDate: fmtDate, esc: esc
  };
})();
