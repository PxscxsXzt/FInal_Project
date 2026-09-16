// ============================================================
// VCCM Application Logic & View Engine — app.js
// ============================================================

let currentChartInstance = null;
let currentDistChartInstance = null;

// ── Application Initialization ──
document.addEventListener('DOMContentLoaded', () => {
  // Login default user (Pharmacist - Somchai)
  login('pharmacist', '1234');
  
  // Update header clock
  setInterval(updateClock, 1000);
  updateClock();

  // Start simulated IoT real-time stream
  startIoT();

  // Refresh UI & Navigate to initial page
  updateUserWidget();
  updateNavPermissions();
  updateBadges();
  navigateTo('dashboard');
});

// ── Clock ──
function updateClock() {
  const clockEl = document.getElementById('topbar-clock');
  if (clockEl) {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString('th-TH', { hour12: false });
  }
}

// ── User Role Switching ──
function switchUserRole(username) {
  const user = USERS.find(u => u.username === username);
  if (!user) return;
  
  STATE.currentUser = user;
  updateUserWidget();
  updateNavPermissions();
  updateBadges();
  
  showToast('info', 'สลับบทบาทผู้ใช้', `เข้าใช้งานในฐานะ: ${user.name} (${ROLE_CONFIG[user.role].label})`);
  
  // Re-check access for current page, fallback to dashboard
  if (!hasAccess(STATE.currentPage)) {
    navigateTo('dashboard');
  } else {
    navigateTo(STATE.currentPage);
  }
}

function updateUserWidget() {
  const user = STATE.currentUser;
  if (!user) return;
  
  const avatarEl = document.getElementById('current-user-avatar');
  const nameEl = document.getElementById('current-user-name');
  const roleEl = document.getElementById('current-user-role-badge');
  const deptPillName = document.getElementById('topbar-dept-name');

  if (avatarEl) avatarEl.textContent = user.avatar;
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) {
    const roleCfg = ROLE_CONFIG[user.role];
    roleEl.textContent = roleCfg ? roleCfg.label : user.role;
    roleEl.style.borderColor = roleCfg ? roleCfg.color : 'var(--primary)';
  }
  
  if (deptPillName) {
    const deptObj = DEPARTMENTS.find(d => d.id === user.dept);
    deptPillName.textContent = deptObj ? deptObj.name : 'คลังหลัก';
  }
}

function updateNavPermissions() {
  const items = document.querySelectorAll('.sidebar-nav .nav-item');
  items.forEach(item => {
    const page = item.getAttribute('data-page');
    if (hasAccess(page)) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}

function updateBadges() {
  const pendingReqs = STATE.requisitions.filter(r => r.status === 'pending').length;
  const pendingBadge = document.getElementById('pending-req-badge');
  if (pendingBadge) {
    pendingBadge.textContent = pendingReqs;
    pendingBadge.style.display = pendingReqs > 0 ? 'inline-block' : 'none';
  }

  const incidents = STATE.incidents.filter(i => !i.resolved).length;
  const tempBadge = document.getElementById('temp-alert-badge');
  if (tempBadge) {
    tempBadge.textContent = incidents > 0 ? incidents : '!';
    tempBadge.style.display = incidents > 0 ? 'inline-block' : 'none';
  }

  const aiTransfers = STATE.transferSuggestions.filter(t => t.status === 'pending').length;
  const aiBadge = document.getElementById('ai-transfer-badge');
  if (aiBadge) {
    aiBadge.textContent = aiTransfers;
    aiBadge.style.display = aiTransfers > 0 ? 'inline-block' : 'none';
  }
}

// ── Navigation Router ──
function navigateTo(pageId, event) {
  if (event) event.preventDefault();
  
  if (!hasAccess(pageId)) {
    showToast('warning', 'ไม่มีสิทธิ์เข้าถึง', 'บทบาทของคุณไม่ได้รับอนุญาตให้เข้าถึงหน้านี้');
    return;
  }

  STATE.currentPage = pageId;

  // Highlight active link
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(el => {
    if (el.getAttribute('data-page') === pageId) el.classList.add('active');
    else el.classList.remove('active');
  });

  const pageContainer = document.getElementById('page-content');
  if (!pageContainer) return;

  // Clean up existing charts
  if (currentChartInstance) { currentChartInstance.destroy(); currentChartInstance = null; }
  if (currentDistChartInstance) { currentDistChartInstance.destroy(); currentDistChartInstance = null; }

  // Render view
  switch (pageId) {
    case 'dashboard':
      renderDashboard(pageContainer);
      break;
    case 'inventory-main':
      renderInventoryMain(pageContainer);
      break;
    case 'inventory-sub':
      renderInventorySub(pageContainer);
      break;
    case 'receive':
      renderReceivePage(pageContainer);
      break;
    case 'requisition-create':
      renderRequisitionCreatePage(pageContainer);
      break;
    case 'requisition-approve':
      renderRequisitionApprovePage(pageContainer);
      break;
    case 'dispense':
      renderDispensePage(pageContainer);
      break;
    case 'temperature':
      renderTemperaturePage(pageContainer);
      break;
    case 'temperature-history':
      renderTemperatureHistoryPage(pageContainer);
      break;
    case 'scanner':
      renderScannerPage(pageContainer);
      break;
    case 'predictive':
      renderPredictivePage(pageContainer);
      break;
    case 'line-settings':
      renderLineSettingsPage(pageContainer);
      break;
    case 'audit':
      renderAuditPage(pageContainer);
      break;
    case 'reports':
      renderReportsPage(pageContainer);
      break;
    default:
      renderDashboard(pageContainer);
  }
}

// ============================================================
// VIEW RENDERERS
// ============================================================

// 1. Dashboard View
function renderDashboard(container) {
  const expiringLots = getExpiringLots(90);
  const lowStockAlerts = getLowStockAlerts();
  const pendingReqs = STATE.requisitions.filter(r => r.status === 'pending');
  const activeIncidents = STATE.incidents.filter(i => !i.resolved);

  const totalStockCount = STATE.lots.reduce((acc, l) => acc + l.qty_remaining, 0);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">แดชบอร์ดภาพรวมคลังวัคซีน & Cold Chain</h1>
        <p class="page-subtitle">ติดตามอุณหภูมิ IoT, FEFO Inventory, และสถานะคลังวัคซีนแบบ Real-time</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" onclick="navigateTo('dispense')">💉 จ่ายวัคซีน FEFO</button>
        <button class="btn btn-outline" onclick="navigateTo('receive')">📦 รับวัคซีนเข้าคลัง</button>
      </div>
    </div>

    <!-- Stat Grid -->
    <div class="grid grid-4 gap-md mb-lg">
      <div class="stat-card" style="--accent-color: #00D4FF;">
        <div class="stat-label">วัคซีนคงคลังรวมทุกคลัง</div>
        <div class="stat-value">${totalStockCount.toLocaleString()} <span style="font-size:14px; color:var(--text-secondary);">โดส/vial</span></div>
        <div class="stat-sub">กระจายใน ${DEPARTMENTS.length} คลังวัคซีน</div>
        <span class="stat-icon">🏦</span>
      </div>

      <div class="stat-card" style="--accent-color: #FFB347;">
        <div class="stat-label">วัคซีนใกล้หมดอายุ (FEFO Warning)</div>
        <div class="stat-value" style="color: ${expiringLots.length ? '#FFB347' : 'var(--text-primary)'};">${expiringLots.length} <span style="font-size:14px;">Lot</span></div>
        <div class="stat-sub">หมดอายุภายใน 90 วัน</div>
        <span class="stat-icon">⏳</span>
      </div>

      <div class="stat-card" style="--accent-color: ${activeIncidents.length ? '#FF4560' : '#00E396'};">
        <div class="stat-label">สถานะอุณหภูมิ Cold Chain IoT</div>
        <div class="stat-value" style="color: ${activeIncidents.length ? '#FF4560' : '#00E396'};">${activeIncidents.length ? activeIncidents.length + ' แจ้งเตือน' : 'ปกติ 2-8°C'}</div>
        <div class="stat-sub">ตู้เย็นทั้งหมด 4 ตู้ทำงานปกติ</div>
        <span class="stat-icon">🌡️</span>
      </div>

      <div class="stat-card" style="--accent-color: #775DD0;">
        <div class="stat-label">ใบเบิกค้างอนุมัติ (Pending Requisition)</div>
        <div class="stat-value">${pendingReqs.length} <span style="font-size:14px;">รายการ</span></div>
        <div class="stat-sub">รอดำเนินการตัดสต็อก</div>
        <span class="stat-icon">📝</span>
      </div>
    </div>

    <!-- IoT Fridges Quick Overview & Real-Time Chart -->
    <div class="grid grid-3 gap-md mb-lg">
      <div class="card col-span-2">
        <div class="card-header">
          <h3 class="card-title">🌡️ ติดตามอุณหภูมิตู้เย็น Cold Chain แบบ Real-time</h3>
          <div class="card-actions">
            <button class="btn btn-sm btn-outline" onclick="navigateTo('temperature')">รายละเอียดตู้เย็นทั้งหมด →</button>
          </div>
        </div>
        <div style="height: 240px; position: relative;">
          <canvas id="dashboard-temp-chart"></canvas>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">❄️ สถานะตู้เย็น 4 คลัง</h3>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${FRIDGES.map(f => {
            const currentTemp = getCurrentTemp(f.id);
            const isNormal = currentTemp >= 2 && currentTemp <= 8;
            const dept = DEPARTMENTS.find(d => d.id === f.dept);
            return `
              <div style="padding: 10px 12px; background: var(--bg-elevated); border-radius: var(--radius-md); border-left: 3px solid ${isNormal ? '#00E396' : '#FF4560'}; display: flex; align-items: center; justify-content: space-between;">
                <div>
                  <div style="font-weight: 600; font-size: 13px;">${f.name}</div>
                  <div style="font-size: 11px; color: var(--text-secondary);">${dept ? dept.name : ''}</div>
                </div>
                <div style="text-align: right;">
                  <span style="font-family: 'JetBrains Mono', monospace; font-size: 16px; font-weight: 700; color: ${isNormal ? '#00E396' : '#FF4560'};">${currentTemp !== null ? currentTemp + '°C' : 'N/A'}</span>
                  <div style="font-size: 10px; color: var(--text-muted);">${f.door_open ? '⚠️ ประตูเปิด' : '🔒 ประตูปิด'}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <!-- FEFO Expiry Warning Table & Low Stock Alerts -->
    <div class="grid grid-2 gap-md">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">⏳ รายการวัคซีนใกล้หมดอายุ (จัดลำดับตาม FEFO)</h3>
          <button class="btn btn-sm btn-outline" onclick="navigateTo('inventory-main')">ดูคลังทั้งหมด</button>
        </div>
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>วัคซีน / Lot Number</th>
                <th>คลัง</th>
                <th>คงเหลือ</th>
                <th>วันหมดอายุ</th>
                <th>คงเหลือ (วัน)</th>
              </tr>
            </thead>
            <tbody>
              ${expiringLots.slice(0, 5).map(lot => {
                const vacc = VACCINES.find(v => v.id === lot.vaccine_id) || {};
                const dept = DEPARTMENTS.find(d => d.id === lot.dept_id) || {};
                const isUrgent = lot.days_left <= 30;
                return `
                  <tr>
                    <td>
                      <div style="font-weight:700;">${vacc.name || lot.vaccine_id}</div>
                      <div class="lot-badge" style="font-size:10px;">${lot.lot_number}</div>
                    </td>
                    <td><span class="tag" style="background:${dept.color}20; color:${dept.color}; border-color:${dept.color}40;">${dept.name}</span></td>
                    <td style="font-family:'JetBrains Mono'; font-weight:600;">${lot.qty_remaining} ${vacc.unit||'dose'}</td>
                    <td>${lot.exp_date}</td>
                    <td>
                      <span class="status-badge ${isUrgent ? 'danger' : 'warning'}">
                        ${lot.days_left} วัน
                      </span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Stock Distribution Chart -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📊 สัดส่วนปริมาณวัคซีนจำแนกตามประเภท</h3>
        </div>
        <div style="height: 240px; position: relative;">
          <canvas id="dashboard-dist-chart"></canvas>
        </div>
      </div>
    </div>
  `;

  // Init Charts after render
  initDashboardTempChart();
  initDashboardDistChart();
}

function initDashboardTempChart() {
  const ctx = document.getElementById('dashboard-temp-chart');
  if (!ctx) return;

  const labels = [];
  for (let i = 20; i >= 0; i--) {
    const d = new Date(Date.now() - i * 10 * 60000);
    labels.push(d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }));
  }

  const datasets = FRIDGES.map((f, idx) => {
    const colors = ['#00D4FF', '#00E396', '#775DD0', '#FFB347'];
    const logs = STATE.tempLogs[f.id] || [];
    const data = logs.slice(-21).map(l => l.temp);
    return {
      label: f.name,
      data: data,
      borderColor: colors[idx % colors.length],
      backgroundColor: colors[idx % colors.length] + '15',
      borderWidth: 2,
      tension: 0.3,
      fill: false,
      pointRadius: 2,
    };
  });

  currentChartInstance = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#8DA4BE', font: { family: 'Inter', size: 11 } } },
      },
      scales: {
        x: { ticks: { color: '#4D6480', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: {
          min: 0, max: 10,
          ticks: { color: '#8DA4BE', font: { family: 'JetBrains Mono', size: 10 } },
          grid: { color: 'rgba(255,255,255,0.05)' }
        }
      }
    }
  });
}

function initDashboardDistChart() {
  const ctx = document.getElementById('dashboard-dist-chart');
  if (!ctx) return;

  const totalStock = getTotalStock();
  const labels = Object.keys(totalStock);
  const data = Object.values(totalStock);

  currentDistChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'จำนวนคงเหลือรวม (โดส/vial)',
        data: data,
        backgroundColor: 'rgba(0, 212, 255, 0.6)',
        borderColor: '#00D4FF',
        borderWidth: 1,
        borderRadius: 4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { ticks: { color: '#8DA4BE', font: { size: 10 } }, grid: { display: false } },
        y: { ticks: { color: '#8DA4BE', font: { family: 'JetBrains Mono', size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    }
  });
}

// 2. Main Inventory View
function renderInventoryMain(container) {
  const mainLots = getLotsByDept('main');

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🏦 คลังวัคซีนหลัก (Main Depot Inventory)</h1>
        <p class="page-subtitle">รายการ Lot วัคซีนทั้งหมดในคลังหลัก จัดเรียงตามหลัก FEFO (First-Expired, First-Out)</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" onclick="openReceiveModal()">📦 รับวัคซีนเข้าคลังหลัก</button>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="card mb-md">
      <div style="display: flex; gap: 12px; flex-wrap: wrap;">
        <input type="text" id="inventory-search" class="form-input" style="max-width: 280px;" placeholder="🔍 ค้นหาวัคซีน, Lot Number, Serial..." oninput="filterMainInventory()">
        <select id="inventory-vacc-filter" class="form-select" style="max-width: 200px;" onchange="filterMainInventory()">
          <option value="">วัคซีนทั้งหมด</option>
          ${VACCINES.map(v => `<option value="${v.id}">${v.name} - ${v.full}</option>`).join('')}
        </select>
        <select id="inventory-status-filter" class="form-select" style="max-width: 200px;" onchange="filterMainInventory()">
          <option value="">ทุกสถานะวันหมดอายุ</option>
          <option value="critical">หมดอายุภายใน 30 วัน (วิกฤต)</option>
          <option value="warning">หมดอายุภายใน 90 วัน (เตือน)</option>
          <option value="normal">ปกติ (> 90 วัน)</option>
        </select>
      </div>
    </div>

    <!-- Inventory Table -->
    <div class="card">
      <div class="table-wrapper">
        <table class="table" id="main-inventory-table">
          <thead>
            <tr>
              <th>รหัสวัคซีน</th>
              <th>ชื่อวัคซีน</th>
              <th>Lot Number / Serial</th>
              <th>วันผลิต (MFG)</th>
              <th>วันหมดอายุ (EXP)</th>
              <th>คงเหลือ</th>
              <th>อายุคงเหลือ (% Lifetime)</th>
              <th>สถานะ FEFO</th>
              <th>การกระทำ</th>
            </tr>
          </thead>
          <tbody>
            ${renderMainInventoryRows(mainLots)}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderMainInventoryRows(lots) {
  if (!lots.length) {
    return `<tr><td colspan="9" style="text-align:center; padding: 24px; color: var(--text-muted);">ไม่พบรายการวัคซีนในคลังหลัก</td></tr>`;
  }
  return lots.map(lot => {
    const vacc = VACCINES.find(v => v.id === lot.vaccine_id) || {};
    const pct = lot.pct_life;
    const barColor = pct < 20 ? '#FF4560' : pct < 40 ? '#FFB347' : '#00E396';
    const isUrgent = lot.days_left <= 30;
    const isWarn = lot.days_left <= 90;

    return `
      <tr>
        <td style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary);">${lot.vaccine_id}</td>
        <td>
          <div style="font-weight:600;">${vacc.full || lot.vaccine_id}</div>
          <div style="font-size:11px; color:var(--text-secondary);">${vacc.temp_min}-${vacc.temp_max}°C Cold Chain</div>
        </td>
        <td>
          <span class="lot-badge">${lot.lot_number}</span>
          <div style="font-size:10px; color:var(--text-muted); font-family:'JetBrains Mono';">SN: ${lot.serial}</div>
        </td>
        <td>${lot.mfg_date}</td>
        <td style="font-weight:600;">${lot.exp_date}</td>
        <td style="font-family:'JetBrains Mono'; font-weight:700; font-size:15px;">
          ${lot.qty_remaining} <span style="font-size:11px; color:var(--text-secondary);">${vacc.unit||'dose'}</span>
        </td>
        <td style="min-width: 140px;">
          <div style="display:flex; justify-content:space-between; font-size:10px; margin-bottom:2px;">
            <span>${pct}%</span>
            <span>${lot.days_left} วัน</span>
          </div>
          <div style="width:100%; height:6px; background:var(--bg-elevated); border-radius:3px; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:${barColor}; transition:width 0.3s;"></div>
          </div>
        </td>
        <td>
          <span class="status-badge ${isUrgent ? 'danger' : isWarn ? 'warning' : 'success'}">
            ${isUrgent ? '🔴 FEFO 1st' : isWarn ? '🟡 FEFO Warning' : '🟢 ปกติ'}
          </span>
        </td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openBarcodeModalForLot('${lot.lot_number}')">📷 สแกน</button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterMainInventory() {
  const query = (document.getElementById('inventory-search')?.value || '').toLowerCase();
  const vaccFilter = document.getElementById('inventory-vacc-filter')?.value || '';
  const statusFilter = document.getElementById('inventory-status-filter')?.value || '';

  let lots = getLotsByDept('main');

  if (query) {
    lots = lots.filter(l => 
      l.vaccine_id.toLowerCase().includes(query) ||
      l.lot_number.toLowerCase().includes(query) ||
      l.serial.toLowerCase().includes(query)
    );
  }

  if (vaccFilter) {
    lots = lots.filter(l => l.vaccine_id === vaccFilter);
  }

  if (statusFilter === 'critical') {
    lots = lots.filter(l => l.days_left <= 30);
  } else if (statusFilter === 'warning') {
    lots = lots.filter(l => l.days_left <= 90);
  } else if (statusFilter === 'normal') {
    lots = lots.filter(l => l.days_left > 90);
  }

  const tbody = document.querySelector('#main-inventory-table tbody');
  if (tbody) tbody.innerHTML = renderMainInventoryRows(lots);
}

// 3. Sub Inventory View
function renderInventorySub(container) {
  const subDepts = DEPARTMENTS.filter(d => d.id !== 'main');

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🏥 คลังวัคซีนย่อย (Sub-Depot Inventories)</h1>
        <p class="page-subtitle">แสดงรายการวัคซีนและระดับจุดสั่งเบิก (Reorder Point) ประจำแต่ละกลุ่มงาน</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" onclick="navigateTo('requisition-create')">📝 สร้างใบเบิกวัคซีน</button>
      </div>
    </div>

    <!-- Dept Tabs / Cards -->
    ${subDepts.map(dept => {
      const lots = getLotsByDept(dept.id);
      const summary = getStockSummary(dept.id);
      return `
        <div class="card mb-lg" style="border-top: 3px solid ${dept.color};">
          <div class="card-header">
            <h3 class="card-title">
              <span style="font-size:20px;">${dept.icon}</span> ${dept.name} (${dept.name_en})
            </h3>
            <span class="tag" style="background:${dept.color}20; color:${dept.color}; font-weight:700;">
              ${lots.length} รายการ Lot
            </span>
          </div>

          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>วัคซีน</th>
                  <th>คงเหลือรวม</th>
                  <th>Reorder Point</th>
                  <th>สถานะสต็อก</th>
                  <th>รายการ Lot ที่มี (เรียง FEFO)</th>
                </tr>
              </thead>
              <tbody>
                ${Object.keys(REORDER_POINTS).map(vaccId => {
                  const vObj = VACCINES.find(v => v.id === vaccId) || {};
                  const data = summary[vaccId] || { qty: 0, lots: [] };
                  const rp = REORDER_POINTS[vaccId] || 10;
                  const isLow = data.qty <= rp;
                  if (data.qty === 0 && !isLow) return ''; // Hide empty normal stock

                  return `
                    <tr style="${isLow ? 'background: rgba(255,179,71,0.05);' : ''}">
                      <td>
                        <strong style="color:var(--text-primary);">${vObj.name || vaccId}</strong>
                        <div style="font-size:11px; color:var(--text-secondary);">${vObj.full || ''}</div>
                      </td>
                      <td style="font-family:'JetBrains Mono'; font-weight:700; font-size:15px; color:${isLow ? '#FFB347' : 'var(--text-primary)'};">
                        ${data.qty} ${vObj.unit||'dose'}
                      </td>
                      <td style="font-family:'JetBrains Mono'; font-weight:600; color:var(--text-muted);">${rp} ${vObj.unit||'dose'}</td>
                      <td>
                        ${isLow 
                          ? `<span class="status-badge warning">⚠️ ต่ำกว่า Reorder Point</span>` 
                          : `<span class="status-badge success">🟢 เพียงพอ</span>`}
                      </td>
                      <td>
                        <div style="display:flex; gap:6px; flex-wrap:wrap;">
                          ${data.lots.map(l => `
                            <span class="lot-badge" title="EXP: ${l.exp_date}">
                              ${l.lot_number} (${l.qty_remaining})
                            </span>
                          `).join('') || '<span style="color:var(--text-muted); font-size:11px;">ไม่มี Lot</span>'}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }).join('')}
  `;
}

// 4. Vaccine Receiving View / Modal
function openReceiveModal() {
  const html = `
    <form id="receive-stock-form" onsubmit="handleReceiveStock(event)">
      <div class="grid grid-2 gap-md">
        <div class="form-group">
          <label class="form-label">เลือกประเภทวัคซีน <span style="color:#FF4560;">*</span></label>
          <select id="receive-vacc-id" class="form-select" required>
            ${VACCINES.map(v => `<option value="${v.id}">${v.id} - ${v.full}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">จำนวนที่รับเข้า (โดส/vial) <span style="color:#FF4560;">*</span></label>
          <input type="number" id="receive-qty" class="form-input" min="1" value="100" required>
        </div>
      </div>

      <div class="grid grid-2 gap-md">
        <div class="form-group">
          <label class="form-label">Lot Number <span style="color:#FF4560;">*</span></label>
          <input type="text" id="receive-lot-num" class="form-input" placeholder="ตัวอย่าง: FLU-202509-099" required>
        </div>
        <div class="form-group">
          <label class="form-label">Serial Number</label>
          <input type="text" id="receive-serial" class="form-input" placeholder="ตัวอย่าง: SN883921">
        </div>
      </div>

      <div class="grid grid-2 gap-md">
        <div class="form-group">
          <label class="form-label">วันผลิต (MFG Date) <span style="color:#FF4560;">*</span></label>
          <input type="date" id="receive-mfg" class="form-input" value="${new Date().toISOString().slice(0,10)}" required>
        </div>
        <div class="form-group">
          <label class="form-label">วันหมดอายุ (EXP Date) <span style="color:#FF4560;">*</span></label>
          <input type="date" id="receive-exp" class="form-input" value="2027-09-09" required>
        </div>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
        <button type="button" class="btn btn-outline" onclick="closeModal()">ยกเลิก</button>
        <button type="submit" class="btn btn-primary">บันทึกรับเข้าคลังหลัก</button>
      </div>
    </form>
  `;
  openModal('📦 บันทึกรับวัคซีนเข้าคลังหลัก', html);
}

function handleReceiveStock(e) {
  e.preventDefault();
  const vaccId = document.getElementById('receive-vacc-id').value;
  const qty = parseInt(document.getElementById('receive-qty').value);
  const lotNum = document.getElementById('receive-lot-num').value;
  const serial = document.getElementById('receive-serial').value || `SN${Math.random().toString(36).slice(2,8).toUpperCase()}`;
  const mfg = document.getElementById('receive-mfg').value;
  const exp = document.getElementById('receive-exp').value;

  const newLot = makeLot(vaccId, mfg, exp, qty, 'main', Math.floor(Math.random()*900+100).toString());
  newLot.lot_number = lotNum;
  newLot.serial = serial;

  STATE.lots.unshift(newLot);
  addAudit(STATE.currentUser.id, `รับวัคซีนเข้าคลังหลัก`, `${vaccId} จำนวน ${qty} โดส (Lot: ${lotNum})`);
  showToast('success', 'รับวัคซีนสำเร็จ', `บันทึก Lot ${lotNum} เข้าคลังหลักเรียบร้อยแล้ว`);
  closeModal();
  navigateTo(STATE.currentPage);
}

function renderReceivePage(container) {
  renderInventoryMain(container);
  openReceiveModal();
}

// 5. Requisition Request & Approval Workflow
function renderRequisitionCreatePage(container) {
  const currentDept = STATE.currentUser.dept;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📝 สร้างใบเบิกวัคซีน (Vaccine Requisition Form)</h1>
        <p class="page-subtitle">สำหรับคลังย่อยประจำกลุ่มงานส่งคำขอเบิกวัคซีนจากคลังหลัก</p>
      </div>
    </div>

    <div class="card max-w-700" style="margin:0 auto;">
      <form id="create-req-form" onsubmit="handleCreateRequisition(event)">
        <div class="form-group">
          <label class="form-label">หน่วยงานที่เบิก</label>
          <input type="text" class="form-input" value="${DEPARTMENTS.find(d => d.id === currentDept)?.name || 'คลังย่อย'}" disabled>
        </div>

        <div class="form-group">
          <label class="form-label">เหตุผลในการเบิก <span style="color:#FF4560;">*</span></label>
          <input type="text" id="req-reason" class="form-input" placeholder="เช่น สต็อกลดลงแตะจุด Reorder Point / เตรียมคลินิกฉีดวัคซีน" required>
        </div>

        <div style="margin-bottom:16px;">
          <label class="form-label" style="display:flex; justify-content:space-between; align-items:center;">
            <span>รายการวัคซีนที่ต้องการเบิก</span>
            <button type="button" class="btn btn-sm btn-outline" onclick="addReqLineItem()">+ เพิ่มวัคซีน</button>
          </label>
          <div id="req-line-items" style="display:flex; flex-direction:column; gap:10px;">
            <div class="req-item-row" style="display:flex; gap:10px; align-items:center;">
              <select class="form-select req-vacc-select" required style="flex:2;">
                ${VACCINES.map(v => `<option value="${v.id}">${v.name} - ${v.full}</option>`).join('')}
              </select>
              <input type="number" class="form-input req-qty-input" min="1" value="10" placeholder="จำนวน" required style="flex:1;">
              <button type="button" class="btn btn-sm btn-danger" onclick="removeReqLineItem(this)">✕</button>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px;">
          <button type="button" class="btn btn-outline" onclick="navigateTo('dashboard')">ยกเลิก</button>
          <button type="submit" class="btn btn-primary">ส่งใบเบิกวัคซีน</button>
        </div>
      </form>
    </div>
  `;
}

function addReqLineItem() {
  const container = document.getElementById('req-line-items');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'req-item-row';
  row.style.cssText = 'display:flex; gap:10px; align-items:center;';
  row.innerHTML = `
    <select class="form-select req-vacc-select" required style="flex:2;">
      ${VACCINES.map(v => `<option value="${v.id}">${v.name} - ${v.full}</option>`).join('')}
    </select>
    <input type="number" class="form-input req-qty-input" min="1" value="10" placeholder="จำนวน" required style="flex:1;">
    <button type="button" class="btn btn-sm btn-danger" onclick="removeReqLineItem(this)">✕</button>
  `;
  container.appendChild(row);
}
function removeReqLineItem(btn) {
  const container = document.getElementById('req-line-items');
  if (container && container.children.length > 1) {
    btn.closest('.req-item-row').remove();
  } else {
    showToast('warning', 'เตือน', 'ต้องมีรายการวัคซีนอย่างน้อย 1 รายการ');
  }
}

function handleCreateRequisition(e) {
  e.preventDefault();
  const reason = document.getElementById('req-reason').value;
  const rows = document.querySelectorAll('.req-item-row');
  const items = [];
  rows.forEach(row => {
    const vaccId = row.querySelector('.req-vacc-select').value;
    const qty = parseInt(row.querySelector('.req-qty-input').value);
    items.push({ vaccine_id: vaccId, qty_requested: qty });
  });

  const reqId = `REQ-00${STATE.requisitions.length + 1}`;
  const newReq = {
    id: reqId,
    created_by: STATE.currentUser.id,
    dept: STATE.currentUser.dept === 'main' ? 'dept1' : STATE.currentUser.dept,
    status: 'pending',
    created_at: new Date().toISOString(),
    reason: reason,
    items: items,
  };

  STATE.requisitions.unshift(newReq);
  addAudit(STATE.currentUser.id, `สร้างใบเบิก ${reqId}`, reason);
  dispatchLineAlert('📝 [NEW REQUISITION] มีใบเบิกใหม่', `${reqId} จาก ${DEPARTMENTS.find(d=>d.id===newReq.dept)?.name}: ${items.map(i=>i.vaccine_id+' '+i.qty_requested).join(', ')}`, 'info');
  showToast('success', 'ส่งใบเบิกสำเร็จ', `สร้างใบเบิก ${reqId} ส่งไปยังคลังหลักเรียบร้อยแล้ว`);
  updateBadges();
  navigateTo('requisition-approve');
}

function renderRequisitionApprovePage(container) {
  const isPharmacist = STATE.currentUser.role === 'pharmacist';

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">✅ รายการใบเบิกวัคซีน (Requisition Management)</h1>
        <p class="page-subtitle">อนุมัติและปฏิเสธคำขอเบิกวัคซีน พร้อมตัดสต็อกคลังหลักอัตโนมัติ</p>
      </div>
    </div>

    <div class="card">
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>รหัสใบเบิก</th>
              <th>หน่วยงานเบิก</th>
              <th>ผู้สร้างคำขอ</th>
              <th>รายการวัคซีนที่เบิก</th>
              <th>วัตถุประสงค์ / เหตุผล</th>
              <th>วันที่สร้าง</th>
              <th>สถานะ</th>
              <th>การดำเนินการ</th>
            </tr>
          </thead>
          <tbody>
            ${STATE.requisitions.map(req => {
              const deptObj = DEPARTMENTS.find(d => d.id === req.dept) || {};
              const userObj = USERS.find(u => u.id === req.created_by) || {};
              const isPending = req.status === 'pending';
              const isApproved = req.status === 'approved';

              return `
                <tr>
                  <td style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary);">${req.id}</td>
                  <td><span class="tag" style="background:${deptObj.color}20; color:${deptObj.color}; font-weight:600;">${deptObj.name||req.dept}</span></td>
                  <td>${userObj.name || req.created_by}</td>
                  <td>
                    <div style="display:flex; flex-direction:column; gap:2px;">
                      ${req.items.map(i => {
                        const vObj = VACCINES.find(v => v.id === i.vaccine_id) || {};
                        return `<span style="font-size:12px;">• <strong>${vObj.name||i.vaccine_id}</strong>: ${i.qty_requested} ${vObj.unit||'dose'}</span>`;
                      }).join('')}
                    </div>
                  </td>
                  <td style="color:var(--text-secondary); font-size:12px;">${req.reason || '-'}</td>
                  <td style="font-size:11px; color:var(--text-muted);">${new Date(req.created_at).toLocaleString('th-TH')}</td>
                  <td>
                    <span class="status-badge ${isApproved ? 'success' : isPending ? 'warning' : 'danger'}">
                      ${isApproved ? '✅ อนุมัติแล้ว' : isPending ? '⏳ รอดำเนินการ' : '❌ ปฏิเสธ'}
                    </span>
                  </td>
                  <td>
                    ${isPending && isPharmacist ? `
                      <div style="display:flex; gap:6px;">
                        <button class="btn btn-sm btn-success" onclick="handleApproveReq('${req.id}')">อนุมัติ</button>
                        <button class="btn btn-sm btn-danger" onclick="openRejectReqModal('${req.id}')">ปฏิเสธ</button>
                      </div>
                    ` : isApproved ? `
                      <span style="font-size:11px; color:var(--text-muted);">อนุมัติโดย: ${USERS.find(u=>u.id===req.approved_by)?.name||req.approved_by}</span>
                    ` : `
                      <span style="font-size:11px; color:#FF4560;">เหตุผล: ${req.reject_reason||'-'}</span>
                    `}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function handleApproveReq(reqId) {
  if (approveRequisition(reqId, STATE.currentUser.id)) {
    updateBadges();
    navigateTo('requisition-approve');
  }
}

function openRejectReqModal(reqId) {
  const html = `
    <div>
      <p style="margin-bottom:12px;">ระบุเหตุผลในการปฏิเสธใบเบิก <strong>${reqId}</strong>:</p>
      <input type="text" id="reject-reason-input" class="form-input mb-md" placeholder="เช่น สต็อกคลังหลักไม่เพียงพอ / ข้อมูลเบิกซ้ำซ้อน">
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button class="btn btn-outline" onclick="closeModal()">ยกเลิก</button>
        <button class="btn btn-danger" onclick="confirmRejectReq('${reqId}')">ยืนยันปฏิเสธใบเบิก</button>
      </div>
    </div>
  `;
  openModal(`❌ ปฏิเสธใบเบิก ${reqId}`, html);
}
function confirmRejectReq(reqId) {
  const reason = document.getElementById('reject-reason-input')?.value || 'ไม่ระบุเหตุผล';
  rejectRequisition(reqId, STATE.currentUser.id, reason);
  closeModal();
  updateBadges();
  navigateTo('requisition-approve');
}

// 6. Dispense & Wastage Logging View
function renderDispensePage(container) {
  const currentDept = STATE.currentUser.dept === 'main' ? 'dept1' : STATE.currentUser.dept;
  const deptLots = getLotsByDept(currentDept).filter(l => l.qty_remaining > 0);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">💉 การจ่ายวัคซีน & บันทึกการสูญเสีย (Dispense & Wastage)</h1>
        <p class="page-subtitle">บันทึกการจ่ายวัคซีนให้ผู้ป่วยโดยอัตโนมัติตามระบบ FEFO หรือบันทึกการสูญเสีย</p>
      </div>
    </div>

    <div class="grid grid-2 gap-md mb-lg">
      <!-- Dispense Form -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">💉 จ่ายวัคซีนให้ผู้ป่วย (FEFO Auto Selection)</h3>
        </div>
        <form onsubmit="handleDispenseSubmit(event)">
          <div class="form-group">
            <label class="form-label">คลังวัคซีนที่ตัดจ่าย</label>
            <select id="dispense-dept" class="form-select" onchange="updateDispenseVaccineOptions(this.value)">
              ${DEPARTMENTS.filter(d=>d.id!=='main').map(d => `
                <option value="${d.id}" ${d.id === currentDept ? 'selected' : ''}>${d.name}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">เลือกประเภทวัคซีน <span style="color:#FF4560;">*</span></label>
            <select id="dispense-vaccine-id" class="form-select" required>
              ${VACCINES.map(v => `<option value="${v.id}">${v.name} - ${v.full}</option>`).join('')}
            </select>
          </div>

          <div class="grid grid-2 gap-md">
            <div class="form-group">
              <label class="form-label">จำนวน (โดส/vial) <span style="color:#FF4560;">*</span></label>
              <input type="number" id="dispense-qty" class="form-input" min="1" value="1" required>
            </div>
            <div class="form-group">
              <label class="form-label">เลข HN ผู้ป่วย <span style="color:#FF4560;">*</span></label>
              <input type="text" id="dispense-hn" class="form-input" placeholder="เช่น HN689100" required>
            </div>
          </div>

          <div style="background:var(--primary-dim); border:1px solid var(--primary-glow); border-radius:var(--radius-md); padding:10px 12px; margin-bottom:16px; font-size:12px; color:var(--text-primary);">
            💡 <strong>FEFO Guarantee:</strong> ระบบจะทำการเลือกและตัดจ่ายจาก Lot ที่จะหมดอายุเร็วที่สุดเป็นอันดับแรกโดยอัตโนมัติ
          </div>

          <button type="submit" class="btn btn-primary" style="width:100%;">บันทึกการจ่ายวัคซีน</button>
        </form>
      </div>

      <!-- Wastage Form -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🗑️ บันทึกการสูญเสียวัคซีน (Wastage / Loss)</h3>
        </div>
        <form onsubmit="handleWastageSubmit(event)">
          <div class="form-group">
            <label class="form-label">คลังวัคซีน</label>
            <select id="wastage-dept" class="form-select">
              ${DEPARTMENTS.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">เลือกประเภทวัคซีน <span style="color:#FF4560;">*</span></label>
            <select id="wastage-vaccine-id" class="form-select" required>
              ${VACCINES.map(v => `<option value="${v.id}">${v.name} - ${v.full}</option>`).join('')}
            </select>
          </div>

          <div class="grid grid-2 gap-md">
            <div class="form-group">
              <label class="form-label">จำนวนสูญเสีย <span style="color:#FF4560;">*</span></label>
              <input type="number" id="wastage-qty" class="form-input" min="1" value="1" required>
            </div>
            <div class="form-group">
              <label class="form-label">สาเหตุการสูญเสีย <span style="color:#FF4560;">*</span></label>
              <select id="wastage-reason" class="form-select" required>
                <option value="ขวดแตก / เสียหาย">ขวดแตก / เสียหายระหว่างเตรียม</option>
                <option value="อุณหภูมิเกิน Cold Chain Failure">อุณหภูมิเกิน Cold Chain Failure</option>
                <option value="หมดอายุ (Expired)">หมดอายุ (Expired)</option>
                <option value="เปิดแล้วใช้ไม่หมด">เปิดขวดแล้วใช้ไม่หมดภายในระยะเวลา</option>
              </select>
            </div>
          </div>

          <button type="submit" class="btn btn-danger" style="width:100%; margin-top:26px;">บันทึกการสูญเสีย</button>
        </form>
      </div>
    </div>

    <!-- Dispense History Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">📜 ประวัติการจ่ายและการสูญเสียล่าสุด</h3>
      </div>
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>รหัสทำรายการ</th>
              <th>ประเภท</th>
              <th>วัคซีน</th>
              <th>จำนวน</th>
              <th>คลังวัคซีน</th>
              <th>ผู้ป่วย / สาเหตุ</th>
              <th>ผู้บันทึก</th>
              <th>เวลา</th>
            </tr>
          </thead>
          <tbody>
            ${STATE.dispenseRecords.slice().reverse().map(rec => {
              const vacc = VACCINES.find(v => v.id === rec.vaccine_id) || {};
              const dept = DEPARTMENTS.find(d => d.id === rec.dept) || {};
              const nurse = USERS.find(u => u.id === rec.nurse) || {};
              const isDispense = rec.type === 'dispense';

              return `
                <tr>
                  <td style="font-family:'JetBrains Mono'; font-weight:700;">${rec.id}</td>
                  <td>
                    <span class="status-badge ${isDispense ? 'success' : 'danger'}">
                      ${isDispense ? '💉 จ่ายวัคซีน' : '🗑️ สูญเสีย'}
                    </span>
                  </td>
                  <td><strong>${vacc.name || rec.vaccine_id}</strong></td>
                  <td style="font-family:'JetBrains Mono'; font-weight:700;">${isDispense ? rec.qty : rec.qty_lost} ${vacc.unit||'dose'}</td>
                  <td>${dept.name || rec.dept}</td>
                  <td>${isDispense ? `HN: ${rec.patient_hn}` : rec.loss_reason}</td>
                  <td>${nurse.name || rec.nurse}</td>
                  <td style="font-size:11px; color:var(--text-muted);">${new Date(rec.time).toLocaleString('th-TH')}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function handleDispenseSubmit(e) {
  e.preventDefault();
  const dept_id = document.getElementById('dispense-dept').value;
  const vaccine_id = document.getElementById('dispense-vaccine-id').value;
  const qty = parseInt(document.getElementById('dispense-qty').value);
  const patient_hn = document.getElementById('dispense-hn').value;

  const res = dispenseVaccine({ vaccine_id, qty, dept_id, patient_hn, nurse_id: STATE.currentUser.id });
  if (res.ok) {
    showToast('success', 'บันทึกจ่ายสำเร็จ', `จ่าย ${vaccine_id} จำนวน ${qty} โดส ให้ HN: ${patient_hn}`);
    navigateTo('dispense');
  } else {
    showToast('danger', 'จ่ายวัคซีนไม่สำเร็จ', res.msg);
  }
}

function handleWastageSubmit(e) {
  e.preventDefault();
  const dept_id = document.getElementById('wastage-dept').value;
  const vaccine_id = document.getElementById('wastage-vaccine-id').value;
  const qty = parseInt(document.getElementById('wastage-qty').value);
  const reason = document.getElementById('wastage-reason').value;

  const rec = {
    id: `L${Date.now()}`, vaccine_id, qty: 0,
    dept: dept_id, nurse: STATE.currentUser.id,
    time: new Date().toISOString(), type: 'loss',
    loss_reason: reason, qty_lost: qty
  };
  STATE.dispenseRecords.push(rec);
  addAudit(STATE.currentUser.id, `บันทึกสูญเสียวัคซีน ${vaccine_id}`, `${qty} โดส — ${reason}`);
  dispatchLineAlert('🗑️ [WASTAGE] บันทึกการสูญเสียวัคซีน', `${vaccine_id} สูญเสีย ${qty} โดส (${DEPARTMENTS.find(d=>d.id===dept_id)?.name}) — สาเหตุ: ${reason}`, 'warning');
  showToast('warning', 'บันทึกการสูญเสียเรียบร้อย', `${vaccine_id} จำนวน ${qty} โดส`);
  navigateTo('dispense');
}

// 7. IoT Cold Chain & Door Monitoring View
function renderTemperaturePage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🌡️ ระบบติดตามอุณหภูมิ IoT Cold Chain (Real-Time Monitoring)</h1>
        <p class="page-subtitle">ตรวจสอบอุณหภูมิตู้เย็นเก็บวัคซีน 2-8°C, เซนเซอร์ประตูเปิดค้าง, และระบบแจ้งเตือนฉุกเฉิน</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-danger" onclick="triggerExcursionTest()">🔥 จำลองอุณหภูมิสูงเกิน (Excursion Test)</button>
      </div>
    </div>

    <!-- Fridge Cards Grid -->
    <div class="grid grid-2 gap-md mb-lg">
      ${FRIDGES.map(f => {
        const currentTemp = getCurrentTemp(f.id);
        const isNormal = currentTemp >= 2 && currentTemp <= 8;
        const deptObj = DEPARTMENTS.find(d => d.id === f.dept) || {};
        return `
          <div class="card" style="border-top: 3px solid ${isNormal ? '#00E396' : '#FF4560'};">
            <div class="card-header">
              <div>
                <h3 class="card-title">${f.name} (${f.name_en})</h3>
                <span class="tag" style="background:${deptObj.color}20; color:${deptObj.color};">${deptObj.name}</span>
              </div>
              <span class="status-badge ${isNormal ? 'success' : 'danger'}">
                ${isNormal ? '🟢 Cold Chain Normal' : '🚨 TEMP ALERT!'}
              </span>
            </div>

            <div style="display:flex; align-items:center; justify-content:space-between; margin: 16px 0;">
              <div>
                <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">อุณหภูมิปัจจุบัน</div>
                <div style="font-family:'JetBrains Mono', monospace; font-size:38px; font-weight:800; color:${isNormal ? '#00E396' : '#FF4560'};">
                  ${currentTemp !== null ? currentTemp.toFixed(1) + '°C' : 'N/A'}
                </div>
                <div style="font-size:11px; color:var(--text-secondary);">ช่วงมาตรฐาน: 2.0°C - 8.0°C</div>
              </div>

              <div style="text-align:right;">
                <div style="font-size:11px; color:var(--text-muted);">สถานะประตู</div>
                <div style="font-size:18px; font-weight:700; margin-top:4px;">
                  ${f.door_open ? '🚪<span style="color:#FFB347;"> เปิดค้างอยู่</span>' : '🔒 <span style="color:#00E396;">ปิดสนิท</span>'}
                </div>
                <button class="btn btn-sm btn-outline" style="margin-top:8px;" onclick="toggleFridgeDoor('${f.id}')">
                  ${f.door_open ? 'ปิดประตู' : 'ลองเปิดประตู'}
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Live Multi-Fridge Temperature Chart -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">📈 กราฟเปรียบเทียบอุณหภูมิตู้เย็น 4 คลัง (Live 20 อ่านล่าสุด)</h3>
      </div>
      <div style="height: 300px; position: relative;">
        <canvas id="live-temperature-chart"></canvas>
      </div>
    </div>
  `;

  initDashboardTempChartCustom('live-temperature-chart');
}

function initDashboardTempChartCustom(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const labels = [];
  for (let i = 20; i >= 0; i--) {
    const d = new Date(Date.now() - i * 10 * 60000);
    labels.push(d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }));
  }

  const datasets = FRIDGES.map((f, idx) => {
    const colors = ['#00D4FF', '#00E396', '#775DD0', '#FFB347'];
    const logs = STATE.tempLogs[f.id] || [];
    const data = logs.slice(-21).map(l => l.temp);
    return {
      label: f.name,
      data: data,
      borderColor: colors[idx % colors.length],
      borderWidth: 2.5,
      tension: 0.3,
      fill: false,
    };
  });

  currentChartInstance = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#8DA4BE', font: { family: 'Inter', size: 12 } } }
      },
      scales: {
        x: { ticks: { color: '#4D6480' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: {
          min: 0, max: 12,
          ticks: { color: '#8DA4BE', font: { family: 'JetBrains Mono' } },
          grid: { color: 'rgba(255,255,255,0.05)' }
        }
      }
    }
  });
}

function toggleFridgeDoor(fridgeId) {
  const fridge = FRIDGES.find(f => f.id === fridgeId);
  if (!fridge) return;

  fridge.door_open = !fridge.door_open;
  if (fridge.door_open) {
    showToast('warning', '🚪 ประตูเปิดอยู่', `${fridge.name}: ประตูตู้เย็นถูกเปิดออกแล้ว`);
    dispatchLineAlert('🚪 [DOOR SENSOR] เปิดประตูตู้เย็น', `${fridge.name} ถูกเปิดประตู`, 'warning');
  } else {
    showToast('success', '🔒 ประตูปิดแล้ว', `${fridge.name}: ปิดประตูเรียบร้อย`);
  }
  if (STATE.currentPage === 'temperature') navigateTo('temperature');
}

function triggerExcursionTest() {
  const targetFridge = FRIDGES[0]; // main fridge
  const logs = STATE.tempLogs[targetFridge.id];
  logs.push({ time: new Date().toISOString(), temp: 9.8 });
  
  const inc = {
    id: `INC-${Date.now()}`,
    type: 'temp_excursion', fridge: targetFridge.id,
    time: new Date().toISOString(),
    msg: `อุณหภูมิ 9.8°C สูงกว่า 8°C (Excursion Test Triggered)`,
    severity: 'danger', resolved: false,
  };
  STATE.incidents.unshift(inc);
  dispatchLineAlert('🌡️ [ALERT CRITICAL] อุณหภูมิสูงเกินกำหนด!', `${targetFridge.name}: อุณหภูมิพุ่งสูงถึง 9.8°C เกินช่วง 2-8°C`, 'danger');
  showToast('danger', '🚨 EXCURSION TEST DETECTED!', `${targetFridge.name}: 9.8°C เกินเกณฑ์มาตรฐาน!`);
  updateBadges();
  if (STATE.currentPage === 'temperature') navigateTo('temperature');
}

// 8. Temperature History View
function renderTemperatureHistoryPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📈 ประวัติบันทึกอุณหภูมิ Cold Chain ย้อนหลัง</h1>
        <p class="page-subtitle">ตรวจสอบ Log อุณหภูมิตู้เย็นย้อนหลังเพื่อการประกันคุณภาพวัคซีน (Quality Assurance)</p>
      </div>
    </div>

    <div class="card mb-md">
      <div style="display:flex; gap:12px; align-items:center;">
        <label class="form-label" style="margin:0;">เลือกตู้เย็น:</label>
        <select id="history-fridge-select" class="form-select" style="max-width:240px;" onchange="updateHistoryTable(this.value)">
          ${FRIDGES.map(f => `<option value="${f.id}">${f.name}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="card">
      <div class="table-wrapper">
        <table class="table" id="temp-history-table">
          <thead>
            <tr>
              <th>เวลาที่บันทึก</th>
              <th>ชื่อตู้เย็น</th>
              <th>อุณหภูมิ (°C)</th>
              <th>สถานะเกณฑ์ 2-8°C</th>
            </tr>
          </thead>
          <tbody>
            ${renderTempHistoryRows('fridge_main')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderTempHistoryRows(fridgeId) {
  const logs = STATE.tempLogs[fridgeId] || [];
  const fridge = FRIDGES.find(f => f.id === fridgeId) || {};
  return logs.slice().reverse().map(l => {
    const isNormal = l.temp >= 2 && l.temp <= 8;
    return `
      <tr>
        <td style="font-family:'JetBrains Mono'; color:var(--text-secondary);">${new Date(l.time).toLocaleString('th-TH')}</td>
        <td>${fridge.name || fridgeId}</td>
        <td style="font-family:'JetBrains Mono'; font-weight:700; color:${isNormal ? '#00E396' : '#FF4560'}; font-size:15px;">
          ${l.temp.toFixed(1)}°C
        </td>
        <td>
          <span class="status-badge ${isNormal ? 'success' : 'danger'}">
            ${isNormal ? '🟢 ปกติ' : '🚨 ผิดปกติ (Excursion)'}
          </span>
        </td>
      </tr>
    `;
  }).join('');
}

function updateHistoryTable(fridgeId) {
  const tbody = document.querySelector('#temp-history-table tbody');
  if (tbody) tbody.innerHTML = renderTempHistoryRows(fridgeId);
}

// 9. Simulated Barcode / QR Scanner View
function renderScannerPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📷 สแกน 2D Barcode / GS1 DataMatrix</h1>
        <p class="page-subtitle">จำลองระบบสแกนบาร์โค้ดวัคซีน ตรวจสอบ Lot Number, FEFO Status และวันหมดอายุอัตโนมัติ</p>
      </div>
    </div>

    <div class="grid grid-2 gap-md">
      <!-- Scanner Simulation Box -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📷 สแกนเนอร์จำลอง (Barcode Scanner Simulator)</h3>
        </div>
        <div style="background:#000; border:2px dashed var(--primary); border-radius:var(--radius-md); height:220px; display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative; overflow:hidden;">
          <div style="position:absolute; top:50%; left:10%; right:10%; height:2px; background:#FF4560; box-shadow: 0 0 10px #FF4560;"></div>
          <div style="font-size:42px; margin-bottom:8px;">📦</div>
          <div style="font-size:12px; color:var(--primary); font-weight:600;">กล้องสแกนพร้อมทำงาน (Scanning Target Active)</div>
        </div>

        <div class="form-group" style="margin-top:16px;">
          <label class="form-label">เลือกตัวอย่าง 2D Barcode (GS1 DataMatrix):</label>
          <select id="scanner-sample-select" class="form-select" onchange="runScannerSimulation(this.value)">
            <option value="">-- เลือกเพื่อจำลองสแกนบาร์โค้ด --</option>
            ${STATE.lots.map(l => {
              const v = VACCINES.find(vc => vc.id === l.vaccine_id) || {};
              return `<option value="${l.lot_number}">[${l.vaccine_id}] Lot: ${l.lot_number} (EXP: ${l.exp_date})</option>`;
            }).join('')}
          </select>
        </div>
      </div>

      <!-- Scan Result Display -->
      <div class="card" id="scan-result-card">
        <div class="card-header">
          <h3 class="card-title">📋 ผลการสแกนถอดรหัสบาร์โค้ด</h3>
        </div>
        <div id="scan-result-content" style="padding: 20px 0; text-align:center; color:var(--text-muted);">
          กรุณาเลือกหรือสแกนบาร์โค้ดวัคซีนด้านซ้าย
        </div>
      </div>
    </div>
  `;
}

function runScannerSimulation(lotNumber) {
  const resultCard = document.getElementById('scan-result-content');
  if (!resultCard || !lotNumber) return;

  const lot = STATE.lots.find(l => l.lot_number === lotNumber);
  if (!lot) {
    resultCard.innerHTML = `<div style="color:#FF4560;">❌ ไม่พบข้อมูล Lot ในระบบ</div>`;
    return;
  }

  const vacc = VACCINES.find(v => v.id === lot.vaccine_id) || {};
  const dept = DEPARTMENTS.find(d => d.id === lot.dept_id) || {};
  const isUrgent = lot.days_left <= 30;

  resultCard.innerHTML = `
    <div style="text-align:left;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <span class="tag" style="background:${dept.color}20; color:${dept.color}; font-size:12px; font-weight:700;">${dept.name}</span>
        <span class="status-badge ${isUrgent ? 'danger' : 'success'}">${isUrgent ? '🔴 ต้องรีบใช้ (FEFO 1st)' : '🟢 ปกติ'}</span>
      </div>

      <h2 style="font-size:20px; font-weight:800; color:var(--primary); margin-bottom:4px;">${vacc.name} - ${vacc.full}</h2>
      <div style="font-family:'JetBrains Mono'; font-size:13px; color:var(--text-secondary); margin-bottom:12px;">Lot Number: ${lot.lot_number}</div>

      <div class="grid grid-2 gap-sm" style="background:var(--bg-elevated); padding:12px; border-radius:var(--radius-md); font-size:12px; margin-bottom:16px;">
        <div><strong>Serial Number:</strong> <span style="font-family:'JetBrains Mono';">${lot.serial}</span></div>
        <div><strong>จำนวนคงเหลือ:</strong> <span style="font-family:'JetBrains Mono'; font-weight:700;">${lot.qty_remaining} ${vacc.unit||'dose'}</span></div>
        <div><strong>วันผลิต:</strong> ${lot.mfg_date}</div>
        <div><strong>วันหมดอายุ:</strong> <span style="color:${isUrgent ? '#FF4560' : 'var(--text-primary)'}; font-weight:700;">${lot.exp_date}</span></div>
        <div><strong>อายุคงเหลือ:</strong> ${lot.days_left} วัน (${lot.pct_life}%)</div>
        <div><strong>Cold Chain:</strong> ${vacc.temp_min}-${vacc.temp_max}°C</div>
      </div>

      <div style="display:flex; gap:8px;">
        <button class="btn btn-primary" style="flex:1;" onclick="navigateTo('dispense')">💉 จ่ายวัคซีน Lot นี้</button>
      </div>
    </div>
  `;
}

function openBarcodeModalForLot(lotNumber) {
  navigateTo('scanner');
  setTimeout(() => {
    const sel = document.getElementById('scanner-sample-select');
    if (sel) {
      sel.value = lotNumber;
      runScannerSimulation(lotNumber);
    }
  }, 100);
}

// 10. AI Predictive Transfer Suggestions View
function renderPredictivePage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🤖 AI ระบบแนะนำการโอนย้ายวัคซีน (Predictive Stock Transfer)</h1>
        <p class="page-subtitle">วิเคราะห์อัตราการใช้วัคซีนและวันหมดอายุ (FEFO Analytics) เพื่อโอนย้ายวัคซีนก่อนหมดอายุ ลดการสูญเสียเป็น 0%</p>
      </div>
    </div>

    <div class="grid grid-1 gap-md">
      ${STATE.transferSuggestions.map(ts => {
        const vacc = VACCINES.find(v => v.id === ts.vaccine_id) || {};
        const fromDept = DEPARTMENTS.find(d => d.id === ts.from_dept) || {};
        const toDept = DEPARTMENTS.find(d => d.id === ts.to_dept) || {};
        const isPending = ts.status === 'pending';

        return `
          <div class="card" style="border-left: 4px solid var(--primary);">
            <div class="card-header">
              <h3 class="card-title">
                🤖 คำแนะนำโอนย้าย: ${vacc.name} (${vacc.full})
              </h3>
              <span class="status-badge ${isPending ? 'warning' : 'success'}">
                ${isPending ? '⏳ รอดำเนินการ' : '✅ โอนย้ายแล้ว'}
              </span>
            </div>

            <div style="display:flex; align-items:center; gap:16px; margin: 12px 0;">
              <div style="flex:1; background:var(--bg-elevated); padding:12px; border-radius:var(--radius-md); text-align:center;">
                <div style="font-size:11px; color:var(--text-muted);">คลังต้นทาง</div>
                <div style="font-weight:700; color:${fromDept.color}">${fromDept.name}</div>
              </div>
              <div style="font-size:24px; color:var(--primary);">➔</div>
              <div style="flex:1; background:var(--bg-elevated); padding:12px; border-radius:var(--radius-md); text-align:center;">
                <div style="font-size:11px; color:var(--text-muted);">คลังปลายทาง</div>
                <div style="font-weight:700; color:${toDept.color}">${toDept.name}</div>
              </div>
              <div style="flex:1; background:var(--primary-dim); border:1px solid var(--primary-glow); padding:12px; border-radius:var(--radius-md); text-align:center;">
                <div style="font-size:11px; color:var(--primary);">จำนวนที่แนะนำ</div>
                <div style="font-family:'JetBrains Mono'; font-weight:800; font-size:20px; color:var(--primary);">${ts.qty_suggest} ${vacc.unit||'dose'}</div>
              </div>
            </div>

            <p style="font-size:13px; color:var(--text-secondary); margin-bottom:16px;">
              💡 <strong>เหตุผลวิเคราะห์จาก AI:</strong> ${ts.reason}
            </p>

            ${isPending ? `
              <div style="display:flex; justify-content:flex-end; gap:8px;">
                <button class="btn btn-primary" onclick="handleApproveTransferSuggestion('${ts.id}')">✅ อนุมัติโอนย้ายตามคำแนะนำ AI</button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function handleApproveTransferSuggestion(tsId) {
  const ts = STATE.transferSuggestions.find(t => t.id === tsId);
  if (!ts) return;
  ts.status = 'approved';

  // Transfer stock logic
  const fromLot = STATE.lots.find(l => l.dept_id === ts.from_dept && l.vaccine_id === ts.vaccine_id && l.qty_remaining >= ts.qty_suggest);
  if (fromLot) {
    fromLot.qty_remaining -= ts.qty_suggest;
    const newLot = { ...fromLot, id: fromLot.id + '-tr', dept_id: ts.to_dept, qty_remaining: ts.qty_suggest };
    STATE.lots.push(newLot);
  }

  addAudit(STATE.currentUser.id, `อนุมัติการโอนย้าย AI (${tsId})`, `${ts.vaccine_id} จำนวน ${ts.qty_suggest} โดส จาก ${ts.from_dept} ➔ ${ts.to_dept}`);
  showToast('success', 'โอนย้ายสำเร็จ', `โอนย้ายวัคซีน ${ts.vaccine_id} เรียบร้อยแล้ว`);
  updateBadges();
  navigateTo('predictive');
}

// 11. LINE Alert Configuration & Console View
function renderLineSettingsPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">💬 ตั้งค่าระบบแจ้งเตือน LINE Notify / Messaging API</h1>
        <p class="page-subtitle">จัดการ Token การส่งการแจ้งเตือนฉุกเฉินเมื่อเกิดกรณีอุณหภูมิเกิน หรือตู้เย็นเปิดค้าง</p>
      </div>
    </div>

    <div class="grid grid-2 gap-md mb-lg">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">⚙️ LINE API Configuration</h3>
        </div>
        <form onsubmit="handleSaveLineSettings(event)">
          <div class="form-group">
            <label class="form-label">LINE Channel Access Token / Notify Token</label>
            <input type="password" id="line-token-input" class="form-input" value="${STATE.lineSettings.token}">
          </div>

          <div class="form-group">
            <label class="form-label">LINE Group ID</label>
            <input type="text" class="form-input" value="${STATE.lineSettings.group_id}" disabled>
          </div>

          <div class="grid grid-2 gap-md">
            <div class="form-group">
              <label class="form-label">เกณฑ์อุณหภูมิต่ำสุด (°C)</label>
              <input type="number" id="line-temp-low" class="form-input" value="${STATE.lineSettings.temp_threshold_low}">
            </div>
            <div class="form-group">
              <label class="form-label">เกณฑ์อุณหภูมิสูงสุด (°C)</label>
              <input type="number" id="line-temp-high" class="form-input" value="${STATE.lineSettings.temp_threshold_high}">
            </div>
          </div>

          <div style="display:flex; gap:10px; margin-top:20px;">
            <button type="button" class="btn btn-outline" onclick="sendTestLineAlert()">🧪 ส่งข้อความทดสอบ</button>
            <button type="submit" class="btn btn-primary" style="flex:1;">บันทึกการตั้งค่า</button>
          </div>
        </form>
      </div>

      <!-- Live LINE Alert Console Log -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📟 Real-Time LINE Alert Output Console</h3>
        </div>
        <div id="line-console-output" style="background:#060A12; font-family:'JetBrains Mono', monospace; font-size:11px; padding:12px; border-radius:var(--radius-md); height:240px; overflow-y:auto; border:1px solid var(--border);">
          <!-- Dynamic output -->
        </div>
      </div>
    </div>
  `;

  refreshLineConsole();
}

function handleSaveLineSettings(e) {
  e.preventDefault();
  STATE.lineSettings.token = document.getElementById('line-token-input').value;
  STATE.lineSettings.temp_threshold_low = parseFloat(document.getElementById('line-temp-low').value);
  STATE.lineSettings.temp_threshold_high = parseFloat(document.getElementById('line-temp-high').value);
  showToast('success', 'บันทึกสำเร็จ', 'อัปเดตการตั้งค่า LINE Notification เรียบร้อยแล้ว');
}

function sendTestLineAlert() {
  dispatchLineAlert('🧪 [TEST ALERT] ทดสอบระบบแจ้งเตือน LINE', 'ระบบส่งข้อความทดสอบจาก VCCM Cold Chain System', 'info');
  showToast('info', 'ส่งข้อความทดสอบแล้ว', 'ตรวจสอบข้อความได้ในแผง LINE Console');
}

// 12. Audit Trail View
function renderAuditPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📜 บันทึกประวัติการทำรายการ (Audit Trail & Activity Logs)</h1>
        <p class="page-subtitle">บันทึกทุกกิจกรรมและคำสั่งในระบบเพื่อความโปร่งใสและการตรวจสอบย้อนหลัง (Traceability)</p>
      </div>
    </div>

    <div class="card">
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>รหัส Log</th>
              <th>เวลาที่ทำรายการ</th>
              <th>ผู้ใช้งาน</th>
              <th>กิจกรรม (Action)</th>
              <th>รายละเอียด</th>
            </tr>
          </thead>
          <tbody>
            ${STATE.auditTrail.map(log => {
              const u = USERS.find(usr => usr.id === log.user) || {};
              return `
                <tr>
                  <td style="font-family:'JetBrains Mono'; font-weight:700;">${log.id}</td>
                  <td style="font-family:'JetBrains Mono'; font-size:11px; color:var(--text-muted);">${new Date(log.time).toLocaleString('th-TH')}</td>
                  <td><strong>${u.name || log.user}</strong></td>
                  <td><span class="tag" style="background:var(--primary-dim); color:var(--primary); font-weight:600;">${log.action}</span></td>
                  <td style="font-size:12px; color:var(--text-secondary);">${log.details || '-'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// 13. Reports View
function renderReportsPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📊 รายงานสรุปและการส่งออกข้อมูล (Analytics & Export)</h1>
        <p class="page-subtitle">รายงานสรุปการรับ-จ่าย-สูญเสียวัคซีนประจำเดือน พร้อมส่งออกไฟล์ CSV</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline" onclick="exportDataCSV()">📥 ส่งออกข้อมูล CSV</button>
        <button class="btn btn-primary" onclick="window.print()">🖨️ พิมพ์รายงาน</button>
      </div>
    </div>

    <div class="card mb-lg">
      <div class="card-header">
        <h3 class="card-title">📈 แนวโน้มการรับ เข้า - จ่าย ออก - สูญเสีย (6 เดือนย้อนหลัง)</h3>
      </div>
      <div style="height: 280px; position: relative;">
        <canvas id="reports-analytics-chart"></canvas>
      </div>
    </div>
  `;

  initReportsChart();
}

function initReportsChart() {
  const ctx = document.getElementById('reports-analytics-chart');
  if (!ctx) return;

  currentChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: MONTHLY_STATS.months,
      datasets: [
        { label: 'รับเข้าคลัง (โดส)', data: MONTHLY_STATS.received, borderColor: '#00D4FF', backgroundColor: 'rgba(0,212,255,0.1)', borderWidth: 2, fill: true },
        { label: 'จ่ายให้ผู้ป่วย (โดส)', data: MONTHLY_STATS.dispensed, borderColor: '#00E396', backgroundColor: 'rgba(0,227,150,0.1)', borderWidth: 2, fill: true },
        { label: 'สูญเสีย/ทิ้ง (โดส)', data: MONTHLY_STATS.wastage, borderColor: '#FF4560', backgroundColor: 'rgba(255,69,96,0.1)', borderWidth: 2, fill: true },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#8DA4BE' } } },
      scales: {
        x: { ticks: { color: '#8DA4BE' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#8DA4BE' }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    }
  });
}

function exportDataCSV() {
  let csvContent = "data:text/csv;charset=utf-8,ID,Vaccine,Lot,Qty,Dept,ExpDate\n";
  STATE.lots.forEach(l => {
    csvContent += `${l.id},${l.vaccine_id},${l.lot_number},${l.qty_remaining},${l.dept_id},${l.exp_date}\n`;
  });
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `VCCM_Inventory_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('success', 'ส่งออกข้อมูลสำเร็จ', 'ดาวน์โหลดไฟล์ CSV เรียบร้อยแล้ว');
}

// ── Modal Helpers ──
function openModal(title, bodyHtml) {
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  const container = document.getElementById('modal-container');

  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.innerHTML = bodyHtml;
  if (container) container.style.display = 'flex';
}

function closeModal() {
  const container = document.getElementById('modal-container');
  if (container) container.style.display = 'none';
}
