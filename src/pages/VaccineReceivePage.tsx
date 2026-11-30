import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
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

  // State สำหรับ Modal แสดง QR Code / Barcode Label หลังบันทึกสำเร็จ
  const [receivedResult, setReceivedResult] = useState<null | {
    vaccineName: string;
    lotNumber: string;
    qty: number;
    expDate: string;
    mfgDate: string;
    serial: string;
    timestamp: string;
  }>(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const lotNum = lotNumber || `${vaccineId}-${new Date().toISOString().slice(0, 7).replace('-', '')}-999`;

    receiveStock({
      vaccine_id: vaccineId,
      qty: parseInt(qty as any),
      lot_number: lotNum,
      serial,
      mfg_date: mfgDate,
      exp_date: expDate,
      userId: currentUser.id,
    });

    const vObj = VACCINES.find(v => v.id === vaccineId);

    // เปิด Modal แสดง QR Code สติกเกอร์สำหรับแปะขวด/กล่องวัคซีน
    setReceivedResult({
      vaccineName: vObj ? `${vObj.name} - ${vObj.full}` : vaccineId,
      lotNumber: lotNum,
      qty: parseInt(qty as any),
      expDate,
      mfgDate,
      serial: serial || '-',
      timestamp: new Date().toLocaleString('th-TH')
    });
  };

  const qrDataString = receivedResult
    ? JSON.stringify({
      lot: receivedResult.lotNumber,
      vaccine: vaccineId,
      exp: receivedResult.expDate,
      sn: receivedResult.serial,
      vccm_id: `VCCM-LOT-${receivedResult.lotNumber}`
    })
    : '';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">รับวัคซีนเข้าคลังหลัก (Vaccine Receiving)</h1>
          <p className="page-subtitle">บันทึกรับวัคซีนลอตใหม่เข้าสู่ระบบคลังหลัก</p>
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
                onChange={(e) => setQty(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="grid grid-2 gap-md mb-md">
            <div className="form-group">
              <label className="form-label">LOT NUMBER <span style={{ color: '#FF4560' }}>*</span></label>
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
              <label className="form-label">SERIAL NUMBER</label>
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
              <label className="form-label">วันผลิต (MFG DATE) <span style={{ color: '#FF4560' }}>*</span></label>
              <input
                type="date"
                className="form-input"
                value={mfgDate}
                onChange={(e) => setMfgDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">วันหมดอายุ (EXP DATE) <span style={{ color: '#FF4560' }}>*</span></label>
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

      {/* QR Code Label Print Modal */}
      {receivedResult && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          <div className="modal-card" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">บันทึกสำเร็จ: QR Code ฉลากติดวัคซีน</h3>
              <button className="modal-close" onClick={() => { setReceivedResult(null); setCurrentPage('inventory-main'); }}>✕</button>
            </div>

            <div className="modal-body" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                พิมพ์สติกเกอร์ QR Code เพื่อนำไปติดบนกล่องบรรจุภัณฑ์หรือขวดวัคซีนสำหรับการสแกนจ่าย/ติดตาม Cold Chain
              </p>

              {/* Printable Sticker Preview Card */}
              <div
                id="printable-label"
                style={{
                  background: '#FFFFFF',
                  color: '#111827',
                  padding: '20px',
                  borderRadius: '10px',
                  border: '2px dashed #9CA3AF',
                  display: 'flex',
                  gap: '20px',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
                }}
              >
                {/* QR Code */}
                <div style={{ background: '#FFF', padding: '6px', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                  <QRCodeSVG value={qrDataString} size={110} level="M" />
                </div>

                {/* Label Info */}
                <div style={{ textAlign: 'left', fontSize: '12px', lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 800, fontSize: '15px', color: '#0F172A', marginBottom: '2px' }}>
                    {receivedResult.vaccineName}
                  </div>
                  <div><strong>LOT:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0284C7' }}>{receivedResult.lotNumber}</span></div>
                  <div><strong>EXP:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#DC2626' }}>{receivedResult.expDate}</span></div>
                  <div><strong>QTY:</strong> {receivedResult.qty} โดส</div>
                  <div style={{ fontSize: '10px', color: '#64748B', marginTop: '4px' }}>
                    🧊 VCCM Cold Chain • 2-8°C
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => window.print()}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  พิมพ์ QR code
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => { setReceivedResult(null); setCurrentPage('inventory-main'); }}
                >
                  เสร็จสิ้น (ไปคลังหลัก)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
