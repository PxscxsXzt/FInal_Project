import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { useAuth } from '../context/AuthContext';
import { VACCINES, DEPARTMENTS } from '../data/mockData';

export default function RequisitionCreatePage({ setCurrentPage }) {
  const { requisitions, setRequisitions, dispatchLineAlert, showToast } = useVccm();
  const { currentUser } = useAuth();

  const currentDept = currentUser.dept === 'main' ? 'dept1' : currentUser.dept;
  const deptObj = DEPARTMENTS.find(d => d.id === currentDept) || {};

  const [reason, setReason] = useState('');
  const [items, setItems] = useState([{ vaccine_id: 'FLU', qty_requested: 10 }]);

  const handleAddItem = () => {
    setItems([...items, { vaccine_id: 'COVID', qty_requested: 10 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    } else {
      showToast('warning', 'เตือน', 'ต้องมีรายการวัคซีนอย่างน้อย 1 รายการ');
    }
  };

  const handleItemChange = (index, field, val) => {
    const updated = [...items];
    updated[index][field] = field === 'qty_requested' ? parseInt(val) || 1 : val;
    setItems(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const reqId = `REQ-00${requisitions.length + 1}`;
    const newReq = {
      id: reqId,
      created_by: currentUser.id,
      dept: currentDept,
      status: 'pending',
      created_at: new Date().toISOString(),
      reason,
      items,
    };

    setRequisitions(prev => [newReq, ...prev]);
    dispatchLineAlert('📝 [NEW REQUISITION] มีใบเบิกใหม่', `${reqId} จาก ${deptObj.name}: ${items.map(i => `${i.vaccine_id} ${i.qty_requested}`).join(', ')}`, 'info');
    showToast('success', 'ส่งใบเบิกสำเร็จ', `สร้างใบเบิก ${reqId} ส่งไปยังคลังหลักเรียบร้อยแล้ว`);
    setCurrentPage('requisition-approve');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📝 สร้างใบเบิกวัคซีน (Vaccine Requisition Form)</h1>
          <p className="page-subtitle">สำหรับคลังย่อยประจำกลุ่มงานส่งคำขอเบิกวัคซีนจากคลังหลัก</p>
        </div>
      </div>

      <div className="card max-w-700" style={{ margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-md">
            <label className="form-label">หน่วยงานที่เบิก</label>
            <input type="text" className="form-input" value={deptObj.name || 'คลังย่อย'} disabled />
          </div>

          <div className="form-group mb-md">
            <label className="form-label">เหตุผลในการเบิก <span style={{ color: '#FF4560' }}>*</span></label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="เช่น สต็อกลดลงแตะจุด Reorder Point / เตรียมคลินิกฉีดวัคซีน" 
              value={reason} 
              onChange={(e) => setReason(e.target.value)} 
              required 
            />
          </div>

          <div className="mb-lg">
            <div className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span>รายการวัคซีนที่ต้องการเบิก</span>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleAddItem}>+ เพิ่มวัคซีน</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <select 
                    className="form-select" 
                    style={{ flex: 2 }}
                    value={item.vaccine_id} 
                    onChange={(e) => handleItemChange(idx, 'vaccine_id', e.target.value)}
                  >
                    {VACCINES.map(v => <option key={v.id} value={v.id}>{v.name} - {v.full}</option>)}
                  </select>

                  <input 
                    type="number" 
                    className="form-input" 
                    min="1" 
                    style={{ flex: 1 }}
                    value={item.qty_requested} 
                    onChange={(e) => handleItemChange(idx, 'qty_requested', e.target.value)}
                    required 
                  />

                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleRemoveItem(idx)}>✕</button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-outline" onClick={() => setCurrentPage('dashboard')}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary">ส่งใบเบิกวัคซีน</button>
          </div>
        </form>
      </div>
    </div>
  );
}
