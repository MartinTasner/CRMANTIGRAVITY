import { useState } from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, AlertCircle, Plus, X, Check, Building2, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Activity {
  id: number;
  type: string;
  subject: string;
  entityName: string;
  entityType: 'company' | 'contact';
  date: string;
  status: 'pending' | 'completed';
  priority: 'high' | 'medium' | 'low';
}

const mockCompanies = [
  { id: 1, name: 'TechNova Inc.' },
  { id: 2, name: 'Global Logistics' },
  { id: 3, name: 'Stark Industries' },
  { id: 4, name: 'Wayne Ent.' },
];

const mockContacts = [
  { id: 1, name: 'John Doe' },
  { id: 2, name: 'Jane Smith' },
  { id: 3, name: 'Tony Stark' },
  { id: 4, name: 'Bruce Wayne' },
];

export default function Activities() {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newActivity, setNewActivity] = useState<Partial<Activity>>({
    type: 'Call',
    status: 'pending',
    priority: 'medium',
    entityType: 'company',
    date: new Date().toISOString().split('T')[0]
  });

  const [activities, setActivities] = useState<Activity[]>([
    { id: 1, type: 'Follow-up', subject: 'Discuss contract terms', entityName: 'TechNova Inc.', entityType: 'company', date: '2024-03-15', status: 'pending', priority: 'high' },
    { id: 2, type: 'Meeting', subject: 'Project Kickoff', entityName: 'Global Logistics', entityType: 'company', date: '2024-03-16', status: 'pending', priority: 'medium' },
    { id: 3, type: 'Call', subject: 'Initial Discovery', entityName: 'Acme Corp', entityType: 'company', date: '2024-03-12', status: 'completed', priority: 'low' },
    { id: 4, type: 'Email', subject: 'Send Proposal', entityName: 'Stark Industries', entityType: 'company', date: '2024-03-14', status: 'pending', priority: 'high' },
  ]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Meeting': return CalendarIcon;
      case 'Call': return Clock;
      default: return AlertCircle;
    }
  };

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Math.max(...activities.map(a => a.id), 0) + 1;
    setActivities([{ ...newActivity as Activity, id }, ...activities]);
    setIsModalOpen(false);
    setNewActivity({
      type: 'Call',
      status: 'pending',
      priority: 'medium',
      entityType: 'company',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const toggleStatus = (id: number) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, status: a.status === 'pending' ? 'completed' : 'pending' } : a));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold">{t('common.activities')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('activities.subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" /> {t('activities.schedule')}
        </button>
      </div>

      <div className="space-y-8">
        <section>
          <h3 className="text-sm font-bold text-destructive uppercase tracking-widest flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4" /> {t('activities.upcomingOverdue')}
          </h3>
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="divide-y divide-border">
              {activities.filter(a => a.status === 'pending').map((activity) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div key={activity.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors group">
                    <button 
                      onClick={() => toggleStatus(activity.id)}
                      className="w-6 h-6 rounded-full border-2 border-muted flex items-center justify-center hover:border-emerald-500 hover:bg-emerald-500/10 transition-all text-transparent hover:text-emerald-500"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-sm">{activity.subject}</h4>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" /> {activity.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          {activity.entityType === 'company' ? <Building2 className="w-3 h-3" /> : <User className="w-3 h-3" />}
                          <span className="hover:text-primary cursor-pointer transition-colors font-medium">{activity.entityName}</span>
                        </div>
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          activity.priority === 'high' ? 'bg-destructive/10 text-destructive' : 
                          activity.priority === 'medium' ? 'bg-orange-500/10 text-orange-500' : 
                          'bg-emerald-500/10 text-emerald-500'
                        }`}>
                          {activity.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4" /> {t('activities.completed')}
          </h3>
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm opacity-60">
            <div className="divide-y divide-border">
              {activities.filter(a => a.status === 'completed').map((activity) => (
                <div key={activity.id} className="p-4 flex items-center gap-4 group">
                  <button 
                    onClick={() => toggleStatus(activity.id)}
                    className="w-6 h-6 rounded-full border-2 border-emerald-500 bg-emerald-500 flex items-center justify-center text-primary-foreground"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-sm line-through text-muted-foreground">{activity.subject}</h4>
                      <span className="text-xs text-muted-foreground">{activity.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      {activity.entityType === 'company' ? <Building2 className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      <span>{activity.entityName}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-lg font-bold">{t('activities.schedule')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateActivity} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('activities.subject')}</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="e.g. Discovery Call"
                  value={newActivity.subject}
                  onChange={e => setNewActivity({...newActivity, subject: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('activities.type')}</label>
                  <select 
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newActivity.type}
                    onChange={e => setNewActivity({...newActivity, type: e.target.value})}
                  >
                    <option value="Call">{t('tasks.typeCall')}</option>
                    <option value="Meeting">{t('tasks.typeMeeting')}</option>
                    <option value="Email">{t('tasks.typeEmail')}</option>
                    <option value="Task">{t('tasks.typeTask')}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('activities.priority')}</label>
                  <select 
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newActivity.priority}
                    onChange={e => setNewActivity({...newActivity, priority: e.target.value as any})}
                  >
                    <option value="low">{t('activities.priorityLow')}</option>
                    <option value="medium">{t('activities.priorityMedium')}</option>
                    <option value="high">{t('activities.priorityHigh')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('activities.linkTo')}</label>
                  <select 
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newActivity.entityType}
                    onChange={e => setNewActivity({...newActivity, entityType: e.target.value as any, entityName: ''})}
                  >
                    <option value="company">{t('activities.company')}</option>
                    <option value="contact">{t('activities.contact')}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('activities.selectEntity')}</label>
                  <select 
                    required
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    onChange={e => setNewActivity({...newActivity, entityName: e.target.value})}
                  >
                    <option value="">— {t('activities.selectEntity')} —</option>
                    {(newActivity.entityType === 'company' ? mockCompanies : mockContacts).map(item => (
                      <option key={item.id} value={item.name}>{item.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('activities.dueDate')}</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input 
                    type="date" 
                    required
                    className="w-full bg-muted/50 border border-border rounded-md py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newActivity.date}
                    onChange={e => setNewActivity({...newActivity, date: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-md hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20"
                >
                  <Check className="w-4 h-4" /> {t('activities.schedule')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
