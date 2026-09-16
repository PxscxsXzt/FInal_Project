import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, USERS, VACCINES } from '../data/mockData';

export default function RequisitionApprovePage() {
  const { requisitions, approveRequisition, rejectRequisition } = useVccm();
  const { currentUser } = useAuth();

  const [rejectingReqId, setRejectingReqId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const isPharmacist = currentUser.role === 'pharmacist';

  const handleApprove = (reqId) => {
    approveRequisition(reqId, currentUser.id);
  };

  const handleConfirmReject = () => {
    if (rejectingReqId) {
      rejectRequisition(rejectingReqId, currentUser.id, rejectReason || 'ไม่ระบุเหตุผล');
      setRejectingReqId(null);
      setRejectReason('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">✅ อนุมัติใบเบิกวัคซีน (Requisition Approval Workflow)</h1>
          <p className="page-subtitle">พิจารณาอนุมัติ/ปฏิเสธใบเบิกวัคซีน พร้อมตัดสต็อกคลังหลักและเพิ่มสต็อกคลังย่อยอัตโนมัติ</p>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="table">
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
              {requisitions.map(req => {
                const deptObj = DEPARTMENTS.find(d => d.id === req.dept) || {};
                const userObj = USERS.find(u => u.id === req.created_by) || {};
                const isPending = req.status === 'pending';
                const isApproved = req.status === 'approved';

                return (
                  <tr key={req.id}>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--primary)' }}>{req.id}</td>
                    <td>
                      <span className="tag" style={{ background: `${deptObj.color}20`, color: deptObj.color, fontWeight: '600' }}>
                        {deptObj.name || req.dept}
                      </span>
                    </td>
                    <td>{userObj.name || req.created_by}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {req.items.map((i, idx) => {
                          const vObj = VACCINES.find(v => v.id === i.vaccine_id) || {};
                          return (
                            <span key={idx} style={{ fontSize: '12px' }}>
                              • <strong>{vObj.name || i.vaccine_id}</strong>: {i.qty_requested} {vObj.unit || 'dose'}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{req.reason || '-'}</td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(req.created_at).toLocaleString('th-TH')}</td>
                    <td>
                      <span className={`status-badge ${isApproved ? 'success' : isPending ? 'warning' : 'danger'}`}>
                        {isApproved ? '✅ อนุมัติแล้ว' : isPending ? '⏳ รอดำเนินการ' : '❌ ปฏิเสธ'}
                      </span>
                    </td>
                    <td>
                      {isPending && isPharmacist ? (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-sm btn-success" onClick={() => handleApprove(req.id)}>อนุมัติ</button>
                          <button className="btn btn-sm btn-danger" onClick={() => setRejectingReqId(req.id)}>ปฏิเสธ</button>
                        </div>
                      ) : isApproved ? (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          อนุมัติโดย: {USERS.find(u => u.id === req.approved_by)?.name || req.approved_by}
                        </span>
                      ) : (
                        <span style={{ fontSize: '11px', color: '#FF4560' }}>เหตุผล: {req.reject_reason || '-'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectingReqId && (
        <div className="modal-overlay">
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
                placeholder="เช่น สต็อกคลังหลักไม่เพียงพอ / ข้อมูลเบิกซ้ำซ้อน"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button className="btn btn-outline" onClick={() => setRejectingReqId(null)}>ยกเลิก</button>
                <button className="btn btn-danger" onClick={handleConfirmReject}>ยืนยันปฏิเสธใบเบิก</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
