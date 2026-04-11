// =========================================
// ui.js: theme toggle, toast notifications, china time, timezone picker, auth modal
// =========================================

// ---- China Time ----
function updateChinaTime() {
  const now = new Date();
  const china = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Shanghai' }));
  const h24 = china.getHours();
  const m = china.getMinutes().toString().padStart(2,'0');
  const s = china.getSeconds().toString().padStart(2,'0');
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h = (h24 % 12 || 12).toString().padStart(2,'0');
  document.querySelectorAll('.time-val').forEach(el => el.textContent = `${h}:${m}:${s} ${ampm}`);
  document.querySelectorAll('[data-tz-live]').forEach(el => {
    el.textContent = now.toLocaleTimeString('en-US', { timeZone: el.dataset.tzLive, hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });
}

// ---- Timezone Picker ----
function openTzPicker() { document.getElementById('tz-modal').style.display = 'flex'; }
function closeTzPicker() { document.getElementById('tz-modal').style.display = 'none'; }

function addTimezone() {
  const sel = document.getElementById('tz-select');
  const tz = sel.value;
  const rawLabel = sel.options[sel.selectedIndex].text;
  const label = rawLabel.replace(/^[\u{1F1E0}-\u{1F1FF}]{2}\s/u, '').split('(')[0].trim();
  if (state.extraTimezones.find(tz2 => tz2.tz === tz)) {
    toast(t('toastTzAdded'), 'info');
    closeTzPicker();
    return;
  }
  state.extraTimezones.push({ tz, label });
  renderExtraTimezones();
  closeTzPicker();
  toast(`Added ${label}`, 'success');
}

function removeTimezone(tz) {
  state.extraTimezones = state.extraTimezones.filter(tz2 => tz2.tz !== tz);
  renderExtraTimezones();
}

function renderExtraTimezones() {
  const container = document.getElementById('extra-timezones');
  if (!container) return;
  container.innerHTML = state.extraTimezones.map(tz2 => {
    const time = new Date().toLocaleTimeString('en-US', { timeZone: tz2.tz, hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `<div class="tz-item">
      <span class="tz-label">${tz2.label}</span>
      <span class="tz-time-val" data-tz-live="${tz2.tz}">${time}</span>
      <button class="tz-remove" onclick="removeTimezone('${tz2.tz}')" title="Remove">✕</button>
    </div>`;
  }).join('');
}

// Auth modal functions are in auth.js

// ---- Theme ----
function initTheme() {
  const saved = localStorage.getItem('ss-theme') || 'light';
  if (saved === 'dark') document.documentElement.classList.add('dark');
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('ss-theme', isDark ? 'dark' : 'light');
}

// ---- Toast ----
function toast(message, type = 'info') {
  const icons = { success: '✓', error: '✕', info: '→' };
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
