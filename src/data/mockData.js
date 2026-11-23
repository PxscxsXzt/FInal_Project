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
  { id: 'main',    name: 'คลังยาและเวชภัณฑ์กลาง',           name_en: 'Central Pharmacy Depot',   icon: '🏦', color: '#00D4FF' },
  { id: 'dept1',   name: 'กลุ่มงานเภสัชกรรมผู้ป่วยนอก',      name_en: 'OPD Pharmacy Unit',        icon: '💊', color: '#00E396' },
  { id: 'dept2',   name: 'แผนกพยาบาล & คลินิกเด็กดี (EPI)',  name_en: 'Well-Baby & Ped Clinic',   icon: '👶', color: '#775DD0' },
  { id: 'dept3',   name: 'ศูนย์ปฐมภูมิ & คลินิกหมอครอบครัว', name_en: 'Primary Care & FMC',       icon: '🏥', color: '#FFB347' },
  { id: 'dept4',   name: 'ห้องฉุกเฉิน & อุบัติเหตุ (ER)',    name_en: 'Emergency Department',     icon: '🚨', color: '#FF4560' },
];

export const VACCINES = [
  { id: 'BCG',          name: 'BCG',       full: 'BCG vaccine EPI 0-5 ปี', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DTP',          name: 'DTP',       full: 'DTP vaccine EPI 0-5 ปี', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DTP_HB_HIB_10',name: 'DTP-HB-Hib',full: 'DTP-HB-Hib vaccine (10doses/vial)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DTP_HB_HIB_1', name: 'DTP-HB-Hib',full: 'DTP-HB-Hib vaccine (Single Dose)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'HB',           name: 'HB',        full: 'HB vaccine EPI', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'HPV_9',        name: 'HPV 9',     full: 'HPV Vaccine ( 9 สายพันธุ์ )', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'HPV_2',        name: 'HPV 2',     full: 'HPV vaccine EPI ป.5 (2 สายพันธุ์)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'HPV_4',        name: 'HPV 4',     full: 'HPV vaccine EPI ป.5 (4 สายพันธุ์)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'IPV',          name: 'IPV',       full: 'IPV vaccine EPI 4 เดือน', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'INFLU_STAFF',  name: 'Influ',     full: 'Influ vaccine รณรงค์ (บุคลากร)', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'INFLU_PUB',    name: 'Influ',     full: 'Influ vaccine รณรงค์ ประชาชน', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'LAJE',         name: 'LAJE',      full: 'LAJE vaccine EPI 0-5 ปี', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'MMR_1Y',       name: 'MMR',       full: 'MMR Vaccine (L-ZAGREB) - เด็ก 1 ปี', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'MMR_9M',       name: 'MMR',       full: 'MMR vaccine EPI 9 เดือน', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'MR',           name: 'MR',        full: 'MR vaccine รณรงค์(บุคลากรกลุ่มเสี่ยง)', unit: 'vial', temp_min: 2, temp_max: 8, epi: true },
  { id: 'ROTA',         name: 'Rota',      full: 'Rota vaccine', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'BOPV',         name: 'bOPV',      full: 'bOPV vaccine EPI 0-5 ปี', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
  { id: 'DT',           name: 'dT',        full: 'dT vaccine นักเรียน ป.1,ป.6', unit: 'dose', temp_min: 2, temp_max: 8, epi: true },
];

export const PATIENT_REGISTRY = [
  { hn: 'HN680123', name: 'ด.ช. กิตติพงษ์ ใจงาม', age: '2 เดือน', rights: 'บัตรทอง สปสช.', history: 'ฉีด BCG แรกเกิดแล้ว, ไม่มีประวัติแพ้ยา' },
  { hn: 'HN680456', name: 'นาง สมศรี รักษ์ธรรม', age: '65 ปี', rights: 'สิทธิ์ข้าราชการ (กรมบัญชีกลาง)', history: 'วัคซีนไข้หวัดใหญ่ประจำปี, โรคประจำตัว: เบาหวาน' },
  { hn: 'HN680789', name: 'นาย วรวิทย์ มีสุข', age: '42 ปี', rights: 'ประกันสังคม', history: 'ฉีด Rabies เข็มที่ 2 จากโดนสุนัขกัด' },
  { hn: 'HN681122', name: 'ด.ญ. พิมนภา บุญส่ง', age: '4 ปี', rights: 'บัตรทอง สปสช.', history: 'นัดรับ MMR เข็ม 2 และ DTP กระตุ้น' },
];

export function makeLot(vaccId, mfg, exp, qty, dept, serial) {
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

export const INITIAL_LOTS = [
  makeLot('BCG',  '2025-01-10','2026-01-10',120,'main','001'),
  makeLot('BCG',  '2024-06-01','2025-10-01', 30,'main','002'),
  makeLot('DTP',  '2025-03-01','2027-03-01',240,'main','003'),
  makeLot('IPV',  '2025-04-01','2027-04-01',180,'main','004'),
  makeLot('BOPV', '2025-05-01','2026-05-01', 90,'main','005'),
  makeLot('MMR_1Y','2025-02-01','2027-02-01',160,'main','006'),
  makeLot('LAJE', '2025-06-01','2027-06-01',100,'main','007'),
  makeLot('INFLU_PUB', '2025-08-01','2026-08-01',200,'main','008'),
  makeLot('INFLU_STAFF', '2025-07-01','2026-07-01', 80,'main','009'),
  makeLot('HPV_4', '2025-01-15','2027-01-15', 60,'main','010'),
  makeLot('HB',   '2025-03-15','2027-03-15',140,'main','011'),
  makeLot('DTP_HB_HIB_10', '2025-04-15','2026-04-15', 70,'main','012'),
  makeLot('DTP_HB_HIB_1','2025-05-01','2026-05-01', 40,'main','013'),
  makeLot('HPV_9','2025-06-01','2027-06-01',110,'main','014'),
  makeLot('DT',   '2025-07-01','2026-07-01', 55,'main','015'),
  makeLot('ROTA', '2025-02-01','2027-02-01',130,'main','016'),
  makeLot('INFLU_STAFF', '2025-08-01','2026-08-01', 40,'dept1','021'),
  makeLot('HPV_2', '2025-07-01','2026-07-01', 20,'dept1','022'),
  makeLot('BCG',  '2025-01-10','2026-01-10', 18,'dept2','023'),
  makeLot('DTP',  '2025-03-01','2027-03-01', 55,'dept2','031'),
  makeLot('IPV',  '2025-04-01','2027-04-01', 30,'dept2','032'),
  makeLot('BOPV', '2024-10-01','2025-10-15', 12,'dept2','033'),
  makeLot('MMR_9M','2025-02-01','2027-02-01', 45,'dept2','034'),
  makeLot('INFLU_PUB', '2025-08-01','2026-08-01', 60,'dept3','042'),
  makeLot('MR',   '2025-05-01','2026-05-01', 25,'dept4','050'),
];

export const REORDER_POINTS = {
  BCG: 15, DTP: 25, DTP_HB_HIB_10: 20, DTP_HB_HIB_1: 20, HB: 15,
  HPV_9: 15, HPV_2: 15, HPV_4: 15, IPV: 20, INFLU_STAFF: 30, INFLU_PUB: 30,
  LAJE: 15, MMR_1Y: 20, MMR_9M: 20, MR: 15, ROTA: 20, BOPV: 15, DT: 20
};

export const USERS = [
  { id:'U001', name:'ภก.สมชาย วงศ์ใจดี (หัวหน้าคลังยา รพ.)', name_en:'Pharm. Somchai W.',  role:'pharmacist', dept:'main',  username:'pharmacist', password:'1234', avatar:'ส' },
  { id:'U002', name:'ภก.วิมล รักษ์สุขภาพ (เภสัชกร OPD)',    name_en:'Pharm. Wimon R.',   role:'pharmacist', dept:'dept1', username:'nurse1',    password:'1234', avatar:'ว' },
  { id:'U003', name:'พย.สุดา ใจเมตตา (พยาบาลคลินิกเด็กดี)',  name_en:'Nurse Suda J.',     role:'nurse',       dept:'dept2', username:'nurse2',    password:'1234', avatar:'ส' },
  { id:'U004', name:'พย.นิตยา พุ่มดี (พยาบาล รพ.สต./ปฐมภูมิ)',name_en:'Nurse Nittaya P.',  role:'nurse',       dept:'dept3', username:'nurse3',    password:'1234', avatar:'น' },
  { id:'U005', name:'พญ.อรุณ สว่างใจ (แพทย์ประจำคลินิก)',     name_en:'Dr. Arun S.',       role:'doctor',      dept:'dept2', username:'doctor1',   password:'1234', avatar:'อ' },
];

export const ROLE_CONFIG = {
  pharmacist: {
    label: 'เภสัชกร (Admin คลังยา รพ.)', label_en: 'Chief Pharmacist',
    color: '#00D4FF',
    nav: ['dashboard','inventory-main','inventory-sub','receive','requisition-create','requisition-approve',
          'dispense','temperature','temperature-history','scanner','predictive',
          'audit','line-settings','reports'],
  },
  nurse: {
    label: 'พยาบาลผู้รับผิดชอบงานฉีดวัคซีน', label_en: 'Vaccine Nurse',
    color: '#775DD0',
    nav: ['dashboard','inventory-sub','requisition-create','dispense',
          'temperature','temperature-history','scanner'],
  },
  doctor: {
    label: 'แพทย์ผู้สั่งวัคซีน (Prescriber)', label_en: 'Attending Physician',
    color: '#00E396',
    nav: ['dashboard','inventory-sub','temperature','temperature-history'],
  },
};

export function genTempLog(base, variance, hours=60) {
  const logs = [];
  const now = Date.now();
  for (let i = hours; i >= 0; i--) {
    const t = new Date(now - i * 10 * 60000);
    let temp = base + (Math.random() - 0.5) * variance;
    if (Math.random() < 0.04) temp = base + (Math.random() > 0.5 ? 3 : -1.5);
    logs.push({ time: t.toISOString(), temp: +temp.toFixed(1) });
  }
  return logs;
}

export const INITIAL_FRIDGES = [
  { id:'fridge_main',  name:'ตู้เย็นคลังยากลาง (Sanyo Bio-Medical 2-8°C)', name_en:'Central Pharmacy Fridge', dept:'main',  door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_dept1', name:'ตู้เย็นเภสัชกรรม OPD (Panasonic 2-8°C)',     name_en:'OPD Pharmacy Fridge',     dept:'dept1', door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_dept2', name:'ตู้เย็นคลินิกเด็กดี EPI (PHCbi 2-8°C)',     name_en:'Well-Baby Clinic Fridge',  dept:'dept2', door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_dept3', name:'ตู้เย็นคลินิกหมอครอบครัว (Haier 2-8°C)',    name_en:'Primary Care Fridge',     dept:'dept3', door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
  { id:'fridge_dept4', name:'ตู้เย็นห้องฉุกเฉิน ER (Haier Medical 2-8°C)', name_en:'ER Emergency Fridge',      dept:'dept4', door_open:false, api_ok:true, cert_iso: 'ISO/IEC 17025 Certified' },
];

export const INITIAL_REQUISITIONS = [
  {
    id:'REQ-69001', created_by:'U003', dept:'dept2', status:'pending',
    created_at:'2026-09-09T08:00:00', reason:'เบิกวัคซีนเด็กเล็กประจำสัปดาห์ (คลินิกเด็กดี EPI)',
    items:[
      { vaccine_id:'BCG', qty_requested:30 },
      { vaccine_id:'MMR_1Y', qty_requested:20 },
      { vaccine_id:'DTP', qty_requested:40 },
    ]
  },
  {
    id:'REQ-69002', created_by:'U002', dept:'dept1', status:'approved',
    created_at:'2026-09-08T14:30:00', reason:'สำรองวัคซีนไข้หวัดใหญ่สำหรับบุคลากร รพ.',
    approved_by:'U001', approved_at:'2026-09-08T15:00:00',
    items:[
      { vaccine_id:'INFLU_STAFF', qty_requested:50 },
    ]
  },
];

export const INITIAL_AUDIT_TRAIL = [
  { id:'A001', user:'U001', action:'อนุมัติใบเบิก REQ-69002', entity:'REQ-69002', time:'2026-09-08T15:00:00', details:'FLU 50 โดส ตัดจ่ายเข้าคลังเภสัชกรรม OPD' },
  { id:'A002', user:'U003', action:'สร้างใบเบิก REQ-69001',   entity:'REQ-69001', time:'2026-09-09T08:00:00', details:'BCG 30, MMR 20, DTP 40' },
];

export const INITIAL_INCIDENTS = [
  { id:'INC-001', type:'temp_excursion', fridge:'fridge_dept3', time:'2026-09-09T06:45:00', msg:'อุณหภูมิสูงเกิน 8°C นาน 12 นาที (ระบบไฟฟ้าดับชั่วคราว)', severity:'warning', resolved:true },
];

export const INITIAL_DISPENSE_RECORDS = [
  { id:'D6901', vaccine_id:'BCG', lot:'LOT-BCG-202501-001', qty:1, patient_hn:'HN680123', rx_id:'RX-69001', dept:'dept2', nurse:'U003', time:'2026-09-09T09:30:00', type:'dispense' },
  { id:'D6902', vaccine_id:'INFLU_PUB', lot:'LOT-FLU-202508-021', qty:1, patient_hn:'HN680456', rx_id:'RX-69005', dept:'dept1', nurse:'U002', time:'2026-09-09T10:15:00', type:'dispense' },
];

export const INITIAL_TRANSFER_SUGGESTIONS = [
  {
    id:'TS-001',
    from_dept:'dept1', to_dept:'dept2',
    vaccine_id:'MMR_1Y',
    qty_suggest:15,
    reason:'คลังเภสัชกรรม OPD มีอัตราจ่าย MMR ต่ำ แต่วัคซีนเหลืออายุ 120 วัน คลินิกเด็กดีมีผู้ป่วยรอรับวัคซีนจำนวนมาก',
    status:'pending'
  },
];

export const MONTHLY_STATS = {
  months: ['เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.'],
  received:  [520, 480, 610, 550, 495, 380],
  dispensed: [490, 460, 580, 515, 470, 360],
  wastage:   [  5,   3,   8,   4,   4,   2],
};
