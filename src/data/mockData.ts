// ============================================================
// VCCM Mock Data Store — Hospital Edition (โรงพยาบาลขุนตาล จังหวัดเชียงราย)
// ============================================================

export const HOSPITAL_INFO = {
  name: 'โรงพยาบาลขุนตาล จังหวัดเชียงราย',
  name_en: 'Nakhon Samut Hospital',
  type: 'โรงพยาบาลศูนย์ / โรงพยาบาลทั่วไป (ระดับตติยภูมิ)',
  moph_code: '10982',
  standard: 'มาตรฐานการบริหารจัดการวัคซีน กรมควบคุมโรค กระทรวงสาธารณสุข',
};

export const DEPARTMENTS = [
  { id: 'main',    name: 'ห้องเภสัช (คลังหลัก)',              name_en: 'Central Pharmacy Depot',   icon: '🏦', color: '#00D4FF', note: 'คลังหลักจัดสรรวัคซีน' },
  { id: 'primary', name: 'กลุ่มงานปฐมภูมิ',                   name_en: 'Primary Care Unit',        icon: '🏥', color: '#FFB347', note: 'มีวัคซีน 15 ตัว (เบิกเดือนละครั้ง / วันคลินิกเบิกมาใช้)' },
  { id: 'lr',      name: 'ห้องคลอด (Labor Room)',             name_en: 'Labor Room (LR)',          icon: '👶', color: '#00E396', note: 'มีวัคซีน 3 ตัว BCG, HB, Flu (เบิกสัปดาห์ละครั้ง / มีคนคลอดเบิกมาใช้)' },
  { id: 'er',      name: 'ห้องฉุกเฉิน (ER)',                 name_en: 'Emergency Room',           icon: '🚨', color: '#FF4560', note: 'พยาบาลเบิกต่อคน (Per-patient)' },
  { id: 'ipd',     name: 'หอผู้ป่วยใน (IPD)',                 name_en: 'Inpatient Department',     icon: '🛏️', color: '#775DD0', note: 'หมอสั่งวัคซีน ➔ พยาบาลเบิกต่อคน (Per-patient)' },
];

export const VACCINES = [
  { id: 'BCG',        name: 'BCG',        full: 'BCG vaccine (วัคซีนวัณโรค EPI 0-5 ปี)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DTP',        name: 'DTP',        full: 'DTP vaccine (วัคซีนคอตีบ-บาดทะยัก-ไอกรน EPI)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DTP_HB_HIB', name: 'DTP-HB-Hib', full: 'DTP-HB-Hib vaccine (วัคซีนรวม 5 โรค)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'HB',         name: 'HB',         full: 'Hepatitis B vaccine (วัคซีนตับอักเสบบี EPI)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'HPV',        name: 'HPV',        full: 'Human Papillomavirus Vaccine (วัคซีนเอชพีวี)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'IPV',        name: 'IPV',        full: 'IPV vaccine (วัคซีนโปลิโอชนิดฉีด EPI 4 เดือน)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'INFLU',      name: 'Influ',      full: 'Influenza vaccine (วัคซีนไข้หวัดใหญ่ตามฤดูกาล)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'LAJE',       name: 'LAJE',       full: 'LAJE vaccine (วัคซีนไข้สมองอักเสบเจอี EPI 0-5 ปี)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'MMR',        name: 'MMR',        full: 'MMR Vaccine (วัคซีนหัด-คางทูม-หัดเยอรมัน EPI)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'MR',         name: 'MR',         full: 'MR vaccine (วัคซีนหัด-หัดเยอรมัน)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'ROTA',       name: 'Rota',       full: 'Rotavirus vaccine (วัคซีนโรต้าชนิดหยอด)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'BOPV',       name: 'bOPV',       full: 'bOPV vaccine (วัคซีนโปลิโอชนิดหยอด EPI 0-5 ปี)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DT',         name: 'dT',         full: 'dT vaccine (วัคซีนคอตีบ-บาดทะยัก ผู้ใหญ่/นักเรียน)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
];

export const PATIENT_REGISTRY = [
  { hn: 'HN680123', name: 'ด.ช. กิตติพงษ์ ใจงาม', age: '2 เดือน', rights: 'บัตรทอง สปสช.', history: 'ฉีด BCG แรกเกิดแล้ว, ไม่มีประวัติแพ้ยา' },
  { hn: 'HN680456', name: 'นาง สมศรี รักษ์ธรรม', age: '65 ปี', rights: 'สิทธิ์ข้าราชการ (กรมบัญชีกลาง)', history: 'วัคซีนไข้หวัดใหญ่ประจำปี, โรคประจำตัว: เบาหวาน' },
  { hn: 'HN680789', name: 'นาย วรวิทย์ มีสุข', age: '42 ปี', rights: 'ประกันสังคม', history: 'ฉีด Rabies เข็มที่ 2 จากโดนสุนัขกัด' },
  { hn: 'HN681122', name: 'ด.ญ. พิมนภา บุญส่ง', age: '4 ปี', rights: 'บัตรทอง สปสช.', history: 'นัดรับ MMR เข็ม 2 และ DTP กระตุ้น' },
];

export function makeLot(vaccId, mfg, exp, qty, dept, serial) {
  const daysLeft = Math.round((new Date(exp).getTime() - new Date().getTime()) / 86400000);
  const totalDays = Math.round((new Date(exp).getTime() - new Date(mfg).getTime()) / 86400000);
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

export const INITIAL_LOTS = [
  makeLot('BCG',        '2025-01-10','2026-01-10',120,'main','001'),
  makeLot('BCG',        '2024-06-01','2025-10-01', 30,'main','002'),
  makeLot('DTP',        '2025-03-01','2027-03-01',240,'main','003'),
  makeLot('IPV',        '2025-04-01','2027-04-01',180,'main','004'),
  makeLot('BOPV',       '2025-05-01','2026-05-01', 90,'main','005'),
  makeLot('MMR',        '2025-02-01','2027-02-01',160,'main','006'),
  makeLot('LAJE',       '2025-06-01','2027-06-01',100,'main','007'),
  makeLot('INFLU',      '2025-08-01','2026-08-01',200,'main','008'),
  makeLot('HPV',        '2025-01-15','2027-01-15',170,'main','010'),
  makeLot('HB',         '2025-03-15','2027-03-15',140,'main','011'),
  makeLot('DTP_HB_HIB', '2025-04-15','2026-04-15',110,'main','012'),
  makeLot('DT',         '2025-07-01','2026-07-01', 55,'main','015'),
  makeLot('ROTA',       '2025-02-01','2027-02-01',130,'main','016'),
  makeLot('INFLU',      '2025-08-01','2026-08-01', 40,'lr','021'),
  makeLot('HB',         '2025-03-15','2027-03-15', 30,'lr','022'),
  makeLot('BCG',        '2025-01-10','2026-01-10', 25,'lr','023'),
  makeLot('DTP',        '2025-03-01','2027-03-01', 55,'primary','031'),
  makeLot('IPV',        '2025-04-01','2027-04-01', 30,'primary','032'),
  makeLot('BOPV',       '2024-10-01','2025-10-15', 12,'primary','033'),
  makeLot('MMR',        '2025-02-01','2027-02-01', 45,'primary','034'),
  makeLot('INFLU',      '2025-08-01','2026-08-01', 60,'primary','042'),
  makeLot('MR',         '2025-05-01','2026-05-01', 25,'er','050'),
  makeLot('DT',         '2025-07-01','2026-07-01', 15,'ipd','060'),
];

export const REORDER_POINTS = {
  BCG: 15, DTP: 25, DTP_HB_HIB: 20, HB: 15,
  HPV: 20, IPV: 20, INFLU: 30,
  LAJE: 15, MMR: 20, MR: 15, ROTA: 20, BOPV: 15, DT: 20
};

export const USERS = [
  { id:'U001', name:'ภก.สมชาย วงศ์ใจดี (หัวหน้าคลังยา รพ.)', name_en:'Pharm. Somchai W.',  role:'pharmacist', dept:'main',    username:'pharmacist', password:'1234', avatar:'ส' },
  { id:'U002', name:'พย.มาลี ช่วยคลอด (พยาบาลห้องคลอด LR)', name_en:'Nurse Malee C.',       role:'nurse',       dept:'lr',      username:'nurse1',    password:'1234', avatar:'ม' },
  { id:'U003', name:'พย.สุดา ใจเมตตา (พยาบาลกลุ่มปฐมภูมิ)',   name_en:'Nurse Suda J.',        role:'nurse',       dept:'primary', username:'nurse2',    password:'1234', avatar:'ส' },
  { id:'U004', name:'พย.นิตยา พุ่มดี (พยาบาลห้องฉุกเฉิน ER)', name_en:'Nurse Nittaya P.',    role:'nurse',       dept:'er',      username:'nurse3',    password:'1234', avatar:'น' },
  { id:'U005', name:'พญ.อรุณ สว่างใจ (แพทย์ประจำหอผู้ป่วย IPD)',name_en:'Dr. Arun S.',       role:'doctor',      dept:'ipd',     username:'doctor1',   password:'1234', avatar:'อ' },
];

export const ROLE_CONFIG = {
  pharmacist: {
    label: 'เภสัชกร (Admin คลังยา รพ.)', label_en: 'Chief Pharmacist',
    color: '#00D4FF',
    nav: ['dashboard','inventory-main','inventory-sub','receive','requisition-create','requisition-approve',
          'dispense','dispense-history','wastage','temperature','temperature-history','scanner','predictive',
          'audit','line-settings','reports'],
  },
  nurse: {
    label: 'พยาบาลผู้รับผิดชอบงานฉีดวัคซีน', label_en: 'Vaccine Nurse',
    color: '#775DD0',
    nav: ['dashboard','inventory-sub','requisition-create','dispense','dispense-history','wastage',
          'temperature','temperature-history','scanner'],
  },
  doctor: {
    label: 'แพทย์ผู้สั่งวัคซีน (Prescriber)', label_en: 'Attending Physician',
    color: '#00E396',
    nav: ['dashboard','inventory-sub','dispense-history','temperature','temperature-history'],
  },
};

export function genTempLog(base, variance, hours=60) {
  const logs = [];
  const now = Date.now();
  for (let i = hours; i >= 0; i--) {
    const t = new Date(now - i * 10 * 60000);
    let temp = base + (Math.random() - 0.5) * variance;
    temp = Math.max(4.0, Math.min(5.0, temp));
    logs.push({ time: t.toISOString(), temp: +temp.toFixed(1) });
  }
  return logs;
}

export const INITIAL_FRIDGES = [
  { id:'fridge_main',    name:'ตู้เย็นคลังยากลาง (Sanyo Bio-Medical 2-8°C)', name_en:'Central Pharmacy Fridge', dept:'main',    door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_primary', name:'ตู้เย็นกลุ่มงานปฐมภูมิ (Panasonic 2-8°C)',    name_en:'Primary Care Fridge',      dept:'primary', door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_lr',      name:'ตู้เย็นห้องคลอด LR (PHCbi 2-8°C)',           name_en:'Labor Room Fridge',        dept:'lr',      door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_er',      name:'ตู้เย็นห้องฉุกเฉิน ER (Haier Medical 2-8°C)', name_en:'Emergency Room Fridge',   dept:'er',      door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_ipd',     name:'ตู้เย็นหอผู้ป่วยใน IPD (Haier 2-8°C)',        name_en:'IPD Inpatient Fridge',     dept:'ipd',     door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
];

export const INITIAL_REQUISITIONS = [
  {
    id:'REQ-69001', created_by:'U003', dept:'primary', status:'pending',
    created_at:'2026-09-09T08:00:00', reason:'เบิกวัคซีนประจำเดือน (กลุ่มงานปฐมภูมิ - 15 ตัว)',
    items:[
      { vaccine_id:'BCG', qty_requested:30 },
      { vaccine_id:'MMR', qty_requested:20 },
      { vaccine_id:'DTP', qty_requested:40 },
    ]
  },
  {
    id:'REQ-69002', created_by:'U002', dept:'lr', status:'approved',
    created_at:'2026-09-08T14:30:00', reason:'เบิกวัคซีนประจำสัปดาห์สำหรับห้องคลอด (BCG, HB, Flu)',
    approved_by:'U001', approved_at:'2026-09-08T15:00:00',
    items:[
      { vaccine_id:'BCG', qty_requested:20 },
      { vaccine_id:'HB', qty_requested:20 },
      { vaccine_id:'INFLU', qty_requested:10 },
    ]
  },
];

export const INITIAL_AUDIT_TRAIL = [
  { id:'A001', user:'U001', action:'อนุมัติใบเบิก REQ-69002', entity:'REQ-69002', time:'2026-09-08T15:00:00', details:'วัคซีนห้องคลอดตัดจ่ายเข้าคลังย่อยห้องคลอด' },
  { id:'A002', user:'U003', action:'สร้างใบเบิก REQ-69001',   entity:'REQ-69001', time:'2026-09-09T08:00:00', details:'กลุ่มปฐมภูมิขอเบิกวัคซีนประจำเดือน BCG 30, MMR 20, DTP 40' },
];

export const INITIAL_INCIDENTS = [
  { id:'INC-001', type:'temp_excursion', fridge:'fridge_primary', time:'2026-09-09T06:45:00', msg:'อุณหภูมิสูงเกิน 8°C นาน 12 นาที (ระบบไฟฟ้าดับชั่วคราว)', severity:'warning', resolved:true },
];

export const INITIAL_DISPENSE_RECORDS = [
  { id:'D6901', vaccine_id:'BCG', lot:'LOT-BCG-202501-001', qty:1, patient_hn:'HN680123', rx_id:'RX-69001', dept:'lr', nurse:'U002', time:'2026-09-09T09:30:00', type:'dispense' },
  { id:'D6902', vaccine_id:'INFLU', lot:'LOT-FLU-202508-021', qty:1, patient_hn:'HN680456', rx_id:'RX-69005', dept:'primary', nurse:'U003', time:'2026-09-09T10:15:00', type:'dispense' },
];

export const INITIAL_TRANSFER_SUGGESTIONS = [
  {
    id:'TS-001',
    from_dept:'primary', to_dept:'lr',
    vaccine_id:'BCG',
    qty_suggest:10,
    reason:'กลุ่มงานปฐมภูมิมีอัตราจ่ายคงค้าง แต่วัคซีนเหลืออายุ 90 วัน ห้องคลอดมีเด็กแรกเกิดต่อเนื่อง',
    status:'pending'
  },
];

export const MONTHLY_STATS = {
  months: ['เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.'],
  received:  [520, 480, 610, 550, 495, 380],
  dispensed: [490, 460, 580, 515, 470, 360],
  wastage:   [  5,   3,   8,   4,   4,   2],
};
