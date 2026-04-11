// =========================================
// suppliers.js: supplier list, filtering, cards, favorites, comparator, detail page
// =========================================

// ---- Filtering ----
function getFilteredSuppliers() {
  return state.suppliers.filter(s => {
    const q = state.filters.search.toLowerCase();
    const matchSearch = !q ||
      s.name.toLowerCase().includes(q) ||
      s.nameCn.includes(q) ||
      s.location.toLowerCase().includes(q) ||
      s.products.some(p => p.toLowerCase().includes(q));
    const matchCat = state.filters.category === 'All' || s.category === state.filters.category;
    const matchZone = state.filters.zone === 'All' || s.exportZones.includes(state.filters.zone);
    const matchRating = s.rating >= state.filters.minRating;
    let matchMoq = true;
    if (state.filters.moq === '< 100') matchMoq = s.moq < 100;
    else if (state.filters.moq === '100–200') matchMoq = s.moq >= 100 && s.moq <= 200;
    else if (state.filters.moq === '200–500') matchMoq = s.moq > 200 && s.moq <= 500;
    else if (state.filters.moq === '> 500') matchMoq = s.moq > 500;
    return matchSearch && matchCat && matchZone && matchRating && matchMoq;
  });
}

// ---- Rendering ----
function renderSupplierCard(s) {
  const stars = '★'.repeat(Math.floor(s.rating)) + (s.rating % 1 >= 0.5 ? '½' : '');
  const inCompare = state.compareList.includes(s.id);
  return `
    <div class="supplier-card" onclick="navigate('detail', {supplierId: ${s.id}})">
      <div class="supplier-card-header">
        <img src="${s.image}" alt="${s.name}" loading="lazy" />
        <div class="supplier-card-header-overlay"></div>
        ${s.verified ? `<div class="supplier-verified">${t('verified')}</div>` : ''}
      </div>
      <div class="supplier-card-body">
        <div class="supplier-card-top">
          <img src="${s.thumbnail}" alt="" class="supplier-thumb" />
          <div class="supplier-info">
            <h4>${s.name}</h4>
            <div class="supplier-name-cn">${s.nameCn}</div>
          </div>
        </div>
        <div class="supplier-meta">
          <div class="meta-item">
            <span class="icon">📍</span>
            <span>${s.location}</span>
          </div>
          <div class="rating-stars">
            <span class="stars">${stars}</span>
            <span class="rating-val">${s.rating}</span>
            <span class="rating-count">(${s.reviews})</span>
          </div>
          <div class="meta-item">
            <span class="icon">⚡</span>
            <span>${s.responseTime}</span>
          </div>
          <div class="meta-item">
            <span class="icon">📦</span>
            <span>${t('moqLabel')} ${s.moq}</span>
          </div>
        </div>
        <div class="supplier-tags">
          <span class="tag primary">${s.category}</span>
          ${s.products.slice(0,2).map(p => `<span class="tag">${p}</span>`).join('')}
        </div>
        <div class="supplier-card-actions" onclick="event.stopPropagation()">
          <button class="btn btn-outline btn-sm" onclick="toggleFavorite(${s.id})">${s.isFavorite ? t('saved') : t('save')}</button>
          <button class="btn btn-ghost btn-sm ${inCompare ? 'active' : ''}" onclick="toggleCompare(${s.id})">${inCompare ? t('compareActive') : t('compare')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderSuppliers() {
  const filtered = getFilteredSuppliers();
  document.getElementById('suppliers-count').textContent = suppliersFoundText(filtered.length);
  document.getElementById('suppliers-grid').innerHTML = filtered.length
    ? filtered.map(renderSupplierCard).join('')
    : `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--muted-foreground)">
         <div style="font-size:2rem;margin-bottom:0.75rem">🔍</div>
         <h3 style="color:var(--foreground)">${t('noSuppliersFound')}</h3>
         <p>${t('noSuppliersMsg')}</p>
       </div>`;
  updateFilterChips();
  const badge = document.getElementById('compare-badge');
  if (badge) badge.textContent = state.compareList.length || '';
}

function updateFilterChips() {
  document.querySelectorAll('[data-filter-cat]').forEach(el => {
    el.classList.toggle('active', el.dataset.filterCat === state.filters.category);
  });
  document.querySelectorAll('[data-filter-moq]').forEach(el => {
    el.classList.toggle('active', el.dataset.filterMoq === state.filters.moq);
  });
  document.querySelectorAll('[data-filter-zone]').forEach(el => {
    el.classList.toggle('active', el.dataset.filterZone === state.filters.zone);
  });
}

// ---- Favorites ----
function toggleFavorite(id) {
  const s = state.suppliers.find(s => s.id === id);
  if (!s) return;
  s.isFavorite = !s.isFavorite;
  toast(s.isFavorite ? `${t('toastAddedFav')}: "${s.name}"` : t('toastRemovedFav'), s.isFavorite ? 'success' : 'info');
  renderSuppliers();
  updateFavBadge();
}

function updateFavBadge() {
  const count = state.suppliers.filter(s => s.isFavorite).length;
  const badge = document.getElementById('fav-badge');
  if (badge) badge.textContent = count || '';
}

function renderFavorites() {
  const favs = state.suppliers.filter(s => s.isFavorite);
  const grid = document.getElementById('favorites-grid');
  if (favs.length === 0) {
    grid.innerHTML = `
      <div class="favorites-empty">
        <div class="empty-icon">♡</div>
        <h3>${t('favEmptyTitle')}</h3>
        <p>${t('favEmptyMsg')}</p>
        <button class="btn btn-primary" style="margin-top:1.5rem" onclick="navigate('suppliers')">${t('favBrowse')}</button>
      </div>
    `;
  } else {
    grid.innerHTML = `<div class="suppliers-grid" style="padding:0">${favs.map(renderSupplierCard).join('')}</div>`;
  }
}

// ---- Comparator ----
function toggleCompare(id) {
  const idx = state.compareList.indexOf(id);
  if (idx > -1) {
    state.compareList.splice(idx, 1);
    toast(t('toastRemovedCompare'), 'info');
  } else {
    if (state.compareList.length >= 4) {
      toast(t('toastMaxCompare'), 'error');
      return;
    }
    state.compareList.push(id);
    toast(t('toastAddedCompare'), 'success');
  }
  renderSuppliers();
}

function renderComparator() {
  const container = document.getElementById('comparator-content');
  if (state.compareList.length === 0) {
    container.innerHTML = `
      <div class="comparator-empty">
        <div class="empty-icon">⊞</div>
        <h3>${t('comparatorEmptyTitle')}</h3>
        <p>${t('comparatorEmptyMsg')}</p>
        <button class="btn btn-primary" style="margin-top:1.5rem" onclick="navigate('suppliers')">${t('comparatorBrowse')}</button>
      </div>
    `;
    return;
  }

  const suppliers = state.compareList.map(id => state.suppliers.find(s => s.id === id));

  const rows = [
    { key: 'location',     label: t('comparatorLocation'), render: s => s.location },
    { key: 'category',     label: t('comparatorCategory'), render: s => s.category },
    { key: 'rating',       label: t('comparatorRating'),   render: s => `⭐ ${s.rating} (${s.reviews})`, best: (vals) => Math.max(...vals.map(Number)) },
    { key: 'responseTime', label: t('comparatorResponse'), render: s => s.responseTime },
    { key: 'moq',          label: t('comparatorMoq'),      render: s => `${s.moq} ${t('detailUnits')}`, best: (vals) => Math.min(...vals.map(Number)) },
    { key: 'established',  label: t('comparatorSince'),    render: s => s.established },
    { key: 'verified',     label: t('comparatorVerified'), render: s => s.verified ? t('comparatorYes') : '—' },
    { key: 'exportZones',  label: t('comparatorZones'),    render: s => s.exportZones.join(', ') },
    { key: 'priceRange',   label: t('comparatorPrice'),    render: s => s.priceRange },
  ];

  container.innerHTML = `
    <div class="comparator-layout">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem">
        <div>
          <h2 class="page-title">${t('comparatorTitle')}</h2>
          <p class="page-subtitle">${comparatorSubtitleText(suppliers.length)}</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="state.compareList=[];renderComparator()">${t('comparatorClearAll')}</button>
      </div>
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th style="text-align:left;width:160px">${t('comparatorCriteria')}</th>
              ${suppliers.map(s => `
                <th>
                  <img src="${s.thumbnail}" style="width:36px;height:36px;border-radius:8px;margin-bottom:0.35rem;display:block;margin:0 auto 0.35rem" alt="${s.name}"><br>
                  <div class="compare-supplier-name">${s.name}</div>
                  <button class="btn btn-sm btn-ghost" style="margin-top:0.5rem" onclick="toggleCompare(${s.id});renderComparator()">${t('comparatorRemove')}</button>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(row => `
              <tr>
                <td class="row-label">${row.label}</td>
                ${suppliers.map(s => `<td>${row.render(s)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ---- Supplier Detail ----
function renderDetail(id) {
  const s = state.suppliers.find(s => s.id === id);
  if (!s) return;
  state.currentDetailId = id;
  const stars = '★'.repeat(Math.floor(s.rating)) + (s.rating % 1 >= 0.5 ? '☆' : '');

  document.getElementById('view-detail').innerHTML = `
    <div class="detail-layout">
      <div class="detail-back" onclick="navigate('suppliers')">${t('backToSuppliers')}</div>
      <img src="${s.image}" alt="${s.name}" class="detail-cover" />
      <div class="detail-header">
        <div class="detail-info">
          <div class="detail-stats">
            <div class="stat-item">
              <div class="stat-val">${s.rating}</div>
              <div class="stat-label">${t('detailRating')}</div>
            </div>
            <div class="stat-item">
              <div class="stat-val">${s.reviews}</div>
              <div class="stat-label">${t('detailReviews')}</div>
            </div>
            <div class="stat-item">
              <div class="stat-val">${s.responseTime}</div>
              <div class="stat-label">${t('detailResponse')}</div>
            </div>
            <div class="stat-item">
              <div class="stat-val">${s.moq}</div>
              <div class="stat-label">${t('detailMinMoq')}</div>
            </div>
            <div class="stat-item">
              <div class="stat-val">${s.established}</div>
              <div class="stat-label">${t('detailSince')}</div>
            </div>
          </div>
        </div>
        <div class="detail-actions">
          <button class="btn btn-primary" onclick="toggleFavorite(${s.id})">${s.isFavorite ? t('detailSaved') : t('detailAddFav')}</button>
          <button class="btn btn-outline" onclick="toggleCompare(${s.id}); toast(t('toastCompareHint'), 'info')">${t('detailAddCompare')}</button>
        </div>
      </div>

      <div style="margin-bottom:1rem">
        <h1>${s.name} ${s.verified ? `<span style="color:#22c55e;font-size:0.875rem">${t('verified')}</span>` : ''}</h1>
        <div class="cn-name">${s.nameCn}</div>
        <div class="meta-item" style="margin-top:0.5rem;gap:0.75rem;display:flex;flex-wrap:wrap;">
          <span>📍 ${s.location}</span>
          <span>🏷️ ${s.category}</span>
          <span>🌍 ${s.exportZones.join(', ')}</span>
          <span style="color:#f59e0b">${stars} (${s.reviews})</span>
        </div>
      </div>

      <div class="detail-description">${s.description}</div>

      <div class="detail-section">
        <h3>${t('detailCatalog')}</h3>
        <table class="catalog-table">
          <thead>
            <tr>
              <th>${t('detailProduct')}</th>
              <th>${t('detailMoqCol')}</th>
              <th>${t('detailUnitPrice')}</th>
              <th>${t('detailLeadTime')}</th>
            </tr>
          </thead>
          <tbody>
            ${s.catalog.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.moq} ${t('detailUnits')}</td>
                <td>${item.price}</td>
                <td>${item.lead}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="detail-section">
        <h3>${t('detailContact')}</h3>
        <div class="contact-grid">
          <div class="contact-item">
            <div class="contact-icon">📧</div>
            <div class="contact-type">${t('detailEmail')}</div>
            <div class="contact-val">${s.contact.email}</div>
          </div>
          <div class="contact-item">
            <div class="contact-icon">📞</div>
            <div class="contact-type">${t('detailPhone')}</div>
            <div class="contact-val">${s.contact.phone}</div>
          </div>
          <div class="contact-item">
            <div class="contact-icon">💬</div>
            <div class="contact-type">${t('detailWechat')}</div>
            <div class="contact-val">${s.contact.wechat}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="testimonials-section">
      <div style="max-width:1100px;margin:0 auto;">
        <h2>${t('detailTestimonialsTitle')}</h2>
        <p class="sub">${t('detailTestimonialsSub')}</p>
        <div class="testimonials-grid">
          ${TESTIMONIALS.map(testimonial => `
            <div class="testimonial-card">
              <div class="testimonial-stars">${'★'.repeat(testimonial.rating)}</div>
              <p class="testimonial-quote">${testimonial.quote}</p>
              <div class="testimonial-author">
                <img src="${testimonial.avatar}" alt="${testimonial.name}" class="testimonial-avatar" />
                <div>
                  <div class="testimonial-name">${testimonial.name}</div>
                  <div class="testimonial-role">${testimonial.role} · ${testimonial.company}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}
