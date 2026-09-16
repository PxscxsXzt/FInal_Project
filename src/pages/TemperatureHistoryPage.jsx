import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';

export default function TemperatureHistoryPage() {
  const { tempLogs, fridges } = useVccm();
  const [selectedFridge, setSelectedFridge] = useState('fridge_main');
  const [statusFilter, setStatusFilter] = useState('all');

  let logs = tempLogs[selectedFridge] || [];
  logs = logs.slice().reverse();
  if (statusFilter === 'normal') {
    logs = logs.filter(l => l.temp >= 2 && l.temp <= 8);
  } else if (statusFilter === 'abnormal') {
    logs = logs.filter(l => l.temp < 2 || l.temp > 8);
  }

  const fridgeObj = fridges.find(f => f.id === selectedFridge) || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📈 ประวัติบันทึกอุณหภูมิ Cold Chain ย้อนหลัง</h1>
          <p className="page-subtitle">ตรวจสอบ Log อุณหภูมิตู้เย็นย้อนหลังเพื่อการประกันคุณภาพวัคซีน (Quality Assurance)</p>
        </div>
      </div>

      <div className="card mb-md">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <label className="form-label" style={{ margin: 0 }}>เลือกตู้เย็น:</label>
          <select 
            className="form-select" 
            style={{ maxWidth: '240px' }}
            value={selectedFridge}
            onChange={(e) => setSelectedFridge(e.target.value)}
          >
            {fridges.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <select 
            className="form-select" 
            style={{ maxWidth: '200px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">ทุกสถานะอุณหภูมิ</option>
            <option value="normal">🟢 ปกติ (2-8°C)</option>
            <option value="abnormal">🚨 ผิดปกติ (Excursion)</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>เวลาที่บันทึก</th>
                <th>ชื่อตู้เย็น</th>
                <th>อุณหภูมิ (°C)</th>
                <th>สถานะเกณฑ์ 2-8°C</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    ไม่พบข้อมูลที่ตรงกับเงื่อนไข
                  </td>
                </tr>
              ) : (
                logs.map((l, idx) => {
                  const isNormal = l.temp >= 2 && l.temp <= 8;
                  return (
                    <tr key={idx}>
                      <td style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-secondary)' }}>
                        {new Date(l.time).toLocaleString('th-TH')}
                      </td>
                      <td>{fridgeObj.name || selectedFridge}</td>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: isNormal ? '#00E396' : '#FF4560', fontSize: '15px' }}>
                        {l.temp.toFixed(1)}°C
                      </td>
                      <td>
                        <span className={`status-badge ${isNormal ? 'success' : 'danger'}`}>
                          {isNormal ? '🟢 ปกติ' : '🚨 ผิดปกติ (Excursion)'}
                        </span>
                      </td>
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
