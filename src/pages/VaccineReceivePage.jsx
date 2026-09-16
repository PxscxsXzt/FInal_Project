import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { VACCINES } from '../data/mockData';

export default function VaccineReceivePage({ setCurrentPage }) {
  const { receiveStock } = useVccm();
  const { currentUser } = useAuth();

  const [vaccineId, setVaccineId] = useState('BCG');
  const [qty, setQty] = useState(100);
  const [lotNumber, setLotNumber] = useState('');
  const [serial, setSerial] = useState('');
  const [mfgDate, setMfgDate] = useState(new Date().toISOString().slice(0, 10));
  const [expDate, setExpDate] = useState('2027-09-09');

  const handleSubmit = (e) => {
    e.preventDefault();
    const lotNum = lotNumber || `${vaccineId}-${new Date().toISOString().slice(0,7).replace('-','')}-999`;
    receiveStock({
      vaccine_id: vaccineId,
      qty: parseInt(qty),
      lot_number: lotNum,
      serial,
      mfg_date: mfgDate,
      exp_date: expDate,
      userId: currentUser.id,
    });
    setCurrentPage('inventory-main');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📦 รับวัคซีนเข้าคลังหลัก (Vaccine Receiving)</h1>
          <p className="page-subtitle">บันทึกรับวัคซีนลอตใหม่เข้าสู่ระบบคลังหลัก ถอดรหัส Lot Number และกำหนดช่วงวันหมดอายุ</p>
        </div>
      </div>

      <div className="card max-w-700" style={{ margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-2 gap-md mb-md">
            <div className="form-group">
              <label className="form-label">เลือกประเภทวัคซีน <span style={{ color: '#FF4560' }}>*</span></label>
              <select 
                className="form-select" 
                value={vaccineId} 
                onChange={(e) => setVaccineId(e.target.value)} 
                required
              >
                {VACCINES.map(v => <option key={v.id} value={v.id}>{v.id} - {v.full}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">จำนวนที่รับเข้า (โดส/vial) <span style={{ color: '#FF4560' }}>*</span></label>
              <input 
                type="number" 
                className="form-input" 
                min="1" 
                value={qty} 
                onChange={(e) => setQty(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div className="grid grid-2 gap-md mb-md">
            <div className="form-group">
              <label className="form-label">Lot Number <span style={{ color: '#FF4560' }}>*</span></label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="ตัวอย่าง: FLU-202509-099" 
                value={lotNumber} 
                onChange={(e) => setLotNumber(e.target.value)} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Serial Number</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="ตัวอย่าง: SN883921" 
                value={serial} 
                onChange={(e) => setSerial(e.target.value)} 
              />
            </div>
          </div>

          <div className="grid grid-2 gap-md mb-lg">
            <div className="form-group">
              <label className="form-label">วันผลิต (MFG Date) <span style={{ color: '#FF4560' }}>*</span></label>
              <input 
                type="date" 
                className="form-input" 
                value={mfgDate} 
                onChange={(e) => setMfgDate(e.target.value)} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">วันหมดอายุ (EXP Date) <span style={{ color: '#FF4560' }}>*</span></label>
              <input 
                type="date" 
                className="form-input" 
                value={expDate} 
                onChange={(e) => setExpDate(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={() => setCurrentPage('inventory-main')}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary">บันทึกรับเข้าคลังหลัก</button>
          </div>
        </form>
      </div>
    </div>
  );
}
