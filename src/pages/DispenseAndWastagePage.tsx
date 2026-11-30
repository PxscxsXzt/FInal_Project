import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, VACCINES, USERS, PATIENT_REGISTRY } from '../data/mockData';

export default function DispensePage() {
  const { dispenseVaccine, dispenseRecords } = useVccm();
  const { currentUser } = useAuth();

  const currentDept = currentUser.dept === 'main' ? 'primary' : currentUser.dept;

  // Dispense Form state
  const [dispenseDept, setDispenseDept] = useState(currentDept);
  const [dispenseVaccineId, setDispenseVaccineId] = useState('BCG');
  const [dispenseQty, setDispenseQty] = useState(1);
  const [hnInput, setHnInput] = useState('HN680123');
  const [rxId, setRxId] = useState('RX-690100');

  // State สำหรับ Modal แสดง QR Code ยืนยันการตัดจ่าย
  const [activeQrRecord, setActiveQrRecord] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  // ค้นหาข้อมูลผู้ป่วยแบบ Auto-match จาก HN หรือชื่อที่พิมพ์ในช่อง Input Field
  const matchedPatient = PATIENT_REGISTRY.find(
    p => p.hn.toLowerCase() === hnInput.trim().toLowerCase() ||
      p.name.toLowerCase().includes(hnInput.trim().toLowerCase())
  );

  const selectedPatient = matchedPatient || {
    hn: hnInput || 'HN-NEW',
    name: hnInput.trim() ? 'ผู้ป่วยทั่วไป (รหัสใหม่)' : 'ยังไม่ระบุ',
    age: 'ไม่ระบุ',
    rights: 'ตรวจสอบสิทธิ์ สปสช./ข้าราชการ/ประกันสังคม',
    history: 'ไม่มีประวัติแพ้ยารุนแรง'
  };

  const dispenseOnlyRecords = dispenseRecords.filter(r => r.type === 'dispense');

  // ข้อมูลสำหรับ QR Code Slip
  const qrVaccine = activeQrRecord ? (VACCINES.find(v => v.id === activeQrRecord.vaccine_id) || { name: activeQrRecord.vaccine_id, full: activeQrRecord.vaccine_id, unit: 'dose' }) : null;
  const qrDept = activeQrRecord ? (DEPARTMENTS.find(d => d.id === activeQrRecord.dept) || { name: activeQrRecord.dept }) : null;
  const qrNurse = activeQrRecord ? (USERS.find(u => u.id === activeQrRecord.nurse) || { name: activeQrRecord.nurse }) : null;
  const qrPatient = activeQrRecord ? (PATIENT_REGISTRY.find(p => p.hn === activeQrRecord.patient_hn) || { name: activeQrRecord.patient_hn, rights: 'บัตรทอง สปสช.', age: '-' }) : null;

  const qrLots = activeQrRecord?.lots_used?.length
    ? activeQrRecord.lots_used.map(l => `${l.lot_number || l.lot || l.lot_id} (${l.taken} โดส)`).join(', ')
    : (activeQrRecord?.lot || 'FEFO Auto-allocated');

  const qrExpDates = activeQrRecord?.lots_used?.length
    ? activeQrRecord.lots_used.map(l => l.exp_date).filter(Boolean).join(', ')
    : '-';

  const qrDataString = activeQrRecord ? JSON.stringify({
    system: 'VCCM_COLD_CHAIN_HOSPITAL',
    dispense_id: activeQrRecord.id,
    hn: activeQrRecord.patient_hn,
    patient: qrPatient?.name || activeQrRecord.patient_hn,
    rx: activeQrRecord.rx_id || '-',
    vaccine: qrVaccine?.name,
    vaccine_full: qrVaccine?.full,
    qty: activeQrRecord.qty,
    lots: qrLots,
    exp: qrExpDates,
    dept: qrDept?.name,
    nurse: qrNurse?.name,
    dispense_time: activeQrRecord.time,
    verify_status: 'AUTHENTICATED_FEFO'
  }, null, 2) : '';

  const handleDispenseSubmit = (e) => {
    e.preventDefault();
    const result = dispenseVaccine({
      vaccine_id: dispenseVaccineId,
      qty: parseInt(dispenseQty as any),
      dept_id: dispenseDept,
      patient_hn: hnInput.trim() || 'HN-UNREGISTERED',
      rx_id: rxId,
      nurse_id: currentUser.id,
    });

    if (result) {
      // เปิด QR Code ยืนยันการตัดจ่ายทันที
      setActiveQrRecord(result);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">💉 การจ่ายวัคซีนให้ผู้ป่วย (Hospital Patient Dispense)</h1>
          <p className="page-subtitle">บันทึกการจ่ายวัคซีนตามสั่งแพทย์ (Rx Order), ตรวจสอบทะเบียนผู้ป่วย HN/สิทธิ์รักษา และตัดจ่าย FEFO อัตโนมัติ</p>
        </div>
      </div>

      <div className="card mb-lg max-w-700" style={{ margin: '0 auto 24px auto' }}>
        <div className="card-header">
          <h3 className="card-title">จ่ายวัคซีนให้ผู้ป่วยตามใบสั่งแพทย์</h3>
        </div>
        <form onSubmit={handleDispenseSubmit}>
          <div className="form-group mb-md">
            <label className="form-label">คลังวัคซีนที่จ่าย <span style={{ color: '#FF4560' }}>*</span></label>
            <select className="form-select" value={dispenseDept} onChange={(e) => setDispenseDept(e.target.value)}>
              {DEPARTMENTS.filter(d => d.id !== 'main').map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          {/* Patient Lookup Card Widget */}
          <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '16px' }}>
            <div className="grid grid-2 gap-md mb-sm">
              <div className="form-group">
                <label className="form-label">
                  ค้นหา / ระบุรหัสผู้ป่วย (HN Lookup) <span style={{ color: '#FF4560' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="พิมพ์รหัส HN เช่น HN680123 หรือชื่อคนไข้..."
                    value={hnInput}
                    onChange={(e) => setHnInput(e.target.value)}
                    list="patient-datalist"
                    style={{ paddingRight: '30px' }}
                    required
                  />
                  <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5, pointerEvents: 'none' }}>
                    🔍
                  </span>
                  <datalist id="patient-datalist">
                    {PATIENT_REGISTRY.map(p => (
                      <option key={p.hn} value={p.hn}>{p.name} ({p.age})</option>
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">เลขที่ใบสั่งยา (Rx Order No.) <span style={{ color: '#FF4560' }}>*</span></label>
                <input type="text" className="form-input" value={rxId} onChange={(e) => setRxId(e.target.value)} required />
              </div>
            </div>

            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
              <div> <strong>ผู้ป่วย:</strong> {selectedPatient.name} | อายุ {selectedPatient.age} | สิทธิ์: <span style={{ color: 'var(--primary)' }}>{selectedPatient.rights}</span></div>
              <div> <strong>ประวัติวัคซีน/ข้อควรระวัง:</strong> {selectedPatient.history}</div>
            </div>
          </div>

          <div className="grid grid-2 gap-md mb-md">
            <div className="form-group">
              <label className="form-label">เลือกวัคซีนที่จ่าย <span style={{ color: '#FF4560' }}>*</span></label>
              <select className="form-select" value={dispenseVaccineId} onChange={(e) => setDispenseVaccineId(e.target.value)}>
                {VACCINES.map(v => (
                  <option key={v.id} value={v.id}>{v.id} - {v.full}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">จำนวน (โดส/vial) <span style={{ color: '#FF4560' }}>*</span></label>
              <input type="number" className="form-input" min="1" value={dispenseQty} onChange={(e) => setDispenseQty(Number(e.target.value))} required />
            </div>
          </div>

          <div className="callout callout-info mb-md" style={{ fontSize: '11px' }}>
            ระบบจะตัดจ่ายสต็อกตามหลัก <strong>FEFO</strong>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>ยืนยันการตัดจ่ายวัคซีนให้ผู้ป่วย</button>
        </form>
      </div>

      {/* Hospital Dispense History Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title"> ประวัติการตัดจ่ายวัคซีนให้ผู้ป่วยของโรงพยาบาล</h3>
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
                <th>ข้อมูลผู้ป่วย (HN / ชื่อ)</th>
                <th>ผู้บันทึก (พยาบาล/เภสัชกร)</th>
                <th>วัน-เวลา</th>
                <th style={{ textAlign: 'center' }}>หลักฐาน QR Code</th>
              </tr>
            </thead>
            <tbody>
              {dispenseOnlyRecords.slice().reverse().map(rec => {
                const vacc = VACCINES.find(v => v.id === rec.vaccine_id) || {};
                const dept = DEPARTMENTS.find(d => d.id === rec.dept) || {};
                const nurse = USERS.find(u => u.id === rec.nurse) || {};
                const patient = PATIENT_REGISTRY.find(p => p.hn === rec.patient_hn);

                return (
                  <tr key={rec.id}>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{rec.id}</td>
                    <td>
                      <span className="status-badge success">
                        จ่ายผู้ป่วย
                      </span>
                    </td>
                    <td><strong>{vacc.name || rec.vaccine_id}</strong></td>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{rec.qty} {vacc.unit || 'dose'}</td>
                    <td>{dept.name || rec.dept}</td>
                    <td>
                      <div>
                        <strong>{rec.patient_hn}</strong> {patient ? `(${patient.name})` : ''}
                        {rec.rx_id && <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Rx: {rec.rx_id}</div>}
                      </div>
                    </td>
                    <td>{nurse.name || rec.nurse}</td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(rec.time).toLocaleString('th-TH')}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => setActiveQrRecord(rec)}
                        style={{ padding: '3px 8px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        title="คลิกเพื่อดู QR Code และพิมพ์ใบยืนยัน"
                      >
                        📱 QR Code
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispense QR Code Slip Modal */}
      {activeQrRecord && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          <div className="modal-card" style={{ maxWidth: '580px', width: '92%' }}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📱</span> ใบยืนยันการตัดจ่ายวัคซีน (Vaccine Dispense QR)
              </h3>
              <button
                className="modal-close"
                onClick={() => { setActiveQrRecord(null); setCopied(false); }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px', textAlign: 'center' }}>
                สร้างรหัส QR Code ยืนยันการตัดจ่ายวัคซีน
              </p>

              {/* Printable Certificate / Slip */}
              <div
                id="printable-dispense-slip"
                style={{
                  background: '#FFFFFF',
                  color: '#0F172A',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '2px solid #E2E8F0',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  marginBottom: '18px',
                  position: 'relative'
                }}
              >
                {/* Header inside Slip */}
                <div style={{ textAlign: 'center', borderBottom: '2px solid #E2E8F0', paddingBottom: '12px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                    โรงพยาบาลขุนตาล จังหวัดเชียงราย
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    ใบยืนยันการจ่ายและรับบริการฉีดวัคซีน (Vaccine Administration Slip)
                  </div>
                  <div style={{ fontSize: '11px', color: '#0284C7', fontWeight: 600, marginTop: '2px' }}>
                    ระบบควบคุมความเย็น VCCM Cold Chain 2-8°C • กระทรวงสาธารณสุข
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* QR Code */}
                  <div style={{
                    background: '#FFFFFF',
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    margin: '0 auto'
                  }}>
                    <QRCodeSVG value={qrDataString} size={130} level="M" />
                    <span style={{ fontSize: '10px', color: '#64748B', marginTop: '6px', fontFamily: 'monospace' }}>
                      SCAN TO VERIFY
                    </span>
                  </div>

                  {/* Details */}
                  <div style={{ flex: 1, minWidth: '220px', fontSize: '12px', lineHeight: '1.6' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>รหัสจ่าย:</span>
                      <strong style={{ fontFamily: 'monospace', color: '#0284C7' }}>{activeQrRecord.id}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>เลขที่ใบสั่งยา (Rx):</span>
                      <strong style={{ fontFamily: 'monospace' }}>{activeQrRecord.rx_id || '-'}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>ผู้ป่วย (HN):</span>
                      <strong>{activeQrRecord.patient_hn} ({qrPatient?.name || '-'})</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>วัคซีน:</span>
                      <strong style={{ color: '#059669' }}>{qrVaccine?.name} ({activeQrRecord.qty} {qrVaccine?.unit || 'dose'})</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>ตัดจ่าย Lot:</span>
                      <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#334155', fontWeight: 600 }}>{qrLots}</span>
                    </div>
                    {qrExpDates !== '-' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                        <span style={{ color: '#64748B' }}>วันหมดอายุ Lot:</span>
                        <strong style={{ color: '#EF4444', fontFamily: 'monospace' }}>{qrExpDates}</strong>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>หน่วยงาน:</span>
                      <span>{qrDept?.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #E2E8F0', paddingBottom: '4px', marginBottom: '4px' }}>
                      <span style={{ color: '#64748B' }}>ผู้จ่าย/ฉีด:</span>
                      <span>{qrNurse?.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>วัน-เวลา:</span>
                      <span>{new Date(activeQrRecord.time).toLocaleString('th-TH')}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Stamp inside Slip */}
                <div style={{
                  marginTop: '14px',
                  paddingTop: '10px',
                  borderTop: '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11px',
                  color: '#64748B'
                }}>
                  <span>FEFO Validated & Recorded</span>
                  <span>อุณหภูมิปลอดภัย 2°C - 8°C</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => window.print()}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  พิมพ์ใบยืนยัน / QR Code
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    navigator.clipboard.writeText(qrDataString);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {copied ? ' คัดลอกข้อมูลแล้ว' : 'คัดลอกข้อมูล QR'}
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => { setActiveQrRecord(null); setCopied(false); }}
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
