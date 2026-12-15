import React from 'react';
import { useVccm } from '../context/VccmContext';
import { DEPARTMENTS } from '../data/mockData';

export default function TemperatureMonitoringPage() {
  const { fridges, tempLogs, toggleFridgeDoor } = useVccm();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">ระบบติดตามอุณหภูมิ IoT Cold Chain (Real-Time Monitoring)</h1>
          <p className="page-subtitle">ตรวจสอบอุณหภูมิตู้เย็นเก็บวัคซีน 2-8°C, เซนเซอร์ประตูเปิดค้าง, และระบบแจ้งเตือนฉุกเฉิน</p>
        </div>
      </div>

      {/* Fridge Cards Grid */}
      <div className="grid grid-2 gap-md mb-lg">
        {fridges.map(f => {
          const logs = tempLogs[f.id] || [];
          const currentTemp = logs.length ? logs[logs.length - 1].temp : null;
          const isNormal = currentTemp !== null && currentTemp >= 2 && currentTemp <= 8;
          const deptObj = DEPARTMENTS.find(d => d.id === f.dept) || ({} as any);

          return (
            <div
              key={f.id}
              className="stat-card stat-card--clean"
              style={{
                borderColor: !isNormal ? 'rgba(248, 113, 113, 0.35)' : undefined,
                padding: '20px 22px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <div style={{ marginBottom: '6px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#F1F5F9', margin: 0 }}>{f.name}</h3>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>{f.name_en}</span>
                    {deptObj.name && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 500,
                          color: '#94A3B8',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '6px',
                          padding: '2px 8px',
                        }}
                      >
                        {deptObj.name}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    fontSize: '11.5px',
                    fontWeight: 500,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    whiteSpace: 'nowrap',
                    background: isNormal ? 'rgba(74, 222, 128, 0.08)' : 'rgba(248, 113, 113, 0.12)',
                    border: `1px solid ${isNormal ? 'rgba(74, 222, 128, 0.2)' : 'rgba(248, 113, 113, 0.28)'}`,
                    color: isNormal ? '#4ADE80' : '#F87171',
                  }}
                >
                  {isNormal ? 'Cold Chain Normal' : 'Temp Alert'}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: '16px',
                  paddingTop: '14px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginBottom: '6px' }}>
                    อุณหภูมิปัจจุบัน
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', 'JetBrains Mono', sans-serif",
                      fontVariantNumeric: 'tabular-nums',
                      fontSize: '34px',
                      fontWeight: 700,
                      letterSpacing: '-0.02em',
                      lineHeight: 1.1,
                      color: isNormal ? '#F8FAFC' : '#F87171',
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '4px',
                    }}
                  >
                    {currentTemp !== null ? (
                      <>
                        <span>{currentTemp.toFixed(1)}</span>
                        <span style={{ fontSize: '16px', fontWeight: 500, color: '#64748B' }}>°C</span>
                      </>
                    ) : (
                      'N/A'
                    )}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '8px' }}>
                    ช่วงมาตรฐาน 2.0°C – 8.0°C
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginBottom: '4px' }}>
                    สถานะประตู
                  </div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: f.door_open ? '#FBBF24' : '#E2E8F0',
                    }}
                  >
                    {f.door_open ? 'ประตูเปิดค้างอยู่' : 'ประตูปิดสนิท'}
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      style={{
                        borderColor: 'rgba(255, 255, 255, 0.12)',
                        color: '#CBD5E1',
                        fontSize: '12px',
                        fontWeight: 500,
                        padding: '6px 12px',
                      }}
                      onClick={() => toggleFridgeDoor(f.id)}
                    >
                      {f.door_open ? 'ปิดประตู' : 'ลองเปิดประตู'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
