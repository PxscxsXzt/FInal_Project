import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { VACCINES } from '../data/mockData';

export default function MainInventoryPage({ setCurrentPage }) {
  const { getLotsByDept } = useVccm();
  const [search, setSearch] = useState('');
  const [vaccFilter, setVaccFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  let mainLots = getLotsByDept('main');

  if (search) {
    const q = search.toLowerCase();
    mainLots = mainLots.filter(l => 
      l.vaccine_id.toLowerCase().includes(q) ||
      l.lot_number.toLowerCase().includes(q) ||
      l.serial.toLowerCase().includes(q)
    );
  }

  if (vaccFilter) {
    mainLots = mainLots.filter(l => l.vaccine_id === vaccFilter);
  }

  if (statusFilter === 'critical') {
    mainLots = mainLots.filter(l => l.days_left <= 30);
  } else if (statusFilter === 'warning') {
    mainLots = mainLots.filter(l => l.days_left <= 90);
  } else if (statusFilter === 'normal') {
    mainLots = mainLots.filter(l => l.days_left > 90);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">🏦 คลังวัคซีนหลัก (Main Depot Inventory)</h1>
          <p className="page-subtitle">รายการ Lot วัคซีนทั้งหมดในคลังหลัก จัดเรียงตามหลัก FEFO (First-Expired, First-Out)</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setCurrentPage('receive')}>📦 รับวัคซีนเข้าคลังหลัก</button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card mb-md">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            className="form-input" 
            style={{ maxWidth: '280px' }} 
            placeholder="🔍 ค้นหาวัคซีน, Lot Number, Serial..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select 
            className="form-select" 
            style={{ maxWidth: '200px' }}
            value={vaccFilter}
            onChange={(e) => setVaccFilter(e.target.value)}
          >
            <option value="">วัคซีนทั้งหมด</option>
            {VACCINES.map(v => <option key={v.id} value={v.id}>{v.name} - {v.full}</option>)}
          </select>
          <select 
            className="form-select" 
            style={{ maxWidth: '200px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">ทุกสถานะวันหมดอายุ</option>
            <option value="critical">หมดอายุภายใน 30 วัน (วิกฤต)</option>
            <option value="warning">หมดอายุภายใน 90 วัน (เตือน)</option>
            <option value="normal">ปกติ (&gt; 90 วัน)</option>
          </select>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="card">
        <div className="table-wrapper">
          <table className="vaccine-table">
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
              </tr>
            </thead>
            <tbody>
              {mainLots.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    ไม่พบรายการวัคซีนในคลังหลัก
                  </td>
                </tr>
              ) : (
                mainLots.map(lot => {
                  const vacc = VACCINES.find(v => v.id === lot.vaccine_id) || {};
                  const pct = lot.pct_life;
                  const barColor = pct < 20 ? '#FF4560' : pct < 40 ? '#FFB347' : '#00E396';
                  const isUrgent = lot.days_left <= 30;
                  const isWarn = lot.days_left <= 90;

                  return (
                    <tr key={lot.id}>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--primary)' }}>{lot.vaccine_id}</td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{vacc.full || lot.vaccine_id}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{vacc.temp_min}-{vacc.temp_max}°C Cold Chain</div>
                      </td>
                      <td>
                        <span className="lot-badge">{lot.lot_number}</span>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>SN: {lot.serial}</div>
                      </td>
                      <td>{lot.mfg_date}</td>
                      <td style={{ fontWeight: '600' }}>{lot.exp_date}</td>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', fontSize: '15px' }}>
                        {lot.qty_remaining} <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{vacc.unit || 'dose'}</span>
                      </td>
                      <td style={{ minWidth: '140px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '2px' }}>
                          <span>{pct}%</span>
                          <span>{lot.days_left} วัน</span>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: 'var(--bg-elevated)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: barColor, transition: 'width 0.3s' }}></div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${isUrgent ? 'danger' : isWarn ? 'warning' : 'success'}`}>
                          {isUrgent ? '🔴 FEFO 1st' : isWarn ? '🟡 FEFO Warning' : '🟢 ปกติ'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
