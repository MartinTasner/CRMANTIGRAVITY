import { type ReactNode, useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, Users, Package, GitMerge, ActivitySquare, Calendar, Menu, Globe, Search, Command, CheckSquare, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../contexts/AuthContext';
import CommandPalette from './CommandPalette';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Layout({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const { user, tenant, logout } = useAuth();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(t => t === 'light' ? 'dark' : 'light');
  };

  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'cs' ? 'en' : 'cs';
    i18n.changeLanguage(nextLang);
  };

  const navItems = [
    { label: t('common.dashboard'), path: '/', icon: LayoutDashboard },
    { label: t('common.companies'), path: '/companies', icon: Building2 },
    { label: t('common.contacts'), path: '/contacts', icon: Users },
    { label: t('common.pipeline'), path: '/pipeline', icon: GitMerge },
    { label: t('common.tasks'), path: '/tasks', icon: CheckSquare, locked: tenant?.subscriptionTier === 'free' },
    { label: t('common.calendar'), path: '/calendar', icon: Calendar },
    { label: t('common.products'), path: '/products', icon: Package },
    { label: t('common.activities'), path: '/activities', icon: ActivitySquare, locked: tenant?.subscriptionTier === 'free' },
    ...(user?.role === 'admin' ? [{ label: 'Tým', path: '/users', icon: Users }] : []),
  ];

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground font-sans">
      <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
          <h1 className="text-xl font-bold text-sidebar-foreground">B2B CRM</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.locked ? "#" : item.path}
              onClick={(e) => item.locked && e.preventDefault()}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md transition-colors relative group",
                  isActive && !item.locked
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 font-medium",
                  item.locked && "opacity-50 cursor-not-allowed"
                )
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.locked && (
                <Lock className="w-3.5 h-3.5 absolute right-3 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity" />
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-card border-b border-border flex items-center px-4 md:px-8 justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 text-muted-foreground hover:bg-muted rounded-md">
              <Menu className="w-5 h-5" />
            </button>
            <div 
              onClick={() => setIsCommandPaletteOpen(true)}
              className="hidden md:flex items-center gap-3 px-4 py-2 bg-muted/50 border border-border rounded-lg text-muted-foreground hover:bg-muted hover:border-primary/50 transition-all cursor-pointer w-64 lg:w-96"
            >
              <Search className="w-4 h-4" />
              <span className="text-sm font-medium flex-1">{t('common.search')}</span>
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-card border border-border rounded text-[10px] font-bold">
                <Command className="w-3 h-3" />
                <span>K</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-sm font-bold text-foreground leading-tight">
                {user?.name}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black tracking-wider text-muted-foreground bg-muted px-1.5 py-0.5 rounded leading-none">
                  {t(`auth.role${user?.role.charAt(0).toUpperCase()}${user?.role.slice(1)}`)}
                </span>
                <span className="text-[10px] uppercase font-black tracking-wider text-primary-foreground bg-primary px-1.5 py-0.5 rounded leading-none">
                  {tenant?.name} ({t(`auth.tier${tenant?.subscriptionTier.charAt(0).toUpperCase()}${tenant?.subscriptionTier.slice(1)}`)})
                </span>
              </div>
            </div>
            <button 
              onClick={toggleLanguage}
              className="p-2 text-muted-foreground hover:bg-muted rounded-md flex items-center gap-2"
              title="Switch Language"
            >
              <Globe className="w-5 h-5" />
              <span className="text-xs font-bold uppercase">{i18n.language}</span>
            </button>
            <button 
              onClick={toggleTheme}
              className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-md text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {theme === 'light' ? t('common.darkMode') : t('common.lightMode')}
            </button>
            <button 
              onClick={logout}
              className="px-4 py-2 bg-destructive/10 text-destructive border border-destructive/20 rounded-md text-sm font-medium hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              {t('common.logout')}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-muted/10">
          {children}
        </div>
      </main>

      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setIsCommandPaletteOpen(false)} 
      />
    </div>
  );
}
