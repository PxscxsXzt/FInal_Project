import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, VACCINES, USERS, PATIENT_REGISTRY } from '../data/mockData';

export default function DispenseAndWastagePage() {
  const { dispenseVaccine, recordWastage, dispenseRecords } = useVccm();
  const { currentUser } = useAuth();

  const currentDept = currentUser.dept === 'main' ? 'dept1' : currentUser.dept;

  // Dispense Form state
  const [dispenseDept, setDispenseDept] = useState(currentDept);
  const [dispenseVaccineId, setDispenseVaccineId] = useState('BCG');
  const [dispenseQty, setDispenseQty] = useState(1);
  const [selectedHn, setSelectedHn] = useState('HN680123');
  const [rxId, setRxId] = useState('RX-690100');

  // Wastage Form state
  const [wastageDept, setWastageDept] = useState(currentDept);
  const [wastageVaccineId, setWastageVaccineId] = useState('FLU');
  const [wastageQty, setWastageQty] = useState(1);
  const [wastageReason, setWastageReason] = useState('VVM Indicator เปลี่ยนสี (หมดสภาพความเย็น)');

  const selectedPatient = PATIENT_REGISTRY.find(p => p.hn === selectedHn) || PATIENT_REGISTRY[0];
  const selectedVaccineObj = VACCINES.find(v => v.id === dispenseVaccineId) || {};

  const handleDispenseSubmit = (e) => {
    e.preventDefault();
    dispenseVaccine({
      vaccine_id: dispenseVaccineId,
      qty: parseInt(dispenseQty),
      dept_id: dispenseDept,
      patient_hn: selectedHn,
      rx_id: rxId,
      nurse_id: currentUser.id,
    });
  };

  const handleWastageSubmit = (e) => {
    e.preventDefault();
    recordWastage({
      vaccine_id: wastageVaccineId,
      qty: parseInt(wastageQty),
      dept_id: wastageDept,
      reason: wastageReason,
      nurse_id: currentUser.id,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">💉 การจ่ายวัคซีนผู้ป่วย & บันทึกการสูญเสีย (Hospital Dispense & Wastage)</h1>
          <p className="page-subtitle">บันทึกการจ่ายวัคซีนตามสั่งแพทย์ (Rx Order), ตรวจสอบทะเบียนผู้ป่วย HN/สิทธิ์รักษา และตัดจ่าย FEFO อัตโนมัติ</p>
        </div>
      </div>

      <div className="grid grid-2 gap-md mb-lg">
        {/* Hospital Dispense Form */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">💉 จ่ายวัคซีนให้ผู้ป่วยตามใบสั่งแพทย์ (Rx FEFO Dispense)</h3>
          </div>
          <form onSubmit={handleDispenseSubmit}>
            <div className="form-group mb-md">
              <label className="form-label">คลังวัคซีนที่ตัดจ่าย</label>
              <select className="form-select" value={dispenseDept} onChange={(e) => setDispenseDept(e.target.value)}>
                {DEPARTMENTS.filter(d => d.id !== 'main').map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Patient Lookup Card Widget */}
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '16px' }}>
              <div className="grid grid-2 gap-md mb-sm">
                <div className="form-group">
                  <label className="form-label">เลือกทะเบียนผู้ป่วย (HN Lookup) <span style={{ color: '#FF4560' }}>*</span></label>
                  <select className="form-select" value={selectedHn} onChange={(e) => setSelectedHn(e.target.value)}>
                    {PATIENT_REGISTRY.map(p => (
                      <option key={p.hn} value={p.hn}>{p.hn} - {p.name} ({p.age})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">เลขใบสั่งยา/วัคซีนจากแพทย์ (Rx ID)</label>
                  <input type="text" className="form-input" value={rxId} onChange={(e) => setRxId(e.target.value)} required />
                </div>
              </div>

              {selectedPatient && (
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.2)', padding: '8px 10px', borderRadius: '6px' }}>
                  👤 <strong>ผู้ป่วย:</strong> {selectedPatient.name} | <strong>สิทธิ์:</strong> <span style={{ color: 'var(--primary)' }}>{selectedPatient.rights}</span><br/>
                  📋 <strong>ประวัติการรับวัคซีน:</strong> {selectedPatient.history}
                </div>
              )}
            </div>

            <div className="form-group mb-md">
              <label className="form-label">
                เลือกประเภทวัคซีนที่แพทย์สั่งฉีด <span style={{ color: '#FF4560' }}>*</span>
                {selectedVaccineObj.epi && <span className="tag" style={{ background: 'rgba(0,227,150,0.15)', color: '#00E396', marginLeft: '8px' }}>EPI Thailand Program</span>}
              </label>
              <select className="form-select" value={dispenseVaccineId} onChange={(e) => setDispenseVaccineId(e.target.value)} required>
                {VACCINES.map(v => <option key={v.id} value={v.id}>{v.name} - {v.full} {v.epi ? '(EPI)' : ''}</option>)}
              </select>
            </div>

            <div className="form-group mb-md">
              <label className="form-label">จำนวน (โดส/vial) <span style={{ color: '#FF4560' }}>*</span></label>
              <input type="number" className="form-input" min="1" value={dispenseQty} onChange={(e) => setDispenseQty(e.target.value)} required />
            </div>

            <div style={{ background: 'var(--primary-dim)', border: '1px solid var(--primary-glow)', borderRadius: 'var(--radius-md)', padding: '10px 12px', marginBottom: '16px', fontSize: '12px', color: 'var(--text-primary)' }}>
              💡 <strong>FEFO Auto Match:</strong> ระบบจะเลือก Lot ที่หมดอายุเร็วที่สุดในคลัง {DEPARTMENTS.find(d=>d.id===dispenseDept)?.name} ให้โดยอัตโนมัติ
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>💉 ยืนยันบันทึกจ่ายวัคซีน</button>
          </form>
        </div>

        {/* Hospital Wastage Form */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🗑️ บันทึกการสูญเสียวัคซีน (Hospital Wastage Log)</h3>
          </div>
          <form onSubmit={handleWastageSubmit}>
            <div className="form-group mb-md">
              <label className="form-label">คลังวัคซีนที่เกิดการสูญเสีย</label>
              <select className="form-select" value={wastageDept} onChange={(e) => setWastageDept(e.target.value)}>
                {DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div className="form-group mb-md">
              <label className="form-label">ประเภทวัคซีน <span style={{ color: '#FF4560' }}>*</span></label>
              <select className="form-select" value={wastageVaccineId} onChange={(e) => setWastageVaccineId(e.target.value)} required>
                {VACCINES.map(v => <option key={v.id} value={v.id}>{v.name} - {v.full}</option>)}
              </select>
            </div>

            <div className="grid grid-2 gap-md mb-md">
              <div className="form-group">
                <label className="form-label">จำนวนสูญเสีย <span style={{ color: '#FF4560' }}>*</span></label>
                <input type="number" className="form-input" min="1" value={wastageQty} onChange={(e) => setWastageQty(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">สาเหตุการสูญเสียตามมาตรฐาน รพ. <span style={{ color: '#FF4560' }}>*</span></label>
                <select className="form-select" value={wastageReason} onChange={(e) => setWastageReason(e.target.value)} required>
                  <option value="VVM Indicator เปลี่ยนสี (หมดสภาพความเย็น)">VVM Indicator เปลี่ยนสี (หมดสภาพความเย็น)</option>
                  <option value="เปิดขวดแล้วใช้ไม่หมดภายใน 6 ชม. (EPI Standard)">เปิดขวดแล้วใช้ไม่หมดภายใน 6 ชม. (EPI Standard)</option>
                  <option value="ขวดแตก / เสียหายระหว่างเตรียมฉีด">ขวดแตก / เสียหายระหว่างเตรียมฉีด</option>
                  <option value="อุณหภูมิเกินมาตรฐาน Cold Chain Excursion">อุณหภูมิเกินมาตรฐาน Cold Chain Excursion</option>
                  <option value="วัคซีนหมดอายุในคลัง (Expired)">วัคซีนหมดอายุในคลัง (Expired)</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-danger" style={{ width: '100%', marginTop: '26px' }}>🗑️ บันทึกการสูญเสียนำส่งรายงาน สปสช.</button>
          </form>
        </div>
      </div>

      {/* Hospital Dispense & Wastage History Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📜 ประวัติบันทึกการจ่ายและการสูญเสียวัคซีนของโรงพยาบาล</h3>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>รหัสทำรายการ</th>
                <th>ประเภท</th>
                <th>วัคซีน</th>
                <th>จำนวน</th>
                <th>คลังวัคซีน</th>
                <th>ข้อมูลผู้ป่วย / สาเหตุการสูญเสีย</th>
                <th>ผู้บันทึก (พยาบาล/เภสัชกร)</th>
                <th>เวลา</th>
              </tr>
            </thead>
            <tbody>
              {dispenseRecords.slice().reverse().map(rec => {
                const vacc = VACCINES.find(v => v.id === rec.vaccine_id) || {};
                const dept = DEPARTMENTS.find(d => d.id === rec.dept) || {};
                const nurse = USERS.find(u => u.id === rec.nurse) || {};
                const patient = PATIENT_REGISTRY.find(p => p.hn === rec.patient_hn);
                const isDispense = rec.type === 'dispense';

                return (
                  <tr key={rec.id}>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{rec.id}</td>
                    <td>
                      <span className={`status-badge ${isDispense ? 'success' : 'danger'}`}>
                        {isDispense ? '💉 จ่ายผู้ป่วย' : '🗑️ สูญเสีย'}
                      </span>
                    </td>
                    <td><strong>{vacc.name || rec.vaccine_id}</strong></td>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{isDispense ? rec.qty : rec.qty_lost} {vacc.unit || 'dose'}</td>
                    <td>{dept.name || rec.dept}</td>
                    <td>
                      {isDispense ? (
                        <div>
                          <strong>{rec.patient_hn}</strong> {patient ? `(${patient.name})` : ''}
                          {rec.rx_id && <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Rx: {rec.rx_id}</div>}
                        </div>
                      ) : (
                        <span style={{ color: '#FF4560' }}>{rec.loss_reason}</span>
                      )}
                    </td>
                    <td>{nurse.name || rec.nurse}</td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(rec.time).toLocaleString('th-TH')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
