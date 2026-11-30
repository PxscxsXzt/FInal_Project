import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { USERS } from '../data/mockData';
import hospitalLogo from '../assets/hospital-logo.png';

export default function LoginPage() {
  const { switchUserRole } = useAuth();
  const [selectedUser, setSelectedUser] = useState(USERS[0].username);
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    switchUserRole(selectedUser);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-main, #f4f6f8)' }}>
      <div className="card" style={{ width: '400px', padding: '2.5rem', background: 'var(--card-bg, #fff)', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <img 
              src={hospitalLogo} 
              alt="Logo โรงพยาบาลขุนตาล" 
              style={{ width: '80px', height: '80px', objectFit: 'contain' }} 
            />
          </div>
          <h2 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main, #333)' }}>VCCM Login</h2>
          <p className="text-secondary" style={{ margin: 0, color: 'var(--text-muted, #777)' }}>Vaccine Cold Chain Management System</p>
        </div>
        
        {isRegistering ? (
          <form onSubmit={(e) => { e.preventDefault(); alert('ระบบสมมติ: ลงทะเบียนสำเร็จ กรุณาเข้าสู่ระบบด้วย Role Demo'); setIsRegistering(false); }}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>ชื่อ-นามสกุล</label>
              <input type="text" required className="form-control" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }} placeholder="กรอกชื่อ-นามสกุล" />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>อีเมล หรือ Username</label>
              <input type="text" required className="form-control" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }} placeholder="กรอกอีเมล" />
            </div>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>รหัสผ่าน</label>
              <input type="password" required className="form-control" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }} placeholder="ตั้งรหัสผ่าน" />
            </div>
            <button type="submit" className="btn btn-success" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#28a745', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
              สมัครสมาชิก (Register)
            </button>
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(false); }} style={{ color: '#007bff', textDecoration: 'none', fontSize: '13px' }}>มีบัญชีอยู่แล้ว? เข้าสู่ระบบ</a>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>เลือกบทบาทผู้ใช้งาน (Role Demo)</label>
              <select 
                className="form-control"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
              >
                {USERS.map(u => (
                  <option key={u.username} value={u.username}>{u.name} - {u.role}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>รหัสผ่าน</label>
              <input 
                type="password" 
                required 
                className="form-control" 
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd', boxSizing: 'border-box' }} 
                placeholder="กรอกรหัสผ่าน (Demo: ใส่อะไรก็ได้)" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#007bff', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
              เข้าสู่ระบบ (Login)
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(true); }} style={{ color: '#007bff', textDecoration: 'none', fontSize: '13px' }}>ยังไม่มีบัญชี? สมัครสมาชิก (Register)</a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
