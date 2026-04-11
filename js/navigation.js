// =========================================
// navigation.js: view routing and breadcrumb updates
// =========================================

function navigate(view, data = {}) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.add('active');

  const navBtn = document.querySelector(`[data-view="${view}"]`);
  if (navBtn) navBtn.classList.add('active');

  state.currentView = view;

  // Update breadcrumb using current language
  const breadcrumb = document.getElementById('page-breadcrumb');
  if (breadcrumb) {
    const tr = (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[state.lang]) || {};
    const map = {
      home: tr.navHome || 'Home',
      suppliers: tr.navSuppliers || 'Suppliers',
      favorites: tr.favTitle || tr.navFavorites || 'Saved Suppliers',
      comparator: tr.navComparator || 'Comparator',
      calendar: tr.navCalendar || 'Market Calendar',
      'fee-calc': tr.navFeeCalc || 'Fee Calculator',
      'profit-calc': tr.navProfitCalc || 'Profit Calculator',
      detail: tr.breadcrumbDetail || 'Supplier Detail',
      'event-detail': tr.breadcrumbEventDetail || 'Event Detail',
      'supplier-portal': 'Supplier Portal',
      orders: 'My Orders',
      messages: 'Messages',
      account: 'My Account',
    };
    breadcrumb.textContent = map[view] || view;
  }

  if (view === 'suppliers') renderSuppliers();
  if (view === 'comparator') renderComparator();
  if (view === 'calendar') renderCalendar();
  if (view === 'favorites') renderFavorites();
  if (view === 'fee-calc') initFeeCalc();
  if (view === 'profit-calc') initProfitCalc();
  if (view === 'detail' && data.supplierId) {
    state.currentDetailId = data.supplierId;
    renderDetail(data.supplierId);
  }
  if (view === 'supplier-portal') { renderSupplierPortal(); setTimeout(initAnalyticsCharts, 100); }
  if (view === 'orders')    renderOrders();
  if (view === 'messages')  renderMessages();
  if (view === 'account')   renderAccount();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}
