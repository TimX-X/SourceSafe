// =========================================
// main.js: app initialization — runs on DOMContentLoaded
// Wire up all event listeners and boot the app.
// =========================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  updateChinaTime();
  setInterval(updateChinaTime, 1000);

  // Initialize auth UI on boot
  updateAuthUI();
  updateSidebarForRole();

  // Nav items
  document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  // Supplier search
  document.getElementById('supplier-search')?.addEventListener('input', e => {
    state.filters.search = e.target.value;
    renderSuppliers();
  });

  // Filter chips
  document.querySelectorAll('[data-filter-cat]').forEach(el => {
    el.addEventListener('click', () => {
      state.filters.category = el.dataset.filterCat;
      renderSuppliers();
    });
  });
  document.querySelectorAll('[data-filter-moq]').forEach(el => {
    el.addEventListener('click', () => {
      state.filters.moq = el.dataset.filterMoq;
      renderSuppliers();
    });
  });
  document.querySelectorAll('[data-filter-zone]').forEach(el => {
    el.addEventListener('click', () => {
      state.filters.zone = el.dataset.filterZone;
      renderSuppliers();
    });
  });

  // Rating filter
  document.getElementById('filter-rating')?.addEventListener('change', e => {
    state.filters.minRating = parseFloat(e.target.value) || 0;
    renderSuppliers();
  });

  // Calculator buttons
  document.getElementById('fc-calculate')?.addEventListener('click', calcFees);
  document.getElementById('pc-calculate')?.addEventListener('click', calcProfit);

  // Language selector
  document.getElementById('lang-select')?.addEventListener('change', e => applyLang(e.target.value));

  // Auth buttons (dynamic — handled via onclick in auth.js)

  // Timezone
  renderExtraTimezones();

  // Close tz dropdown on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.tz-add-wrap')) {
      document.querySelectorAll('.tz-dropdown').forEach(d => d.classList.remove('open'));
    }
  });

  // Initial render
  navigate('home');
});
