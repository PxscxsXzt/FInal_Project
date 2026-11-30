// src/pages/AuditTrailPage.jsx
import React, { useMemo, useState } from 'react';
import { useVccm } from '../context/VccmContext';
import { USERS } from '../data/mockData';

/* ---------- helper: format ครั้งเดียว ---------- */
const fmtDateTime = new Intl.DateTimeFormat('th-TH', {
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
  hour12: false,
});

/* ---------- helper: สีตามประเภท action ---------- */
function actionStyle(action) {
  const a = (action || '').toUpperCase();
  if (a.includes('DELETE') || a.includes('REJECT') || a.includes('VOID'))
    return { bg: 'var(--danger-soft)', color: 'var(--danger)' };
  if (a.includes('CREATE') || a.includes('APPROVE') || a.includes('ADD'))
    return { bg: 'var(--brand-soft)', color: 'var(--brand)' };
  if (a.includes('UPDATE') || a.includes('EDIT') || a.includes('TRANSFER'))
    return { bg: 'var(--warn-soft)', color: 'var(--warn)' };
  return { bg: 'var(--neutral-soft)', color: 'var(--ink-muted)' };
}

/* ---------- pagination ---------- */
const PAGE_SIZE = 20;

interface AuditTrailPageProps {
  setCurrentPage?: (page: string) => void;
}

export default function AuditTrailPage(_props: AuditTrailPageProps = {}) {
  const { auditTrail } = useVccm();

  const [query, setQuery] = useState('');
  const [action, setAction] = useState('ALL');
  const [page, setPage] = useState(0);

  /* lookup map ทำครั้งเดียว ไม่ใช่ find ในทุกแถว */
  const userMap = useMemo(
    () => Object.fromEntries(USERS.map(u => [u.id, u])),
    [],
  );

  /* ตัวเลือก action ที่มีจริงใน log */
  const actionOptions = useMemo<string[]>(() => {
    const set = new Set<string>(auditTrail.map(l => String(l.action)));
    return ['ALL', ...Array.from(set).sort()];
  }, [auditTrail]);

  /* filter + format ครั้งเดียว */
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditTrail
      .filter(l => action === 'ALL' || l.action === action)
      .filter(l => {
        if (!q) return true;
        const u = userMap[l.user];
        return (
          l.id.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q) ||
          (l.details ?? '').toLowerCase().includes(q) ||
          (u?.name ?? '').toLowerCase().includes(q)
        );
      })
      .map(l => ({
        ...l,
        _time: fmtDateTime.format(new Date(l.time)),
        _userName: userMap[l.user]?.name ?? l.user,
      }))
      .sort((a, b) => +new Date(b.time) - +new Date(a.time));
  }, [auditTrail, action, query, userMap]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = rows.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  /* export CSV — งาน audit จริงต้องมี */
  function exportCsv() {
    const head = ['log_id', 'timestamp', 'user_id', 'user_name', 'action', 'details'];
    const body = rows.map(r => [
      r.id, new Date(r.time).toISOString(), r.user, r._userName, r.action, r.details ?? '',
    ]);
    const csv = [head, ...body]
      .map(cols => cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {/* ---- Header: ไม่มี emoji, ชื่อสั้น, มี action ด้านขวา ---- */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">ประวัติการทำรายการ</h1>
          <p className="page-subtitle">
            {rows.length.toLocaleString('th-TH')} รายการ
            {action !== 'ALL' && ` · กรองเฉพาะ "${action}"`}
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={rows.length === 0}
          style={{
            background: 'var(--surface)', color: 'var(--ink)',
            border: '1px solid var(--line)', padding: '6px 12px',
            borderRadius: 4, cursor: rows.length ? 'pointer' : 'not-allowed',
            fontFamily: 'var(--font-ui)', fontSize: 13,
          }}
        >
          ดาวน์โหลด CSV
        </button>
      </div>

      {/* ---- Toolbar: filter + search ---- */}
      <div
        className="card"
        style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', marginBottom: 12 }}
      >
        <input
          type="search"
          value={query}
          onChange={e => { setQuery(e.target.value); setPage(0); }}
          placeholder="ค้นหา รหัส / ผู้ใช้ / รายละเอียด…"
          style={{
            flex: 1, padding: '7px 10px', fontSize: 14,
            border: '1px solid var(--line)', borderRadius: 4,
            fontFamily: 'var(--font-body)', background: 'var(--bg)',
          }}
        />
        <select
          value={action}
          onChange={e => { setAction(e.target.value); setPage(0); }}
          style={{
            padding: '7px 10px', fontSize: 14, border: '1px solid var(--line)',
            borderRadius: 4, background: 'var(--bg)', fontFamily: 'var(--font-body)',
          }}
        >
          {actionOptions.map(a => (
            <option key={a} value={a}>{a === 'ALL' ? 'ทุกกิจกรรม' : a}</option>
          ))}
        </select>
      </div>

      {/* ---- Table ---- */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 110 }}>รหัส</th>
              <th style={{ width: 170 }}>เวลา</th>
              <th style={{ width: 200 }}>ผู้ใช้งาน</th>
              <th style={{ width: 140 }}>กิจกรรม</th>
              <th>รายละเอียด</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                  {query || action !== 'ALL'
                    ? 'ไม่พบรายการที่ตรงกับเงื่อนไข'
                    : 'ยังไม่มีบันทึกในระบบ'}
                </td>
              </tr>
            ) : (
              pageRows.map(log => {
                const s = actionStyle(log.action);
                return (
                  <tr key={log.id}>
                    <td className="num" style={{ fontSize: 12 }}>{log.id}</td>
                    <td className="num" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {log._time}
                    </td>
                    <td>
                      <span style={{ fontWeight: 500 }}>{log._userName}</span>
                      <span className="num" style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>
                        ({log.user})
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          background: s.bg, color: s.color,
                          padding: '2px 8px', borderRadius: 3,
                          fontSize: 11, fontWeight: 600,
                          fontFamily: 'var(--font-ui)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {log.details || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ---- Pagination ---- */}
      {pageCount > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13 }}>
          <span style={{ color: 'var(--text-muted)' }}>
            หน้า <span className="num">{safePage + 1}</span> / <span className="num">{pageCount}</span>
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              disabled={safePage === 0}
              onClick={() => setPage(safePage - 1)}
              style={{ padding: '4px 10px', fontSize: 13, border: '1px solid var(--line)', borderRadius: 4, background: 'var(--surface)', cursor: safePage === 0 ? 'not-allowed' : 'pointer' }}
            >
              ก่อนหน้า
            </button>
            <button
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage(safePage + 1)}
              style={{ padding: '4px 10px', fontSize: 13, border: '1px solid var(--line)', borderRadius: 4, background: 'var(--surface)', cursor: safePage >= pageCount - 1 ? 'not-allowed' : 'pointer' }}
            >
              ถัดไป
            </button>
          </div>
        </div>
      )}
    </div>
  );
}