import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useVccm } from '../../context/VccmContext';
import { DEPARTMENTS, HOSPITAL_INFO } from '../../data/mockData';

export default function Topbar({ setCurrentPage }) {
  const { currentUser } = useAuth();
  const { triggerExcursionTest } = useVccm();
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      setTimeStr(new Date().toLocaleTimeString('th-TH', { hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentDeptObj = DEPARTMENTS.find(d => d.id === currentUser?.dept) || DEPARTMENTS[0];

  return (
    <header id="topbar">
      <div className="topbar-left">
        <div className="dept-indicator" title={`${HOSPITAL_INFO.name} (รหัส สปสช: ${HOSPITAL_INFO.moph_code})`}>
          <span className="dept-dot" style={{ background: currentDeptObj.color }}></span>
          <span style={{ fontWeight: '800' }}>🏥 {HOSPITAL_INFO.name}</span>
          <span style={{ opacity: 0.6, fontSize: '11px' }}>| {currentDeptObj.name}</span>
        </div>
        <div className="iot-live-pill" title="ระบบติดตามอุณหภูมิเซนเซอร์ Datalogger ทำงานปกติ">
          <span className="pulse-dot green"></span>
          <span>Cold Chain IoT Stream: Active</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-time">{timeStr}</div>

        <button 
          className="topbar-btn" 
          style={{ background: 'rgba(255,69,96,0.15)', borderColor: 'rgba(255,69,96,0.4)', color: '#FF4560' }}
          onClick={triggerExcursionTest}
          title="จำลองสถานการณ์ตู้เย็นขัดข้อง/ไฟฟ้าดับเพื่อทดสอบแผนฉุกเฉิน Cold Chain"
        >
          🚨 แผนฉุกเฉิน Cold Chain
        </button>

        <button className="topbar-btn" onClick={() => setCurrentPage('scanner')} title="สแกนบาร์โค้ดวัคซีน">
          📷 สแกน 2D Barcode
        </button>

        <button className="topbar-btn alert-btn" onClick={() => setCurrentPage('line-settings')} title="LINE Console">
          💬 LINE Alert Console
        </button>
      </div>
    </header>
  );
}
