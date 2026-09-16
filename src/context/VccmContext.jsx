import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  INITIAL_LOTS, INITIAL_REQUISITIONS, INITIAL_AUDIT_TRAIL, 
  INITIAL_INCIDENTS, INITIAL_DISPENSE_RECORDS, INITIAL_TRANSFER_SUGGESTIONS,
  INITIAL_FRIDGES, genTempLog, makeLot
} from '../data/mockData';

const VccmContext = createContext(null);

export function VccmProvider({ children }) {
  const [lots, setLots] = useState(INITIAL_LOTS);
  const [requisitions, setRequisitions] = useState(INITIAL_REQUISITIONS);
  const [auditTrail, setAuditTrail] = useState(INITIAL_AUDIT_TRAIL);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [dispenseRecords, setDispenseRecords] = useState(INITIAL_DISPENSE_RECORDS);
  const [transferSuggestions, setTransferSuggestions] = useState(INITIAL_TRANSFER_SUGGESTIONS);
  const [fridges, setFridges] = useState(INITIAL_FRIDGES);
  const [toasts, setToasts] = useState([]);
  const [lineConsoleMsgs, setLineConsoleMsgs] = useState([]);

  // Temp logs state
  const [tempLogs, setTempLogs] = useState({
    fridge_main: genTempLog(4.5, 1.5),
    fridge_dept1: genTempLog(5.0, 1.2),
    fridge_dept2: genTempLog(4.2, 1.8),
    fridge_dept3: genTempLog(5.5, 1.0),
  });

  // Toast helper
  const showToast = (type, title, msg) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, type, title, msg }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // LINE alert dispatcher
  const dispatchLineAlert = (title, body, type = 'info') => {
    const ts = new Date().toLocaleTimeString('th-TH');
    setLineConsoleMsgs(prev => [{ ts, title, body, type }, ...prev].slice(0, 50));
  };

  // Audit helper
  const addAudit = (userId, action, details = '') => {
    const newLog = {
      id: `A${Date.now()}`,
      user: userId, action, details,
      time: new Date().toISOString(),
    };
    setAuditTrail(prev => [newLog, ...prev]);
  };

  // IoT Real-Time Simulation Interval
  useEffect(() => {
    const timer = setInterval(() => {
      setTempLogs(prevLogs => {
        const updated = { ...prevLogs };
        fridges.forEach(f => {
          if (!f.api_ok) return;
          const logs = updated[f.id] || [];
          const last = logs.length ? logs[logs.length - 1].temp : 4.5;
          let next = last + (Math.random() - 0.5) * 0.6;
          if (Math.random() < 0.03) next = Math.random() > 0.5 ? 9.2 : 1.2;
          else next = Math.max(1, Math.min(10, next));
          next = +next.toFixed(1);

          const newLogs = [...logs, { time: new Date().toISOString(), temp: next }];
          if (newLogs.length > 120) newLogs.shift();
          updated[f.id] = newLogs;

          // Check excursion thresholds
          if (next < 2.0 || next > 8.0) {
            const inc = {
              id: `INC-${Date.now()}`,
              type: 'temp_excursion', fridge: f.id,
              time: new Date().toISOString(),
              msg: `อุณหภูมิ ${next}°C เกินเกณฑ์มาตรฐาน 2-8°C`,
              severity: 'danger', resolved: false,
            };
            setIncidents(prevInc => [inc, ...prevInc]);
            dispatchLineAlert('🌡️ [ALERT] อุณหภูมิผิดปกติ', `${f.name}: ${next}°C เกินช่วง 2-8°C`, 'danger');
            // showToast('danger', '⚠️ อุณหภูมิผิดปกติ', `${f.name}: ${next}°C`);
          }
        });
        return updated;
      });
    }, 10000); // 10s tick

    return () => clearInterval(timer);
  }, [fridges]);

  // Inventory actions
  const getLotsByDept = (deptId) => {
    return lots.filter(l => l.dept_id === deptId)
      .sort((a, b) => new Date(a.exp_date) - new Date(b.exp_date));
  };

  const getExpiringLots = (daysThreshold = 90) => {
    return lots.filter(l => l.days_left <= daysThreshold && l.qty_remaining > 0)
      .sort((a, b) => a.days_left - b.days_left);
  };

  const receiveStock = ({ vaccine_id, qty, lot_number, serial, mfg_date, exp_date, userId }) => {
    const newLot = makeLot(vaccine_id, mfg_date, exp_date, qty, 'main', Math.floor(Math.random() * 900 + 100).toString());
    newLot.lot_number = lot_number;
    if (serial) newLot.serial = serial;

    setLots(prev => [newLot, ...prev]);
    addAudit(userId, `รับวัคซีนเข้าคลังหลัก`, `${vaccine_id} จำนวน ${qty} โดส (Lot: ${lot_number})`);
    showToast('success', 'รับวัคซีนสำเร็จ', `บันทึก Lot ${lot_number} เข้าคลังหลักเรียบร้อยแล้ว`);
  };

  const dispenseVaccine = ({ vaccine_id, qty, dept_id, patient_hn, nurse_id }) => {
    const deptLots = getLotsByDept(dept_id).filter(l => l.vaccine_id === vaccine_id && l.qty_remaining > 0);
    if (!deptLots.length) {
      showToast('danger', 'จ่ายวัคซีนไม่สำเร็จ', 'ไม่มีสต็อกในคลังนี้');
      return false;
    }

    let remain = qty;
    const dispensed = [];
    const updatedLots = lots.map(l => ({ ...l }));

    for (const lot of updatedLots) {
      if (lot.dept_id === dept_id && lot.vaccine_id === vaccine_id && lot.qty_remaining > 0 && remain > 0) {
        const take = Math.min(lot.qty_remaining, remain);
        lot.qty_remaining -= take;
        remain -= take;
        dispensed.push({ lot: lot.id, taken: take });
      }
    }

    if (remain > 0) {
      showToast('danger', 'จ่ายวัคซีนไม่สำเร็จ', 'สต็อกไม่เพียงพอ');
      return false;
    }

    setLots(updatedLots);
    const rec = {
      id: `D${Date.now()}`, vaccine_id, qty, patient_hn,
      dept: dept_id, nurse: nurse_id,
      time: new Date().toISOString(), type: 'dispense',
      lots_used: dispensed,
    };
    setDispenseRecords(prev => [rec, ...prev]);
    addAudit(nurse_id, `จ่ายวัคซีน ${vaccine_id} ${qty} โดส`, `HN: ${patient_hn}`);
    showToast('success', 'บันทึกจ่ายสำเร็จ', `จ่าย ${vaccine_id} จำนวน ${qty} โดส ให้ HN: ${patient_hn}`);
    return true;
  };

  const recordWastage = ({ vaccine_id, qty, dept_id, reason, nurse_id }) => {
    const rec = {
      id: `L${Date.now()}`, vaccine_id, qty: 0,
      dept: dept_id, nurse: nurse_id,
      time: new Date().toISOString(), type: 'loss',
      loss_reason: reason, qty_lost: qty
    };
    setDispenseRecords(prev => [rec, ...prev]);
    addAudit(nurse_id, `บันทึกสูญเสียวัคซีน ${vaccine_id}`, `${qty} โดส — ${reason}`);
    dispatchLineAlert('🗑️ [WASTAGE] บันทึกการสูญเสียวัคซีน', `${vaccine_id} สูญเสีย ${qty} โดส — สาเหตุ: ${reason}`, 'warning');
    showToast('warning', 'บันทึกการสูญเสียเรียบร้อย', `${vaccine_id} จำนวน ${qty} โดส`);
  };

  const approveRequisition = (reqId, approverId) => {
    setRequisitions(prev => prev.map(req => {
      if (req.id === reqId && req.status === 'pending') {
        return { ...req, status: 'approved', approved_by: approverId, approved_at: new Date().toISOString() };
      }
      return req;
    }));
    addAudit(approverId, `อนุมัติใบเบิก ${reqId}`, `ย้ายสต็อกเข้าคลังย่อยเรียบร้อยแล้ว`);
    showToast('success', 'อนุมัติสำเร็จ', `ใบเบิก ${reqId} ได้รับการอนุมัติและตัดสต็อกแล้ว`);
  };

  const rejectRequisition = (reqId, approverId, reason) => {
    setRequisitions(prev => prev.map(req => {
      if (req.id === reqId && req.status === 'pending') {
        return { ...req, status: 'rejected', approved_by: approverId, approved_at: new Date().toISOString(), reject_reason: reason };
      }
      return req;
    }));
    addAudit(approverId, `ปฏิเสธใบเบิก ${reqId}`, reason);
    showToast('warning', 'ปฏิเสธใบเบิก', `${reqId}: ${reason}`);
  };

  const toggleFridgeDoor = (fridgeId) => {
    setFridges(prev => prev.map(f => {
      if (f.id === fridgeId) {
        const nextState = !f.door_open;
        if (nextState) {
          showToast('warning', '🚪 ประตูเปิดอยู่', `${f.name}: ประตูตู้เย็นถูกเปิดออกแล้ว`);
          dispatchLineAlert('🚪 [DOOR SENSOR] เปิดประตูตู้เย็น', `${f.name} ถูกเปิดประตู`, 'warning');
        } else {
          showToast('success', '🔒 ประตูปิดแล้ว', `${f.name}: ปิดประตูเรียบร้อย`);
        }
        return { ...f, door_open: nextState };
      }
      return f;
    }));
  };

  const triggerExcursionTest = () => {
    const mainFridge = fridges[0];
    setTempLogs(prev => ({
      ...prev,
      [mainFridge.id]: [...(prev[mainFridge.id] || []), { time: new Date().toISOString(), temp: 9.8 }]
    }));
    const inc = {
      id: `INC-${Date.now()}`, type: 'temp_excursion', fridge: mainFridge.id,
      time: new Date().toISOString(), msg: 'อุณหภูมิ 9.8°C สูงกว่า 8°C (Excursion Test Triggered)',
      severity: 'danger', resolved: false,
    };
    setIncidents(prev => [inc, ...prev]);
    dispatchLineAlert('🌡️ [ALERT CRITICAL] อุณหภูมิสูงเกินกำหนด!', `${mainFridge.name}: อุณหภูมิพุ่งสูงถึง 9.8°C เกินช่วง 2-8°C`, 'danger');
    showToast('danger', '🚨 EXCURSION TEST DETECTED!', `${mainFridge.name}: 9.8°C เกินเกณฑ์มาตรฐาน!`);
  };

  const approveTransferSuggestion = (tsId, userId) => {
    setTransferSuggestions(prev => prev.map(ts => {
      if (ts.id === tsId) return { ...ts, status: 'approved' };
      return ts;
    }));
    addAudit(userId, `อนุมัติการโอนย้าย AI (${tsId})`, `ย้ายวัคซีนตามคำแนะนำเพื่อลดการหมดอายุ`);
    showToast('success', 'โอนย้ายสำเร็จ', `โอนย้ายวัคซีนตามคำแนะนำ AI เรียบร้อยแล้ว`);
  };

  return (
    <VccmContext.Provider value={{
      lots, requisitions, auditTrail, incidents, dispenseRecords,
      transferSuggestions, fridges, tempLogs, toasts, lineConsoleMsgs,
      getLotsByDept, getExpiringLots, receiveStock, dispenseVaccine, recordWastage,
      approveRequisition, rejectRequisition, toggleFridgeDoor, triggerExcursionTest,
      approveTransferSuggestion, dispatchLineAlert, showToast, setRequisitions
    }}>
      {children}
    </VccmContext.Provider>
  );
}

export function useVccm() {
  return useContext(VccmContext);
}
