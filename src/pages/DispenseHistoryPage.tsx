import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useVccm } from '../context/VccmContext';
import { DEPARTMENTS, VACCINES, USERS, PATIENT_REGISTRY } from '../data/mockData';

export default function DispenseHistoryPage() {
  const { dispenseRecords, requisitions } = useVccm();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | 'dispense' | 'requisition' | 'wastage'>('ALL');
  const [activeQrRecord, setActiveQrRecord] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  // รวมประวัติวัคซีนทั้งหมด: การจ่ายวัคซีน, การเบิกวัคซีน และการสูญเสียวัคซีน
  const allHistoryRecords = useMemo(() => {
    const dispenseAndWastage = dispenseRecords.map((r: any) => ({
      ...r,
      recordType: r.type === 'wastage' ? 'wastage' : 'dispense',
    }));

    const reqRecords = requisitions.map((req: any) => {
      const totalQty = (req.items || []).reduce((sum: number, item: any) => sum + (item.qty_requested || 0), 0);
      const vaccineSummary = (req.items || [])
        .map((item: any) => {
          const v = VACCINES.find(vac => vac.id === item.vaccine_id);
          return `${v ? v.name : item.vaccine_id} (${item.qty_requested})`;
        })
        .join(', ');

      return {
        id: req.id,
        recordType: 'requisition',
        reqStatus: req.status,
        vaccine_id: req.items?.[0]?.vaccine_id || '-',
        vaccineSummary,
        qty: totalQty,
        dept: req.dept,
        nurse: req.created_by,
        time: req.created_at,
        reason: req.reason,
        items: req.items || [],
      };
    });

    return [...dispenseAndWastage, ...reqRecords].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
    );
  }, [dispenseRecords, requisitions]);

  // คัดกรองตาม Type, Search Term และ Department
  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allHistoryRecords.filter((rec: any) => {
      const matchType = selectedType === 'ALL' || rec.recordType === selectedType;
      if (!matchType) return false;

      const matchDept = selectedDept === 'ALL' || rec.dept === selectedDept;
      if (!matchDept) return false;

      if (!q) return true;
      const patient = rec.patient_hn ? PATIENT_REGISTRY.find(p => p.hn.toLowerCase() === rec.patient_hn.toLowerCase()) : null;
      const vacc = VACCINES.find(v => v.id === rec.vaccine_id);
      const nurse = USERS.find(u => u.id === rec.nurse);

      return (
        rec.id.toLowerCase().includes(q) ||
        (rec.patient_hn && rec.patient_hn.toLowerCase().includes(q)) ||
        (patient && patient.name.toLowerCase().includes(q)) ||
        (vacc && vacc.name.toLowerCase().includes(q)) ||
        (vacc && vacc.full.toLowerCase().includes(q)) ||
        (rec.vaccineSummary && rec.vaccineSummary.toLowerCase().includes(q)) ||
        (rec.reason && rec.reason.toLowerCase().includes(q)) ||
        (nurse && nurse.name.toLowerCase().includes(q)) ||
        (rec.rx_id && rec.rx_id.toLowerCase().includes(q)) ||
        (rec.lot && rec.lot.toLowerCase().includes(q))
      );
    });
  }, [allHistoryRecords, selectedType, searchTerm, selectedDept]);

  // ข้อมูลสำหรับ Modal แสดง QR Code Slip
  const qrVaccine = activeQrRecord ? (VACCINES.find(v => v.id === activeQrRecord.vaccine_id) || { name: activeQrRecord.vaccine_id, full: activeQrRecord.vaccine_id, unit: 'dose' }) : null;
  const qrDept = activeQrRecord ? (DEPARTMENTS.find(d => d.id === activeQrRecord.dept) || { name: activeQrRecord.dept }) : null;
  const qrNurse = activeQrRecord ? (USERS.find(u => u.id === activeQrRecord.nurse) || { name: activeQrRecord.nurse }) : null;
  const qrPatient = activeQrRecord ? (PATIENT_REGISTRY.find(p => p.hn === activeQrRecord.patient_hn) || { name: activeQrRecord.patient_hn, rights: 'บัตรทอง สปสช.', age: '-' }) : null;

  const qrLots = activeQrRecord?.lots_used?.length
    ? activeQrRecord.lots_used.map((l: any) => `${l.lot_number || l.lot || l.lot_id} (${l.taken} โดส)`).join(', ')
    : (activeQrRecord?.lot || 'FEFO Auto-allocated');

  const qrExpDates = activeQrRecord?.lots_used?.length
    ? activeQrRecord.lots_used.map((l: any) => l.exp_date).filter(Boolean).join(', ')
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

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title">ประวัติวัคซีน</h1>
          <p className="page-subtitle">
            ตรวจสอบประวัติวัคซีนทั้งหมด: การจ่ายวัคซีน, การเบิกวัคซีน และการสูญเสียวัคซีน
          </p>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          รวม <strong style={{ color: 'var(--primary)', fontSize: '15px' }}>{filteredRecords.length}</strong> รายการ
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="card mb-md" style={{ padding: '14px 16px' }}>
        <div className="grid grid-3 gap-md" style={{ alignItems: 'center' }}>
          <div>
            <label className="form-label" style={{ marginBottom: '6px' }}>ค้นหารายการ (รหัส / HN / วัคซีน / เหตุผล):</label>
            <input
              type="search"
              className="form-control"
              placeholder="พิมพ์ค้นหา เช่น HN680123, REQ-, BCG..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="form-label" style={{ marginBottom: '6px' }}>ประเภทประวัติ:</label>
            <select
              className="form-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              style={{ width: '100%', padding: '8px 12px' }}
            >
              <option value="ALL">-- ทั้งหมด (จ่าย / เบิก / สูญเสีย) --</option>
              <option value="dispense">การจ่ายวัคซีน</option>
              <option value="requisition">การเบิกวัคซีน</option>
              <option value="wastage">การสูญเสียวัคซีน</option>
            </select>
          </div>

          <div>
            <label className="form-label" style={{ marginBottom: '6px' }}>กรองตามแผนก / คลังย่อย:</label>
            <select
              className="form-select"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              style={{ width: '100%', padding: '8px 12px' }}
            >
              <option value="ALL">-- ทุกแผนก/คลังย่อย --</option>
              {DEPARTMENTS.filter(d => d.id !== 'main').map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Vaccine History Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrapper">
          <table className="table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: '105px' }}>รหัสรายการ</th>
                <th style={{ width: '130px' }}>ประเภท / สถานะ</th>
                <th>วัคซีน</th>
                <th>จำนวน</th>
                <th>คลังวัคซีน</th>
                <th>รายละเอียด / ผู้ป่วย</th>
                <th>ผู้บันทึก</th>
                <th>วัน-เวลา</th>
                <th style={{ textAlign: 'center', width: '110px' }}>หลักฐาน QR</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-muted)' }}>
                    ไม่พบประวัติวัคซีนที่ตรงกับเงื่อนไข
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec: any) => {
                  const vacc = VACCINES.find(v => v.id === rec.vaccine_id) || ({} as any);
                  const dept = DEPARTMENTS.find(d => d.id === rec.dept) || ({} as any);
                  const nurse = USERS.find(u => u.id === rec.nurse) || ({} as any);
                  const patient = rec.patient_hn ? PATIENT_REGISTRY.find(p => p.hn === rec.patient_hn) : null;

                  const isDispense = rec.recordType === 'dispense';
                  const isRequisition = rec.recordType === 'requisition';
                  const isWastage = rec.recordType === 'wastage';

                  const reqStatusText = rec.reqStatus === 'approved' ? 'อนุมัติแล้ว' : rec.reqStatus === 'rejected' ? 'ปฏิเสธ' : 'รออนุมัติ';

                  return (
                    <tr key={`${rec.recordType}-${rec.id}`}>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', fontSize: '12px' }}>{rec.id}</td>
                      <td>
                        {isDispense && (
                          <span className="status-badge success" style={{ fontSize: '11px' }}>
                            จ่ายวัคซีน
                          </span>
                        )}
                        {isRequisition && (
                          <span className={`status-badge ${rec.reqStatus === 'approved' ? 'info' : rec.reqStatus === 'rejected' ? 'danger' : 'warning'}`} style={{ fontSize: '11px' }}>
                            เบิกวัคซีน ({reqStatusText})
                          </span>
                        )}
                        {isWastage && (
                          <span className="status-badge danger" style={{ fontSize: '11px' }}>
                            สูญเสียวัคซีน
                          </span>
                        )}
                      </td>
                      <td>
                        {isRequisition ? (
                          <div style={{ fontSize: '12px', fontWeight: 600 }}>{rec.vaccineSummary}</div>
                        ) : (
                          <>
                            <strong>{vacc.name || rec.vaccine_id}</strong>
                            {vacc.full && <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{vacc.full}</div>}
                          </>
                        )}
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>
                        {rec.qty} {vacc.unit || 'dose'}
                      </td>
                      <td>
                        <span className="tag" style={{ background: `${dept.color || '#00D4FF'}20`, color: dept.color || '#00D4FF', fontWeight: 600, fontSize: '11px' }}>
                          {dept.name || rec.dept}
                        </span>
                      </td>
                      <td>
                        {isDispense ? (
                          <div>
                            <strong style={{ fontFamily: 'JetBrains Mono' }}>{rec.patient_hn}</strong>{' '}
                            {patient ? <span style={{ fontWeight: 500 }}>({patient.name})</span> : ''}
                            {rec.rx_id && <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Rx: {rec.rx_id}</div>}
                          </div>
                        ) : isRequisition ? (
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {rec.reason || 'ขอเบิกวัคซีนเข้าคลังย่อย'}
                          </div>
                        ) : (
                          <div style={{ fontSize: '12px', color: 'var(--danger)' }}>
                            {rec.reason || rec.lot || 'บันทึกการสูญเสียวัคซีน'}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: '12px' }}>{nurse.name || rec.nurse}</td>
                      <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {new Date(rec.time).toLocaleString('th-TH')}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {isDispense ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() => setActiveQrRecord(rec)}
                            style={{ padding: '3px 8px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            title="คลิกเพื่อดู QR Code และพิมพ์ใบยืนยัน"
                          >
                            QR Code
                          </button>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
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
                ใบยืนยันการตัดจ่ายวัคซีน (Vaccine Dispense QR)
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
                หลักฐานยืนยันการตัดจ่ายวัคซีนให้คนไข้ สามารถสแกนเพื่อตรวจสอบย้อนกลับ หรือพิมพ์เอกสารได้ทันที
              </p>

              {/* Printable Slip Card */}
              <div
                id="printable-slip"
                style={{
                  background: '#FFFFFF',
                  color: '#111827',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '2px solid #E5E7EB',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  marginBottom: '16px'
                }}
              >
                {/* Header Slip */}
                <div style={{ textAlign: 'center', borderBottom: '1px dashed #CBD5E1', paddingBottom: '12px', marginBottom: '14px' }}>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                    โรงพยาบาลขุนตาล จังหวัดเชียงราย
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    หลักฐานการจ่ายวัคซีน
                  </div>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#0284C7', marginTop: '4px' }}>
                    TX-ID: {activeQrRecord.id} • {new Date(activeQrRecord.time).toLocaleString('th-TH')}
                  </div>
                </div>

                {/* QR Code and Detail Layout */}
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <div style={{ background: '#FFF', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <QRCodeSVG value={qrDataString} size={150} level="M" />
                    <div style={{ fontSize: '10px', textAlign: 'center', color: '#64748B', marginTop: '6px' }}>
                      Scan to Verify FEFO
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: '220px', fontSize: '12px', lineHeight: 1.6 }}>
                    <div><strong>ผู้ป่วย:</strong> {qrPatient?.name} (<strong>HN:</strong> <span style={{ fontFamily: 'monospace' }}>{activeQrRecord.patient_hn}</span>)</div>
                    <div><strong>สิทธิ์การรักษา:</strong> {qrPatient?.rights || 'บัตรทอง สปสช.'}</div>
                    <div><strong>ใบสั่งยา (Rx):</strong> <span style={{ fontFamily: 'monospace', color: '#0284C7' }}>{activeQrRecord.rx_id || '-'}</span></div>
                    <div style={{ margin: '6px 0', borderTop: '1px solid #F1F5F9', paddingTop: '6px' }}>
                      <strong style={{ fontSize: '13px', color: '#0F172A' }}>{qrVaccine?.name}</strong>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{qrVaccine?.full}</div>
                    </div>
                    <div><strong>จำนวนที่ฉีด:</strong> <span style={{ fontWeight: 800, color: '#059669' }}>{activeQrRecord.qty} {qrVaccine?.unit || 'dose'}</span></div>
                    <div><strong>Lot ที่จัดสรร:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#D97706' }}>{qrLots}</span></div>
                    {qrExpDates !== '-' && <div><strong>วันหมดอายุ:</strong> <span style={{ fontFamily: 'monospace', color: '#DC2626' }}>{qrExpDates}</span></div>}
                    <div><strong>คลังวัคซีน:</strong> {qrDept?.name}</div>
                    <div><strong>ผู้จ่ายยา/พยาบาล:</strong> {qrNurse?.name}</div>
                  </div>
                </div>

                {/* Footer Slip */}
                <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px dashed #CBD5E1', fontSize: '11px', color: '#64748B', textAlign: 'center' }}>
                  ตรวจสอบมาตรฐานห่วงโซ่ความเย็น (Cold Chain Authenticated 2-8°C) • ระบบ VCCM
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => window.print()}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  พิมพ์ใบยืนยัน
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    navigator.clipboard.writeText(qrDataString);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อมูล'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
