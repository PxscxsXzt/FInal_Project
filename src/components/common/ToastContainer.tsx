import React from 'react';
import { useVccm } from '../../context/VccmContext';

export default function ToastContainer() {
  const { toasts } = useVccm();

  const icons = { success: '✅', danger: '🚨', warning: '⚠️', info: 'ℹ️' };

  return (
    <div id="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <div className="toast-icon">{icons[t.type] || 'ℹ️'}</div>
          <div className="toast-body">
            <div className="toast-title">{t.title}</div>
            <div className="toast-msg">{t.msg}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
