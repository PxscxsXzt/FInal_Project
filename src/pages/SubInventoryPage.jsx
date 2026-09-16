import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { DEPARTMENTS, VACCINES, REORDER_POINTS } from '../data/mockData';

export default function SubInventoryPage({ setCurrentPage }) {
  const { getLotsByDept } = useVccm();
  const subDepts = DEPARTMENTS.filter(d => d.id !== 'main');

  const [deptFilter, setDeptFilter] = useState('');
  const [vaccFilter, setVaccFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedVaccineForModal, setSelectedVaccineForModal] = useState(null);

  let filteredDepts = subDepts;
  if (deptFilter) {
    filteredDepts = filteredDepts.filter(d => d.id === deptFilter);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">🏥 คลังวัคซีนย่อย (Sub-Depot Inventories)</h1>
          <p className="page-subtitle">แสดงรายการวัคซีนและระดับจุดสั่งเบิก (Reorder Point) ประจำแต่ละกลุ่มงาน</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setCurrentPage('requisition-create')}>📝 สร้างใบเบิกวัคซีน</button>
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
                {lots.length} รายการ Lot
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
                          onClick={() => setSelectedVaccineForModal({ vaccine: vObj, lots: data.lots, deptName: dept.name })}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.03)'}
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

      {/* Vaccine Details Modal */}
      {selectedVaccineForModal && (
        <div className="modal-overlay" onClick={() => setSelectedVaccineForModal(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ background: 'var(--bg-main)', padding: '24px', borderRadius: '12px', width: '90%', maxWidth: '650px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginTop: 0, color: 'var(--text-main)', borderBottom: '2px solid var(--border)', paddingBottom: '12px' }}>
              📦 รายละเอียด Lot วัคซีน: {selectedVaccineForModal.vaccine.name}
            </h3>
            <div style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '14px' }}>
              <strong>ชื่อเต็ม:</strong> {selectedVaccineForModal.vaccine.full} <br/>
              <strong>คลัง:</strong> {selectedVaccineForModal.deptName}
            </div>
            <table className="vaccine-table" style={{ marginTop: '8px', width: '100%' }}>
              <thead>
                <tr>
                  <th>Lot Number</th>
                  <th>ตู้เย็น (IoT Device)</th>
                  <th>วันหมดอายุ (EXP)</th>
                  <th>คงเหลือ</th>
                  <th>สถานะอายุยา</th>
                </tr>
              </thead>
              <tbody>
                {selectedVaccineForModal.lots.length === 0 ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center' }}>ไม่พบ Lot ในคลังนี้</td></tr>
                ) : (
                  selectedVaccineForModal.lots.map(l => {
                    const deptObj = DEPARTMENTS.find(d => d.id === l.dept_id) || {};
                    const fridgeName = deptObj.fridge || `ตู้เย็น ${deptObj.name || l.dept_id}`;
                    return (
                      <tr key={l.id}>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: 'bold' }}>{l.lot_number}</td>
                        <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{fridgeName}</td>
                        <td>{l.exp_date}</td>
                        <td>{l.qty_remaining} {selectedVaccineForModal.vaccine.unit}</td>
                        <td>
                          {l.days_left <= 30 ? (
                            <span className="status-badge danger">🔴 หมดอายุใน {l.days_left} วัน</span>
                          ) : l.days_left <= 90 ? (
                            <span className="status-badge warning">🟡 หมดอายุใน {l.days_left} วัน</span>
                          ) : (
                            <span className="status-badge success">🟢 ปกติ</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            <div style={{ marginTop: '24px', textAlign: 'right' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedVaccineForModal(null)}>ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
