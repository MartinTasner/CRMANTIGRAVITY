import { useState, useEffect } from 'react';
import { Search, Building2, User, GitMerge, ActivitySquare, X, Command, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function CommandPalette({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onClose(); // This is just a toggle logic, but handled by parent
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  const actions = [
    { icon: Building2, label: 'Add New Company', path: '/companies', color: 'text-blue-500' },
    { icon: User, label: 'Add New Contact', path: '/contacts', color: 'text-emerald-500' },
    { icon: ActivitySquare, label: 'Schedule Activity', path: '/activities', color: 'text-orange-500' },
    { icon: GitMerge, label: 'Create New Deal', path: '/pipeline', color: 'text-primary' },
    { icon: Calendar, label: 'Book Appointment', path: '/calendar', color: 'text-purple-500' },
  ];

  const searchResults = [
    { type: 'Company', name: 'TechNova Inc.', path: '/companies' },
    { type: 'Contact', name: 'John Doe', path: '/contacts' },
    { type: 'Deal', name: 'Enterprise License', path: '/pipeline' },
  ].filter(item => item.name.toLowerCase().includes(query.toLowerCase()));

  const handleAction = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      <div className="fixed inset-0 bg-background/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-card w-full max-w-2xl rounded-2xl shadow-2xl border border-border overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-border flex items-center gap-3 bg-muted/20">
          <Search className="w-5 h-5 text-muted-foreground" />
          <input 
            autoFocus
            type="text" 
            placeholder="Search everything... (or try 'Add company')"
            className="flex-1 bg-transparent border-none focus:outline-none text-lg"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="flex items-center gap-1.5 px-2 py-1 bg-muted rounded border border-border text-[10px] font-bold text-muted-foreground">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded-full transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {query.length === 0 ? (
            <div className="space-y-4 p-2">
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-3 mb-2">Quick Actions</h4>
                <div className="grid grid-cols-1 gap-1">
                  {actions.map((action, i) => (
                    <button 
                      key={i}
                      onClick={() => handleAction(action.path)}
                      className="flex items-center gap-3 p-3 hover:bg-primary/5 rounded-xl transition-all group text-left"
                    >
                      <div className={`p-2 rounded-lg bg-muted group-hover:bg-card shadow-sm ${action.color}`}>
                        <action.icon className="w-5 h-5" />
                      </div>
                      <span className="font-medium">{action.label}</span>
                      <span className="ml-auto text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">Jump to page</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-3 mb-2">Results</h4>
              {searchResults.length > 0 ? (
                <div className="space-y-1">
                  {searchResults.map((result, i) => (
                    <button 
                      key={i}
                      onClick={() => handleAction(result.path)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-primary/5 rounded-xl transition-all group text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                        {result.type === 'Company' ? <Building2 className="w-5 h-5" /> : 
                         result.type === 'Contact' ? <User className="w-5 h-5" /> : <GitMerge className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-semibold">{result.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">{result.type}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground">No results found for "{query}"</p>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="p-3 bg-muted/30 border-t border-border flex justify-center gap-6 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
          <div className="flex items-center gap-1"><span className="px-1.5 py-0.5 bg-card border border-border rounded text-[8px]">↑↓</span> to navigate</div>
          <div className="flex items-center gap-1"><span className="px-1.5 py-0.5 bg-card border border-border rounded text-[8px]">ENTER</span> to select</div>
          <div className="flex items-center gap-1"><span className="px-1.5 py-0.5 bg-card border border-border rounded text-[8px]">ESC</span> to close</div>
        </div>
      </div>
    </div>
  );
}
