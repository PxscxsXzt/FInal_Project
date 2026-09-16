import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';

export default function LineSettingsPage() {
  const { lineConsoleMsgs, dispatchLineAlert, showToast } = useVccm();
  const [token, setToken] = useState('LINE_CHANNEL_ACCESS_TOKEN_PLACEHOLDER');
  const [lowTemp, setLowTemp] = useState(2);
  const [highTemp, setHighTemp] = useState(8);

  const handleTestAlert = () => {
    dispatchLineAlert('🧪 [TEST ALERT] ทดสอบระบบแจ้งเตือน LINE', 'ระบบส่งข้อความทดสอบจาก VCCM Cold Chain System', 'info');
    showToast('info', 'ส่งข้อความทดสอบแล้ว', 'ตรวจสอบข้อความได้ในแผง LINE Console');
  };

  const handleSave = (e) => {
    e.preventDefault();
    showToast('success', 'บันทึกสำเร็จ', 'อัปเดตการตั้งค่า LINE Notification เรียบร้อยแล้ว');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">💬 ตั้งค่าระบบแจ้งเตือน LINE Notify / Messaging API</h1>
          <p className="page-subtitle">จัดการ Token การส่งการแจ้งเตือนฉุกเฉินเมื่อเกิดกรณีอุณหภูมิเกิน หรือตู้เย็นเปิดค้าง</p>
        </div>
      </div>

      <div className="grid grid-2 gap-md mb-lg">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">⚙️ LINE API Configuration</h3>
          </div>
          <form onSubmit={handleSave}>
            <div className="form-group mb-md">
              <label className="form-label">LINE Channel Access Token / Notify Token</label>
              <input type="password" className="form-input" value={token} onChange={(e) => setToken(e.target.value)} />
            </div>

            <div className="form-group mb-md">
              <label className="form-label">LINE Group ID</label>
              <input type="text" className="form-input" value="Cxxxxxxxxxxxxxxxxx" disabled />
            </div>

            <div className="grid grid-2 gap-md mb-lg">
              <div className="form-group">
                <label className="form-label">เกณฑ์อุณหภูมิต่ำสุด (°C)</label>
                <input type="number" className="form-input" value={lowTemp} onChange={(e) => setLowTemp(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">เกณฑ์อุณหภูมิสูงสุด (°C)</label>
                <input type="number" className="form-input" value={highTemp} onChange={(e) => setHighTemp(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn btn-outline" onClick={handleTestAlert}>🧪 ส่งข้อความทดสอบ</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>บันทึกการตั้งค่า</button>
            </div>
          </form>
        </div>

        {/* Console Log Output */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📟 Real-Time LINE Alert Output Console</h3>
          </div>
          <div style={{ background: '#060A12', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', padding: '12px', borderRadius: 'var(--radius-md)', height: '240px', overflowY: 'auto', border: '1px solid var(--border)' }}>
            {lineConsoleMsgs.length === 0 ? (
              <span style={{ color: 'var(--text-muted)' }}>ยังไม่มีข้อความแจ้งเตือน...</span>
            ) : (
              lineConsoleMsgs.map((m, idx) => {
                const cls = m.type === 'danger' ? 'line-msg-alert' : m.type === 'warning' ? 'line-msg-warn' : 'line-msg-system';
                return (
                  <div key={idx} style={{ marginBottom: '4px' }}>
                    <span className="line-msg-time">[{m.ts}]</span> <span className={cls}>{m.title}</span> — {m.body}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
