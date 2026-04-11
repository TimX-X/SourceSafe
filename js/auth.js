// =========================================
// auth.js: role-based auth, localStorage mock, UI updates
// =========================================

// ---- Mock "users database" ----
function getUsers() {
  try { return JSON.parse(localStorage.getItem('ss-users')) || []; } catch { return []; }
}
function saveUsers(users) { localStorage.setItem('ss-users', JSON.stringify(users)); }

// Pre-seed demo accounts
(function seedDemoAccounts() {
  const users = getUsers();
  const hasBuyer = users.find(u => u.id === 'buyer_demo');
  const hasSupplier = users.find(u => u.id === 'supplier_demo');
  if (!hasBuyer) users.push({
    id: 'buyer_demo', role: 'buyer', email: 'buyer@demo.com', password: 'demo123',
    name: 'Marcus Heilmann', company: 'Heilmann GmbH', country: 'Germany',
    savedAddresses: [
      { id: 'addr1', label: 'Office', name: 'Marcus Heilmann', street: 'Bahnhofstr. 12', city: 'Munich', country: 'Germany', zip: '80335' }
    ],
    notifications: [
      { id: 'n1', type: 'order', text: 'Your order ORD-2026-0041 has shipped via DHL.', at: '2026-04-09T08:00:00', read: false },
      { id: 'n2', type: 'message', text: 'New message from Shenzhen TechPro Co., Ltd.', at: '2026-04-09T10:22:00', read: false },
      { id: 'n3', type: 'order', text: 'Order ORD-2026-0029 delivered successfully.', at: '2026-03-28T14:00:00', read: true },
    ],
  });
  if (!hasSupplier) users.push({
    id: 'supplier_demo', role: 'supplier', email: 'supplier@demo.com', password: 'demo123',
    name: 'David Chen', company: 'Shenzhen TechPro Co., Ltd.', country: 'China',
    regNumber: 'CN-91440300MA5EY4L20X', verified: true,
    certs: ['ISO 9001', 'CE', 'FCC'],
    notifications: [
      { id: 'n1', type: 'order', text: 'New order ORD-2026-0042 received from LW Electronics.', at: '2026-04-08T09:00:00', read: false },
      { id: 'n2', type: 'message', text: 'New message from Marcus Heilmann.', at: '2026-04-09T09:50:00', read: false },
    ],
  });
  saveUsers(users);
})();

// ---- Auth Modal State ----
let _authStep = 1;      // 1 = role select, 2 = details
let _authMode = 'signin'; // 'signin' | 'signup'
let _authRole = null;   // 'buyer' | 'supplier'

function openAuthModal(mode = 'signin') {
  _authMode = mode;
  _authStep = mode === 'signup' ? 1 : 2;
  _authRole = mode === 'signin' ? null : null;
  renderAuthModal();
  document.getElementById('auth-modal').style.display = 'flex';
  // Focus first input after animation
  setTimeout(() => {
    const first = document.querySelector('#auth-modal .auth-input');
    if (first) first.focus();
  }, 80);
}

function closeAuthModal() {
  document.getElementById('auth-modal').style.display = 'none';
}

function renderAuthModal() {
  const modal = document.getElementById('auth-modal-body');
  if (!modal) return;

  if (_authMode === 'signup' && _authStep === 1) {
    modal.innerHTML = `
      <div class="auth-header">
        <h2 class="auth-title">Create your account</h2>
        <p class="auth-subtitle">Choose how you want to use SourceSafe</p>
      </div>
      <div class="auth-role-cards">
        <button class="auth-role-card" onclick="selectAuthRole('buyer')">
          <div class="auth-role-icon">🛒</div>
          <div class="auth-role-name">I'm a Buyer</div>
          <div class="auth-role-desc">Source products and manage orders from Chinese suppliers</div>
        </button>
        <button class="auth-role-card" onclick="selectAuthRole('supplier')">
          <div class="auth-role-icon">🏭</div>
          <div class="auth-role-name">I'm a Supplier</div>
          <div class="auth-role-desc">List products, manage orders, and grow your export business</div>
        </button>
      </div>
      <p class="auth-switch">Already have an account? <a href="#" onclick="openAuthModal('signin');return false;">Sign In</a></p>
    `;
  } else if (_authMode === 'signup' && _authStep === 2) {
    const isSupplier = _authRole === 'supplier';
    modal.innerHTML = `
      <div class="auth-header">
        <button class="auth-back-btn" onclick="_authStep=1;renderAuthModal()">← Back</button>
        <h2 class="auth-title">${isSupplier ? 'Supplier' : 'Buyer'} Registration</h2>
        <p class="auth-subtitle">${isSupplier ? 'Set up your supplier account' : 'Create your buyer account'}</p>
      </div>
      <div class="auth-form" id="signup-form">
        <div class="auth-field-row">
          <div class="auth-field">
            <label>Full Name</label>
            <input class="auth-input" type="text" id="su-name" placeholder="Your full name" />
          </div>
          <div class="auth-field">
            <label>Email</label>
            <input class="auth-input" type="email" id="su-email" placeholder="you@company.com" />
          </div>
        </div>
        <div class="auth-field-row">
          <div class="auth-field">
            <label>${isSupplier ? 'Business Name' : 'Company (optional)'}</label>
            <input class="auth-input" type="text" id="su-company" placeholder="${isSupplier ? 'Your company name' : 'Your company'}" />
          </div>
          <div class="auth-field">
            <label>Country</label>
            <select class="auth-input" id="su-country">
              <option value="">Select country…</option>
              <option>China</option><option>United States</option><option>Germany</option>
              <option>France</option><option>United Kingdom</option><option>Spain</option>
              <option>Italy</option><option>Japan</option><option>South Korea</option>
              <option>Singapore</option><option>India</option><option>Australia</option>
              <option>Canada</option><option>Brazil</option><option>UAE</option>
            </select>
          </div>
        </div>
        ${isSupplier ? `
        <div class="auth-field">
          <label>Business Registration Number</label>
          <input class="auth-input" type="text" id="su-regnumber" placeholder="e.g. CN-91440300XXXXXXXXX" />
        </div>
        ` : ''}
        <div class="auth-field-row">
          <div class="auth-field">
            <label>Password</label>
            <input class="auth-input" type="password" id="su-password" placeholder="Min. 8 characters" />
          </div>
          <div class="auth-field">
            <label>Confirm Password</label>
            <input class="auth-input" type="password" id="su-confirm" placeholder="Repeat password" />
          </div>
        </div>
        <div id="auth-error" class="auth-error" style="display:none"></div>
        <button class="auth-submit-btn" onclick="handleSignup()">
          Create ${isSupplier ? 'Supplier' : 'Buyer'} Account →
        </button>
        <p class="auth-switch">Already have an account? <a href="#" onclick="openAuthModal('signin');return false;">Sign In</a></p>
      </div>
    `;
  } else {
    // Sign in
    modal.innerHTML = `
      <div class="auth-header">
        <h2 class="auth-title">Welcome back</h2>
        <p class="auth-subtitle">Sign in to your SourceSafe account</p>
      </div>
      <div class="auth-demo-hint">
        <span>🔑</span>
        <span>Demo: <strong>buyer@demo.com</strong> or <strong>supplier@demo.com</strong> — password: <strong>demo123</strong></span>
      </div>
      <div class="auth-form">
        <div class="auth-field">
          <label>Email</label>
          <input class="auth-input" type="email" id="si-email" placeholder="you@company.com" />
        </div>
        <div class="auth-field">
          <label>Password</label>
          <input class="auth-input" type="password" id="si-password" placeholder="••••••••" />
        </div>
        <div id="auth-error" class="auth-error" style="display:none"></div>
        <button class="auth-submit-btn" onclick="handleSignin()">Sign In →</button>
        <p class="auth-switch">Don't have an account? <a href="#" onclick="openAuthModal('signup');return false;">Sign Up</a></p>
      </div>
    `;
    // Allow Enter key
    setTimeout(() => {
      document.getElementById('si-password')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleSignin();
      });
    }, 50);
  }
}

function selectAuthRole(role) {
  _authRole = role;
  _authStep = 2;
  renderAuthModal();
}

function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function handleSignin() {
  const email = document.getElementById('si-email')?.value.trim();
  const pass  = document.getElementById('si-password')?.value;
  if (!email || !pass) { showAuthError('Please fill in all fields.'); return; }
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === pass);
  if (!user) { showAuthError('Invalid email or password.'); return; }
  loginUser(user);
}

function handleSignup() {
  const name    = document.getElementById('su-name')?.value.trim();
  const email   = document.getElementById('su-email')?.value.trim();
  const company = document.getElementById('su-company')?.value.trim();
  const country = document.getElementById('su-country')?.value;
  const pass    = document.getElementById('su-password')?.value;
  const confirm = document.getElementById('su-confirm')?.value;

  if (!name || !email || !country || !pass) { showAuthError('Please fill in all required fields.'); return; }
  if (pass.length < 8) { showAuthError('Password must be at least 8 characters.'); return; }
  if (pass !== confirm) { showAuthError('Passwords do not match.'); return; }

  const users = getUsers();
  if (users.find(u => u.email === email)) { showAuthError('An account with this email already exists.'); return; }

  const newUser = {
    id: 'user_' + Date.now(),
    role: _authRole,
    email, name, company, country,
    password: pass,
    notifications: [],
    savedAddresses: [],
    verified: false,
    ..._authRole === 'supplier' ? { regNumber: document.getElementById('su-regnumber')?.value.trim(), certs: [] } : {},
  };
  users.push(newUser);
  saveUsers(users);
  loginUser(newUser);
}

function loginUser(user) {
  // Don't store password in runtime state
  const { password: _, ...safeUser } = user;
  state.auth.currentUser = safeUser;
  saveAuth();
  closeAuthModal();
  updateAuthUI();
  updateSidebarForRole();
  toast(`Welcome back, ${safeUser.name.split(' ')[0]}!`, 'success');
  if (safeUser.role === 'supplier') navigate('supplier-portal');
  else navigate('account');
}

function logout() {
  state.auth.currentUser = null;
  saveAuth();
  updateAuthUI();
  updateSidebarForRole();
  navigate('home');
  toast('Signed out.', 'info');
}

function updateAuthUI() {
  const user = currentUser();
  const btnArea = document.getElementById('topbar-auth-area');
  if (!btnArea) return;

  if (user) {
    const initials = user.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
    btnArea.innerHTML = `
      <button class="auth-user-pill" onclick="navigate(currentUser().role === 'supplier' ? 'supplier-portal' : 'account')">
        <span class="auth-avatar">${initials}</span>
        <span class="auth-user-name">${user.name.split(' ')[0]}</span>
        ${getUnreadCount() > 0 ? `<span class="auth-notif-dot">${getUnreadCount()}</span>` : ''}
      </button>
      <button class="btn btn-ghost btn-sm" onclick="logout()" style="font-size:0.78rem;padding:0.35rem 0.75rem;">Sign Out</button>
    `;
  } else {
    btnArea.innerHTML = `
      <button class="btn btn-ghost btn-sm" id="btn-signin" onclick="openAuthModal('signin')" style="padding:0.35rem 0.85rem;font-size:0.78rem;">Sign In</button>
      <button class="btn btn-primary btn-sm" id="btn-signup" onclick="openAuthModal('signup')" style="padding:0.35rem 0.85rem;font-size:0.78rem;">Sign Up</button>
    `;
  }
}

function getUnreadCount() {
  const user = currentUser();
  if (!user) return 0;
  const users = getUsers();
  const full = users.find(u => u.id === user.id);
  return full?.notifications?.filter(n => !n.read).length || 0;
}

function updateSidebarForRole() {
  const user = currentUser();
  const buyerNav  = document.getElementById('nav-buyer-section');
  const supplierNav = document.getElementById('nav-supplier-section');
  if (buyerNav)    buyerNav.style.display    = (!user || user.role === 'buyer')    ? '' : 'none';
  if (supplierNav) supplierNav.style.display = (user && user.role === 'supplier')  ? '' : 'none';
}

// ---- Account page ----
function renderAccount() {
  const user = currentUser();
  const container = document.getElementById('account-content');
  const subtitle   = document.getElementById('account-subtitle');
  if (!container) return;

  if (!user) {
    container.innerHTML = `
      <div style="text-align:center;padding:4rem;color:var(--muted-foreground)">
        <div style="font-size:2.5rem;margin-bottom:1rem">👤</div>
        <h3 style="color:var(--foreground)">Sign in to view your account</h3>
        <button class="btn btn-primary" style="margin-top:1rem" onclick="openAuthModal('signin')">Sign In</button>
      </div>`;
    return;
  }

  if (subtitle) subtitle.textContent = `${user.name} · ${user.company || user.email}`;

  const users = getUsers();
  const full  = users.find(u => u.id === user.id);
  const notifs = full?.notifications || [];
  const unread  = notifs.filter(n => !n.read);

  container.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;max-width:900px">

      <div class="portal-card">
        <h3 class="portal-card-title">Profile</h3>
        <div class="auth-form">
          <div class="auth-field">
            <label>Full Name</label>
            <input class="auth-input" type="text" value="${user.name}" id="acc-name" />
          </div>
          <div class="auth-field">
            <label>Email</label>
            <input class="auth-input" type="email" value="${user.email}" id="acc-email" />
          </div>
          <div class="auth-field">
            <label>Company</label>
            <input class="auth-input" type="text" value="${user.company || ''}" id="acc-company" />
          </div>
          <div class="auth-field">
            <label>Country</label>
            <input class="auth-input" type="text" value="${user.country || ''}" id="acc-country" />
          </div>
          <button class="auth-submit-btn" style="margin-top:0.25rem" onclick="toast('Profile saved!','success')">Save Profile</button>
        </div>
      </div>

      <div class="portal-card">
        <h3 class="portal-card-title">Notifications ${unread.length > 0 ? `<span class="auth-notif-dot" style="position:static;display:inline-flex;margin-left:0.4rem">${unread.length}</span>` : ''}</h3>
        <div style="display:flex;flex-direction:column;gap:0.5rem">
          ${notifs.length === 0 ? '<p style="color:var(--muted-foreground);font-size:0.85rem">No notifications yet.</p>' : ''}
          ${notifs.map(n => `
            <div style="display:flex;gap:0.75rem;align-items:flex-start;padding:0.6rem;border-radius:var(--radius);background:${n.read ? 'transparent' : 'var(--muted)'};border:1px solid var(--border)">
              <span style="font-size:1.1rem">${n.type === 'order' ? '📦' : '💬'}</span>
              <div style="flex:1;min-width:0">
                <div style="font-size:0.82rem;font-weight:${n.read ? 400 : 600}">${n.text}</div>
                <div style="font-size:0.72rem;color:var(--muted-foreground);margin-top:0.15rem">${formatMsgTime(n.at)}</div>
              </div>
              ${!n.read ? `<button class="btn btn-ghost btn-sm" style="font-size:0.7rem;padding:0.15rem 0.4rem" onclick="markNotifRead('${n.id}')">Mark read</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="portal-card">
        <h3 class="portal-card-title">Saved Addresses</h3>
        ${(full?.savedAddresses || []).map(addr => `
          <div style="padding:0.75rem;border:1px solid var(--border);border-radius:var(--radius);margin-bottom:0.5rem;font-size:0.85rem">
            <div style="font-weight:700">${addr.label}</div>
            <div style="color:var(--muted-foreground)">${addr.name} · ${addr.street}, ${addr.city} ${addr.zip}, ${addr.country}</div>
          </div>
        `).join('')}
        <button class="btn btn-outline btn-sm" style="margin-top:0.5rem" onclick="toast('Address book management coming in Path B.','info')">+ Add Address</button>
      </div>

      <div class="portal-card">
        <h3 class="portal-card-title">Quick Links</h3>
        <div style="display:flex;flex-direction:column;gap:0.5rem">
          <button class="portal-qa-btn" onclick="navigate('orders')"><span class="portal-qa-icon">📋</span>My Orders</button>
          <button class="portal-qa-btn" onclick="navigate('messages')"><span class="portal-qa-icon">💬</span>Messages</button>
          <button class="portal-qa-btn" onclick="navigate('favorites')"><span class="portal-qa-icon">♡</span>Saved Suppliers</button>
          <button class="portal-qa-btn" style="color:var(--destructive);border-color:var(--destructive)20" onclick="logout()"><span class="portal-qa-icon">🚪</span>Sign Out</button>
        </div>
      </div>

    </div>
  `;
}

function markNotifRead(notifId) {
  const users = getUsers();
  const full = users.find(u => u.id === currentUser()?.id);
  if (full) {
    const n = full.notifications.find(n => n.id === notifId);
    if (n) n.read = true;
    saveUsers(users);
    updateAuthUI();
    renderAccount();
  }
}

// ---- Legacy compat (used by old index.html buttons before override) ----
function openSignin(mode) { openAuthModal(mode === 'signup' ? 'signup' : 'signin'); }
function closeSignin()    { closeAuthModal(); }
