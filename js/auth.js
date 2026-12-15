// ============================================================
// VCCM Auth & App State — auth.js
// ============================================================

const ROLE_CONFIG = {
  pharmacist: {
    label: 'เภสัชกร (Admin)', label_en: 'Pharmacist / Admin',
    color: '#00D4FF',
    nav: ['dashboard','inventory-main','inventory-sub','receive','requisition-approve',
          'dispense','temperature','temperature-history','scanner','predictive',
          'audit','line-settings','user-management','reports'],
    canApprove: true, canManageUsers: true, canReceive: true,
  },
  nurse: {
    label: 'พยาบาล', label_en: 'Nurse (Sub-Depot Manager)',
    color: '#775DD0',
    nav: ['dashboard','inventory-sub','requisition-create','dispense',
          'temperature','temperature-history','scanner'],
    canApprove: false, canManageUsers: false, canReceive: false,
  },
  doctor: {
    label: 'แพทย์', label_en: 'Doctor / Prescriber',
    color: '#00E396',
    nav: ['dashboard','inventory-sub','temperature','temperature-history'],
    canApprove: false, canManageUsers: false, canReceive: false,
  },
};

// ── App State ──
const STATE = {
  currentUser: null,
  currentPage: 'dashboard',
  lots: [...LOTS],
  requisitions: [...REQUISITIONS],
  auditTrail: [...AUDIT_TRAIL],
  incidents: [...INCIDENTS],
  dispenseRecords: [...DISPENSE_RECORDS],
  transferSuggestions: [...TRANSFER_SUGGESTIONS],
  fridges: [...FRIDGES],
  tempLogs: JSON.parse(JSON.stringify(TEMP_LOGS)),
  lineSettings: { ...LINE_SETTINGS },
  iotInterval: null,
  doorTimers: {},
};

// ── Auth ──
function login(username, password) {
  const user = USERS.find(u => u.username === username && u.password === password);
  if (!user) return null;
  STATE.currentUser = user;
  return user;
}
function logout() {
  STATE.currentUser = null;
  stopIoT();
}
function getRoleConfig() {
  if (!STATE.currentUser) return null;
  return ROLE_CONFIG[STATE.currentUser.role];
}
function hasAccess(page) {
  const cfg = getRoleConfig();
  if (!cfg) return false;
  return cfg.nav.includes(page);
}

// ── Inventory helpers ──
function getLotsByDept(deptId) {
  return STATE.lots.filter(l => l.dept_id === deptId)
    .sort((a, b) => new Date(a.exp_date) - new Date(b.exp_date)); // FEFO
}
function getStockSummary(deptId) {
  const lots = getLotsByDept(deptId);
  const summary = {};
  for (const lot of lots) {
    if (!summary[lot.vaccine_id]) summary[lot.vaccine_id] = { qty: 0, lots: [] };
    summary[lot.vaccine_id].qty += lot.qty_remaining;
    summary[lot.vaccine_id].lots.push(lot);
  }
  return summary;
}
function getTotalStock() {
  const summary = {};
  for (const lot of STATE.lots) {
    if (!summary[lot.vaccine_id]) summary[lot.vaccine_id] = 0;
    summary[lot.vaccine_id] += lot.qty_remaining;
  }
  return summary;
}
function getExpiringLots(daysThreshold=90) {
  return STATE.lots.filter(l => l.days_left <= daysThreshold && l.qty_remaining > 0)
    .sort((a,b) => a.days_left - b.days_left);
}
function getLowStockAlerts() {
  const alerts = [];
  for (const dept of DEPARTMENTS.filter(d => d.id !== 'main')) {
    const summary = getStockSummary(dept.id);
    for (const vId of Object.keys(summary)) {
      const rp = REORDER_POINTS[vId] || 10;
      if (summary[vId].qty <= rp) {
        alerts.push({ dept_id: dept.id, vaccine_id: vId, qty: summary[vId].qty, reorder: rp });
      }
    }
  }
  return alerts;
}

// ── FEFO Dispense ──
function dispenseVaccine({ vaccine_id, qty, dept_id, patient_hn, nurse_id }) {
  const lots = getLotsByDept(dept_id).filter(l => l.vaccine_id === vaccine_id && l.qty_remaining > 0);
  if (!lots.length) return { ok: false, msg: 'ไม่มีสต็อกในคลังนี้' };
  let remain = qty;
  const dispensed = [];
  for (const lot of lots) {
    if (remain <= 0) break;
    const take = Math.min(lot.qty_remaining, remain);
    lot.qty_remaining -= take;
    remain -= take;
    dispensed.push({ lot: lot.id, taken: take });
  }
  if (remain > 0) return { ok: false, msg: 'สต็อกไม่เพียงพอ' };
  const rec = {
    id: `D${Date.now()}`, vaccine_id, qty, patient_hn,
    dept: dept_id, nurse: nurse_id,
    time: new Date().toISOString(), type: 'dispense',
    lots_used: dispensed,
  };
  STATE.dispenseRecords.push(rec);
  addAudit(nurse_id, `จ่ายวัคซีน ${vaccine_id} ${qty} โดส`, `HN: ${patient_hn}`);
  return { ok: true, record: rec };
}

// ── Requisition workflow ──
function approveRequisition(reqId, approverId) {
  const req = STATE.requisitions.find(r => r.id === reqId);
  if (!req || req.status !== 'pending') return false;
  req.status = 'approved';
  req.approved_by = approverId;
  req.approved_at = new Date().toISOString();
  // Auto stock transfer: main → dept
  for (const item of req.items) {
    const mainLots = STATE.lots.filter(l => l.dept_id === 'main' && l.vaccine_id === item.vaccine_id && l.qty_remaining > 0)
      .sort((a,b) => new Date(a.exp_date) - new Date(b.exp_date));
    let remain = item.qty_requested;
    for (const lot of mainLots) {
      if (remain <= 0) break;
      const take = Math.min(lot.qty_remaining, remain);
      lot.qty_remaining -= take;
      remain -= take;
      // Add to sub-depot lot
      const existing = STATE.lots.find(l => l.id === lot.id.replace('main', req.dept));
      if (existing) { existing.qty_remaining += take; }
      else {
        const newLot = { ...lot, id: lot.id + '-sub', dept_id: req.dept, qty_remaining: take };
        STATE.lots.push(newLot);
      }
    }
  }
  addAudit(approverId, `อนุมัติใบเบิก ${reqId}`, req.items.map(i=>`${i.vaccine_id} ${i.qty_requested}`).join(', '));
  showToast('success','อนุมัติสำเร็จ',`ใบเบิก ${reqId} ได้รับการอนุมัติและตัดสต็อกแล้ว`);
  return true;
}
function rejectRequisition(reqId, approverId, reason) {
  const req = STATE.requisitions.find(r => r.id === reqId);
  if (!req || req.status !== 'pending') return false;
  req.status = 'rejected';
  req.approved_by = approverId;
  req.approved_at = new Date().toISOString();
  req.reject_reason = reason;
  addAudit(approverId, `ปฏิเสธใบเบิก ${reqId}`, reason);
  showToast('warning','ปฏิเสธใบเบิก',`${reqId}: ${reason}`);
  return true;
}

// ── Audit Trail ──
function addAudit(userId, action, details='') {
  STATE.auditTrail.unshift({
    id: `A${Date.now()}`,
    user: userId, action, details,
    time: new Date().toISOString(),
  });
}

// ── IoT Simulation ──
function getCurrentTemp(fridgeId) {
  const logs = STATE.tempLogs[fridgeId];
  return logs && logs.length ? logs[logs.length-1].temp : null;
}
function startIoT() {
  if (STATE.iotInterval) return;
  STATE.iotInterval = setInterval(() => {
    for (const fridge of STATE.fridges) {
      if (!fridge.api_ok) continue;
      const logs = STATE.tempLogs[fridge.id];
      const last = logs[logs.length-1].temp;
      let next = last + (Math.random() - 0.5) * 0.6;
      // clamp mostly within range, rare excursion
      if (Math.random() < 0.03) next = Math.random() > 0.5 ? 9 + Math.random() : 0.5 + Math.random();
      else next = Math.max(1, Math.min(10, next));
      next = +next.toFixed(1);
      logs.push({ time: new Date().toISOString(), temp: next });
      if (logs.length > 120) logs.shift();

      // Check excursion
      const lo = STATE.lineSettings.temp_threshold_low;
      const hi = STATE.lineSettings.temp_threshold_high;
      if (next < lo || next > hi) {
        const inc = {
          id: `INC-${Date.now()}`,
          type: 'temp_excursion', fridge: fridge.id,
          time: new Date().toISOString(),
          msg: `อุณหภูมิ ${next}°C ${next < lo ? 'ต่ำกว่า '+lo : 'สูงกว่า '+hi}°C`,
          severity: 'danger', resolved: false,
        };
        STATE.incidents.unshift(inc);
        dispatchLineAlert('🌡️ [ALERT] อุณหภูมิผิดปกติ', inc.msg, 'danger');
        showToast('danger','⚠️ อุณหภูมิผิดปกติ', `${fridge.name_en}: ${next}°C`);
      }
    }
    // Refresh temp UI if visible
    if (typeof renderTemperaturePage === 'function') renderTemperaturePage();
  }, 10000); // every 10s simulation
}
function stopIoT() {
  if (STATE.iotInterval) { clearInterval(STATE.iotInterval); STATE.iotInterval = null; }
}

// ── LINE Alert (simulated) ──
const LINE_CONSOLE_MSGS = [];
function dispatchLineAlert(title, body, type='info') {
  const ts = new Date().toLocaleTimeString('th-TH');
  LINE_CONSOLE_MSGS.unshift({ ts, title, body, type });
  if (LINE_CONSOLE_MSGS.length > 50) LINE_CONSOLE_MSGS.pop();
  refreshLineConsole();
}
function refreshLineConsole() {
  const el = document.getElementById('line-console-output');
  if (!el) return;
  el.innerHTML = LINE_CONSOLE_MSGS.slice(0,20).map(m => {
    const cls = m.type === 'danger' ? 'line-msg-alert' : m.type === 'warning' ? 'line-msg-warn' : 'line-msg-system';
    return `<div><span class="line-msg-time">[${m.ts}]</span> <span class="${cls}">${m.title}</span> — ${m.body}</div>`;
  }).join('');
}

// ── Toast ──
function showToast(type, title, msg, duration=4500) {
  const icons = { success:'✅', danger:'🚨', warning:'⚠️', info:'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div class="toast-icon">${icons[type]||'ℹ️'}</div>
    <div class="toast-body"><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
  const container = document.getElementById('toast-container');
  if (container) { container.appendChild(el); setTimeout(() => el.remove(), duration); }
}
