// =========================================
// orders.js: order tracking for buyers
// =========================================

function renderOrders() {
  if (!isLoggedIn()) {
    document.getElementById('view-orders').innerHTML = `
      <div class="portal-gate">
        <div class="portal-gate-icon">📋</div>
        <h2>Order History</h2>
        <p>Sign in to view your orders.</p>
        <button class="btn btn-primary" onclick="openAuthModal('signin')">Sign In</button>
      </div>`;
    return;
  }

  if (isSupplier()) {
    // Redirect suppliers to portal orders tab
    navigate('supplier-portal');
    state.supplierPortal.activeTab = 'orders';
    renderSupplierPortal();
    return;
  }

  const orders = state.orders;

  document.getElementById('view-orders').innerHTML = `
    <div class="orders-layout">
      <div class="portal-section-header" style="margin-bottom:2rem">
        <div>
          <h2 class="portal-title">My Orders</h2>
          <p class="portal-subtitle">${orders.length} orders</p>
        </div>
      </div>

      <div class="orders-filter-tabs" style="display:flex;gap:0.5rem;margin-bottom:1.5rem;flex-wrap:wrap">
        ${['all','pending','processing','shipped','delivered'].map(s => `
          <button class="chip ${s==='all'?'active':''}" onclick="filterBuyerOrders('${s}',this)">
            ${s === 'all' ? 'All' : s.charAt(0).toUpperCase()+s.slice(1)}
          </button>
        `).join('')}
      </div>

      <div id="orders-list">
        ${renderOrderCards(orders)}
      </div>
    </div>
  `;
}

function filterBuyerOrders(status, btn) {
  document.querySelectorAll('.orders-filter-tabs .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  const filtered = status === 'all' ? state.orders : state.orders.filter(o => o.status === status);
  document.getElementById('orders-list').innerHTML = renderOrderCards(filtered);
}

function renderOrderCards(orders) {
  if (!orders.length) return `
    <div style="text-align:center;padding:4rem;color:var(--muted-foreground)">
      <div style="font-size:2.5rem;margin-bottom:1rem">📭</div>
      <h3 style="color:var(--foreground)">No orders found</h3>
    </div>`;

  return orders.map(o => `
    <div class="order-card" id="order-${o.id}">
      <div class="order-card-header">
        <div class="order-card-id">
          <span class="mono" style="font-weight:700;font-size:0.9rem">${o.id}</span>
          <span class="order-status-badge ${o.status}">${o.status}</span>
        </div>
        <div class="order-card-meta">
          <span>📦 ${o.productName}</span>
          <span>🏭 ${o.supplierName}</span>
          <span>📅 Placed: ${o.placedAt}</span>
          <span style="font-weight:700;color:var(--primary)">$${o.total.toLocaleString()} ${o.currency}</span>
        </div>
      </div>

      <div class="order-tracking-timeline">
        ${o.timeline.map((step, i) => `
          <div class="timeline-step ${step.done ? 'done' : ''} ${i === o.timeline.findIndex(s => !s.done) - 1 ? 'current' : ''}">
            <div class="timeline-dot"></div>
            <div class="timeline-line ${i < o.timeline.length - 1 ? '' : 'last'}"></div>
            <div class="timeline-content">
              <div class="timeline-label">${step.label}</div>
              <div class="timeline-date">${step.date || '—'}</div>
            </div>
          </div>
        `).join('')}
      </div>

      ${o.trackingNumber ? `
        <div class="order-tracking-info">
          <span>🚚 <strong>${o.carrier}</strong></span>
          <span class="mono" style="font-size:0.85rem">${o.trackingNumber}</span>
          ${o.eta ? `<span>ETA: <strong>${o.eta}</strong></span>` : ''}
        </div>
      ` : ''}

      ${o.paymentSchedule ? renderPaymentPanel(o) : ''}

      <div class="order-card-footer">
        <div class="order-ship-to">
          <span style="font-size:0.75rem;color:var(--muted-foreground)">SHIP TO</span>
          <span>${o.shippingAddress.name} · ${o.shippingAddress.street}, ${o.shippingAddress.city}, ${o.shippingAddress.country}</span>
        </div>
        <div style="display:flex;gap:0.5rem">
          <button class="btn btn-outline btn-sm" onclick="navigate('messages')">💬 Contact Supplier</button>
          ${o.status === 'delivered' ? `<button class="btn btn-ghost btn-sm" onclick="openReviewModal('${o.id}')">⭐ Leave Review</button>` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// ---- Delay Payment System ----

function renderPaymentPanel(order) {
  const schedule = order.paymentSchedule;
  const total = order.total;
  const releasedPct = schedule.filter(m => m.status === 'released').reduce((s, m) => s + m.pct, 0);
  const releasedAmt = (total * releasedPct / 100).toFixed(2);
  const inEscrowAmt = (total * (100 - releasedPct) / 100).toFixed(2);

  // Determine if final milestone needs buyer action (status = shipped → show awaiting_confirmation on post_delivery)
  const postDelivery = schedule.find(m => m.phase === 'post_delivery');
  const needsConfirm = order.status === 'delivered' && postDelivery?.status === 'locked';

  const statusIcon = { released: '✓', locked: '🔒', awaiting_confirmation: '⚡' };
  const statusLabel = { released: 'Released', locked: 'Locked', awaiting_confirmation: 'Awaiting Confirm' };

  const milestonesHtml = schedule.map((m, i) => {
    const amt = (total * m.pct / 100).toFixed(2);
    const effectiveStatus = (needsConfirm && m.phase === 'post_delivery') ? 'awaiting_confirmation' : m.status;
    return `
      <div class="payment-milestone ${effectiveStatus}">
        <div class="milestone-label">${m.label}</div>
        <div class="milestone-pct">${m.pct}%</div>
        <div class="milestone-amount">$${parseFloat(amt).toLocaleString('en-US', {minimumFractionDigits:2})} ${order.currency}</div>
        <div class="milestone-status-badge ${effectiveStatus}">
          ${statusIcon[effectiveStatus]} ${statusLabel[effectiveStatus]}
        </div>
        ${m.releasedAt ? `<div class="milestone-date">${m.releasedAt}</div>` : ''}
        ${i < schedule.length - 1 ? '<div class="milestone-connector"></div>' : ''}
      </div>`;
  }).join('');

  return `
    <div class="payment-panel" id="payment-panel-${order.id}">
      <div class="payment-panel-header">
        <div class="payment-panel-title">🔐 Escrow Payment Schedule</div>
        <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
          <span style="font-size:0.75rem;color:var(--muted-foreground)">
            Released: <strong style="color:#16a34a">$${parseFloat(releasedAmt).toLocaleString('en-US',{minimumFractionDigits:2})}</strong>
          </span>
          <span style="font-size:0.75rem;color:var(--muted-foreground)">
            In Escrow: <strong style="color:var(--primary)">$${parseFloat(inEscrowAmt).toLocaleString('en-US',{minimumFractionDigits:2})}</strong>
          </span>
          <span class="payment-escrow-badge">${releasedPct}% Released</span>
        </div>
      </div>

      <div class="payment-milestones">${milestonesHtml}</div>

      <div class="payment-progress-bar">
        <div class="progress-segment released-seg" style="width:${releasedPct}%"></div>
        <div class="progress-segment locked-seg"   style="width:${100 - releasedPct}%"></div>
      </div>

      ${needsConfirm ? `
        <button class="payment-confirm-btn" onclick="confirmDeliveryPayment('${order.id}')">
          ✓ Confirm Delivery & Release Final 30%
        </button>
      ` : ''}
    </div>
  `;
}

function confirmDeliveryPayment(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order || !order.paymentSchedule) return;

  const milestone = order.paymentSchedule.find(m => m.phase === 'post_delivery');
  if (!milestone || milestone.status === 'released') return;

  milestone.status = 'released';
  milestone.releasedAt = new Date().toISOString().slice(0, 10);

  // Re-render just the payment panel to avoid full page flash
  const panel = document.getElementById(`payment-panel-${orderId}`);
  if (panel) {
    const newPanel = document.createElement('div');
    newPanel.innerHTML = renderPaymentPanel(order);
    panel.replaceWith(newPanel.firstElementChild);
  }

  toast(`Final 30% ($${(order.total * 0.3).toLocaleString('en-US', {minimumFractionDigits:2})} ${order.currency}) released to supplier.`, 'success');
}

// ---- Review Modal ----
function openReviewModal(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;
  let _reviewRating = 5;

  const existing = document.getElementById('review-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'review-modal';
  modal.innerHTML = `
    <div class="modal" style="max-width:460px">
      <div class="modal-header">
        <h3>Leave a Review</h3>
        <button class="modal-close" onclick="document.getElementById('review-modal').remove()">✕</button>
      </div>
      <div class="modal-body" style="display:flex;flex-direction:column;gap:1rem">
        <p style="font-size:0.9rem;color:var(--muted-foreground)">
          Order <strong class="mono">${order.id}</strong> — ${order.productName}
        </p>
        <div>
          <label class="form-label">Rating</label>
          <div class="review-stars" id="review-stars-row">
            ${[1,2,3,4,5].map(n => `
              <button class="review-star ${n <= 5 ? 'active' : ''}" data-val="${n}"
                onclick="setReviewRating(${n})">★</button>
            `).join('')}
          </div>
        </div>
        <div class="auth-field" style="margin:0">
          <label>Your Review</label>
          <textarea class="auth-input" id="review-text" rows="4" placeholder="Share your experience with this product and supplier…"></textarea>
        </div>
        <button class="btn btn-primary" style="width:100%;justify-content:center"
          onclick="submitReview('${orderId}')">Submit Review →</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
  modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  document.body.appendChild(modal);
}

function setReviewRating(val) {
  document.querySelectorAll('.review-star').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.val) <= val);
  });
}

function submitReview(orderId) {
  const text = document.getElementById('review-text')?.value.trim();
  const activeStars = document.querySelectorAll('.review-star.active').length;
  if (!text) { toast('Please write a review.', 'error'); return; }
  document.getElementById('review-modal')?.remove();
  toast(`Review submitted — ${activeStars}★. Thank you!`, 'success');
}
