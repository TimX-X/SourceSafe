// =========================================
// calendar.js: monthly calendar view, event detail page
// =========================================

function renderCalendar() {
  const container = document.getElementById('calendar-content');
  const year = state.calendarDate.getFullYear();
  const month = state.calendarDate.getMonth();

  const monthNames = t('monthNames') || ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames   = t('dayNames')   || ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const localeCode = t('localeCode') || 'en-US';

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const impactPrio = { critical: 7, holiday: 6, high: 5, logistics: 4, shopping: 3, medium: 3, fair: 2, low: 1, resumption: 1 };

  let daysHTML = '';
  for (let i = 0; i < firstDay; i++) {
    daysHTML += `<div class="cal-day empty"></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const events = CALENDAR_EVENTS.filter(e => e.date === dateStr);
    const isToday = today.getDate() === d && today.getMonth() === month && today.getFullYear() === year;

    let evClass = '', evName = '', evComment = '', evId = '';
    if (events.length > 0) {
      const top = [...events].sort((a,b) => (impactPrio[b.impact || b.type] || 0) - (impactPrio[a.impact || a.type] || 0))[0];
      const tp = top.impact || top.type;
      evClass = `ev-${tp}`;
      evName = top.shortTitle || top.title;
      evComment = top.commentary || '';
      evId = top.id;
    }

    daysHTML += `
      <div class="cal-day ${isToday ? 'today' : ''} ${evClass} ${events.length > 0 ? 'has-event' : ''}"
           title="${events.map(e => e.title).join(' | ')}"
           ${evId ? `onclick="navigateToEvent('${evId}')"` : ''}>
        <span class="cal-day-num">${d}</span>
        ${evName ? `<span class="cal-day-event-name">${evName}</span>` : ''}
        ${evComment ? `<span class="cal-day-commentary">${evComment}</span>` : ''}
      </div>
    `;
  }

  const upcomingEvents = CALENDAR_EVENTS
    .filter(e => e.date >= `${year}-${String(month+1).padStart(2,'0')}-01`)
    .sort((a,b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  container.innerHTML = `
    <div class="calendar-layout">
      <div style="margin-bottom:2rem">
        <h2 class="page-title">${t('calendarTitle')}</h2>
        <p class="page-subtitle">${t('calendarSubtitle')}</p>
      </div>
      <div class="legend">
        <div class="legend-item"><div class="legend-dot" style="background:#e63946"></div> ${t('legendCritical')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:#f97316"></div> ${t('legendHigh')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:#eab308"></div> ${t('legendMedium')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:#22c55e"></div> ${t('legendPositive')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:#3b82f6"></div> ${t('legendFair')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:#8b5cf6"></div> ${t('legendShopping')}</div>
      </div>
      <div class="calendar-grid-header">
        <div class="calendar-month">
          <div class="calendar-month-header">
            <button class="calendar-nav-btn" onclick="prevMonth()">‹</button>
            <h3>${monthNames[month]} ${year}</h3>
            <button class="calendar-nav-btn" onclick="nextMonth()">›</button>
          </div>
          <div class="calendar-days-header">
            ${dayNames.map(d => `<div class="cal-day-name">${d}</div>`).join('')}
          </div>
          <div class="calendar-days">
            ${daysHTML}
          </div>
        </div>
        <div class="events-panel">
          <h3 style="font-size:0.9rem;font-weight:700;margin-bottom:1rem;color:var(--muted-foreground);text-transform:uppercase;letter-spacing:0.08em">${t('calendarUpcoming')}</h3>
          ${upcomingEvents.map(e => `
            <div class="event-card ${e.impact || e.type}" onclick="navigateToEvent('${e.id}')">
              <div class="event-header">
                <div class="event-title">${e.title}</div>
                <div class="event-impact ${e.impact || e.type}">${(e.impact || e.type).toUpperCase()}</div>
              </div>
              <div class="event-date">📅 ${new Date(e.date).toLocaleDateString(localeCode,{month:'long',day:'numeric',year:'numeric'})}</div>
              ${e.location ? `<div class="event-description">📍 ${e.location}</div>` : ''}
              <div class="event-description">${e.description}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function prevMonth() {
  state.calendarDate.setMonth(state.calendarDate.getMonth() - 1);
  renderCalendar();
}
function nextMonth() {
  state.calendarDate.setMonth(state.calendarDate.getMonth() + 1);
  renderCalendar();
}

// ---- Event Detail ----
function navigateToEvent(id) {
  navigate('event-detail');
  state.currentEventId = id;
  renderEventDetail(id);
}

function renderEventDetail(id) {
  const e = CALENDAR_EVENTS.find(ev => ev.id === id);
  if (!e) return;
  state.currentEventId = id;
  const localeCode = t('localeCode') || 'en-US';
  const tp = e.impact || e.type;
  const dateStr = new Date(e.date).toLocaleDateString(localeCode, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('view-event-detail').innerHTML = `
    <div class="event-detail-layout">
      <div class="detail-back" onclick="navigate('calendar')">${t('backToCalendar')}</div>
      <div class="event-detail-banner ${tp}">
        <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;opacity:0.75;margin-bottom:0.5rem">${tp.toUpperCase()}</div>
        <h1>${e.title}</h1>
        <p>${e.description}</p>
      </div>
      <div class="event-detail-meta">
        <div class="event-detail-meta-item">📅 <strong>${dateStr}</strong></div>
        ${e.location ? `<div class="event-detail-meta-item">📍 <strong>${e.location}</strong></div>` : ''}
        ${e.price ? `<div class="event-detail-meta-item">🎟️ <strong>${e.price}</strong></div>` : ''}
        ${e.registration ? `<div class="event-detail-meta-item">🌐 <strong>${e.registration}</strong></div>` : ''}
      </div>
      <div class="event-detail-section">
        <h3>${t('evtWhatToKnow')}</h3>
        <p>${e.longDescription}</p>
      </div>
      <div class="event-detail-section">
        <h3>${t('evtImpact')}</h3>
        <p>${e.impactSummary}</p>
      </div>
      <div class="event-detail-section">
        <h3>${t('evtTips')}</h3>
        <ul class="tips-list">
          ${e.tips.map(tip => `<li>${tip}</li>`).join('')}
        </ul>
      </div>
      <div class="event-detail-section">
        <h3>${t('evtHistory')}</h3>
        <p>${e.historicalNote}</p>
      </div>
    </div>
  `;
}
