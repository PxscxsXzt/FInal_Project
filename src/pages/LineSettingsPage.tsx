import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';

export default function LineSettingsPage() {
  const { lineConsoleMsgs, dispatchLineAlert, showToast } = useVccm();

  // Connection Config
  const [token, setToken] = useState('LINE_CHANNEL_ACCESS_TOKEN_PLACEHOLDER');
  const [channelSecret, setChannelSecret] = useState('sec_xxxxxxxxxxxxxxxxxxxxxx');
  const [groupId, setGroupId] = useState('C8924b102948019a82019482');
  const [webhookUrl, setWebhookUrl] = useState('https://vccm-hospital.moph.go.th/api/line/webhook');
  const [botStatus, setBotStatus] = useState<'connected' | 'testing' | 'disconnected'>('connected');

  // Trigger Thresholds
  const [lowTemp, setLowTemp] = useState(2.0);
  const [highTemp, setHighTemp] = useState(8.0);
  const [doorAlertSecs, setDoorAlertSecs] = useState(180); // 3 นาที
  const [notifyExpiring, setNotifyExpiring] = useState(true);
  const [notifyExcursion, setNotifyExcursion] = useState(true);
  const [notifyDoor, setNotifyDoor] = useState(true);

  const handleTestAlert = () => {
    setBotStatus('testing');
    setTimeout(() => {
      dispatchLineAlert(
        '🧪 [TEST ALERT] ทดสอบระบบแจ้งเตือน LINE Messaging API',
        'ระบบส่งข้อความทดสอบจาก VCCM Cold Chain IoT Monitor • เชื่อมต่อสำเร็จผ่าน Channel ID',
        'info'
      );
      showToast('info', 'ส่งข้อความทดสอบสำเร็จ', 'ข้อความถูกส่งไปยังกลุ่ม LINE พยาบาล/เภสัชกรแล้ว');
      setBotStatus('connected');
    }, 600);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('success', 'บันทึกสำเร็จ', 'อัปเดตการตั้งค่าการเชื่อมต่อ LINE Notification เรียบร้อยแล้ว');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">ตั้งค่าระบบเชื่อมต่อ LINE  (Messaging API / Notify)</h1>
          <p className="page-subtitle">กำหนด Token, Channel Secret และ Group ID สำหรับส่งการแจ้งเตือนฉุกเฉินเมื่ออุณหภูมิผิดปกติหรือตู้เย็นเปิดค้างเข้ากลุ่ม LINE บุคลากร</p>
        </div>
      </div>

      <div className="grid grid-2 gap-md mb-lg">
        {/* Left: LINE API Configuration Form */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title"> LINE Developer Messaging API Configuration</h3>
            <span className={`status-badge ${botStatus === 'connected' ? 'success' : botStatus === 'testing' ? 'warning' : 'danger'}`}>
              {botStatus === 'connected' ? '🟢 เชื่อมต่อแล้ว (Connected)' : botStatus === 'testing' ? '🟡 กำลังทดสอบ...' : '🔴 ยังไม่เชื่อมต่อ'}
            </span>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-group mb-md">
              <label className="form-label">
                Channel Access Token (Long-Lived) <span style={{ color: '#FF4560' }}>*</span>
              </label>
              <input
                type="password"
                className="form-input"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ใส่ Channel Access Token จาก LINE Developers Console"
                required
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                รับ Token จาก LINE Developers Console ➔ Messaging API tab
              </span>
            </div>

            <div className="grid grid-2 gap-md mb-md">
              <div className="form-group">
                <label className="form-label">Channel Secret</label>
                <input
                  type="password"
                  className="form-input"
                  value={channelSecret}
                  onChange={(e) => setChannelSecret(e.target.value)}
                  placeholder="32 characters"
                />
              </div>

              <div className="form-group">
                <label className="form-label">LINE Group ID / Room ID <span style={{ color: '#FF4560' }}>*</span></label>
                <input
                  type="text"
                  className="form-input"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  placeholder="เช่น Cxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  required
                />
              </div>
            </div>

            <div className="form-group mb-md">
              <label className="form-label">Webhook URL (สำหรับรับคำสั่งจาก LINE Chatbot)</label>
              <input
                type="text"
                className="form-input"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
              />
            </div>

            <div className="card-header" style={{ marginTop: '16px', marginBottom: '10px', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
                เงื่อนไขการส่งแจ้งเตือนเข้า LINE (Alert Triggers)
              </h4>
            </div>

            <div className="grid grid-2 gap-md mb-md">
              <div className="form-group">
                <label className="form-label">เกณฑ์อุณหภูมิต่ำสุด (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={lowTemp}
                  onChange={(e) => setLowTemp(parseFloat(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">เกณฑ์อุณหภูมิสูงสุด (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={highTemp}
                  onChange={(e) => setHighTemp(parseFloat(e.target.value))}
                />
              </div>
            </div>

            <div className="form-group mb-md">
              <label className="form-label">แจ้งเตือนเมื่อตู้เย็นเปิดค้างเกิน (วินาที)</label>
              <input
                type="number"
                className="form-input"
                value={doorAlertSecs}
                onChange={(e) => setDoorAlertSecs(parseInt(e.target.value))}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={notifyExcursion} onChange={(e) => setNotifyExcursion(e.target.checked)} />
                <span>แจ้งเตือนฉุกเฉินทันทีเมื่ออุณหภูมิหลุดช่วง 2.0°C - 8.0°C (Cold Chain Excursion)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={notifyDoor} onChange={(e) => setNotifyDoor(e.target.checked)} />
                <span>แจ้งเตือนเมื่อตรวจพบประตูตู้เย็นเปิดค้างเกินเกณฑ์ที่กำหนด</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={notifyExpiring} onChange={(e) => setNotifyExpiring(e.target.checked)} />
                <span>สรุปรายงานรายสัปดาห์: แจ้งเตือน Lot วัคซีนที่ใกล้หมดอายุ (FEFO Warning ≤ 90 วัน)</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleTestAlert}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                ส่งข้อความเข้า LINE
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                บันทึกการเชื่อมต่อ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

