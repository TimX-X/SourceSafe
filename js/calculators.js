// =========================================
// calculators.js: fee calculator, profit calculator, donut chart helper
// =========================================

// ---- Tooltip helper (used in calc output) ----
function tip(text) {
  return `<span class="tooltip-wrap"><button class="tooltip-btn" tabindex="-1">?<span class="tooltip-tip">${text}</span></button></span>`;
}

// ---- SVG Donut Chart ----
function renderDonut(slices, total) {
  if (!total) return '';
  const R = 52, cx = 60, cy = 60, stroke = 18;
  const circ = 2 * Math.PI * R;
  let offset = 0;
  let arcs = '';
  slices.forEach(s => {
    if (s.val <= 0) return;
    const pct = s.val / total;
    const dash = pct * circ;
    arcs += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${s.color}" stroke-width="${stroke}"
      stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"/>`;
    offset += dash;
  });
  const legend = slices.filter(s => s.val > 0).map(s => {
    const pct = (s.val / total * 100).toFixed(1);
    return `<div class="donut-legend-item"><div class="donut-swatch" style="background:${s.color}"></div><span class="donut-legend-label">${s.label}</span><span class="donut-legend-val">${pct}%</span></div>`;
  }).join('');
  return `<div class="pie-chart-section"><h4>${t('donutBreakdown')}</h4><div class="donut-wrap">
    <svg class="donut-svg" width="120" height="120" viewBox="0 0 120 120">${arcs}</svg>
    <div class="donut-legend">${legend}</div>
  </div></div>`;
}

// ---- Calculator init (forms already rendered in HTML) ----
function initFeeCalc() {}
function initProfitCalc() {}

// ---- Fee Calculator ----
function calcFees() {
  const qty = parseFloat(document.getElementById('fc-qty').value) || 0;
  const unitWeight = parseFloat(document.getElementById('fc-weight').value) || 0;
  const unitPrice = parseFloat(document.getElementById('fc-unitprice').value) || 0;
  const transport = document.getElementById('fc-transport').value;
  const productType = document.getElementById('fc-product').value;

  const totalWeight = qty * unitWeight;
  const goodsValue = qty * unitPrice;

  let freight = 0;
  if (transport === 'sea') freight = totalWeight * 1.2 + 150;
  else if (transport === 'air') freight = totalWeight * 6 + 80;
  else if (transport === 'express') freight = totalWeight * 12 + 40;
  else if (transport === 'rail') freight = totalWeight * 2.5 + 120;

  let dutyRate = 0;
  if (productType === 'electronics') dutyRate = 0.05;
  else if (productType === 'apparel') dutyRate = 0.12;
  else if (productType === 'food') dutyRate = 0.08;
  else if (productType === 'machinery') dutyRate = 0.03;
  else dutyRate = 0.065;

  const customs = goodsValue * dutyRate;
  const vat = (goodsValue + customs) * 0.20;
  const insurance = goodsValue * 0.005;
  const handling = 85;
  const total = freight + customs + vat + insurance + handling;

  const fmt = n => `€${n.toFixed(2)}`;
  const slices = [
    { label: t('fcFreightLabel').replace(/^[^\s]+\s/, ''),  val: freight,   color: '#ff7e5f' },
    { label: t('fcCustomsLabel').replace(/^[^\s]+\s/, ''),  val: customs,   color: '#feb47b' },
    { label: t('fcVatLabel').replace(/^[^\s]+\s/, ''),      val: vat,       color: '#ffcaa7' },
    { label: t('fcInsuranceLabel').replace(/^[^\s]+\s/, ''),val: insurance, color: '#ce6a57' },
    { label: t('fcHandlingLabel').replace(/^[^\s]+\s/, ''), val: handling,  color: '#ffad8f' },
  ];
  document.getElementById('fc-result').innerHTML = `
    <div class="result-total">
      <div class="total-label">${t('fcTotalLabel')}</div>
      <div class="total-val">${fmt(total)}</div>
    </div>
    <div class="result-breakdown">
      <div class="breakdown-item"><span class="breakdown-label-row">${t('fcFreightLabel')} (${transport})${tip(t('fcFreightTooltip'))}</span><span class="breakdown-val">${fmt(freight)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('fcCustomsLabel')} (${(dutyRate*100).toFixed(1)}%)${tip(t('fcCustomsTooltip'))}</span><span class="breakdown-val">${fmt(customs)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('fcVatLabel')}${tip(t('fcVatTooltip'))}</span><span class="breakdown-val">${fmt(vat)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('fcInsuranceLabel')}${tip(t('fcInsuranceTooltip'))}</span><span class="breakdown-val">${fmt(insurance)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('fcHandlingLabel')}${tip(t('fcHandlingTooltip'))}</span><span class="breakdown-val">${fmt(handling)}</span></div>
      <div class="breakdown-item" style="font-weight:700;color:var(--foreground)"><span class="breakdown-label-row">${t('fcGoodsLabel')}${tip(t('fcGoodsTooltip'))}</span><span class="breakdown-val">${fmt(goodsValue)}</span></div>
    </div>
    <div style="margin-top:1rem;font-size:0.8rem;color:var(--muted-foreground)">
      ${t('fcPerUnit')} <strong>${fmt(total/Math.max(qty,1))}</strong>
    </div>
    ${renderDonut(slices, total)}
  `;
}

// ---- Profit Calculator ----
function calcProfit() {
  const landedCost = parseFloat(document.getElementById('pc-landed').value) || 0;
  const sellPrice = parseFloat(document.getElementById('pc-sellprice').value) || 0;
  const qty = parseFloat(document.getElementById('pc-qty').value) || 0;
  const overhead = parseFloat(document.getElementById('pc-overhead').value) || 0;
  const marketingPct = parseFloat(document.getElementById('pc-marketing').value) || 0;

  const totalCOGS = (landedCost * qty) + overhead;
  const totalRevenue = sellPrice * qty;
  const marketingCost = totalRevenue * (marketingPct / 100);
  const grossProfit = totalRevenue - totalCOGS - marketingCost;
  const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const roi = totalCOGS > 0 ? (grossProfit / totalCOGS) * 100 : 0;

  let indicator = 'poor';
  let indicatorLabel = t('pcPoor');
  if (grossMargin > 40) { indicator = 'excellent'; indicatorLabel = t('pcExcellent'); }
  else if (grossMargin > 20) { indicator = 'good'; indicatorLabel = t('pcGood'); }

  const fmt = n => `€${n.toFixed(2)}`;
  const profitSlices = [
    { label: t('pcNetProfit'),      val: Math.max(grossProfit, 0), color: '#22c55e' },
    { label: t('pcCogs').replace(/^[^\s]+\s/, ''),          val: totalCOGS,       color: '#ff7e5f' },
    { label: t('pcMarketingCost').replace(/^[^\s]+\s/, ''), val: marketingCost,    color: '#feb47b' },
  ];
  document.getElementById('pc-result').innerHTML = `
    <div class="result-total">
      <div class="total-label">${t('pcNetProfit')}</div>
      <div class="total-val">${fmt(grossProfit)}</div>
    </div>
    <div class="result-breakdown">
      <div class="breakdown-item"><span class="breakdown-label-row">${t('pcRevenue')}${tip(t('pcRevenueTooltip'))}</span><span class="breakdown-val">${fmt(totalRevenue)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('pcCogs')}${tip(t('pcCogsTooltip'))}</span><span class="breakdown-val">-${fmt(totalCOGS)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('pcMarketingCost')}${tip(t('pcMarketingCostTooltip'))}</span><span class="breakdown-val">-${fmt(marketingCost)}</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('pcMarginLabel')}${tip(t('pcMarginTooltip'))}</span><span class="breakdown-val">${grossMargin.toFixed(1)}%</span></div>
      <div class="breakdown-item"><span class="breakdown-label-row">${t('pcRoi')}${tip(t('pcRoiTooltip'))}</span><span class="breakdown-val">${roi.toFixed(1)}%</span></div>
    </div>
    <div class="indicator-badge ${indicator}">${indicatorLabel}</div>
    <div style="margin-top:0.75rem;font-size:0.8rem;color:var(--muted-foreground)">
      ${grossMargin < 20 ? t('pcTipLow') : ''}
      ${grossMargin > 40 ? t('pcTipHigh') : ''}
    </div>
    ${renderDonut(profitSlices, totalRevenue)}
  `;
}
