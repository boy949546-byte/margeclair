```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#0f172a">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="MargeClair">
  <title>MargeClair V2 — par Golden Marketing</title>
  <!-- Manifest PWA injecté dynamiquement en JavaScript -->
  <link id="pwa-manifest" rel="manifest" href="">
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts : Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: { sans: ['Inter', 'sans-serif'] },
          colors: {
            navy: { 800: '#1e293b', 900: '#0f172a', 950: '#020617' }
          }
        }
      }
    }
  </script>
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 0.2s ease, color 0.2s ease;
    }
    html.dark body {
      background-color: #020617;
      color: #f1f5f9;
    }
    .tab-panel {
      animation: fadeIn 0.2s ease-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    /* Mise en page dédiée à l'impression / Export PDF */
    @media print {
      header, nav, footer, .no-print, #toast-container, #reset-modal, #install-modal {
        display: none !important;
      }
      body, html.dark body {
        background: #ffffff !important;
        color: #0f172a !important;
      }
      main {
        max-width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      #tab-dashboard {
        display: block !important;
      }
      .print-header {
        display: block !important;
      }
      .shadow-sm, .shadow-md {
        box-shadow: none !important;
      }
    }
    .print-header { display: none; }
  </style>
</head>
<body class="min-h-screen flex flex-col">

  <!-- En-tête principal -->
  <header class="bg-navy-900 text-white shadow-md sticky top-0 z-30">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <i class="fa-solid fa-chart-line text-white text-lg"></i>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-base sm:text-lg font-extrabold tracking-tight leading-tight">MargeClair — <span class="text-emerald-400">par Golden Marketing</span></h1>
              <span class="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded-md">V2</span>
            </div>
            <p id="header-company-subtitle" class="text-xs text-slate-300 font-medium">Gestion économique simple & universelle</p>
          </div>
        </div>
        <!-- Actions rapides mobile -->
        <div class="flex sm:hidden items-center gap-2">
          <button onclick="toggleTheme()" title="Mode sombre / clair" class="w-9 h-9 rounded-xl bg-navy-800 border border-slate-700 text-amber-300 flex items-center justify-center cursor-pointer">
            <i id="theme-icon-mobile" class="fa-solid fa-moon text-sm"></i>
          </button>
          <span id="mobile-currency-badge" class="text-xs font-semibold bg-navy-800 border border-slate-700 text-emerald-400 px-2.5 py-1.5 rounded-xl">
            FCFA
          </span>
        </div>
      </div>

      <!-- Actions rapides desktop & tablette -->
      <div class="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
        <span class="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-navy-800 border border-slate-700 text-emerald-400 px-3 py-1.5 rounded-xl">
          <i class="fa-solid fa-coins"></i>
          <span id="currency-badge-text">FCFA</span>
        </span>
        <!-- Bouton Mode sombre / clair -->
        <button onclick="toggleTheme()" title="Changer de thème" class="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-navy-800 hover:bg-slate-700 border border-slate-700 text-amber-300 transition cursor-pointer">
          <i id="theme-icon-desktop" class="fa-solid fa-moon text-sm"></i>
        </button>
        <!-- Bouton Installer l'app (PWA) -->
        <button onclick="handleInstallClick()" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-500 active:scale-95 transition px-3 py-2 rounded-xl shadow-sm cursor-pointer">
          <i class="fa-solid fa-mobile-screen-button"></i>
          <span>Installer l'app</span>
        </button>
        <!-- Bouton PDF -->
        <button onclick="printReport()" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-navy-800 hover:bg-slate-700 border border-slate-700 text-white active:scale-95 transition px-3 py-2 rounded-xl shadow-sm cursor-pointer">
          <i class="fa-solid fa-file-pdf text-red-400"></i>
          <span>PDF</span>
        </button>
        <!-- Bouton Export CSV -->
        <button onclick="exportCSV()" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition px-3 py-2 rounded-xl shadow-sm cursor-pointer">
          <i class="fa-solid fa-file-csv"></i>
          <span class="hidden md:inline">Exporter CSV</span>
          <span class="md:hidden">CSV</span>
        </button>
      </div>
    </div>

    <!-- Navigation par 5 onglets -->
    <nav class="bg-navy-900/95 border-t border-slate-800">
      <div class="max-w-6xl mx-auto px-2 sm:px-6 flex overflow-x-auto no-scrollbar">
        <button onclick="switchTab('dashboard')" id="tab-btn-dashboard" class="tab-btn flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 border-emerald-400 text-white whitespace-nowrap transition cursor-pointer">
          <i class="fa-solid fa-gauge-high"></i>
          <span>Tableau de bord</span>
        </button>
        <button onclick="switchTab('journal')" id="tab-btn-journal" class="tab-btn flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-white whitespace-nowrap transition cursor-pointer">
          <i class="fa-solid fa-book"></i>
          <span>Journal des flux</span>
        </button>
        <button onclick="switchTab('catalogue')" id="tab-btn-catalogue" class="tab-btn flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-white whitespace-nowrap transition cursor-pointer">
          <i class="fa-solid fa-box-open"></i>
          <span>Catalogue</span>
        </button>
        <button onclick="switchTab('settings')" id="tab-btn-settings" class="tab-btn flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-white whitespace-nowrap transition cursor-pointer">
          <i class="fa-solid fa-gear"></i>
          <span>Paramètres</span>
        </button>
        <button onclick="switchTab('manuel')" id="tab-btn-manuel" class="tab-btn flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-white whitespace-nowrap transition cursor-pointer">
          <i class="fa-solid fa-circle-question"></i>
          <span>Manuel</span>
        </button>
      </div>
    </nav>
  </header>

  <!-- Contenu principal -->
  <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">

    <!-- En-tête imprimable (PDF) -->
    <div class="print-header mb-6 pb-4 border-b-2 border-slate-800">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Bilan économique — <span id="print-company-name">Golden Marketing</span></h1>
          <p class="text-sm text-slate-600">Généré avec <strong>MargeClair V2</strong></p>
        </div>
        <div class="text-right text-sm text-slate-600">
          <p id="print-date"></p>
          <p>Devise : <strong id="print-currency">FCFA</strong></p>
        </div>
      </div>
    </div>

    <!-- Conteneur de notifications Toast -->
    <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

    <!-- ============================================================ -->
    <!-- ONGLET 1 : TABLEAU DE BORD -->
    <!-- ============================================================ -->
    <section id="tab-dashboard" class="tab-panel space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold text-navy-900 dark:text-white">Tableau de bord économique</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">Rentabilité en temps réel de <strong id="dash-company-name" class="text-navy-800 dark:text-emerald-400">Golden Marketing</strong></p>
        </div>
        <div class="flex items-center gap-2 no-print">
          <button onclick="switchTab('manuel')" class="inline-flex items-center gap-1.5 text-sm font-semibold bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-navy-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl transition cursor-pointer shadow-sm">
            <i class="fa-solid fa-book-open text-emerald-600"></i>
            <span>Manuel</span>
          </button>
          <button onclick="switchTab('journal')" class="inline-flex items-center gap-2 text-sm font-semibold bg-navy-900 dark:bg-emerald-600 hover:bg-navy-800 dark:hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl transition cursor-pointer shadow-sm">
            <i class="fa-solid fa-plus"></i>
            <span>Nouvelle opération</span>
          </button>
        </div>
      </div>

      <!-- 4 Cartes KPI -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Chiffre d'affaires net</span>
            <div class="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <i class="fa-solid fa-arrow-trend-up"></i>
            </div>
          </div>
          <p id="kpi-ca" class="text-2xl font-extrabold text-navy-900 dark:text-white tracking-tight">0 FCFA</p>
          <p id="kpi-ca-sub" class="text-xs text-slate-500 dark:text-slate-400 mt-1">0 vente(s) enregistrée(s)</p>
        </div>

        <div class="bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Coûts var. + frais</span>
            <div class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <i class="fa-solid fa-cart-shopping"></i>
            </div>
          </div>
          <p id="kpi-variable-costs" class="text-2xl font-extrabold text-navy-900 dark:text-white tracking-tight">0 FCFA</p>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Achats, commissions & dépenses</p>
        </div>

        <div class="bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Charges fixes / mois</span>
            <div class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
              <i class="fa-solid fa-building"></i>
            </div>
          </div>
          <p id="kpi-fixed-costs" class="text-2xl font-extrabold text-navy-900 dark:text-white tracking-tight">0 FCFA</p>
          <p id="kpi-fixed-sub" class="text-xs text-slate-500 dark:text-slate-400 mt-1">0 poste(s) de charge fixe</p>
        </div>

        <div class="bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Résultat net</span>
            <div id="kpi-net-icon-wrap" class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <i id="kpi-net-icon" class="fa-solid fa-wallet"></i>
            </div>
          </div>
          <p id="kpi-net-result" class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">0 FCFA</p>
          <p id="kpi-net-label" class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">Bénéfice net</p>
        </div>
      </div>

      <!-- Seuil de rentabilité + Graphique Chart.js -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 bg-white dark:bg-navy-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold text-navy-900 dark:text-white">Seuil de rentabilité (Point mort)</h3>
              <span id="breakeven-badge" class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Calcul...</span>
            </div>

            <p class="text-xs text-slate-500 dark:text-slate-400 mb-1">Chiffre d'affaires minimum à atteindre</p>
            <p id="breakeven-amount" class="text-3xl font-extrabold text-navy-900 dark:text-white mb-4">—</p>

            <div class="mb-2 flex items-center justify-between text-xs font-semibold">
              <span class="text-slate-600 dark:text-slate-300">Progression vers l'équilibre</span>
              <span id="breakeven-percent" class="text-emerald-600 dark:text-emerald-400">0 %</span>
            </div>
            <div class="w-full h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-5">
              <div id="breakeven-bar" class="h-full bg-emerald-500 rounded-full transition-all duration-500" style="width: 0%"></div>
            </div>

            <div class="bg-slate-50 dark:bg-navy-800/70 rounded-xl p-4 border border-slate-100 dark:border-slate-700/60 space-y-2.5 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-slate-300">Taux de marge sur coûts var.</span>
                <span id="breakeven-margin-rate" class="font-bold text-navy-900 dark:text-white">0 %</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-slate-300">Reste à vendre pour équilibrer</span>
                <span id="breakeven-remaining" class="font-bold text-navy-900 dark:text-white">—</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-slate-300">Ventes moyennes estimées</span>
                <span id="breakeven-units" class="font-bold text-navy-900 dark:text-white">—</span>
              </div>
            </div>
          </div>

          <p id="breakeven-hint" class="text-xs text-slate-400 mt-4 leading-relaxed">
            Astuce : enregistrez des ventes et configurez vos charges fixes pour affiner votre point mort.
          </p>
        </div>

        <div class="lg:col-span-7 bg-white dark:bg-navy-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <div class="mb-4">
            <h3 class="text-base font-bold text-navy-900 dark:text-white">Comparatif Entrées vs Sorties & Résultat net</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Chiffre d'affaires net, total des sorties (variables + fixes) et résultat net</p>
          </div>
          <div class="relative flex-1 min-h-[260px] w-full">
            <canvas id="comparisonChart"></canvas>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================ -->
    <!-- ONGLET 2 : JOURNAL DES FLUX -->
    <!-- ============================================================ -->
    <section id="tab-journal" class="tab-panel hidden space-y-6">
      <div>
        <h2 class="text-xl sm:text-2xl font-bold text-navy-900 dark:text-white">Journal des flux</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">Enregistrez vos ventes et vos dépenses quotidiennes en quelques secondes.</p>
      </div>

      <div class="bg-white dark:bg-navy-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 class="text-base font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
          <i class="fa-solid fa-circle-plus text-emerald-600"></i>
          Ajouter une opération
        </h3>
        <form id="journal-form" onsubmit="handleJournalSubmit(event)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div class="lg:col-span-2">
            <label for="j-date" class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Date</label>
            <input type="date" id="j-date" required class="w-full rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-navy-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
          </div>

          <div class="lg:col-span-2">
            <label for="j-type" class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Type de flux</label>
            <select id="j-type" onchange="toggleJournalFields()" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-navy-800 dark:text-white px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="vente">Vente (Entrée)</option>
              <option value="depense">Dépense (Sortie)</option>
            </select>
          </div>

          <div id="j-product-# margeclair