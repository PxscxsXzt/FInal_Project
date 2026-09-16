import React from 'react';
import { useVccm } from '../context/VccmContext';
import { DEPARTMENTS } from '../data/mockData';

export default function TemperatureMonitoringPage() {
  const { fridges, tempLogs, toggleFridgeDoor, triggerExcursionTest } = useVccm();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">🌡️ ระบบติดตามอุณหภูมิ IoT Cold Chain (Real-Time Monitoring)</h1>
          <p className="page-subtitle">ตรวจสอบอุณหภูมิตู้เย็นเก็บวัคซีน 2-8°C, เซนเซอร์ประตูเปิดค้าง, และระบบแจ้งเตือนฉุกเฉิน</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-danger" onClick={triggerExcursionTest}>
            🔥 จำลองอุณหภูมิสูงเกิน (Excursion Test)
          </button>
        </div>
      </div>

      {/* Fridge Cards Grid */}
      <div className="grid grid-2 gap-md mb-lg">
        {fridges.map(f => {
          const logs = tempLogs[f.id] || [];
          const currentTemp = logs.length ? logs[logs.length - 1].temp : null;
          const isNormal = currentTemp !== null && currentTemp >= 2 && currentTemp <= 8;
          const deptObj = DEPARTMENTS.find(d => d.id === f.dept) || {};

          return (
            <div key={f.id} className="card" style={{ borderTop: `3px solid ${isNormal ? '#00E396' : '#FF4560'}` }}>
              <div className="card-header">
                <div>
                  <h3 className="card-title">{f.name} ({f.name_en})</h3>
                  <span className="tag" style={{ background: `${deptObj.color}20`, color: deptObj.color }}>{deptObj.name}</span>
                </div>
                <span className={`status-badge ${isNormal ? 'success' : 'danger'}`}>
                  {isNormal ? '🟢 Cold Chain Normal' : '🚨 TEMP ALERT!'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '16px 0' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>อุณหภูมิปัจจุบัน</div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '38px', fontWeight: '800', color: isNormal ? '#00E396' : '#FF4560' }}>
                    {currentTemp !== null ? `${currentTemp.toFixed(1)}°C` : 'N/A'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ช่วงมาตรฐาน: 2.0°C - 8.0°C</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>สถานะประตู</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', marginTop: '4px' }}>
                    {f.door_open ? (
                      <span style={{ color: '#FFB347' }}>🚪 เปิดค้างอยู่</span>
                    ) : (
                      <span style={{ color: '#00E396' }}>🔒 ปิดสนิท</span>
                    )}
                  </div>
                  <button 
                    className="btn btn-sm btn-outline" 
                    style={{ marginTop: '8px' }} 
                    onClick={() => toggleFridgeDoor(f.id)}
                  >
                    {f.door_open ? 'ปิดประตู' : 'ลองเปิดประตู'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
