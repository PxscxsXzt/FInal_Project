import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { VACCINES, DEPARTMENTS } from '../data/mockData';

interface Vaccine {
  id: string;
  name: string;
  full: string;
  unit: string;
  temp_min: number;
  temp_max: number;
  epi?: boolean;
}

interface Department {
  id: string;
  name: string;
  name_en?: string;
  icon?: string;
  color: string;
  note?: string;
}

interface BarcodeScannerPageProps {
  setCurrentPage?: (page: string) => void;
}

export default function BarcodeScannerPage({ setCurrentPage }: BarcodeScannerPageProps) {
  const { lots } = useVccm();
  const [selectedLotNum, setSelectedLotNum] = useState('');

  const activeLot = lots.find(l => l.lot_number === selectedLotNum);
  const vacc = (activeLot ? VACCINES.find(v => v.id === activeLot.vaccine_id) : undefined) as Vaccine | undefined;
  const dept = (activeLot ? DEPARTMENTS.find(d => d.id === activeLot.dept_id) : undefined) as Department | undefined;
  const isUrgent = activeLot ? activeLot.days_left <= 30 : false;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">QR code</h1>
          <p className="page-subtitle">QR code Scanner & Verification</p>
        </div>
      </div>

      <div className="grid grid-2 gap-md">
        {/* Scanner Box */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">QR code Scanner Simulator</h3>
          </div>
          <div style={{ background: '#000', border: '2px dashed var(--primary)', borderRadius: 'var(--radius-md)', height: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '50%', left: '10%', right: '10%', height: '2px', background: '#FF4560', boxShadow: '0 0 10px #FF4560' }}></div>
            <div style={{ fontSize: '42px', marginBottom: '8px' }}></div>
            <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '600' }}>(Scanning Target Active)</div>
          </div>
        </div>

        {/* Scan Result */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">ผลการสแกน QR code (Scan Result)</h3>
          </div>
          {!activeLot ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              กรุณาเลือกหรือสแกน QR code
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="tag" style={{ background: `${dept?.color || '#00D4FF'}20`, color: dept?.color || '#00D4FF', fontSize: '12px', fontWeight: '700' }}>
                  {dept?.name || 'ไม่ระบุแผนก'}
                </span>
                <span className={`status-badge ${isUrgent ? 'danger' : 'success'}`}>
                  {isUrgent ? '🔴 ต้องรีบใช้ (FEFO 1st)' : '🟢 ปกติ'}
                </span>
              </div>

              <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary)', marginBottom: '4px' }}>
                {vacc?.name || activeLot.vaccine_id} {vacc?.full ? `- ${vacc.full}` : ''}
              </h2>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Lot Number: {activeLot.lot_number}
              </div>

              <div className="grid grid-2 gap-sm" style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '12px', marginBottom: '16px' }}>
                <div><strong>Serial Number:</strong> <span style={{ fontFamily: 'JetBrains Mono' }}>{activeLot.serial}</span></div>
                <div><strong>จำนวนคงเหลือ:</strong> <span style={{ fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{activeLot.qty_remaining} {vacc?.unit || 'dose'}</span></div>
                <div><strong>วันผลิต:</strong> {activeLot.mfg_date}</div>
                <div><strong>วันหมดอายุ:</strong> <span style={{ color: isUrgent ? '#FF4560' : 'var(--text-primary)', fontWeight: '700' }}>{activeLot.exp_date}</span></div>
                <div><strong>อายุคงเหลือ:</strong> {activeLot.days_left} วัน ({activeLot.pct_life}%)</div>
                <div><strong>Cold Chain:</strong> {vacc ? `${vacc.temp_min}-${vacc.temp_max}°C` : '2-8°C'}</div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setCurrentPage && setCurrentPage('dispense')}>
                  จ่ายวัคซีน
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
