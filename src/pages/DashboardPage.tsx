import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, VACCINES, MONTHLY_STATS } from '../data/mockData';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function DashboardPage({ setCurrentPage }) {
  const {
    lots, tempLogs, fridges, incidents, requisitions,
    getExpiringLots, getLotsByDept, approveRequisition,
    rejectRequisition, toggleFridgeDoor
  } = useVccm();
  const { currentUser } = useAuth();

  // Modal Detail State
  const [activeModal, setActiveModal] = useState(null); // 'totalStock' | 'expiring' | 'incidents' | 'pendingReqs' | 'fridgeDetail'
  const [selectedFridge, setSelectedFridge] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingReqId, setRejectingReqId] = useState(null);

  const expiringLots = getExpiringLots(90);
  const activeIncidents = incidents.filter(i => !i.resolved);
  const pendingReqs = requisitions.filter(r => r.status === 'pending');
  const totalStockCount = lots.reduce((acc, l) => acc + l.qty_remaining, 0);

  // 1. Real-time IoT Temperature Line Chart Data
  const timeLabels = Array.from({ length: 15 }, (_, i) => {
    const d = new Date(Date.now() - (14 - i) * 10 * 60000);
    return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  });

  const tempLineColors = ['#00D4FF', '#00E396', '#775DD0', '#FFB347'];

  const iotChartData = {
    labels: timeLabels,
    datasets: fridges.map((f, idx) => {
      const logs = tempLogs[f.id] || [];
      const dataPoints = logs.slice(-15).map(l => l.temp);
      return {
        label: f.name,
        data: dataPoints,
        borderColor: tempLineColors[idx % tempLineColors.length],
        backgroundColor: `${tempLineColors[idx % tempLineColors.length]}15`,
        borderWidth: 2.5,
        tension: 0.35,
        pointRadius: 3,
        pointHoverRadius: 6,
        fill: false,
      };
    })
  };

  const iotChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#8DA4BE',
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
          padding: 16,
        }
      }
    },
    scales: {
      x: { ticks: { color: '#4D6480', font: { family: 'Inter', size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
      y: {
        min: 0, max: 12,
        ticks: { color: '#8DA4BE', font: { family: 'JetBrains Mono', size: 11 } },
        grid: { color: 'rgba(255,255,255,0.06)' },
        title: { display: true, text: 'อุณหภูมิ (°C)', color: '#4D6480', font: { size: 11 } }
      }
    }
  };

  // 2. Monthly Trend Line Chart Data
  const monthlyTrendData = {
    labels: MONTHLY_STATS.months,
    datasets: [
      {
        label: 'รับเข้าคลัง (โดส)',
        data: MONTHLY_STATS.received,
        borderColor: '#00D4FF',
        backgroundColor: 'rgba(0, 212, 255, 0.08)',
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'จ่ายให้ผู้ป่วย (โดส)',
        data: MONTHLY_STATS.dispensed,
        borderColor: '#00E396',
        backgroundColor: 'rgba(0, 227, 150, 0.08)',
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'สูญเสีย/ทิ้ง (โดส)',
        data: MONTHLY_STATS.wastage,
        borderColor: '#FF4560',
        backgroundColor: 'rgba(255, 69, 96, 0.08)',
        borderWidth: 2,
        tension: 0.4,
        borderDash: [4, 4],
        fill: false,
      }
    ]
  };

  const monthlyTrendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: '#8DA4BE', font: { family: 'Inter', size: 11 } } }
    },
    scales: {
      x: { ticks: { color: '#8DA4BE' }, grid: { color: 'rgba(255,255,255,0.03)' } },
      y: { ticks: { color: '#8DA4BE', font: { family: 'JetBrains Mono' } }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '20px' }}>
        <div>
          <h1 className="page-title">แดชบอร์ดหลัก (Dashboard)</h1>
          <p className="page-subtitle">ภาพรวมสต็อกวัคซีน อุณหภูมิตู้เย็น Cold Chain และการแจ้งเตือนแบบเรียลไทม์</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setCurrentPage('dispense')}>💉 จ่ายวัคซีน FEFO</button>
          <button className="btn btn-outline" onClick={() => setCurrentPage('receive')}>📦 รับวัคซีนเข้าคลัง</button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-4 gap-md mb-lg">
        {/* Card 1: Total Stock */}
        <div
          className="stat-card"
          style={{ '--accent-color': '#00D4FF', cursor: 'pointer' } as React.CSSProperties}
          onClick={() => setActiveModal('totalStock')}
          title="คลิกเพื่อดูรายละเอียดสต็อกแยกรายคลัง"
        >
          <div className="stat-label">สต็อกวัคซีนคงคลังทั้งหมด</div>
          <div className="stat-value" style={{ color: '#00D4FF' }}>
            {totalStockCount.toLocaleString()} <span style={{ fontSize: '15px', color: '#00D4FF', fontWeight: 600 }}>โดส</span>
          </div>
          <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>
            6 ชนิดวัคซีน ใน {DEPARTMENTS.length} คลัง
          </div>
          <span className="stat-icon"></span>
        </div>

        {/* Card 2: Expiring */}
        <div
          className="stat-card"
          style={{ '--accent-color': '#FFB347', cursor: 'pointer' } as React.CSSProperties}
          onClick={() => setActiveModal('expiring')}
          title="คลิกเพื่อดูรายการ Lot ที่ใกล้หมดอายุทั้งหมด"
        >
          <div className="stat-label">วัคซีนใกล้หมดอายุ (≤90 วัน)</div>
          <div className="stat-value" style={{ color: '#FFB347' }}>
            {expiringLots.reduce((acc, l) => acc + l.qty_remaining, 0).toLocaleString()} <span style={{ fontSize: '15px', color: '#FFB347', fontWeight: 600 }}>โดส</span>
          </div>
          <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>
            {expiringLots.length ? `Lot: ${expiringLots.map(l => l.lot_number).slice(0, 2).join(', ')}` : 'ไม่มีวัคซีนใกล้หมดอายุ'}
          </div>
          <span className="stat-icon">⏳</span>
        </div>

        {/* Card 3: Pending Requisitions */}
        <div
          className="stat-card"
          style={{ '--accent-color': '#E8F4FD', cursor: 'pointer' } as React.CSSProperties}
          onClick={() => setActiveModal('pendingReqs')}
          title="คลิกเพื่อดูใบเบิกค้างอนุมัติ"
        >
          <div className="stat-label">ใบเบิกรอดำเนินการ</div>
          <div className="stat-value" style={{ color: '#E8F4FD' }}>
            {pendingReqs.length} <span style={{ fontSize: '15px', fontWeight: 600 }}>ฉบับ</span>
          </div>
          <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>
            OPD (2) • IPD (1)
          </div>
          <span className="stat-icon">📝</span>
        </div>

        {/* Card 4: IoT Cold Chain Status */}
        <div
          className="stat-card"
          style={{ '--accent-color': activeIncidents.length ? '#FF4560' : '#00E396', cursor: 'pointer' } as React.CSSProperties}
          onClick={() => setActiveModal('incidents')}
          title="คลิกเพื่อดูประวัติการแจ้งเตือนอุณหภูมิ"
        >
          <div className="stat-label">สถานะ IoT Cold Chain</div>
          <div className="stat-value" style={{ color: activeIncidents.length ? '#FF4560' : '#00E396' }}>
            {activeIncidents.length ? `${activeIncidents.length} ผิดปกติ` : 'ปกติทุกตู้ (4°C)'}
          </div>
          <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>
            {fridges.length} ตู้เย็นเชื่อมต่อออนไลน์
          </div>
          <span className="stat-icon">🌡️</span>
        </div>
      </div>

      {/* Middle Section: Real-time Line Chart + Fridge List */}
      <div className="grid gap-md mb-lg" style={{ gridTemplateColumns: '1.8fr 1.2fr' }}>
        {/* Real-time Temperature Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">อุณหภูมิแบบ Real-Time จากตู้เย็น 3 ตู้ (ช่วงปลอดภัย 2°C - 8°C)</h3>
            <button className="btn btn-sm btn-outline" onClick={() => setCurrentPage('temperature')}>รายละเอียด →</button>
          </div>
          <div style={{ marginBottom: '10px', fontSize: '12px', color: 'var(--primary)' }}>
            {fridges.map(f => {
              const logs = tempLogs[f.id] || [];
              const lastTemp = logs.length ? logs[logs.length - 1].temp : '4.0';
              return `${f.name}: ${lastTemp}°C`;
            }).join('  |  ')} (อัปเดตล่าสุด: เมื่อสักครู่)
          </div>
          <div style={{ height: '240px', position: 'relative' }}>
            <Line data={iotChartData} options={iotChartOptions} />
          </div>
        </div>

        {/* Fridge Status List */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">สถานะตู้เย็น Cold Chain</h3>
            <button className="btn btn-sm btn-outline" onClick={() => setCurrentPage('temperature')}>ดูทั้งหมด →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {fridges.map(f => {
              const logs = tempLogs[f.id] || [];
              const currentTemp = logs.length ? logs[logs.length - 1].temp : 4.0;
              const isNormal = currentTemp >= 2 && currentTemp <= 8;

              return (
                <div
                  key={f.id}
                  style={{
                    background: 'var(--bg-base)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    border: '1px solid var(--border)'
                  }}
                  onClick={() => { setSelectedFridge(f); setActiveModal('fridgeDetail'); }}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '3px' }}>
                      {f.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      อุณหภูมิ: <span style={{ fontFamily: 'JetBrains Mono', color: isNormal ? '#00E396' : '#FF4560' }}>{currentTemp}°C</span> • ประตู: {f.door_open ? 'เปิดค้าง' : 'ปิดสนิท'}
                    </div>
                  </div>
                  <div>
                    <span className={`status-badge ${isNormal ? 'success' : 'danger'}`}>
                      {isNormal ? '🟢 ปกติ' : '🚨 ผิดปกติ'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: Pending Requisitions Table */}
      <div className="card mb-lg">
        <div className="card-header">
          <h3 className="card-title">ใบเบิกวัคซีนรอดำเนินการล่าสุด</h3>
          <button className="btn btn-sm btn-outline" onClick={() => setCurrentPage('requisition-approve')}>ดูใบเบิกทั้งหมด →</button>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>รหัสใบเบิก</th>
                <th>หน่วยงานที่ขอเบิก</th>
                <th>วัคซีนที่ต้องการ</th>
                <th>จำนวน (โดส)</th>
                <th>สถานะ</th>
                <th>การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {pendingReqs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    ไม่มีใบเบิกค้างอนุมัติ
                  </td>
                </tr>
              ) : (
                pendingReqs.slice(0, 5).map(r => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: 600 }}>{r.id}</td>
                    <td>{r.to_dept || 'OPD'}</td>
                    <td>{r.vaccine_id}</td>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: 600 }}>{r.qty_requested} โดส</td>
                    <td><span className="status-badge warning">รอดำเนินการ</span></td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => approveRequisition(r.id, currentUser.id)}
                      >
                        อนุมัติ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================
          INTERACTIVE CARD DETAIL MODALS
          ============================================================ */}

      {/* 1. Total Stock Breakdown Modal */}
      {activeModal === 'totalStock' && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '750px' }}>
            <div className="modal-header">
              <h3 className="modal-title">รายละเอียดวัคซีนคงคลังรวมแยกตามหน่วยงาน</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="grid grid-2 gap-md mb-md">
                {DEPARTMENTS.map(dept => {
                  const deptLots = getLotsByDept(dept.id);
                  const totalDeptQty = deptLots.reduce((a, b) => a + b.qty_remaining, 0);
                  return (
                    <div key={dept.id} style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', borderLeft: `3px solid ${dept.color}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '700' }}>{dept.icon} {dept.name}</span>
                        <span style={{ fontFamily: 'JetBrains Mono', fontWeight: '800', color: dept.color }}>
                          {totalDeptQty.toLocaleString()} โดส
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {deptLots.length} รายการ Lot
                      </div>
                    </div>
                  );
                })}
              </div>

              <h4 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>สรุปปริมาณแยกตามประเภทวัคซีน:</h4>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ชื่อวัคซีน</th>
                      <th>ชื่อเต็ม</th>
                      <th>อุณหภูมิ Cold Chain</th>
                      <th>จำนวนคงเหลือรวม</th>
                    </tr>
                  </thead>
                  <tbody>
                    {VACCINES.map(v => {
                      const totalVaccQty = lots.filter(l => l.vaccine_id === v.id).reduce((a, b) => a + b.qty_remaining, 0);
                      return (
                        <tr key={v.id}>
                          <td><strong>{v.name}</strong></td>
                          <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{v.full}</td>
                          <td style={{ fontSize: '11px' }}>{v.temp_min}-{v.temp_max}°C</td>
                          <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--primary)' }}>
                            {totalVaccQty} {v.unit}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button className="btn btn-outline" onClick={() => setActiveModal(null)}>ปิดหน้าต่าง</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Expiring Lots FEFO Warning Modal */}
      {activeModal === 'expiring' && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h3 className="modal-title">รายการวัคซีนใกล้หมดอายุทั้งหมด ({expiringLots.length} Lot)</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="table-wrapper mb-md">
                <table className="table">
                  <thead>
                    <tr>
                      <th>วัคซีน / Lot</th>
                      <th>คลังวัคซีน</th>
                      <th>จำนวนคงเหลือ</th>
                      <th>วันผลิต / วันหมดอายุ</th>
                      <th>คงเหลือ (วัน)</th>
                      <th>สถานะ FEFO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expiringLots.map(lot => {
                      const vacc = VACCINES.find(v => v.id === lot.vaccine_id) || ({} as any);
                      const dept = DEPARTMENTS.find(d => d.id === lot.dept_id) || ({} as any);
                      const isUrgent = lot.days_left <= 30;

                      return (
                        <tr key={lot.id}>
                          <td>
                            <strong>{vacc.name}</strong>
                            <div className="lot-badge">{lot.lot_number}</div>
                          </td>
                          <td><span className="tag" style={{ background: `${dept.color}20`, color: dept.color }}>{dept.name}</span></td>
                          <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{lot.qty_remaining} {vacc.unit}</td>
                          <td style={{ fontSize: '11px' }}>MFG: {lot.mfg_date}<br />EXP: <strong>{lot.exp_date}</strong></td>
                          <td>
                            <span className={`status-badge ${isUrgent ? 'danger' : 'warning'}`}>
                              {lot.days_left} วัน
                            </span>
                          </td>
                          <td>
                            {isUrgent ? '🔴 FEFO 1st' : '🟡 FEFO Warning'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button className="btn btn-primary" onClick={() => { setActiveModal(null); setCurrentPage('dispense'); }}>
                  💉 ไปที่หน้าจ่ายวัคซีน FEFO
                </button>
                <button className="btn btn-outline" onClick={() => setActiveModal(null)}>ปิดหน้าต่าง</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Temperature Incidents Modal */}
      {activeModal === 'incidents' && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h3 className="modal-title">รายงานบันทึกเหตุการณ์อุณหภูมิผิดปกติ (Incidents)</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} className="mb-md">
                {incidents.map(inc => {
                  const fridge = fridges.find(f => f.id === inc.fridge) || {};
                  return (
                    <div key={inc.id} style={{ background: 'var(--bg-elevated)', borderLeft: `3px solid ${inc.severity === 'danger' ? '#FF4560' : '#FFB347'}`, padding: '12px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '700', color: inc.severity === 'danger' ? '#FF4560' : '#FFB347' }}>
                          {fridge.name || inc.fridge}
                        </span>
                        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--text-muted)' }}>
                          {new Date(inc.time).toLocaleString('th-TH')}
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', marginTop: '4px' }}>{inc.msg}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button className="btn btn-primary" onClick={() => { setActiveModal(null); setCurrentPage('temperature'); }}>
                  🌡️ ไปที่หน้าติดตามอุณหภูมิ IoT
                </button>
                <button className="btn btn-outline" onClick={() => setActiveModal(null)}>ปิดหน้าต่าง</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Pending Requisitions Modal */}
      {activeModal === 'pendingReqs' && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '750px' }}>
            <div className="modal-header">
              <h3 className="modal-title">รายการใบเบิกค้างอนุมัติ ({pendingReqs.length} รายการ)</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {pendingReqs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>ไม่มีใบเบิกค้างอนุมัติ</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} className="mb-md">
                  {pendingReqs.map(req => {
                    const deptObj = DEPARTMENTS.find(d => d.id === req.dept) || ({} as any);
                    return (
                      <div key={req.id} style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--primary)' }}>{req.id}</span>
                          <span className="tag" style={{ background: `${deptObj.color}20`, color: deptObj.color }}>{deptObj.name}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                          <strong>วัตถุประสงค์:</strong> {req.reason}
                        </div>
                        <div style={{ fontSize: '12px', marginBottom: '12px' }}>
                          <strong>รายการเบิก:</strong> {req.items.map(i => `${i.vaccine_id} ${i.qty_requested} โดส`).join(', ')}
                        </div>

                        {currentUser.role === 'pharmacist' && (
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button className="btn btn-sm btn-success" onClick={() => { approveRequisition(req.id, currentUser.id); setActiveModal(null); }}>
                              อนุมัติใบเบิก
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => setRejectingReqId(req.id)}>
                              ปฏิเสธ
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setActiveModal(null)}>ปิดหน้าต่าง</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Specific Fridge Detail Modal */}
      {activeModal === 'fridgeDetail' && selectedFridge && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h3 className="modal-title">รายละเอียด {selectedFridge.name} ({selectedFridge.name_en})</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {(() => {
                const logs = tempLogs[selectedFridge.id] || [];
                const currentTemp = logs.length ? logs[logs.length - 1].temp : null;
                const isNormal = currentTemp !== null && currentTemp >= 2 && currentTemp <= 8;
                const deptObj = DEPARTMENTS.find(d => d.id === selectedFridge.dept) || ({} as any);

                return (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>หน่วยงาน: {deptObj.name}</div>
                        <div style={{ fontFamily: 'JetBrains Mono', fontSize: '36px', fontWeight: '800', color: isNormal ? '#00E396' : '#FF4560' }}>
                          {currentTemp !== null ? `${currentTemp}°C` : 'N/A'}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>เกณฑ์ความเย็นมาตรฐาน: 2.0°C - 8.0°C</div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '12px', fontWeight: '700', marginBottom: '8px' }}>
                          {selectedFridge.door_open ? '🚪 ประตูเปิดค้างอยู่' : '🔒 ประตูปิดสนิท'}
                        </div>
                        <button className="btn btn-sm btn-outline" onClick={() => toggleFridgeDoor(selectedFridge.id)}>
                          {selectedFridge.door_open ? 'ปิดประตูตู้เย็น' : 'ลองเปิดประตู'}
                        </button>
                      </div>
                    </div>

                    <h4 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>ประวัติอุณหภูมิ 10 ครั้งล่าสุด:</h4>
                    <div className="table-wrapper mb-md">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>เวลา</th>
                            <th>อุณหภูมิ (°C)</th>
                            <th>สถานะ</th>
                          </tr>
                        </thead>
                        <tbody>
                          {logs.slice(-10).reverse().map((l, idx) => {
                            const ok = l.temp >= 2 && l.temp <= 8;
                            return (
                              <tr key={idx}>
                                <td style={{ fontFamily: 'JetBrains Mono', fontSize: '11px' }}>{new Date(l.time).toLocaleTimeString('th-TH')}</td>
                                <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: ok ? '#00E396' : '#FF4560' }}>{l.temp}°C</td>
                                <td><span className={`status-badge ${ok ? 'success' : 'danger'}`}>{ok ? '🟢 ปกติ' : '🚨 เกินเกณฑ์'}</span></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <button className="btn btn-primary" onClick={() => { setActiveModal(null); setCurrentPage('temperature-history'); }}>
                        ประวัติอุณหภูมิย้อนหลังทั้งหมด
                      </button>
                      <button className="btn btn-outline" onClick={() => setActiveModal(null)}>ปิดหน้าต่าง</button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Sub-modal */}
      {rejectingReqId && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">❌ ปฏิเสธใบเบิก {rejectingReqId}</h3>
              <button className="modal-close" onClick={() => setRejectingReqId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '12px' }}>ระบุเหตุผลในการปฏิเสธใบเบิก <strong>{rejectingReqId}</strong>:</p>
              <input
                type="text"
                className="form-input mb-md"
                placeholder="เช่น สต็อกคลังหลักไม่เพียงพอ"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button className="btn btn-outline" onClick={() => setRejectingReqId(null)}>ยกเลิก</button>
                <button className="btn btn-danger" onClick={() => { rejectRequisition(rejectingReqId, currentUser.id, rejectReason); setRejectingReqId(null); setActiveModal(null); }}>
                  ยืนยันปฏิเสธใบเบิก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
