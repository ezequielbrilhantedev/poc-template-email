import { createContext, useContext, useState } from 'react';
import type { UserRole } from '../types';
import type { ReactNode } from 'react';

interface UserRoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  toggleRole: () => void;
}

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined);

interface UserRoleProviderProps {
  children: ReactNode;
}

export function UserRoleProvider({ children }: UserRoleProviderProps) {
  const [role, setRoleState] = useState<UserRole>(() => {
    // Try to get role from localStorage, default to 'final'
    const stored = localStorage.getItem('user_role');
    return (stored === 'internal' || stored === 'final') ? stored : 'final';
  });

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem('user_role', newRole);
  };

  const toggleRole = () => {
    setRole(role === 'internal' ? 'final' : 'internal');
  };

  return (
    <UserRoleContext.Provider value={{ role, setRole, toggleRole }}>
      {children}
    </UserRoleContext.Provider>
  );
}

export function useUserRole() {
  const context = useContext(UserRoleContext);
  if (context === undefined) {
    throw new Error('useUserRole must be used within a UserRoleProvider');
  }
  return context;
}
