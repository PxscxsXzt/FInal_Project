import React from 'react';
import { useVccm } from '../context/VccmContext';
import { MONTHLY_STATS } from '../data/mockData';

export default function ReportsAnalyticsPage() {
  const { lots, showToast } = useVccm();

  const exportDataCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,ID,Vaccine,Lot,Qty,Dept,ExpDate\n";
    lots.forEach(l => {
      csvContent += `${l.id},${l.vaccine_id},${l.lot_number},${l.qty_remaining},${l.dept_id},${l.exp_date}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `VCCM_Inventory_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('success', 'ส่งออกข้อมูลสำเร็จ', 'ดาวน์โหลดไฟล์ CSV เรียบร้อยแล้ว');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📊 รายงานสรุปและการส่งออกข้อมูล (Analytics & Export)</h1>
          <p className="page-subtitle">รายงานสรุปการรับ-จ่าย-สูญเสียวัคซีนประจำเดือน พร้อมส่งออกไฟล์ CSV</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-outline" onClick={exportDataCSV}>📥 ส่งออกข้อมูล CSV</button>
          <button className="btn btn-primary" onClick={() => window.print()}>🖨️ พิมพ์รายงาน</button>
        </div>
      </div>

      <div className="card mb-lg">
        <div className="card-header">
          <h3 className="card-title">📈 สรุปสถิติตามรอบเดือน (6 เดือนย้อนหลัง)</h3>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>เดือน</th>
                <th>รับเข้าคลัง (โดส)</th>
                <th>จ่ายให้ผู้ป่วย (โดส)</th>
                <th>สูญเสีย/ทิ้ง (โดส)</th>
              </tr>
            </thead>
            <tbody>
              {MONTHLY_STATS.months.map((m, idx) => (
                <tr key={m}>
                  <td><strong>{m}</strong></td>
                  <td style={{ color: '#00D4FF', fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{MONTHLY_STATS.received[idx]}</td>
                  <td style={{ color: '#00E396', fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{MONTHLY_STATS.dispensed[idx]}</td>
                  <td style={{ color: '#FF4560', fontFamily: 'JetBrains Mono', fontWeight: '700' }}>{MONTHLY_STATS.wastage[idx]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
