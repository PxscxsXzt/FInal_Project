import React, { createContext, useContext, useState } from 'react';
import { USERS, ROLE_CONFIG } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null); // Default to null for login page

  const switchUserRole = (username) => {
    const user = USERS.find(u => u.username === username);
    if (user) {
      setCurrentUser(user);
    }
  };

  const hasAccess = (page) => {
    if (!currentUser) return false;
    const cfg = ROLE_CONFIG[currentUser.role];
    if (!cfg) return false;
    return cfg.nav.includes(page);
  };

  return (
    <AuthContext.Provider value={{ currentUser, switchUserRole, hasAccess, ROLE_CONFIG }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
