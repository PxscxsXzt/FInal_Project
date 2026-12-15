// ============================================================
// VCCM Mock Data — data.js
// ============================================================

const DEPARTMENTS = [
  { id: 'main',    name: 'คลังหลัก',                    name_en: 'Main Depot',              icon: '🏦', color: '#00D4FF' },
  { id: 'dept1',   name: 'กลุ่มงานเภสัชกร',              name_en: 'Pharmacy Department',     icon: '💊', color: '#00E396' },
  { id: 'dept2',   name: 'กลุ่มงานพยาบาล',               name_en: 'Nursing Department',      icon: '💉', color: '#775DD0' },
  { id: 'dept3',   name: 'กลุ่มปฐมภูมิและองค์รวม',        name_en: 'Primary Care & Holistic', icon: '🏥', color: '#FFB347' },
];

const VACCINES = [
  { id: 'BCG',       name: 'BCG', full: 'บีซีจี (วัณโรค)',           unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'DTP',       name: 'DTP-HB-Hib', full: 'ดีทีพี-เอชบี-ฮิบ', unit: 'dose', temp_min: 2, temp_max: 8 },
  { id: 'IPV',       name: 'IPV',         full: 'โปลิโอชนิดฉีด',     unit: 'dose', temp_min: 2, temp_max: 8 },
  { id: 'OPV',       name: 'OPV',         full: 'โปลิโอชนิดกิน',     unit: 'dose', temp_min: 2, temp_max: 8 },
  { id: 'MMR',       name: 'MMR',         full: 'หัด-หัดเยอรมัน-คางทูม', unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'JE',        name: 'JEV',         full: 'ไข้สมองอักเสบเจอี', unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'FLU',       name: 'Influenza',   full: 'ไข้หวัดใหญ่',       unit: 'dose', temp_min: 2, temp_max: 8 },
  { id: 'COVID',     name: 'COVID-19',    full: 'โควิด-19 (mRNA)',    unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'HPV',       name: 'HPV',         full: 'มะเร็งปากมดลูก',    unit: 'dose', temp_min: 2, temp_max: 8 },
  { id: 'HepB',      name: 'Hep-B',       full: 'ไวรัสตับอักเสบ บี', unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'HepA',      name: 'Hep-A',       full: 'ไวรัสตับอักเสบ เอ', unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'RABIES',    name: 'Rabies',      full: 'พิษสุนัขบ้า',       unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'VARICELLA', name: 'Varicella',   full: 'อีสุกอีใส',         unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'TYPHOID',   name: 'Typhoid',     full: 'ไข้ไทฟอยด์',       unit: 'vial', temp_min: 2, temp_max: 8 },
  { id: 'PNEUMO',    name: 'Pneumococcal',full: 'นิวโมคอคคัล',       unit: 'dose', temp_min: 2, temp_max: 8 },
];

// Lot numbers — format: VAC-YYYYMM-NNN
function makeLot(vaccId, mfg, exp, qty, dept, serial) {
  const daysLeft = Math.round((new Date(exp) - new Date()) / 86400000);
  const totalDays = Math.round((new Date(exp) - new Date(mfg)) / 86400000);
  return {
    id: `LOT-${vaccId}-${serial}`,
    vaccine_id: vaccId,
    lot_number: `${vaccId}-${mfg.slice(0,7).replace('-','')}-${serial}`,
    serial: `SN${Math.random().toString(36).slice(2,8).toUpperCase()}`,
    mfg_date: mfg, exp_date: exp,
    qty_remaining: qty,
    dept_id: dept,
    days_left: daysLeft,
    total_shelf_days: totalDays,
    pct_life: Math.max(0, Math.min(100, Math.round(daysLeft / totalDays * 100))),
  };
}

const LOTS = [
  // Main Depot
  makeLot('BCG',  '2025-01-10','2026-01-10',120,'main','001'),
  makeLot('BCG',  '2024-06-01','2025-10-01', 30,'main','002'), // near expiry!
  makeLot('DTP',  '2025-03-01','2027-03-01',240,'main','003'),
  makeLot('IPV',  '2025-04-01','2027-04-01',180,'main','004'),
  makeLot('OPV',  '2025-05-01','2026-05-01', 90,'main','005'),
  makeLot('MMR',  '2025-02-01','2027-02-01',160,'main','006'),
  makeLot('JE',   '2025-06-01','2027-06-01',100,'main','007'),
  makeLot('FLU',  '2025-08-01','2026-08-01',200,'main','008'),
  makeLot('COVID','2025-07-01','2026-07-01', 80,'main','009'),
  makeLot('HPV',  '2025-01-15','2027-01-15', 60,'main','010'),
  makeLot('HepB', '2025-03-15','2027-03-15',140,'main','011'),
  makeLot('HepA', '2025-04-15','2026-04-15', 70,'main','012'),
  makeLot('RABIES','2025-05-01','2026-05-01', 40,'main','013'),
  makeLot('VARICELLA','2025-06-01','2027-06-01',110,'main','014'),
  makeLot('TYPHOID','2025-07-01','2026-07-01', 55,'main','015'),
  makeLot('PNEUMO','2025-02-01','2027-02-01',130,'main','016'),
  // dept1 — Pharmacy
  makeLot('FLU',  '2025-08-01','2026-08-01', 40,'dept1','021'),
  makeLot('COVID','2025-07-01','2026-07-01', 20,'dept1','022'),
  makeLot('BCG',  '2025-01-10','2026-01-10', 18,'dept1','023'),
  makeLot('HepB', '2025-03-15','2027-03-15', 35,'dept1','024'),
  makeLot('PNEUMO','2025-02-01','2027-02-01',25,'dept1','025'),
  // dept2 — Nursing
  makeLot('DTP',  '2025-03-01','2027-03-01', 55,'dept2','031'),
  makeLot('IPV',  '2025-04-01','2027-04-01', 30,'dept2','032'),
  makeLot('OPV',  '2024-10-01','2025-10-15', 12,'dept2','033'), // near expiry!
  makeLot('MMR',  '2025-02-01','2027-02-01', 45,'dept2','034'),
  makeLot('HPV',  '2025-01-15','2027-01-15', 22,'dept2','035'),
  // dept3 — Primary Care
  makeLot('JE',   '2025-06-01','2027-06-01', 28,'dept3','041'),
  makeLot('FLU',  '2025-08-01','2026-08-01', 60,'dept3','042'),
  makeLot('RABIES','2025-05-01','2026-05-01',  8,'dept3','043'), // low stock!
  makeLot('TYPHOID','2025-07-01','2026-07-01',20,'dept3','044'),
  makeLot('VARICELLA','2025-06-01','2027-06-01',33,'dept3','045'),
  makeLot('HepA', '2025-04-15','2026-04-15', 15,'dept3','046'),
];

const REORDER_POINTS = {
  BCG:10, DTP:20, IPV:15, OPV:10, MMR:15, JE:10, FLU:20,
  COVID:15, HPV:10, HepB:20, HepA:10, RABIES:10, VARICELLA:15, TYPHOID:10, PNEUMO:15
};

const USERS = [
  { id:'U001', name:'ภก.สมชาย วงศ์ใจดี',   name_en:'Pharm. Somchai W.',  role:'pharmacist', dept:'main',  username:'pharmacist', password:'1234', avatar:'ส' },
  { id:'U002', name:'พย.วิมล รักษ์สุขภาพ',  name_en:'Nurse Wimon R.',     role:'nurse',       dept:'dept1', username:'nurse1',    password:'1234', avatar:'ว' },
  { id:'U003', name:'พย.สุดา ใจเมตตา',      name_en:'Nurse Suda J.',      role:'nurse',       dept:'dept2', username:'nurse2',    password:'1234', avatar:'ส' },
  { id:'U004', name:'พย.นิตยา พุ่มดี',       name_en:'Nurse Nittaya P.',   role:'nurse',       dept:'dept3', username:'nurse3',    password:'1234', avatar:'น' },
  { id:'U005', name:'พญ.อรุณ สว่างใจ',       name_en:'Dr. Arun S.',        role:'doctor',      dept:'dept1', username:'doctor1',   password:'1234', avatar:'อ' },
  { id:'U006', name:'นพ.ประสิทธิ์ ดีงาม',    name_en:'Dr. Prasit D.',      role:'doctor',      dept:'dept2', username:'doctor2',   password:'1234', avatar:'ป' },
];

// Temperature logs — simulated history (last 60 readings)
function genTempLog(base, variance, hours=60) {
  const logs = [];
  const now = Date.now();
  for (let i = hours; i >= 0; i--) {
    const t = new Date(now - i * 10 * 60000);
    let temp = base + (Math.random() - 0.5) * variance;
    // occasional excursion
    if (Math.random() < 0.04) temp = base + (Math.random() > 0.5 ? 3 : -1.5);
    logs.push({ time: t.toISOString(), temp: +temp.toFixed(1) });
  }
  return logs;
}

const TEMP_LOGS = {
  fridge_main:  genTempLog(4.5, 1.5),
  fridge_dept1: genTempLog(5.0, 1.2),
  fridge_dept2: genTempLog(4.2, 1.8),
  fridge_dept3: genTempLog(5.5, 1.0),
};

const FRIDGES = [
  { id:'fridge_main',  name:'ตู้เย็นคลังหลัก',   name_en:'Main Depot Fridge',     dept:'main',  door_open:false, api_ok:true },
  { id:'fridge_dept1', name:'ตู้เย็นเภสัชกร',    name_en:'Pharmacy Fridge',       dept:'dept1', door_open:false, api_ok:true },
  { id:'fridge_dept2', name:'ตู้เย็นพยาบาล',     name_en:'Nursing Fridge',        dept:'dept2', door_open:false, api_ok:true },
  { id:'fridge_dept3', name:'ตู้เย็นปฐมภูมิ',    name_en:'Primary Care Fridge',   dept:'dept3', door_open:false, api_ok:true },
];

// Requisitions
const REQUISITIONS = [
  {
    id:'REQ-001', created_by:'U002', dept:'dept1', status:'pending',
    created_at:'2026-09-09T08:00:00', reason:'สต็อกลดลงแตะจุด Reorder Point',
    items:[
      { vaccine_id:'FLU', qty_requested:20 },
      { vaccine_id:'COVID', qty_requested:10 },
    ]
  },
  {
    id:'REQ-002', created_by:'U003', dept:'dept2', status:'approved',
    created_at:'2026-09-08T14:30:00', reason:'เบิกประจำสัปดาห์',
    approved_by:'U001', approved_at:'2026-09-08T15:00:00',
    items:[
      { vaccine_id:'DTP', qty_requested:30 },
      { vaccine_id:'IPV', qty_requested:20 },
    ]
  },
  {
    id:'REQ-003', created_by:'U004', dept:'dept3', status:'rejected',
    created_at:'2026-09-07T10:00:00', reason:'วัคซีนใกล้หมด',
    approved_by:'U001', approved_at:'2026-09-07T11:00:00',
    reject_reason:'จำนวนในคลังหลักไม่เพียงพอ',
    items:[
      { vaccine_id:'RABIES', qty_requested:30 },
    ]
  },
  {
    id:'REQ-004', created_by:'U003', dept:'dept2', status:'pending',
    created_at:'2026-09-09T07:45:00', reason:'เตรียมสำหรับคลินิกฉีดวัคซีน',
    items:[
      { vaccine_id:'MMR', qty_requested:25 },
      { vaccine_id:'HPV', qty_requested:15 },
    ]
  },
];

// Audit Trail
const AUDIT_TRAIL = [
  { id:'A001', user:'U001', action:'อนุมัติใบเบิก REQ-002', entity:'REQ-002', time:'2026-09-08T15:00:00', details:'DTP 30 โดส, IPV 20 โดส' },
  { id:'A002', user:'U003', action:'สร้างใบเบิก REQ-004',   entity:'REQ-004', time:'2026-09-09T07:45:00', details:'MMR 25 vial, HPV 15 โดส' },
  { id:'A003', user:'U002', action:'สร้างใบเบิก REQ-001',   entity:'REQ-001', time:'2026-09-09T08:00:00', details:'FLU 20, COVID 10' },
  { id:'A004', user:'U001', action:'รับวัคซีนเข้าคลังหลัก', entity:'LOT-FLU-202508-008', time:'2026-09-08T09:00:00', details:'FLU 200 โดส' },
  { id:'A005', user:'U002', action:'จ่ายวัคซีนให้ผู้ป่วย',  entity:'LOT-FLU-202508-021', time:'2026-09-09T09:30:00', details:'FLU 2 โดส — HN12345' },
  { id:'A006', user:'U004', action:'บันทึกการสูญเสียวัคซีน',entity:'LOT-RABIES-202505-043',time:'2026-09-08T11:00:00',details:'RABIES 2 vial หมดอายุ' },
];

// Incidents
const INCIDENTS = [
  { id:'INC-001', type:'temp_excursion', fridge:'fridge_dept3', time:'2026-09-09T06:45:00', msg:'อุณหภูมิสูงเกิน 8°C นาน 12 นาที', severity:'warning', resolved:true },
  { id:'INC-002', type:'door_open',      fridge:'fridge_dept1', time:'2026-09-09T08:20:00', msg:'ประตูตู้เย็นเปิดค้างนาน 95 วินาที', severity:'warning', resolved:true },
  { id:'INC-003', type:'api_fail',       fridge:'fridge_dept2', time:'2026-09-09T10:05:00', msg:'เชื่อมต่อ IoT API ขัดข้อง (Timeout)', severity:'danger', resolved:false },
];

// Dispense records
const DISPENSE_RECORDS = [
  { id:'D001', vaccine_id:'FLU', lot:'LOT-FLU-202508-021', qty:2, patient_hn:'HN12345', dept:'dept1', nurse:'U002', time:'2026-09-09T09:30:00', type:'dispense' },
  { id:'D002', vaccine_id:'DTP', lot:'LOT-DTP-202503-031', qty:1, patient_hn:'HN22890', dept:'dept2', nurse:'U003', time:'2026-09-09T09:45:00', type:'dispense' },
  { id:'D003', vaccine_id:'OPV', lot:'LOT-OPV-202410-033', qty:0, dept:'dept2', nurse:'U003', time:'2026-09-08T15:00:00', type:'loss', loss_reason:'ขวดแตก', qty_lost:2 },
  { id:'D004', vaccine_id:'FLU', lot:'LOT-FLU-202508-021', qty:1, patient_hn:'HN33100', dept:'dept1', nurse:'U002', time:'2026-09-09T10:15:00', type:'dispense' },
];

// Predictive transfer suggestions
const TRANSFER_SUGGESTIONS = [
  {
    id:'TS-001',
    from_dept:'dept1', to_dept:'dept3',
    vaccine_id:'FLU',
    qty_suggest:15,
    reason:'กลุ่มงานเภสัชกรมีอัตราการใช้ต่ำ (1.2/วัน) แต่วัคซีนเหลืออายุ 330 วัน กลุ่มปฐมภูมิมีอัตราใช้สูง (4.5/วัน)',
    risk_saved_doses: 15,
    status:'pending'
  },
  {
    id:'TS-002',
    from_dept:'main', to_dept:'dept3',
    vaccine_id:'RABIES',
    qty_suggest:20,
    reason:'คลังปฐมภูมิมีสต็อก RABIES เหลือ 8 vial ต่ำกว่า Reorder Point (10)',
    risk_saved_doses: 20,
    status:'pending'
  },
];

// Monthly stats (for reports/charts)
const MONTHLY_STATS = {
  months: ['เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.'],
  received:  [320, 280, 410, 350, 295, 180],
  dispensed: [290, 260, 380, 315, 270, 160],
  wastage:   [  8,   5,  12,   7,   6,   3],
};

const LINE_SETTINGS = {
  enabled: true,
  token: 'LINE_CHANNEL_ACCESS_TOKEN_PLACEHOLDER',
  group_id: 'Cxxxxxxxxxxxxxxxxx',
  summary_times: ['08:00', '16:00'],
  temp_threshold_high: 8,
  temp_threshold_low: 2,
  door_open_limit_sec: 60,
  excursion_min: 5,
};
