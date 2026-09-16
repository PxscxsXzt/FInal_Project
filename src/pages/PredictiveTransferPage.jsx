import React from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, VACCINES } from '../data/mockData';

export default function PredictiveTransferPage() {
  const { transferSuggestions, approveTransferSuggestion } = useVccm();
  const { currentUser } = useAuth();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">🤖 AI ระบบแนะนำการโอนย้ายวัคซีน (Predictive Stock Transfer)</h1>
          <p className="page-subtitle">วิเคราะห์อัตราการใช้วัคซีนและวันหมดอายุ (FEFO Analytics) เพื่อโอนย้ายวัคซีนก่อนหมดอายุ ลดการสูญเสียเป็น 0%</p>
        </div>
      </div>

      <div className="grid grid-1 gap-md">
        {transferSuggestions.map(ts => {
          const vacc = VACCINES.find(v => v.id === ts.vaccine_id) || {};
          const fromDept = DEPARTMENTS.find(d => d.id === ts.from_dept) || {};
          const toDept = DEPARTMENTS.find(d => d.id === ts.to_dept) || {};
          const isPending = ts.status === 'pending';

          return (
            <div key={ts.id} className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div className="card-header">
                <h3 className="card-title">
                  🤖 คำแนะนำโอนย้าย: {vacc.name} ({vacc.full})
                </h3>
                <span className={`status-badge ${isPending ? 'warning' : 'success'}`}>
                  {isPending ? '⏳ รอดำเนินการ' : '✅ โอนย้ายแล้ว'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '12px 0' }}>
                <div style={{ flex: 1, background: 'var(--bg-elevated)', padding: '12px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>คลังต้นทาง</div>
                  <div style={{ fontWeight: '700', color: fromDept.color }}>{fromDept.name}</div>
                </div>
                <div style={{ fontSize: '24px', color: 'var(--primary)' }}>➔</div>
                <div style={{ flex: 1, background: 'var(--bg-elevated)', padding: '12px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>คลังปลายทาง</div>
                  <div style={{ fontWeight: '700', color: toDept.color }}>{toDept.name}</div>
                </div>
                <div style={{ flex: 1, background: 'var(--primary-dim)', border: '1px solid var(--primary-glow)', padding: '12px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--primary)' }}>จำนวนที่แนะนำ</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontWeight: '800', fontSize: '20px', color: 'var(--primary)' }}>
                    {ts.qty_suggest} {vacc.unit || 'dose'}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                💡 <strong>เหตุผลวิเคราะห์จาก AI:</strong> {ts.reason}
              </p>

              {isPending && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button className="btn btn-primary" onClick={() => approveTransferSuggestion(ts.id, currentUser.id)}>
                    ✅ อนุมัติโอนย้ายตามคำแนะนำ AI
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
