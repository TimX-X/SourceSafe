// =========================================
// supplier-portal.js: supplier dashboard, products, inventory, storefront, analytics
// =========================================

function renderSupplierPortal() {
  if (!isSupplier()) {
    document.getElementById('view-supplier-portal').innerHTML = `
      <div class="portal-gate">
        <div class="portal-gate-icon">🏭</div>
        <h2>Supplier Portal</h2>
        <p>Sign in with a supplier account to access the portal.</p>
        <button class="btn btn-primary" onclick="openAuthModal('signin')">Sign In as Supplier</button>
        <p style="margin-top:0.75rem;font-size:0.85rem;color:var(--muted-foreground)">
          Demo: <strong>supplier@demo.com</strong> / <strong>demo123</strong>
        </p>
      </div>`;
    return;
  }

  const user = currentUser();
  const tab = state.supplierPortal.activeTab;

  document.getElementById('view-supplier-portal').innerHTML = `
    <div class="portal-layout">
      <aside class="portal-sidebar">
        <div class="portal-brand">
          <div class="portal-avatar">${user.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div>
          <div>
            <div class="portal-company">${user.company}</div>
            <div class="portal-role-badge ${user.verified ? 'verified' : 'pending'}">
              ${user.verified ? '✓ Verified' : '⏳ Pending Verification'}
            </div>
          </div>
        </div>
        <nav class="portal-nav">
          ${[
            { id: 'dashboard',  icon: '⊞', label: 'Dashboard' },
            { id: 'products',   icon: '📦', label: 'Products' },
            { id: 'inventory',  icon: '🗃', label: 'Inventory' },
            { id: 'orders',     icon: '📋', label: 'Orders' },
            { id: 'storefront', icon: '🏪', label: 'Storefront' },
            { id: 'analytics',  icon: '📈', label: 'Analytics' },
          ].map(item => `
            <button class="portal-nav-item ${tab === item.id ? 'active' : ''}" onclick="setPortalTab('${item.id}')">
              <span class="portal-nav-icon">${item.icon}</span>
              <span>${item.label}</span>
            </button>
          `).join('')}
        </nav>
      </aside>
      <div class="portal-main" id="portal-main-content">
        ${renderPortalTab(tab)}
      </div>
    </div>
  `;
}

function setPortalTab(tab) {
  state.supplierPortal.activeTab = tab;
  renderSupplierPortal();
  if (tab === 'analytics') setTimeout(initAnalyticsCharts, 120);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderPortalTab(tab) {
  switch(tab) {
    case 'dashboard':  return renderPortalDashboard();
    case 'products':   return renderPortalProducts();
    case 'inventory':  return renderPortalInventory();
    case 'orders':     return renderPortalOrders();
    case 'storefront': return renderPortalStorefront();
    case 'analytics':  return renderPortalAnalytics();
    default:           return renderPortalDashboard();
  }
}

// ---- Dashboard ----
function renderPortalDashboard() {
  const orders = state.supplierOrders;
  const pending   = orders.filter(o => o.status === 'pending').length;
  const confirmed = orders.filter(o => o.status === 'confirmed').length;
  const shipped   = orders.filter(o => o.status === 'shipped').length;
  const totalRev  = orders.reduce((s, o) => s + o.total, 0);

  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <h2 class="portal-title">Dashboard</h2>
        <span class="portal-date">Today: April 9, 2026</span>
      </div>

      <div class="portal-kpis">
        <div class="kpi-card">
          <div class="kpi-icon" style="background:var(--primary)20;color:var(--primary)">📋</div>
          <div class="kpi-val">${orders.length}</div>
          <div class="kpi-label">Total Orders</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#f59e0b20;color:#f59e0b">⏳</div>
          <div class="kpi-val">${pending}</div>
          <div class="kpi-label">Awaiting Action</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#22c55e20;color:#22c55e">🚀</div>
          <div class="kpi-val">${shipped}</div>
          <div class="kpi-label">Shipped</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:var(--accent)20;color:var(--accent)">💰</div>
          <div class="kpi-val">$${totalRev.toLocaleString()}</div>
          <div class="kpi-label">Total Revenue</div>
        </div>
      </div>

      <div class="portal-two-col">
        <div class="portal-card">
          <h3 class="portal-card-title">Recent Orders</h3>
          <table class="portal-table">
            <thead><tr><th>Order ID</th><th>Buyer</th><th>Product</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${orders.slice(0,5).map(o => `
                <tr>
                  <td class="mono" style="font-size:0.8rem">${o.id}</td>
                  <td><div style="font-weight:600">${o.buyerName}</div><div style="font-size:0.75rem;color:var(--muted-foreground)">${o.buyerCountry}</div></td>
                  <td>${o.productName}</td>
                  <td style="font-weight:700">$${o.total.toLocaleString()}</td>
                  <td><span class="order-status-badge ${o.status}">${o.status}</span></td>
                  <td>
                    ${o.status === 'pending' ? `<button class="btn btn-primary btn-sm" onclick="confirmOrder('${o.id}')">Confirm</button>` : ''}
                    ${o.status === 'confirmed' ? `<button class="btn btn-outline btn-sm" onclick="openAddTracking('${o.id}')">Add Tracking</button>` : ''}
                    ${o.status === 'shipped' ? `<span style="color:var(--muted-foreground);font-size:0.8rem">Shipped</span>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="portal-card">
          <h3 class="portal-card-title">Quick Actions</h3>
          <div class="portal-quick-actions">
            <button class="portal-qa-btn" onclick="setPortalTab('products')">
              <span class="portal-qa-icon">➕</span>
              <span>Add New Product</span>
            </button>
            <button class="portal-qa-btn" onclick="setPortalTab('inventory')">
              <span class="portal-qa-icon">🗃</span>
              <span>Update Inventory</span>
            </button>
            <button class="portal-qa-btn" onclick="navigate('messages')">
              <span class="portal-qa-icon">💬</span>
              <span>View Messages</span>
            </button>
            <button class="portal-qa-btn" onclick="setPortalTab('analytics')">
              <span class="portal-qa-icon">📈</span>
              <span>View Analytics</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---- Products ----
function renderPortalProducts() {
  const products = state.supplierPortal.products;
  const editing  = state.supplierPortal.editingProduct;

  if (editing !== null) {
    return renderProductForm(editing);
  }

  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <div>
          <h2 class="portal-title">Products</h2>
          <p class="portal-subtitle">${products.length} listing${products.length !== 1 ? 's' : ''}</p>
        </div>
        <button class="btn btn-primary" onclick="startEditProduct('new')">+ Add Product</button>
      </div>

      <div class="portal-products-grid">
        ${products.map(p => `
          <div class="portal-product-card ${p.paused ? 'paused' : ''}">
            <img src="${p.photo}" alt="${p.name}" class="portal-product-img" />
            <div class="portal-product-body">
              <div class="portal-product-sku">SKU: ${p.sku}</div>
              <h4 class="portal-product-name">${p.name}</h4>
              <div class="portal-product-meta">
                <span>Stock: <strong>${p.stock.toLocaleString()}</strong></span>
                <span>From $${p.moqTiers[0].price}</span>
              </div>
              <div class="portal-product-tags">
                ${p.certs.map(c => `<span class="tag">${c}</span>`).join('')}
                ${p.paused ? '<span class="tag" style="background:#f59e0b20;color:#f59e0b">Paused</span>' : '<span class="tag" style="background:#22c55e20;color:#22c55e">Active</span>'}
              </div>
            </div>
            <div class="portal-product-actions">
              <button class="btn btn-outline btn-sm" onclick="startEditProduct('${p.id}')">Edit</button>
              <button class="btn btn-ghost btn-sm" onclick="toggleProductPause('${p.id}')">${p.paused ? 'Resume' : 'Pause'}</button>
            </div>
          </div>
        `).join('')}
        <button class="portal-add-product-card" onclick="startEditProduct('new')">
          <span style="font-size:2rem">➕</span>
          <span>Add New Product</span>
        </button>
      </div>
    </div>
  `;
}

function renderProductForm(productId) {
  const isNew = productId === 'new';
  const p = isNew ? null : state.supplierPortal.products.find(p => p.id === productId);
  const v = (field, fallback='') => p ? (p[field] ?? fallback) : fallback;

  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <div>
          <button class="auth-back-btn" onclick="state.supplierPortal.editingProduct=null;setPortalTab('products')">← Back to Products</button>
          <h2 class="portal-title">${isNew ? 'Add New Product' : 'Edit Product'}</h2>
        </div>
      </div>

      <div class="product-form-grid">
        <div class="portal-card">
          <h3 class="portal-card-title">Basic Information</h3>
          <div class="auth-form">
            <div class="auth-field">
              <label>Product Name *</label>
              <input class="auth-input" type="text" id="pf-name" value="${v('name')}" placeholder="e.g. Smart Watch Pro X" />
            </div>
            <div class="auth-field-row">
              <div class="auth-field">
                <label>Category *</label>
                <select class="auth-input" id="pf-category">
                  ${['Electronics','Apparel','Home & Garden','Toys & Games','Auto Parts','Beauty & Health'].map(c =>
                    `<option ${v('category') === c ? 'selected' : ''}>${c}</option>`
                  ).join('')}
                </select>
              </div>
              <div class="auth-field">
                <label>SKU</label>
                <input class="auth-input" type="text" id="pf-sku" value="${v('sku')}" placeholder="e.g. TP-SW-001" />
              </div>
            </div>
            <div class="auth-field">
              <label>Description *</label>
              <textarea class="auth-input" id="pf-desc" rows="3" placeholder="Describe your product…">${v('description')}</textarea>
            </div>
            <div class="auth-field">
              <label>Material</label>
              <input class="auth-input" type="text" id="pf-material" value="${v('material')}" placeholder="e.g. Aluminum alloy + silicone" />
            </div>
          </div>
        </div>

        <div class="portal-card">
          <h3 class="portal-card-title">Pricing & MOQ Tiers</h3>
          <div class="pf-tiers" id="pf-tiers">
            ${(v('moqTiers', [{moq:100, price:''}])).map((tier, i) => `
              <div class="pf-tier-row" data-tier="${i}">
                <div class="auth-field">
                  <label>MOQ (units)</label>
                  <input class="auth-input" type="number" value="${tier.moq}" placeholder="100" data-tier-moq="${i}" />
                </div>
                <div class="auth-field">
                  <label>Unit Price (USD)</label>
                  <input class="auth-input" type="number" step="0.01" value="${tier.price}" placeholder="0.00" data-tier-price="${i}" />
                </div>
                ${i > 0 ? `<button class="btn btn-ghost btn-sm" onclick="this.closest('.pf-tier-row').remove()" style="align-self:flex-end;margin-bottom:0.25rem">✕</button>` : '<div></div>'}
              </div>
            `).join('')}
          </div>
          <button class="btn btn-outline btn-sm" style="margin-top:0.75rem" onclick="addPricingTier()">+ Add Tier</button>

          <div class="auth-field" style="margin-top:1.25rem">
            <label>Lead Time *</label>
            <input class="auth-input" type="text" id="pf-leadtime" value="${v('leadTime')}" placeholder="e.g. 15 days" />
          </div>
          <div class="auth-field">
            <label>Stock Quantity</label>
            <input class="auth-input" type="number" id="pf-stock" value="${v('stock', 0)}" placeholder="0" />
          </div>
        </div>

        <div class="portal-card">
          <h3 class="portal-card-title">Certifications & Export</h3>
          <div class="auth-field">
            <label>Certifications (comma-separated)</label>
            <input class="auth-input" type="text" id="pf-certs" value="${v('certs',[]).join(', ')}" placeholder="CE, FCC, RoHS" />
          </div>
          <div class="auth-field">
            <label>Export Countries (comma-separated)</label>
            <input class="auth-input" type="text" id="pf-countries" value="${v('exportCountries',[]).join(', ')}" placeholder="US, EU, UK" />
          </div>
          <div class="auth-field">
            <label>Product Photo URL</label>
            <input class="auth-input" type="text" id="pf-photo" value="${v('photo')}" placeholder="https://…" />
          </div>
        </div>

        <div style="grid-column:1/-1;display:flex;gap:0.75rem;justify-content:flex-end;padding-bottom:2rem">
          <button class="btn btn-outline" onclick="state.supplierPortal.editingProduct=null;setPortalTab('products')">Cancel</button>
          <button class="btn btn-primary" onclick="saveProduct('${productId}')">
            ${isNew ? 'Publish Product' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function addPricingTier() {
  const container = document.getElementById('pf-tiers');
  if (!container) return;
  const i = container.querySelectorAll('.pf-tier-row').length;
  const div = document.createElement('div');
  div.className = 'pf-tier-row';
  div.setAttribute('data-tier', i);
  div.innerHTML = `
    <div class="auth-field"><label>MOQ (units)</label><input class="auth-input" type="number" placeholder="500" data-tier-moq="${i}" /></div>
    <div class="auth-field"><label>Unit Price (USD)</label><input class="auth-input" type="number" step="0.01" placeholder="0.00" data-tier-price="${i}" /></div>
    <button class="btn btn-ghost btn-sm" onclick="this.closest('.pf-tier-row').remove()" style="align-self:flex-end;margin-bottom:0.25rem">✕</button>
  `;
  container.appendChild(div);
}

function saveProduct(productId) {
  const isNew = productId === 'new';
  const tiers = Array.from(document.querySelectorAll('.pf-tier-row')).map(row => ({
    moq:   parseInt(row.querySelector('[data-tier-moq]')?.value)   || 0,
    price: parseFloat(row.querySelector('[data-tier-price]')?.value) || 0,
  })).filter(t => t.moq > 0);

  const product = {
    id: isNew ? 'p_' + Date.now() : productId,
    supplierId: currentUser()?.id,
    supplierName: currentUser()?.company,
    name:           document.getElementById('pf-name')?.value.trim(),
    category:       document.getElementById('pf-category')?.value,
    sku:            document.getElementById('pf-sku')?.value.trim(),
    description:    document.getElementById('pf-desc')?.value.trim(),
    material:       document.getElementById('pf-material')?.value.trim(),
    moqTiers:       tiers,
    leadTime:       document.getElementById('pf-leadtime')?.value.trim(),
    stock:          parseInt(document.getElementById('pf-stock')?.value) || 0,
    certs:          document.getElementById('pf-certs')?.value.split(',').map(s=>s.trim()).filter(Boolean),
    exportCountries:document.getElementById('pf-countries')?.value.split(',').map(s=>s.trim()).filter(Boolean),
    photo:          document.getElementById('pf-photo')?.value.trim() || 'https://placehold.co/600x400/ff7e5f/ffffff?text=Product',
    photos:         [],
    paused: false, rating: 0, reviews: 0,
  };

  if (!product.name || !product.description || !product.leadTime) {
    toast('Please fill in all required fields.', 'error'); return;
  }

  if (isNew) {
    state.supplierPortal.products.push(product);
  } else {
    const idx = state.supplierPortal.products.findIndex(p => p.id === productId);
    if (idx > -1) state.supplierPortal.products[idx] = product;
  }
  state.supplierPortal.editingProduct = null;
  toast(isNew ? 'Product published!' : 'Product updated!', 'success');
  setPortalTab('products');
}

function startEditProduct(id) {
  state.supplierPortal.editingProduct = id;
  setPortalTab('products');
}

function toggleProductPause(id) {
  const p = state.supplierPortal.products.find(p => p.id === id);
  if (p) { p.paused = !p.paused; toast(p.paused ? 'Listing paused.' : 'Listing resumed.', 'info'); setPortalTab('products'); }
}

// ---- Inventory ----
function renderPortalInventory() {
  const products = state.supplierPortal.products;
  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <div>
          <h2 class="portal-title">Inventory Management</h2>
          <p class="portal-subtitle">Update stock levels and production capacity</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="toast('CSV import — coming in Path B backend integration.','info')">↑ Bulk CSV Import</button>
      </div>

      <div class="portal-card">
        <table class="portal-table">
          <thead>
            <tr>
              <th>Product</th><th>SKU</th><th>Category</th>
              <th>Current Stock</th><th>Update Stock</th><th>Status</th><th>Save</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:0.75rem">
                    <img src="${p.photo}" style="width:40px;height:40px;border-radius:8px;object-fit:cover" />
                    <span style="font-weight:600">${p.name}</span>
                  </div>
                </td>
                <td class="mono" style="font-size:0.8rem">${p.sku}</td>
                <td><span class="tag primary">${p.category}</span></td>
                <td>
                  <span class="inv-stock-val ${p.stock < 100 ? 'low' : p.stock < 500 ? 'med' : 'ok'}" id="stock-display-${p.id}">
                    ${p.stock.toLocaleString()} units
                  </span>
                </td>
                <td>
                  <input class="auth-input" type="number" id="stock-input-${p.id}" value="${p.stock}"
                    style="width:110px;padding:0.35rem 0.6rem;font-size:0.85rem" min="0" />
                </td>
                <td>
                  <span class="order-status-badge ${p.paused ? 'pending' : 'confirmed'}">${p.paused ? 'Paused' : 'Active'}</span>
                </td>
                <td>
                  <button class="btn btn-primary btn-sm" onclick="updateStock('${p.id}')">Save</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="portal-card" style="margin-top:1.5rem">
        <h3 class="portal-card-title">Production Capacity</h3>
        <div class="auth-field-row" style="max-width:600px">
          <div class="auth-field">
            <label>Monthly Production Capacity (units)</label>
            <input class="auth-input" type="number" id="prod-capacity" placeholder="e.g. 50000" value="50000" />
          </div>
          <div class="auth-field">
            <label>Current Utilization (%)</label>
            <input class="auth-input" type="number" id="prod-util" placeholder="e.g. 72" value="72" max="100" />
          </div>
        </div>
        <button class="btn btn-primary" style="margin-top:0.5rem" onclick="toast('Production capacity updated!','success')">Update Capacity</button>
      </div>
    </div>
  `;
}

function updateStock(productId) {
  const input = document.getElementById(`stock-input-${productId}`);
  const newVal = parseInt(input?.value);
  if (isNaN(newVal) || newVal < 0) { toast('Invalid stock value.', 'error'); return; }
  const p = state.supplierPortal.products.find(p => p.id === productId);
  if (p) {
    p.stock = newVal;
    const display = document.getElementById(`stock-display-${productId}`);
    if (display) {
      display.textContent = newVal.toLocaleString() + ' units';
      display.className = `inv-stock-val ${newVal < 100 ? 'low' : newVal < 500 ? 'med' : 'ok'}`;
    }
    toast(`Stock updated: ${p.name} → ${newVal.toLocaleString()} units`, 'success');
  }
}

// ---- Supplier Orders ----
function renderPortalOrders() {
  const orders = state.supplierOrders;
  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <div>
          <h2 class="portal-title">Incoming Orders</h2>
          <p class="portal-subtitle">${orders.length} orders total</p>
        </div>
      </div>

      <div class="portal-order-filters" style="display:flex;gap:0.5rem;margin-bottom:1.5rem;flex-wrap:wrap">
        ${['all','pending','confirmed','shipped','delivered'].map(s => `
          <button class="chip ${s === 'all' ? 'active' : ''}" onclick="filterPortalOrders('${s}',this)">${s === 'all' ? 'All' : s.charAt(0).toUpperCase()+s.slice(1)}</button>
        `).join('')}
      </div>

      <div class="portal-card" id="portal-orders-table">
        ${renderPortalOrderTable(orders)}
      </div>

      ${renderAddTrackingModal()}
    </div>
  `;
}

function renderPortalOrderTable(orders) {
  return `
    <table class="portal-table">
      <thead>
        <tr><th>Order ID</th><th>Buyer</th><th>Product</th><th>Qty</th><th>Total</th><th>Payment Released</th><th>Date</th><th>Status</th><th>Actions</th></tr>
      </thead>
      <tbody>
        ${orders.map(o => {
          const ps = o.paymentSchedule || [];
          const relPct = ps.filter(m => m.status === 'released').reduce((s, m) => s + m.pct, 0);
          const relAmt = (o.total * relPct / 100).toFixed(2);
          const payCell = ps.length ? `
            <div style="display:flex;flex-direction:column;gap:0.3rem">
              <div style="font-weight:700;color:${relPct===100?'#16a34a':'var(--primary)'}">$${parseFloat(relAmt).toLocaleString('en-US',{minimumFractionDigits:2})}</div>
              <div style="display:flex;gap:2px">
                ${ps.map(m => `<div title="${m.label} (${m.pct}%)" style="height:5px;flex:${m.pct};border-radius:2px;background:${m.status==='released'?'var(--primary)':'var(--border)'}"></div>`).join('')}
              </div>
              <div style="font-size:0.68rem;color:var(--muted-foreground)">${relPct}% · $${o.total.toLocaleString()} total</div>
            </div>` : '—';
          return `
          <tr>
            <td class="mono" style="font-size:0.8rem">${o.id}</td>
            <td>
              <div style="font-weight:600">${o.buyerName}</div>
              <div style="font-size:0.75rem;color:var(--muted-foreground)">${o.buyerCompany} · ${o.buyerCountry}</div>
            </td>
            <td>${o.productName}</td>
            <td>${o.qty.toLocaleString()}</td>
            <td style="font-weight:700">$${o.total.toLocaleString()}</td>
            <td>${payCell}</td>
            <td style="font-size:0.8rem;color:var(--muted-foreground)">${o.placedAt}</td>
            <td><span class="order-status-badge ${o.status}">${o.status}</span></td>
            <td>
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap">
                ${o.status === 'pending'   ? `<button class="btn btn-primary btn-sm" onclick="confirmOrder('${o.id}')">Confirm</button><button class="btn btn-ghost btn-sm" style="color:var(--destructive)" onclick="rejectOrder('${o.id}')">Reject</button>` : ''}
                ${o.status === 'confirmed' ? `<button class="btn btn-outline btn-sm" onclick="openAddTracking('${o.id}')">Add Tracking</button>` : ''}
                ${o.status === 'shipped'   ? `<span style="color:var(--muted-foreground);font-size:0.8rem">${o.trackingNumber || '—'}</span>` : ''}
              </div>
            </td>
          </tr>`; }).join('')}
      </tbody>
    </table>
  `;
}

function filterPortalOrders(status, btn) {
  document.querySelectorAll('.portal-order-filters .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  const filtered = status === 'all' ? state.supplierOrders : state.supplierOrders.filter(o => o.status === status);
  const table = document.getElementById('portal-orders-table');
  if (table) table.innerHTML = renderPortalOrderTable(filtered);
}

function confirmOrder(orderId) {
  const o = state.supplierOrders.find(o => o.id === orderId);
  if (o) { o.status = 'confirmed'; toast(`Order ${orderId} confirmed.`, 'success'); setPortalTab('orders'); }
}

function rejectOrder(orderId) {
  const o = state.supplierOrders.find(o => o.id === orderId);
  if (o) { o.status = 'rejected'; toast(`Order ${orderId} rejected.`, 'info'); setPortalTab('orders'); }
}

function renderAddTrackingModal() {
  return `
    <div class="modal-overlay" id="tracking-modal" style="display:none" onclick="if(event.target===this)closeTrackingModal()">
      <div class="modal" style="max-width:440px">
        <div class="modal-header">
          <h3>Add Tracking Info</h3>
          <button class="modal-close" onclick="closeTrackingModal()">✕</button>
        </div>
        <div class="modal-body" style="display:flex;flex-direction:column;gap:1rem">
          <div class="auth-field" style="margin:0">
            <label>Carrier</label>
            <select class="auth-input" id="tracking-carrier">
              <option>DHL Express</option><option>FedEx International</option>
              <option>UPS Worldwide</option><option>China Post</option><option>SF Express</option>
            </select>
          </div>
          <div class="auth-field" style="margin:0">
            <label>Tracking Number</label>
            <input class="auth-input" type="text" id="tracking-number" placeholder="Enter tracking number" />
          </div>
          <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="submitTracking()">Mark as Shipped →</button>
        </div>
      </div>
    </div>
  `;
}

let _trackingOrderId = null;
function openAddTracking(orderId) {
  _trackingOrderId = orderId;
  const modal = document.getElementById('tracking-modal');
  if (modal) modal.style.display = 'flex';
}
function closeTrackingModal() {
  const modal = document.getElementById('tracking-modal');
  if (modal) modal.style.display = 'none';
}
function submitTracking() {
  const carrier  = document.getElementById('tracking-carrier')?.value;
  const tracking = document.getElementById('tracking-number')?.value.trim();
  if (!tracking) { toast('Please enter a tracking number.', 'error'); return; }
  const o = state.supplierOrders.find(o => o.id === _trackingOrderId);
  if (o) { o.status = 'shipped'; o.carrier = carrier; o.trackingNumber = tracking; }
  closeTrackingModal();
  toast(`Order marked as shipped. Tracking: ${tracking}`, 'success');
  setPortalTab('orders');
}

// ---- Storefront ----
function renderPortalStorefront() {
  const user = currentUser();
  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <div>
          <h2 class="portal-title">Storefront</h2>
          <p class="portal-subtitle">Customize your public supplier page</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="toast('Preview feature coming soon.','info')">👁 Preview Page</button>
      </div>

      <div class="product-form-grid">
        <div class="portal-card">
          <h3 class="portal-card-title">Branding</h3>
          <div class="auth-form">
            <div class="auth-field">
              <label>Company Name</label>
              <input class="auth-input" type="text" id="sf-company" value="${user?.company || ''}" />
            </div>
            <div class="auth-field">
              <label>Tagline</label>
              <input class="auth-input" type="text" id="sf-tagline" placeholder="e.g. Premium electronics since 2008" value="ISO 9001 certified electronics manufacturer, 15+ years export experience" />
            </div>
            <div class="auth-field">
              <label>Logo URL</label>
              <input class="auth-input" type="text" id="sf-logo" placeholder="https://…" />
            </div>
            <div class="auth-field">
              <label>Banner Image URL</label>
              <input class="auth-input" type="text" id="sf-banner" placeholder="https://…" />
            </div>
          </div>
        </div>

        <div class="portal-card">
          <h3 class="portal-card-title">About & Certifications</h3>
          <div class="auth-form">
            <div class="auth-field">
              <label>About your company</label>
              <textarea class="auth-input" id="sf-about" rows="4" placeholder="Tell buyers about your factory, capabilities, and specializations…">Leading electronics manufacturer specializing in consumer electronics and wearables. ISO 9001 certified with 15+ years of export experience. Factory floor area: 12,000 m². 450 employees.</textarea>
            </div>
            <div class="auth-field">
              <label>Certifications (comma-separated)</label>
              <input class="auth-input" type="text" id="sf-certs" value="ISO 9001, CE, FCC, RoHS, BSCI" />
            </div>
            <div class="auth-field">
              <label>Factory Photos (URLs, one per line)</label>
              <textarea class="auth-input" id="sf-factory-photos" rows="3" placeholder="https://…&#10;https://…"></textarea>
            </div>
          </div>
        </div>

        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;padding-bottom:2rem">
          <button class="btn btn-primary" onclick="saveStorefront()">Save Storefront</button>
        </div>
      </div>
    </div>
  `;
}

function saveStorefront() {
  toast('Storefront saved successfully!', 'success');
}

// ---- Analytics ----
function renderPortalAnalytics() {
  const a = MOCK_ANALYTICS;
  return `
    <div class="portal-section">
      <div class="portal-section-header">
        <div>
          <h2 class="portal-title">Analytics</h2>
          <p class="portal-subtitle">Last 30 days performance</p>
        </div>
        <select class="auth-input" style="width:auto;padding:0.35rem 0.75rem;font-size:0.85rem">
          <option>Last 30 days</option>
          <option>Last 90 days</option>
          <option>This year</option>
        </select>
      </div>

      <div class="portal-kpis" style="margin-bottom:2rem">
        <div class="kpi-card">
          <div class="kpi-icon" style="background:var(--primary)20;color:var(--primary)">💰</div>
          <div class="kpi-val">$${a.totalRevenue.toLocaleString()}</div>
          <div class="kpi-label">Total Revenue</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#22c55e20;color:#22c55e">📋</div>
          <div class="kpi-val">${a.totalOrders}</div>
          <div class="kpi-label">Orders Completed</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:var(--accent)20;color:var(--accent)">🎯</div>
          <div class="kpi-val">${a.conversionRate}</div>
          <div class="kpi-label">Conversion Rate</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#8b5cf620;color:#8b5cf6">💎</div>
          <div class="kpi-val">$${a.avgOrderValue}</div>
          <div class="kpi-label">Avg. Order Value</div>
        </div>
      </div>

      <div class="portal-two-col">
        <div class="portal-card">
          <h3 class="portal-card-title">Revenue (Last 30 Days)</h3>
          <canvas id="analytics-revenue-chart" height="200"></canvas>
        </div>
        <div class="portal-card">
          <h3 class="portal-card-title">Views vs Inquiries (Last 30 Days)</h3>
          <canvas id="analytics-views-chart" height="200"></canvas>
        </div>
      </div>

      <div class="portal-card" style="margin-top:1.5rem">
        <h3 class="portal-card-title">Top Products</h3>
        <table class="portal-table">
          <thead><tr><th>Product</th><th>Views</th><th>Inquiries</th><th>Revenue</th><th>Conversion</th></tr></thead>
          <tbody>
            ${a.topProducts.map(p => `
              <tr>
                <td style="font-weight:600">${p.name}</td>
                <td>${p.views.toLocaleString()}</td>
                <td>${p.inquiries.toLocaleString()}</td>
                <td style="font-weight:700">$${p.revenue.toLocaleString()}</td>
                <td><span class="order-status-badge confirmed">${p.conversion}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function initAnalyticsCharts() {
  const a = MOCK_ANALYTICS;
  const days = Array.from({length:30}, (_,i) => `Apr ${i+1 > 9 ? i+1 : '0'+(i+1)}`);

  // Revenue chart
  const revCtx = document.getElementById('analytics-revenue-chart');
  if (revCtx && typeof Chart !== 'undefined') {
    new Chart(revCtx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{ label: 'Revenue (USD)', data: a.revenue, borderColor: '#ff7e5f', backgroundColor: 'rgba(255,126,95,0.1)', tension: 0.4, fill: true }]
      },
      options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { maxTicksLimit: 6 } } } }
    });
  }
  // Views chart
  const viewCtx = document.getElementById('analytics-views-chart');
  if (viewCtx && typeof Chart !== 'undefined') {
    new Chart(viewCtx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [
          { label: 'Views',     data: a.views,     backgroundColor: 'rgba(255,126,95,0.6)' },
          { label: 'Inquiries', data: a.inquiries,  backgroundColor: 'rgba(254,180,123,0.8)' },
        ]
      },
      options: { plugins: { legend: { position: 'top' } }, scales: { x: { ticks: { maxTicksLimit: 6 } } } }
    });
  }
}
