import { useState } from 'react';
import { 
  Users as UsersIcon, Shield, ShieldCheck, 
  Trash2, UserPlus, X, Check
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth, type UserRole } from '../contexts/AuthContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'invited';
}

export default function Users() {
  const { t } = useTranslation();
  const { user, tenant, inviteUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inviteData, setInviteData] = useState({ name: '', email: '', role: 'salesperson' as UserRole });
  
  const [users, setUsers] = useState<AppUser[]>([
    { id: '1', name: 'Martin A.', email: 'admin@example.com', role: 'admin', status: 'active' },
    { id: '2', name: 'Jana M.', email: 'manager@example.com', role: 'manager', status: 'active' },
    { id: '3', name: 'Karel O.', email: 'sales@example.com', role: 'salesperson', status: 'active' },
  ]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: AppUser = {
      id: `u_${Date.now()}`,
      name: inviteData.name,
      email: inviteData.email,
      role: inviteData.role,
      status: 'invited'
    };
    setUsers([...users, newUser]);
    inviteUser(inviteData.email, inviteData.name, inviteData.role);
    setIsModalOpen(false);
    setInviteData({ name: '', email: '', role: 'salesperson' });
  };

  const deleteUser = (id: string) => {
    if (id === user?.id) return; // Cannot delete self
    setUsers(users.filter(u => u.id !== id));
  };

  if (user?.role !== 'admin') {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold">{t('auth.lockedModule')}</h2>
          <p className="text-muted-foreground">{t('auth.lockedModuleDesc')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <UsersIcon className="w-8 h-8 text-primary" />
            Uživatelé a tým
          </h2>
          <p className="text-muted-foreground mt-1">Správa uživatelů pro firmu <strong>{tenant?.name}</strong></p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
        >
          <UserPlus className="w-4 h-4" /> Pozvat uživatele
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Jméno</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Role</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Stav</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Akce</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                      {u.name.charAt(0)}
                    </div>
                    <span className="font-medium">{u.name} {u.id === user?.id && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded ml-1">(Vy)</span>}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{u.email}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5">
                    {u.role === 'admin' ? <ShieldCheck className="w-4 h-4 text-primary" /> : <Shield className="w-4 h-4 text-muted-foreground" />}
                    <span className="text-xs font-bold uppercase">{t(`auth.role${u.role.charAt(0).toUpperCase()}${u.role.slice(1)}`)}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full",
                    u.status === 'active' ? "bg-emerald-500/10 text-emerald-500" : "bg-orange-500/10 text-orange-500"
                  )}>
                    {u.status === 'active' ? 'Aktivní' : 'Pozvánka'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {u.id !== user?.id && (
                    <button 
                      onClick={() => deleteUser(u.id)}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200 overflow-hidden">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-lg font-bold">Pozvat člena týmu</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-muted rounded-full"><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <form onSubmit={handleInvite} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Jméno</label>
                <input 
                  type="text" required 
                  className="w-full bg-muted/50 border border-border rounded-lg py-2 px-3 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={inviteData.name} onChange={e => setInviteData({...inviteData, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Email</label>
                <input 
                  type="email" required 
                  className="w-full bg-muted/50 border border-border rounded-lg py-2 px-3 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Role</label>
                <select 
                  className="w-full bg-muted/50 border border-border rounded-lg py-2 px-3 focus:ring-2 focus:ring-primary/20 outline-none appearance-none"
                  value={inviteData.role} onChange={e => setInviteData({...inviteData, role: e.target.value as UserRole})}
                >
                  <option value="salesperson">{t('auth.roleSalesperson')}</option>
                  <option value="manager">{t('auth.roleManager')}</option>
                  <option value="admin">{t('auth.roleAdmin')}</option>
                </select>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Obchodník: Může jen editovat a posouvat obchody.<br/>
                  Manažer: Může vše kromě mazání.<br/>
                  Admin: Plný přístup včetně správy týmu.
                </p>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-lg">{t('common.cancel')}</button>
                <button type="submit" className="px-6 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20">
                  <Check className="w-4 h-4" /> Odeslat pozvánku
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
