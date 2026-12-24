const STORAGE_KEY = "margeclair-v2";

const defaultState = {
  businessName: "Golden Marketing",
  currency: "FCFA",
  theme: "light",
  products: [],
  journal: [],
  fixedCosts: []
};

let state = loadState();
let chart;

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 2
  }).format(Number(value) || 0) + " " + state.currency;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.tab === name);
  });
  document.querySelectorAll(".panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === name);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setTheme(theme) {
  state.theme = theme;
  document.body.classList.toggle("dark", theme === "dark");
  saveState();
}

function totalFixedCosts() {
  return state.fixedCosts.reduce((sum, item) => sum + Number(item.amount), 0);
}

function renderDashboard() {
  const sales = state.journal.filter(item => item.type === "sale");
  const expenses = state.journal.filter(item => item.type === "expense");
  const revenue = sales.reduce((sum, item) => sum + Number(item.amount), 0);
  const variableCosts = sales.reduce((sum, item) => {
    const product = state.products.find(p => p.id === item.productId);
    return sum + (product ? Number(product.cost) * Number(item.quantity || 1) : 0);
  }, 0) + expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const fixedCosts = totalFixedCosts();
  const net = revenue - variableCosts - fixedCosts;
  const marginContribution = revenue - variableCosts;
  const marginRate = revenue ? (marginContribution / revenue) * 100 : 0;
  const breakeven = marginRate > 0 ? fixedCosts / (marginRate / 100) : 0;
  const progress = breakeven ? Math.min((revenue / breakeven) * 100, 100) : (revenue > 0 ? 100 : 0);

  document.getElementById("kpi-sales").textContent = money(revenue);
  document.getElementById("kpi-sales-count").textContent =
    sales.length + " vente" + (sales.length > 1 ? "s" : "") + " enregistrée" + (sales.length > 1 ? "s" : "");
  document.getElementById("kpi-variable").textContent = money(variableCosts);
  document.getElementById("kpi-fixed").textContent = money(fixedCosts);
  document.getElementById("kpi-fixed-count").textContent =
    state.fixedCosts.length + " poste" + (state.fixedCosts.length > 1 ? "s" : "") + " de charge";
  document.getElementById("kpi-net").textContent = money(net);
  document.getElementById("kpi-net").style.color = net >= 0 ? "var(--green-dark)" : "var(--red)";
  document.getElementById("kpi-net-label").textContent = net >= 0 ? "Bénéfice net" : "Perte nette";
  document.getElementById("kpi-net-label").style.color = net >= 0 ? "var(--green-dark)" : "var(--red)";

  document.getElementById("breakeven-amount").textContent = breakeven ? money(breakeven) : "0 " + state.currency;
  document.getElementById("breakeven-percent").textContent = Math.round(progress) + "%";
  document.getElementById("breakeven-bar").style.width = progress + "%";
  document.getElementById("margin-rate").textContent = marginRate.toFixed(1).replace(".", ",") + "%";
  document.getElementById("breakeven-remaining").textContent =
    breakeven > revenue ? money(breakeven - revenue) : "Seuil atteint";

  const avgSale = sales.length ? revenue / sales.length : 0;
  const remainingUnits = breakeven > revenue && avgSale ? Math.ceil((breakeven - revenue) / avgSale) : 0;
  document.getElementById("breakeven-sales").textContent = remainingUnits
    ? remainingUnits + " vente" + (remainingUnits > 1 ? "s" : "")
    : "—";

  const status = document.getElementById("breakeven-status");
  status.className = "status";
  if (breakeven === 0) {
    status.textContent = "À configurer";
  } else if (revenue >= breakeven) {
    status.textContent = "Seuil atteint";
    status.classList.add("good");
  } else {
    status.textContent = "En progression";
    status.classList.add("warning");
  }

  renderChart(revenue, variableCosts + fixedCosts, net);
}

function renderChart(revenue, totalOut, net) {
  const canvas = document.getElementById("comparison-chart");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(rect.width, 300);
  const height = Math.max(rect.height, 220);
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, width, height);

  const values = [revenue, totalOut, net];
  const labels = ["Entrées", "Sorties", "Résultat"];
  const colors = ["#10b981", "#f59e0b", net >= 0 ? "#3b82f6" : "#ef4444"];
  const max = Math.max(...values.map(Math.abs), 1);
  const chartTop = 24;
  const chartBottom = height - 34;
  const chartHeight = chartBottom - chartTop;
  const slot = width / 3;

  context.font = "11px Inter, sans-serif";
  context.textAlign = "center";
  context.fillStyle = "#94a3b8";
  for (let i = 0; i <= 4; i++) {
    const y = chartTop + chartHeight * i / 4;
    context.strokeStyle = "rgba(148,163,184,.16)";
    context.beginPath();
    context.moveTo(18, y);
    context.lineTo(width - 18, y);
    context.stroke();
  }

  values.forEach((value, index) => {
    const barHeight = (Math.abs(value) / max) * chartHeight;
    const x = slot * index + slot / 2;
    const barWidth = Math.min(slot * .42, 70);
    const y = value >= 0 ? chartBottom - barHeight : chartBottom;
    context.fillStyle = colors[index];
    context.beginPath();
    context.roundRect(x - barWidth / 2, y, barWidth, Math.max(barHeight, 2), 8);
    context.fill();
    context.fillStyle = "#64748b";
    context.fillText(labels[index], x, height - 10);
  });
}

function renderProducts() {
  const body = document.getElementById("product-body");
  if (!state.products.length) {
    body.innerHTML = '<tr><td colspan="5" class="empty">Aucun produit enregistré</td></tr>';
  } else {
    body.innerHTML = state.products.map(product => {
      const margin = Number(product.price) - Number(product.cost);
      return `<tr>
        <td><strong>${escapeHtml(product.name)}</strong></td>
        <td>${money(product.price)}</td>
        <td>${money(product.cost)}</td>
        <td>${money(margin)}</td>
        <td><button class="delete-btn" type="button" data-delete-product="${product.id}" aria-label="Supprimer ${escapeHtml(product.name)}">Supprimer</button></td>
      </tr>`;
    }).join("");
  }

  const select = document.getElementById("j-product");
  const current = select.value;
  select.innerHTML = '<option value="">Sans produit</option>' + state.products.map(product =>
    `<option value="${product.id}">${escapeHtml(product.name)} — ${money(product.price)}</option>`
  ).join("");
  select.value = state.products.some(product => product.id === current) ? current : "";
}

function renderJournal() {
  const body = document.getElementById("journal-body");
  if (!state.journal.length) {
    body.innerHTML = '<tr><td colspan="5" class="empty">Aucune opération enregistrée</td></tr>';
  } else {
    body.innerHTML = [...state.journal].sort((a, b) => b.date.localeCompare(a.date)).map(item => {
      const typeLabel = item.type === "sale" ? "Vente" : "Dépense";
      return `<tr>
        <td>${escapeHtml(formatDate(item.date))}</td>
        <td><strong>${escapeHtml(item.description)}</strong></td>
        <td><span class="type-pill ${item.type}">${typeLabel}</span></td>
        <td>${item.type === "sale" ? "+" : "-"} ${money(item.amount)}</td>
        <td><button class="delete-btn" type="button" data-delete-journal="${item.id}" aria-label="Supprimer l'opération">Supprimer</button></td>
      </tr>`;
    }).join("");
  }
}

function renderFixedCosts() {
  const body = document.getElementById("fixed-body");
  if (!state.fixedCosts.length) {
    body.innerHTML = '<tr><td colspan="3" class="empty">Aucune charge fixe enregistrée</td></tr>';
  } else {
    body.innerHTML = state.fixedCosts.map(item => `<tr>
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>${money(item.amount)}</td>
      <td><button class="delete-btn" type="button" data-delete-fixed="${item.id}" aria-label="Supprimer ${escapeHtml(item.name)}">Supprimer</button></td>
    </tr>`).join("");
  }
}

function formatDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date + "T12:00:00"));
}

function renderBusiness() {
  document.getElementById("header-company").textContent = state.businessName;
  document.getElementById("currency-badge").textContent = state.currency;
  document.getElementById("business-name").value = state.businessName;
  document.getElementById("currency").value = state.currency;
  document.title = "MargeClair - " + state.businessName;
}

function renderAll() {
  renderBusiness();
  renderProducts();
  renderJournal();
  renderFixedCosts();
  renderDashboard();
}

function toggleJournalFields() {
  const isSale = document.getElementById("j-type").value === "sale";
  document.getElementById("product-field").classList.toggle("hidden", !isSale);
  document.getElementById("quantity-field").classList.toggle("hidden", !isSale);
  document.getElementById("expense-field").classList.toggle("hidden", isSale);
  document.getElementById("j-description").placeholder = isSale ? "Ex. Vente du jour" : "Ex. Achat de fournitures";
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});
document.querySelectorAll("[data-go-tab]").forEach(button => {
  button.addEventListener("click", () => switchTab(button.dataset.goTab));
});

document.getElementById("theme-toggle").addEventListener("click", () => {
  setTheme(state.theme === "dark" ? "light" : "dark");
});

document.getElementById("j-type").addEventListener("change", toggleJournalFields);
document.getElementById("j-date").value = new Date().toISOString().slice(0, 10);

document.getElementById("journal-form").addEventListener("submit", event => {
  event.preventDefault();
  const type = document.getElementById("j-type").value;
  const amount = Number(document.getElementById("j-amount").value);
  const description = document.getElementById("j-description").value.trim();
  if (!description || amount < 0) return;

  state.journal.push({
    id: crypto.randomUUID(),
    date: document.getElementById("j-date").value,
    type,
    description,
    amount,
    quantity: type === "sale" ? Number(document.getElementById("j-quantity").value || 1) : 1,
    productId: type === "sale" ? document.getElementById("j-product").value : null,
    category: type === "expense" ? document.getElementById("j-category").value.trim() : ""
  });
  saveState();
  renderAll();
  event.target.reset();
  document.getElementById("j-date").value = new Date().toISOString().slice(0, 10);
  document.getElementById("j-quantity").value = 1;
  toggleJournalFields();
  showToast("Opération ajoutée");
});

document.getElementById("product-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("p-name").value.trim();
  const price = Number(document.getElementById("p-price").value);
  const cost = Number(document.getElementById("p-cost").value);
  if (!name || price < 0 || cost < 0) return;

  state.products.push({ id: crypto.randomUUID(), name, price, cost });
  saveState();
  renderAll();
  event.target.reset();
  showToast("Produit ajouté au catalogue");
});

document.getElementById("fixed-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("fixed-name").value.trim();
  const amount = Number(document.getElementById("fixed-amount").value);
  if (!name || amount < 0) return;

  state.fixedCosts.push({ id: crypto.randomUUID(), name, amount });
  saveState();
  renderAll();
  event.target.reset();
  showToast("Charge fixe ajoutée");
});

document.getElementById("business-form").addEventListener("submit", event => {
  event.preventDefault();
  const businessName = document.getElementById("business-name").value.trim();
  if (!businessName) return;

  state.businessName = businessName;
  state.currency = document.getElementById("currency").value;
  saveState();
  renderAll();
  showToast("Paramètres enregistrés");
});

document.getElementById("clear-journal").addEventListener("click", () => {
  if (!state.journal.length) return;
  if (!window.confirm("Effacer toutes les opérations enregistrées ?")) return;
  state.journal = [];
  saveState();
  renderAll();
  showToast("Journal effacé");
});

document.addEventListener("click", event => {
  const deleteProduct = event.target.closest("[data-delete-product]");
  if (deleteProduct) {
    state.products = state.products.filter(item => item.id !== deleteProduct.dataset.deleteProduct);
    saveState();
    renderAll();
    showToast("Produit supprimé");
    return;
  }

  const deleteJournal = event.target.closest("[data-delete-journal]");
  if (deleteJournal) {
    state.journal = state.journal.filter(item => item.id !== deleteJournal.dataset.deleteJournal);
    saveState();
    renderAll();
    showToast("Opération supprimée");
    return;
  }

  const deleteFixed = event.target.closest("[data-delete-fixed]");
  if (deleteFixed) {
    state.fixedCosts = state.fixedCosts.filter(item => item.id !== deleteFixed.dataset.deleteFixed);
    saveState();
    renderAll();
    showToast("Charge supprimée");
  }
});

setTheme(state.theme);
toggleJournalFields();
renderAll();
