import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useVccm } from '../../context/VccmContext';
import { USERS, DEPARTMENTS } from '../../data/mockData';

export default function Sidebar({ currentPage, setCurrentPage }) {
  const { currentUser, switchUserRole, hasAccess, ROLE_CONFIG } = useAuth();
  const { requisitions, incidents, transferSuggestions } = useVccm();
  const [showSettings, setShowSettings] = useState(false);

  const pendingReqsCount = requisitions.filter(r => r.status === 'pending').length;
  const activeIncidentsCount = incidents.filter(i => !i.resolved).length;
  const pendingAiCount = transferSuggestions.filter(t => t.status === 'pending').length;

  const roleCfg = ROLE_CONFIG[currentUser?.role] || {};

  const handleNavClick = (page, e) => {
    e.preventDefault();
    if (hasAccess(page)) {
      setCurrentPage(page);
    }
  };

  return (
    <aside id="sidebar" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">🧊</div>
          <div className="logo-text">
            <span className="logo-title">VCCM</span>
            <span className="logo-sub">Cold Chain System</span>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto' }}>
        <div className="nav-section-label">ภาพรวมระบบ</div>
        {hasAccess('dashboard') && (
          <a href="#" className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`} onClick={(e) => handleNavClick('dashboard', e)}>
            <span className="nav-icon">📊</span>
            <span className="nav-text">แดชบอร์ดหลัก</span>
          </a>
        )}

        <div className="nav-section-label">คลังวัคซีน & สต็อก</div>
        {hasAccess('inventory-main') && (
          <a href="#" className={`nav-item ${currentPage === 'inventory-main' ? 'active' : ''}`} onClick={(e) => handleNavClick('inventory-main', e)}>
            <span className="nav-icon">🏦</span>
            <span className="nav-text">คลังวัคซีนหลัก (Main)</span>
          </a>
        )}
        {hasAccess('inventory-sub') && (
          <a href="#" className={`nav-item ${currentPage === 'inventory-sub' ? 'active' : ''}`} onClick={(e) => handleNavClick('inventory-sub', e)}>
            <span className="nav-icon">🏥</span>
            <span className="nav-text">คลังวัคซีนย่อย (Sub)</span>
          </a>
        )}

        <div className="nav-section-label">การเบิก & จ่ายวัคซีน</div>
        {hasAccess('receive') && (
          <a href="#" className={`nav-item ${currentPage === 'receive' ? 'active' : ''}`} onClick={(e) => handleNavClick('receive', e)}>
            <span className="nav-icon">📦</span>
            <span className="nav-text">รับวัคซีนเข้าคลัง</span>
          </a>
        )}
        {hasAccess('requisition-create') && (
          <a href="#" className={`nav-item ${currentPage === 'requisition-create' ? 'active' : ''}`} onClick={(e) => handleNavClick('requisition-create', e)}>
            <span className="nav-icon">📝</span>
            <span className="nav-text">สร้างใบเบิกวัคซีน</span>
          </a>
        )}
        {hasAccess('requisition-approve') && (
          <a href="#" className={`nav-item ${currentPage === 'requisition-approve' ? 'active' : ''}`} onClick={(e) => handleNavClick('requisition-approve', e)}>
            <span className="nav-icon">✅</span>
            <span className="nav-text">อนุมัติใบเบิกวัคซีน</span>
            {pendingReqsCount > 0 && <span className="nav-badge count-badge">{pendingReqsCount}</span>}
          </a>
        )}
        {hasAccess('dispense') && (
          <a href="#" className={`nav-item ${currentPage === 'dispense' ? 'active' : ''}`} onClick={(e) => handleNavClick('dispense', e)}>
            <span className="nav-icon">💉</span>
            <span className="nav-text">จ่ายวัคซีน / บันทึกสูญเสีย</span>
          </a>
        )}

        <div className="nav-section-label">IoT Cold Chain</div>
        {hasAccess('temperature') && (
          <a href="#" className={`nav-item ${currentPage === 'temperature' ? 'active' : ''}`} onClick={(e) => handleNavClick('temperature', e)}>
            <span className="nav-icon">🌡️</span>
            <span className="nav-text">ติดตามอุณหภูมิตู้เย็น</span>
            {activeIncidentsCount > 0 && <span className="nav-badge alert-badge">!</span>}
          </a>
        )}
        {hasAccess('temperature-history') && (
          <a href="#" className={`nav-item ${currentPage === 'temperature-history' ? 'active' : ''}`} onClick={(e) => handleNavClick('temperature-history', e)}>
            <span className="nav-icon">📈</span>
            <span className="nav-text">ประวัติอุณหภูมิย้อนหลัง</span>
          </a>
        )}

        <div className="nav-section-label">เครื่องมือ & ระบบ AI</div>
        {hasAccess('scanner') && (
          <a href="#" className={`nav-item ${currentPage === 'scanner' ? 'active' : ''}`} onClick={(e) => handleNavClick('scanner', e)}>
            <span className="nav-icon">📷</span>
            <span className="nav-text">สแกน 2D Barcode</span>
          </a>
        )}
        {hasAccess('predictive') && (
          <a href="#" className={`nav-item ${currentPage === 'predictive' ? 'active' : ''}`} onClick={(e) => handleNavClick('predictive', e)}>
            <span className="nav-icon">🤖</span>
            <span className="nav-text">AI แนะนำการโอนย้าย</span>
            {pendingAiCount > 0 && <span className="nav-badge info-badge">{pendingAiCount}</span>}
          </a>
        )}

      </nav>

      {/* Settings & User Info Widget MOVED TO VERY BOTTOM */}
      <div className="sidebar-bottom-widget" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column' }}>
        
        {showSettings && (
          <div style={{ padding: '8px 16px', background: 'rgba(0,0,0,0.25)', borderBottom: '1px solid var(--border)' }}>
            <div className="nav-section-label" style={{ paddingLeft: 0, marginTop: 0, fontSize: '10px' }}>ตั้งค่า & รายงาน</div>
            {hasAccess('line-settings') && (
              <a href="#" className={`nav-item ${currentPage === 'line-settings' ? 'active' : ''}`} onClick={(e) => handleNavClick('line-settings', e)} style={{ padding: '6px 12px', minHeight: '32px' }}>
                <span className="nav-icon">💬</span>
                <span className="nav-text">ตั้งค่า LINE Alert</span>
              </a>
            )}
            {hasAccess('audit') && (
              <a href="#" className={`nav-item ${currentPage === 'audit' ? 'active' : ''}`} onClick={(e) => handleNavClick('audit', e)} style={{ padding: '6px 12px', minHeight: '32px' }}>
                <span className="nav-icon">📜</span>
                <span className="nav-text">ประวัติกิจกรรม (Audit)</span>
              </a>
            )}
            {hasAccess('reports') && (
              <a href="#" className={`nav-item ${currentPage === 'reports' ? 'active' : ''}`} onClick={(e) => handleNavClick('reports', e)} style={{ padding: '6px 12px', minHeight: '32px' }}>
                <span className="nav-icon">📊</span>
                <span className="nav-text">รายงาน & การส่งออก</span>
              </a>
            )}
          </div>
        )}

        <div className="sidebar-user-widget" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: 'none' }}>
          <div className="user-info" style={{ marginBottom: 0 }}>
            <div className="user-avatar">{currentUser?.avatar}</div>
            <div className="user-details">
              <div className="user-name">{currentUser?.name}</div>
              <div className="user-role-badge" style={{ color: roleCfg.color }}>
                {roleCfg.label}
              </div>
            </div>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            style={{ 
              background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', 
              color: showSettings ? 'var(--primary)' : 'var(--text-secondary)', 
              transition: 'color 0.2s',
              transform: 'translateY(12px)'
            }}
            title="ตั้งค่า & รายงาน"
          >
            ⚙️
          </button>
        </div>

        <div className="role-switcher-box" style={{ padding: '0 16px 14px 16px', marginTop: '0' }}>
          <label className="switcher-label">🎭 สลับบทบาทผู้ใช้ (Role Demo):</label>
          <select 
            className="role-select" 
            value={currentUser?.username}
            onChange={(e) => switchUserRole(e.target.value)}
          >
            <option value="pharmacist">ภก.สมชาย (หัวหน้าคลังยา รพ.)</option>
            <option value="nurse1">ภก.วิมล (เภสัชกร OPD)</option>
            <option value="nurse2">พย.สุดา (พยาบาลคลินิกเด็กดี)</option>
            <option value="nurse3">พย.นิตยา (พยาบาลปฐมภูมิ)</option>
            <option value="doctor1">พญ.อรุณ (แพทย์ประจำคลินิก)</option>
          </select>
        </div>
      </div>
    </aside>
  );
}
