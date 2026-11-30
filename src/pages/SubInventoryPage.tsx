import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { DEPARTMENTS, VACCINES, REORDER_POINTS } from '../data/mockData';

export default function SubInventoryPage({ setCurrentPage }) {
  const { getLotsByDept } = useVccm();
  const subDepts = DEPARTMENTS.filter(d => d.id !== 'main');

  const [deptFilter, setDeptFilter] = useState('');
  const [vaccFilter, setVaccFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedVaccineDetail, setSelectedVaccineDetail] = useState(null);

  let filteredDepts = subDepts;
  if (deptFilter) {
    filteredDepts = filteredDepts.filter(d => d.id === deptFilter);
  }

  // หากมีการเลือกดูรายละเอียด ให้แสดงหน้าจอย่อย (Full Page View)
  if (selectedVaccineDetail) {
    const { vaccine, lots, deptName } = selectedVaccineDetail;
    const totalQty = lots.reduce((acc, l) => acc + (l.qty_remaining || 0), 0);

    return (
      <div>
        <div className="page-header" style={{ marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => setSelectedVaccineDetail(null)}
                style={{ padding: '4px 10px' }}
              >
                ← ย้อนกลับ
              </button>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>คลังวัคซีนย่อย / {deptName}</span>
            </div>
            <h1 className="page-title">รายละเอียดวัคซีน: {vaccine.name}</h1>
            <p className="page-subtitle">
              <strong>ชื่อเต็ม:</strong> {vaccine.full} • <strong>คลัง:</strong> {deptName}
            </p>
          </div>
        </div>

        {/* Summary Info Cards */}
        <div className="grid grid-3 gap-md mb-lg">
          <div className="stat-card" style={{ '--accent-color': 'var(--primary)' } as React.CSSProperties}>
            <div className="stat-label">ยอดคงเหลือรวมในคลังนี้</div>
            <div className="stat-value" style={{ color: 'var(--primary)' }}>
              {totalQty.toLocaleString()} <span style={{ fontSize: '15px' }}>{vaccine.unit || 'โดส'}</span>
            </div>
            <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>พร้อมใช้งาน</div>
          </div>

          <div className="stat-card" style={{ '--accent-color': 'var(--warning)' } as React.CSSProperties}>
            <div className="stat-label">จำนวนวัคซีนทั้งหมด</div>
            <div className="stat-value" style={{ color: lots.length ? 'var(--text-primary)' : 'var(--danger)' }}>
              {lots.length} <span style={{ fontSize: '15px' }}>Lot</span>
            </div>
            <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>
              {lots.length ? 'จัดเก็บตามเกณฑ์ FEFO' : 'ไม่มีของในสต็อก'}
            </div>
          </div>

          <div className="stat-card" style={{ '--accent-color': 'var(--success)' } as React.CSSProperties}>
            <div className="stat-label">เงื่อนไขอุณหภูมิการจัดเก็บ</div>
            <div className="stat-value" style={{ color: 'var(--success)', fontSize: '22px' }}>
              2°C - 8°C
            </div>
            <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>Cold Chain Monitoring</div>
          </div>
        </div>

        {/* Lot Table Card */}
        <div className="card mb-lg">
          <div className="card-header">
            <h3 className="card-title">รายการวัคซีนทั้งหมด ({lots.length} รายการ)</h3>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>รหัสวัคซีน</th>
                  <th>ชื่อวัคซีน</th>
                  <th>Lot Number / Serial</th>
                  <th>วันผลิต (MFG)</th>
                  <th>วันหมดอายุ (EXP)</th>
                  <th>คงเหลือ</th>
                  <th>อายุคงเหลือ (% Life)</th>
                  <th>สถานะ FEFO</th>
                </tr>
              </thead>
              <tbody>
                {lots.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      ไม่พบวัคซีนในคลังนี้
                    </td>
                  </tr>
                ) : (
                  lots.map(l => {
                    const isUrgent = l.days_left <= 30;
                    const isWarn = l.days_left <= 90;
                    const pct = l.pct_life || 0;
                    const barColor = pct < 20 ? '#FF4560' : pct < 40 ? '#FFB347' : '#00E396';

                    return (
                      <tr key={l.id}>
                        <td>
                          <span style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--primary)' }}>
                            {vaccine.id || vaccine.name}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{vaccine.full || vaccine.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>2-8°C Cold Chain</div>
                        </td>
                        <td>
                          <span className="lot-badge">
                            {l.lot_number}
                          </span>
                          <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', marginTop: '2px' }}>
                            SN: {l.serial || 'SN3PBH05'}
                          </div>
                        </td>
                        <td style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-secondary)' }}>{l.mfg_date || '2025-01-10'}</td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--text-primary)' }}>{l.exp_date}</td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', fontSize: '15px', color: 'var(--primary)' }}>
                          {l.qty_remaining} <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 'normal' }}>{vaccine.unit || 'vial'}</span>
                        </td>
                        <td style={{ minWidth: '130px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                            <span>{pct}%</span>
                            <span>{l.days_left} วัน</span>
                          </div>
                          <div style={{ width: '100%', height: '6px', background: 'var(--bg-base)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${Math.max(pct, 0)}%`, height: '100%', background: barColor }}></div>
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${isUrgent ? 'danger' : isWarn ? 'warning' : 'success'}`}>
                            {isUrgent ? '🔴 FEFO 1st' : isWarn ? '🟡 ใกล้หมดอายุ' : '🟢 ปกติ'}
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">คลังวัคซีนย่อย (Sub-Depot Inventories)</h1>
          <p className="page-subtitle">แสดงรายการวัคซีนและระดับจุดสั่งเบิก </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setCurrentPage('requisition-create')}>สร้างใบเบิกวัคซีน</button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card mb-md">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ maxWidth: '220px' }}
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="">ทุกคลังย่อย (All Sub-Depots)</option>
            {subDepts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select
            className="form-select"
            style={{ maxWidth: '220px' }}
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
            <option value="">ทุกสถานะสต็อก</option>
            <option value="low">⚠️ ต่ำกว่า Reorder Point</option>
            <option value="ok">🟢 เพียงพอ</option>
          </select>
        </div>
      </div>

      {filteredDepts.map(dept => {
        const lots = getLotsByDept(dept.id);

        // Group lots by vaccine_id
        const summary = {};
        lots.forEach(l => {
          if (!summary[l.vaccine_id]) summary[l.vaccine_id] = { qty: 0, lots: [] };
          summary[l.vaccine_id].qty += l.qty_remaining;
          summary[l.vaccine_id].lots.push(l);
        });

        return (
          <div key={dept.id} className="card mb-lg" style={{ borderTop: `3px solid ${dept.color}` }}>
            <div className="card-header">
              <h3 className="card-title">
                <span style={{ fontSize: '20px' }}>{dept.icon}</span> {dept.name} ({dept.name_en})
              </h3>
              <span className="tag" style={{ background: `${dept.color}20`, color: dept.color, fontWeight: '700' }}>
                {lots.length} รายการวัคซีน
              </span>
            </div>

            <div className="table-wrapper">
              <table className="vaccine-table">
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
                  {(() => {
                    const rows = Object.keys(REORDER_POINTS).map(vaccId => {
                      if (vaccFilter && vaccId !== vaccFilter) return null;
                      const vObj = VACCINES.find(v => v.id === vaccId) || {};
                      const data = summary[vaccId] || { qty: 0, lots: [] };
                      const rp = REORDER_POINTS[vaccId] || 10;
                      const isLow = data.qty <= rp;

                      if (data.qty === 0 && !isLow) return null;
                      if (statusFilter === 'low' && !isLow) return null;
                      if (statusFilter === 'ok' && isLow) return null;

                      return { vaccId, vObj, data, rp, isLow };
                    }).filter(Boolean);

                    if (rows.length === 0) {
                      return (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                            ไม่มีข้อมูลที่ตรงกับเงื่อนไขการกรอง
                          </td>
                        </tr>
                      );
                    }

                    return rows.map(({ vaccId, vObj, data, rp, isLow }) => (
                      <tr key={vaccId} style={{ background: isLow ? 'rgba(255,179,71,0.05)' : 'transparent' }}>
                        <td
                          style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                          onClick={() => setSelectedVaccineDetail({ vaccine: vObj, lots: data.lots, deptName: dept.name })}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,212,255,0.06)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <strong style={{ color: 'var(--primary)', textDecoration: 'underline' }}>{vObj.name || vaccId}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{vObj.full || ''}</div>
                        </td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', fontSize: '15px', color: isLow ? '#FFB347' : 'var(--text-primary)' }}>
                          {data.qty} {vObj.unit || 'dose'}
                        </td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '600', color: 'var(--text-muted)' }}>{rp} {vObj.unit || 'dose'}</td>
                        <td>
                          {isLow ? (
                            <span className="status-badge warning">⚠️ ต่ำกว่า Reorder Point</span>
                          ) : (
                            <span className="status-badge success">🟢 เพียงพอ</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {data.lots.length ? data.lots.map(l => (
                              <span key={l.id} className="lot-badge" title={`EXP: ${l.exp_date}`}>
                                {l.lot_number} ({l.qty_remaining})
                              </span>
                            )) : <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>ไม่มี Lot</span>}
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
