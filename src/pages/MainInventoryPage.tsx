import React, { useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { VACCINES, DEPARTMENTS } from '../data/mockData';

export default function MainInventoryPage({ setCurrentPage }) {
  const { getLotsByDept } = useVccm();
  const [search, setSearch] = useState('');
  const [vaccFilter, setVaccFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedVaccineDetail, setSelectedVaccineDetail] = useState<null | {
    vaccine: any;
    lots: any[];
  }>(null);

  const allMainLots = getLotsByDept('main');

  // Group all main lots by vaccine_id to eliminate duplicate vaccine rows
  const vaccineMap = new Map();

  allMainLots.forEach(lot => {
    if (!vaccineMap.has(lot.vaccine_id)) {
      const vacc = VACCINES.find(v => v.id === lot.vaccine_id) || {
        id: lot.vaccine_id,
        name: lot.vaccine_id,
        full: lot.vaccine_id,
        unit: 'dose',
        temp_min: 2,
        temp_max: 8
      };
      vaccineMap.set(lot.vaccine_id, {
        vaccine: vacc,
        lots: [],
        totalQty: 0,
        earliestExp: lot.exp_date,
        minDaysLeft: lot.days_left,
        minPctLife: lot.pct_life ?? 100,
      });
    }
    const entry = vaccineMap.get(lot.vaccine_id);
    entry.lots.push(lot);
    entry.totalQty += (lot.qty_remaining || 0);
    if (new Date(lot.exp_date) < new Date(entry.earliestExp)) {
      entry.earliestExp = lot.exp_date;
      entry.minDaysLeft = lot.days_left;
      entry.minPctLife = lot.pct_life ?? 100;
    }
  });

  // Sort lots within each vaccine by FEFO (earliest expiry first)
  let vaccineSummaries = Array.from(vaccineMap.values()).map(item => {
    item.lots.sort((a, b) => new Date(a.exp_date).getTime() - new Date(b.exp_date).getTime());
    return item;
  });

  // Search filter
  if (search) {
    const q = search.toLowerCase();
    vaccineSummaries = vaccineSummaries.filter(item =>
      item.vaccine.id.toLowerCase().includes(q) ||
      (item.vaccine.name && item.vaccine.name.toLowerCase().includes(q)) ||
      (item.vaccine.full && item.vaccine.full.toLowerCase().includes(q)) ||
      item.lots.some(l => l.lot_number.toLowerCase().includes(q) || (l.serial && l.serial.toLowerCase().includes(q)))
    );
  }

  // Vaccine filter
  if (vaccFilter) {
    vaccineSummaries = vaccineSummaries.filter(item => item.vaccine.id === vaccFilter);
  }

  // Expiration status filter
  if (statusFilter === 'critical') {
    vaccineSummaries = vaccineSummaries.filter(item => item.minDaysLeft <= 30);
  } else if (statusFilter === 'warning') {
    vaccineSummaries = vaccineSummaries.filter(item => item.minDaysLeft <= 90);
  } else if (statusFilter === 'normal') {
    vaccineSummaries = vaccineSummaries.filter(item => item.minDaysLeft > 90);
  }

  // หากเลือกดูรายละเอียดวัคซีนชนิดใดชนิดหนึ่ง ให้แยกแสดงหน้าจอย่อย (Dedicated Subpage)
  if (selectedVaccineDetail) {
    const { vaccine, lots } = selectedVaccineDetail;
    const totalQty = lots.reduce((acc, l) => acc + (l.qty_remaining || 0), 0);
    const urgentLots = lots.filter(l => l.days_left <= 30).length;

    return (
      <div>
        <div className="page-header" style={{ marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => setSelectedVaccineDetail(null)}
                style={{ padding: '4px 10px' }}
              >
                ← ย้อนกลับ
              </button>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>คลังวัคซีนหลัก (Main) / {vaccine.name || vaccine.id}</span>
            </div>
            <h1 className="page-title">รายละเอียดสต็อก Lot: {vaccine.name || vaccine.id}</h1>
            <p className="page-subtitle">
              <strong>ชื่อทางการ:</strong> {vaccine.full} • <strong>เกณฑ์ควบคุมอุณหภูมิ:</strong> {vaccine.temp_min}-{vaccine.temp_max}°C Cold Chain
            </p>
          </div>
        </div>

        {/* 3 Summary KPI Cards */}
        <div className="grid grid-3 gap-md mb-lg">
          <div className="stat-card" style={{ '--accent-color': 'var(--primary)' } as React.CSSProperties}>
            <div className="stat-label">ยอดคงเหลือรวมในคลังหลัก</div>
            <div className="stat-value" style={{ color: 'var(--primary)' }}>
              {totalQty.toLocaleString()} <span style={{ fontSize: '15px' }}>{vaccine.unit || 'โดส'}</span>
            </div>
            <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>คลังเวชภัณฑ์กลาง รพ.</div>
          </div>

          <div className="stat-card" style={{ '--accent-color': urgentLots ? 'var(--danger)' : 'var(--warning)' } as React.CSSProperties}>
            <div className="stat-label">จำนวน Lot ทั้งหมด</div>
            <div className="stat-value" style={{ color: lots.length ? 'var(--text-primary)' : 'var(--danger)' }}>
              {lots.length} <span style={{ fontSize: '15px' }}>Lot</span>
            </div>
            <div className="stat-sub" style={{ color: urgentLots ? 'var(--danger)' : 'var(--text-muted)' }}>
              {urgentLots ? `มี ${urgentLots} Lot ต้องรีบจ่าย (FEFO 1st)` : 'จัดเก็บตามลำดับ FEFO'}
            </div>
          </div>

          <div className="stat-card" style={{ '--accent-color': 'var(--success)' } as React.CSSProperties}>
            <div className="stat-label">สถานะตู้เย็นจัดเก็บ</div>
            <div className="stat-value" style={{ color: 'var(--success)', fontSize: '22px' }}>
              ตู้เย็น A (คลังหลัก)
            </div>
            <div className="stat-sub" style={{ color: 'var(--text-muted)' }}>อุณหภูมิเฉลี่ย 4.2°C (ปกติ)</div>
          </div>
        </div>

        {/* Lots Detailed Table */}
        <div className="card mb-lg">
          <div className="card-header">
            <h3 className="card-title">รายการวัคซีนทั้งหมด ({lots.length} รายการ)</h3>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Lot Number</th>
                  <th>Serial Number</th>
                  <th>วันผลิต (MFG)</th>
                  <th>วันหมดอายุ (EXP)</th>
                  <th>คงเหลือ (โดส)</th>
                  <th>อายุคงเหลือ (% Life)</th>
                  <th>ลำดับการจ่าย (FEFO)</th>
                </tr>
              </thead>
              <tbody>
                {lots.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      ไม่พบวัคซีนนี้ในคลังหลัก
                    </td>
                  </tr>
                ) : (
                  lots.map(l => {
                    const isUrgent = l.days_left <= 30;
                    const isWarn = l.days_left <= 90;
                    const pct = l.pct_life || 50;
                    const barColor = pct < 20 ? '#FF4560' : pct < 40 ? '#FFB347' : '#00E396';

                    return (
                      <tr key={l.id}>
                        <td><span className="lot-badge">{l.lot_number}</span></td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontSize: '12px', color: 'var(--text-muted)' }}>{l.serial || '-'}</td>
                        <td>{l.mfg_date}</td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: 600 }}>{l.exp_date}</td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', fontSize: '15px', color: 'var(--primary)' }}>
                          {l.qty_remaining} {vaccine.unit || 'dose'}
                        </td>
                        <td style={{ minWidth: '130px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '2px' }}>
                            <span>{pct}%</span>
                            <span>{l.days_left} วัน</span>
                          </div>
                          <div style={{ width: '100%', height: '6px', background: 'var(--bg-base)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: barColor }}></div>
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${isUrgent ? 'danger' : isWarn ? 'warning' : 'success'}`}>
                            {isUrgent ? '🔴 FEFO 1st' : isWarn ? '🟡 ใกล้หมดอายุ' : '🟢 ปกติ'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">คลังวัคซีนหลัก (Main Depot Inventory)</h1>
          <p className="page-subtitle">รายการวัคซีนทั้งหมด</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setCurrentPage('receive')}>📦 รับวัคซีนเข้าคลังหลัก</button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card mb-md">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ maxWidth: '280px' }}
            placeholder="ค้นหาวัคซีน, Lot Number, Serial..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            style={{ maxWidth: '200px' }}
            value={vaccFilter}
            onChange={(e) => setVaccFilter(e.target.value)}
          >
            <option value="">วัคซีนทั้งหมด</option>
            {VACCINES.map(v => <option key={v.id} value={v.id}>{v.name} - {v.full}</option>)}
          </select>
          <select
            className="form-select"
            style={{ maxWidth: '200px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">ทุกสถานะวันหมดอายุ</option>
            <option value="critical">หมดอายุภายใน 30 วัน (วิกฤต)</option>
            <option value="warning">หมดอายุภายใน 90 วัน (เตือน)</option>
            <option value="normal">ปกติ (&gt; 90 วัน)</option>
          </select>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="card-title">สต็อกวัคซีนคลังหลัก ({vaccineSummaries.length} ชนิดวัคซีน)</h3>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            รวมทั้งหมด {allMainLots.reduce((acc, l) => acc + (l.qty_remaining || 0), 0).toLocaleString()} โดส / {allMainLots.length} Lots
          </span>
        </div>
        <div className="table-wrapper">
          <table className="vaccine-table">
            <thead>
              <tr>
                <th>รหัสวัคซีน</th>
                <th>ชื่อวัคซีน</th>
                <th>จำนวน Lot</th>
                <th>คงเหลือรวม</th>
                <th>วันหมดอายุเร็วสุด (FEFO)</th>
                <th>อายุคงเหลือ (% Lifetime)</th>
                <th>สถานะ FEFO</th>
                <th style={{ textAlign: 'center' }}>รายละเอียด</th>
              </tr>
            </thead>
            <tbody>
              {vaccineSummaries.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    ไม่พบรายการวัคซีนในคลังหลัก
                  </td>
                </tr>
              ) : (
                vaccineSummaries.map(({ vaccine, lots, totalQty, earliestExp, minDaysLeft, minPctLife }) => {
                  const pct = minPctLife;
                  const barColor = pct < 20 ? '#FF4560' : pct < 40 ? '#FFB347' : '#00E396';
                  const isUrgent = minDaysLeft <= 30;
                  const isWarn = minDaysLeft <= 90;

                  return (
                    <tr
                      key={vaccine.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedVaccineDetail({ vaccine, lots })}
                    >
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--primary)' }}>
                        {vaccine.id}
                      </td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{vaccine.full || vaccine.name || vaccine.id}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {vaccine.temp_min}-{vaccine.temp_max}°C Cold Chain • {vaccine.name}
                        </div>
                      </td>
                      <td>
                        <span className="lot-badge" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                          {lots.length} Lot{lots.length > 1 ? 's' : ''}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)' }}>
                        {totalQty.toLocaleString()} <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{vaccine.unit || 'dose'}</span>
                      </td>
                      <td style={{ fontWeight: '600', fontFamily: 'JetBrains Mono' }}>
                        {earliestExp}
                      </td>
                      <td style={{ minWidth: '130px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '2px' }}>
                          <span>{pct}%</span>
                          <span>{minDaysLeft} วัน</span>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: 'var(--bg-elevated)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: barColor, transition: 'width 0.3s' }}></div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${isUrgent ? 'danger' : isWarn ? 'warning' : 'success'}`}>
                          {isUrgent ? '🔴 FEFO 1st' : isWarn ? '🟡 ใกล้หมดอายุ' : '🟢 ปกติ'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVaccineDetail({ vaccine, lots });
                          }}
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                        >
                          ดู Lots ({lots.length}) →
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
