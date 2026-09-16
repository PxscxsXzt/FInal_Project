import React from 'react';
import { useVccm } from '../context/VccmContext';
import { USERS } from '../data/mockData';

export default function AuditTrailPage() {
  const { auditTrail } = useVccm();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📜 บันทึกประวัติการทำรายการ (Audit Trail & Activity Logs)</h1>
          <p className="page-subtitle">บันทึกทุกกิจกรรมและคำสั่งในระบบเพื่อความโปร่งใสและการตรวจสอบย้อนหลัง (Traceability)</p>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="table">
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
              {auditTrail.map(log => {
                const u = USERS.find(usr => usr.id === log.user) || {};
                return (
                  <tr key={log.id}>
                    <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{log.id}</td>
                    <td style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: 'var(--text-muted)' }}>
                      {new Date(log.time).toLocaleString('th-TH')}
                    </td>
                    <td><strong>{u.name || log.user}</strong></td>
                    <td><span className="tag" style={{ background: 'var(--primary-dim)', color: 'var(--primary)', fontWeight: '600' }}>{log.action}</span></td>
                    <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{log.details || '-'}</td>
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
