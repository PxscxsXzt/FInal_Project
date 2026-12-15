import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, VACCINES, USERS } from '../data/mockData';

export default function WastagePage() {
  const { recordWastage, dispenseRecords } = useVccm();
  const { currentUser } = useAuth();

  const currentDept = currentUser.dept === 'main' ? 'primary' : currentUser.dept;

  // Wastage Form state
  const [wastageDept, setWastageDept] = useState(currentDept);
  const [wastageVaccineId, setWastageVaccineId] = useState('BCG');
  const [wastageQty, setWastageQty] = useState(1);
  const [wastageReason, setWastageReason] = useState('VVM Indicator เปลี่ยนสี (หมดสภาพความเย็น)');

  const wastageRecords = dispenseRecords.filter(r => r.type === 'wastage');

  const handleWastageSubmit = (e) => {
    e.preventDefault();
    recordWastage({
      vaccine_id: wastageVaccineId,
      qty: parseInt(wastageQty as any),
      dept_id: wastageDept,
      reason: wastageReason,
      nurse_id: currentUser.id,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">บันทึกการสูญเสียวัคซีน</h1>
          <p className="page-subtitle">บันทึกรายงานวัคซีนชำรุด แตกหัก หมดอายุ หรือหมดสภาพความเย็น (VVM) เพื่อรายงานส่งระบบ สปสช.</p>
        </div>
      </div>

      {/* Wastage Form Card */}
      <div className="card mb-lg max-w-700" style={{ margin: '0 auto 24px auto' }}>
        <div className="card-header">
          <h3 className="card-title">บันทึกรายงานวัคซีนสูญเสีย</h3>
        </div>
        <form onSubmit={handleWastageSubmit}>
          <div className="grid grid-2 gap-md mb-md">
            <div className="form-group">
              <label className="form-label">แผนก / คลังย่อยที่เกิดการสูญเสีย <span style={{ color: '#FF4560' }}>*</span></label>
              <select className="form-select" value={wastageDept} onChange={(e) => setWastageDept(e.target.value)}>
                {DEPARTMENTS.filter(d => d.id !== 'main').map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">ชนิดวัคซีนที่สูญเสีย <span style={{ color: '#FF4560' }}>*</span></label>
              <select className="form-select" value={wastageVaccineId} onChange={(e) => setWastageVaccineId(e.target.value)}>
                {VACCINES.map(v => <option key={v.id} value={v.id}>{v.id} - {v.full}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-2 gap-md mb-md">
            <div className="form-group">
              <label className="form-label">จำนวนที่สูญเสีย (โดส/vial) <span style={{ color: '#FF4560' }}>*</span></label>
              <input
                type="number"
                className="form-input"
                min="1"
                value={wastageQty}
                onChange={(e) => setWastageQty(Number(e.target.value))}
                required
              />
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

          <button type="submit" className="btn btn-danger" style={{ width: '100%', marginTop: '16px' }}>
            ยืนยันบันทึกการสูญเสีย
          </button>
        </form>
      </div>

      {/* Hospital Wastage History Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">ประวัติบันทึกการสูญเสียวัคซีน</h3>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>รหัสทำรายการ</th>
                <th>ประเภท</th>
                <th>วัคซีน</th>
                <th>จำนวนที่สูญเสีย</th>
                <th>แผนก / คลังย่อย</th>
                <th>สาเหตุการสูญเสีย</th>
                <th>ผู้บันทึก</th>
                <th>วัน-เวลา</th>
              </tr>
            </thead>
            <tbody>
              {wastageRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    ไม่มีประวัติการบันทึกการสูญเสียวัคซีน
                  </td>
                </tr>
              ) : (
                wastageRecords.slice().reverse().map(rec => {
                  const vacc = VACCINES.find(v => v.id === rec.vaccine_id) || ({} as any);
                  const dept = DEPARTMENTS.find(d => d.id === rec.dept) || ({} as any);
                  const nurse = USERS.find(u => u.id === rec.nurse) || ({} as any);

                  return (
                    <tr key={rec.id}>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{rec.id}</td>
                      <td>
                        <span className="status-badge danger">
                          สูญเสีย
                        </span>
                      </td>
                      <td><strong>{vacc.name || rec.vaccine_id}</strong></td>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: '#FF4560' }}>
                        {rec.qty_lost || rec.qty} {vacc.unit || 'dose'}
                      </td>
                      <td>{dept.name || rec.dept}</td>
                      <td>
                        <span style={{ color: '#FF4560', fontWeight: 600 }}>{rec.loss_reason}</span>
                      </td>
                      <td>{nurse.name || rec.nurse}</td>
                      <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(rec.time).toLocaleString('th-TH')}</td>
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
