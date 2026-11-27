// ===== Expense & Budget Visualizer =====
// Vanilla JS, data stored in Local Storage.

(function () {
  "use strict";

  // ----- Storage keys & defaults -----
  const KEYS = {
    transactions: "ebv_transactions",
    categories: "ebv_categories",
    theme: "ebv_theme",
  };
  const DEFAULT_CATEGORIES = ["Food", "Transport", "Fun"];
  const COLORS = [
    "#4f46e5", "#f59e0b", "#10b981", "#ef4444", "#3b82f6",
    "#ec4899", "#8b5cf6", "#14b8a6", "#f97316", "#84cc16",
  ];

  // ----- State -----
  let transactions = load(KEYS.transactions, []);
  let categories = load(KEYS.categories, DEFAULT_CATEGORIES.slice());
  let chart = null;

  // ----- DOM -----
  const $ = (id) => document.getElementById(id);
  const form = $("txForm");
  const nameInput = $("itemName");
  const amountInput = $("amount");
  const categorySelect = $("category");
  const formError = $("formError");
  const catForm = $("catForm");
  const newCatInput = $("newCategory");
  const catError = $("catError");
  const txList = $("txList");
  const listEmpty = $("listEmpty");
  const totalEl = $("totalBalance");
  const countEl = $("txCount");
  const sortSelect = $("sortSelect");
  const chartEmpty = $("chartEmpty");
  const canvas = $("pieChart");
  const themeToggle = $("themeToggle");

  // ----- Helpers -----
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full or unavailable – ignore */
    }
  }

  const formatter = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
  const formatMoney = (n) => formatter.format(n);

  function colorFor(category) {
    const i = categories.indexOf(category);
    return COLORS[(i >= 0 ? i : 0) % COLORS.length];
  }

  // ----- Rendering -----
  function renderCategories() {
    const current = categorySelect.value;
    categorySelect.innerHTML =
      '<option value="">-- Select category --</option>' +
      categories
        .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
        .join("");
    if (categories.includes(current)) categorySelect.value = current;
  }

  function sortedTransactions() {
    const list = transactions.slice();
    switch (sortSelect.value) {
      case "amount-desc":
        return list.sort((a, b) => b.amount - a.amount);
      case "amount-asc":
        return list.sort((a, b) => a.amount - b.amount);
      case "category":
        return list.sort((a, b) => a.category.localeCompare(b.category));
      default:
        return list.sort((a, b) => b.createdAt - a.createdAt);
    }
  }

  function renderList() {
    const list = sortedTransactions();
    listEmpty.style.display = list.length ? "none" : "block";

    txList.innerHTML = list
      .map(
        (t) => `
        <li class="tx-item">
          <span class="dot" style="background:${colorFor(t.category)}"></span>
          <div class="tx-info">
            <div class="tx-name">${escapeHtml(t.name)}</div>
            <div class="tx-cat">${escapeHtml(t.category)}</div>
          </div>
          <span class="tx-amount">${formatMoney(t.amount)}</span>
          <button class="delete-btn" data-id="${t.id}" aria-label="Delete ${escapeHtml(t.name)}">×</button>
        </li>`
      )
      .join("");
  }

  function renderTotal() {
    const total = transactions.reduce((sum, t) => sum + t.amount, 0);
    totalEl.textContent = formatMoney(total);
    countEl.textContent =
      transactions.length + (transactions.length === 1 ? " transaction" : " transactions");
  }

  function renderChart() {
    const totals = {};
    transactions.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });
    const labels = Object.keys(totals);
    const data = labels.map((l) => totals[l]);
    const hasData = labels.length > 0;

    chartEmpty.style.display = hasData ? "none" : "block";
    canvas.style.display = hasData ? "block" : "none";

    if (typeof Chart === "undefined") return; // CDN not loaded (offline)

    const textColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--text").trim();
    const borderColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--card").trim();

    if (!chart) {
      chart = new Chart(canvas, {
        type: "pie",
        data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderWidth: 2 }] },
        options: {
          responsive: true,
          plugins: {
            legend: { position: "bottom", labels: { padding: 14 } },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
                  const pct = sum ? ((ctx.parsed / sum) * 100).toFixed(1) : 0;
                  return ` ${ctx.label}: ${formatMoney(ctx.parsed)} (${pct}%)`;
                },
              },
            },
          },
        },
      });
    }

    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.data.datasets[0].backgroundColor = labels.map(colorFor);
    chart.data.datasets[0].borderColor = borderColor;
    chart.options.plugins.legend.labels.color = textColor;
    chart.update();
  }

  function renderAll() {
    renderTotal();
    renderList();
    renderChart();
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  // ----- Actions -----
  function addTransaction(e) {
    e.preventDefault();
    const name = nameInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categorySelect.value;

    // Validation
    [nameInput, amountInput, categorySelect].forEach((el) => el.classList.remove("invalid"));
    const missing = [];
    if (!name) missing.push(nameInput);
    if (!amountInput.value || isNaN(amount) || amount <= 0) missing.push(amountInput);
    if (!category) missing.push(categorySelect);

    if (missing.length) {
      missing.forEach((el) => el.classList.add("invalid"));
      formError.textContent =
        missing.includes(amountInput) && amountInput.value
          ? "Amount must be a number greater than 0."
          : "Please fill in all fields.";
      missing[0].focus();
      return;
    }

    formError.textContent = "";
    transactions.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name,
      amount,
      category,
      createdAt: Date.now(),
    });
    save(KEYS.transactions, transactions);
    form.reset();
    nameInput.focus();
    renderAll();
  }

  function deleteTransaction(id) {
    transactions = transactions.filter((t) => t.id !== id);
    save(KEYS.transactions, transactions);
    renderAll();
  }

  function addCategory(e) {
    e.preventDefault();
    const name = newCatInput.value.trim();
    if (!name) {
      catError.textContent = "Enter a category name.";
      return;
    }
    if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      catError.textContent = "That category already exists.";
      return;
    }
    catError.textContent = "";
    categories.push(name);
    save(KEYS.categories, categories);
    newCatInput.value = "";
    renderCategories();
    categorySelect.value = name;
  }

  // ----- Theme (dark / light) -----
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    save(KEYS.theme, theme);
    if (chart) renderChart(); // refresh chart colors
  }

  function initTheme() {
    const saved = load(KEYS.theme, null);
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  // ----- Events -----
  form.addEventListener("submit", addTransaction);
  catForm.addEventListener("submit", addCategory);
  sortSelect.addEventListener("change", renderList);
  txList.addEventListener("click", (e) => {
    const btn = e.target.closest(".delete-btn");
    if (btn) deleteTransaction(btn.dataset.id);
  });
  [nameInput, amountInput, categorySelect].forEach((el) =>
    el.addEventListener("input", () => el.classList.remove("invalid"))
  );
  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // ----- Init -----
  initTheme();
  renderCategories();
  renderAll();
})();
