// =========================================
// state.js: global application state
// Must be loaded first — all other modules depend on this.
// =========================================

let state = {
  currentView: 'home',
  currentDetailId: null,
  currentEventId: null,
  currentProductId: null,
  currentConvId: null,
  suppliers: JSON.parse(JSON.stringify(SUPPLIERS)),
  products: JSON.parse(JSON.stringify(PRODUCTS)),
  orders: JSON.parse(JSON.stringify(MOCK_ORDERS)),
  supplierOrders: JSON.parse(JSON.stringify(MOCK_SUPPLIER_ORDERS)),
  conversations: JSON.parse(JSON.stringify(MOCK_CONVERSATIONS)),
  compareList: [],
  filters: {
    search: '',
    category: 'All',
    moq: 'All',
    zone: 'All',
    minRating: 0,
  },
  productFilters: {
    search: '',
    category: 'All',
    maxPrice: '',
    minMoq: '',
    cert: 'All',
  },
  calendarDate: new Date(2026, 3, 1),
  extraTimezones: [],
  lang: 'en',
  auth: (() => {
    try { return JSON.parse(localStorage.getItem('ss-auth')) || { currentUser: null }; } catch { return { currentUser: null }; }
  })(),
  supplierPortal: {
    activeTab: 'dashboard',
    products: JSON.parse(JSON.stringify(PRODUCTS.filter(p => p.supplierId === 1))),
    editingProduct: null,
  },
  cart: JSON.parse(localStorage.getItem('ss-cart') || '[]'),
};

function saveAuth() {
  localStorage.setItem('ss-auth', JSON.stringify(state.auth));
}

function saveCart() {
  localStorage.setItem('ss-cart', JSON.stringify(state.cart));
}

function isLoggedIn() { return !!state.auth.currentUser; }
function isBuyer()    { return state.auth.currentUser?.role === 'buyer'; }
function isSupplier() { return state.auth.currentUser?.role === 'supplier'; }
function currentUser(){ return state.auth.currentUser; }
