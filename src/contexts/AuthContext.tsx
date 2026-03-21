import { createContext, useContext, useState, type ReactNode } from 'react';

export type UserRole = 'admin' | 'manager' | 'salesperson';
export type SubscriptionTier = 'free' | 'pro';

export type Tenant = {
  id: string;
  name: string;
  subscriptionTier: SubscriptionTier;
};

export type User = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId: string;
};

type AuthContextType = {
  user: User | null;
  tenant: Tenant | null;
  login: (email: string) => void;
  logout: () => void;
  signup: (email: string, name: string, companyName: string) => void;
  inviteUser: (email: string, name: string, role: UserRole) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);

  const login = (email: string) => {
    // Simple mock login - assumes email is admin for existing tenant
    const mockTenant: Tenant = { id: 't1', name: 'Mock Corp', subscriptionTier: 'free' };
    setTenant(mockTenant);
    setUser({ id: 'u1', email, name: email.split('@')[0], role: 'admin', tenantId: 't1' });
  };

  const signup = (email: string, name: string, companyName: string) => {
    // Creating a new tenant on signup
    const newTenant: Tenant = { 
      id: `t_${Date.now()}`, 
      name: companyName, 
      subscriptionTier: 'free' 
    };
    setTenant(newTenant);
    setUser({ 
      id: `u_${Date.now()}`, 
      email, 
      name, 
      role: 'admin', 
      tenantId: newTenant.id 
    });
  };

  const inviteUser = (email: string, name: string, role: UserRole) => {
    // This would typically send an invite, here it's a mock
    console.log(`Inviting user ${name} (${email}) as ${role} to tenant ${tenant?.name}`);
  };

  const logout = () => {
    setUser(null);
    setTenant(null);
  };

  return (
    <AuthContext.Provider value={{ user, tenant, login, logout, signup, inviteUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
