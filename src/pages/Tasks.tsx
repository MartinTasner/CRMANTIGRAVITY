import { useState } from 'react';
import { 
  Plus, X, Check, CheckSquare, Clock, Calendar as CalendarIcon, 
  Phone, Mail, Users, Building2, ArrowRight, DollarSign,
  AlertTriangle, Filter, Flag, Target
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

type TaskType = 'task' | 'deadline' | 'meeting' | 'followup' | 'call' | 'email';
type TaskStatus = 'new' | 'in_progress' | 'done';
type TaskPriority = 'high' | 'medium' | 'low';

interface Task {
  id: number;
  title: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  entityName: string;
  entityType: 'company' | 'contact';
  notes: string;
  assignee: string;
  timeline: TimelineEntry[];
  dealId?: string;
  dealName?: string;
}

interface TimelineEntry {
  id: number;
  action: string;
  date: string;
  user: string;
}

const taskTypeConfig: Record<TaskType, { label: string; icon: typeof CheckSquare; color: string }> = {
  task: { label: 'tasks.typeTask', icon: CheckSquare, color: 'text-blue-500 bg-blue-500/10' },
  deadline: { label: 'tasks.typeDeadline', icon: Target, color: 'text-red-500 bg-red-500/10' },
  meeting: { label: 'tasks.typeMeeting', icon: Users, color: 'text-purple-500 bg-purple-500/10' },
  followup: { label: 'tasks.typeFollowUp', icon: ArrowRight, color: 'text-orange-500 bg-orange-500/10' },
  call: { label: 'tasks.typeCall', icon: Phone, color: 'text-emerald-500 bg-emerald-500/10' },
  email: { label: 'tasks.typeEmail', icon: Mail, color: 'text-cyan-500 bg-cyan-500/10' },
};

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

const mockDeals = [
  { id: 'deal-1', title: 'Q3 Enterprise License' },
  { id: 'deal-2', title: 'Fleet Management System' },
  { id: 'deal-3', title: 'Security Audit' },
  { id: 'deal-4', title: 'Cloud Migration' },
];

export default function Tasks() {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [filterType, setFilterType] = useState<TaskType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');

  const [newTask, setNewTask] = useState<Partial<Task>>({
    type: 'task',
    status: 'new',
    priority: 'medium',
    entityType: 'company',
    dueDate: new Date().toISOString().split('T')[0],
    notes: '',
    assignee: 'Martin A.',
  });

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1, title: 'Připravit nabídku pro TechNova', type: 'task', status: 'in_progress',
      priority: 'high', dueDate: '2026-03-14', entityName: 'TechNova Inc.', entityType: 'company',
      notes: 'Zahrnout nové cenové podmínky pro Q3.', assignee: 'Martin A.',
      timeline: [
        { id: 1, action: 'Úkol vytvořen', date: '2026-03-10 09:00', user: 'Martin A.' },
        { id: 2, action: 'Stav změněn na Probíhá', date: '2026-03-11 14:30', user: 'Martin A.' },
      ]
    },
    {
      id: 2, title: 'Follow-up hovor s Brucem', type: 'followup', status: 'new',
      priority: 'medium', dueDate: '2026-03-15', entityName: 'Bruce Wayne', entityType: 'contact',
      notes: 'Ověřit zájem o rozšířenou licenci.', assignee: 'Martin A.',
      timeline: [
        { id: 1, action: 'Úkol vytvořen', date: '2026-03-12 10:00', user: 'Martin A.' },
      ]
    },
    {
      id: 3, title: 'Schůzka: Demo produktu', type: 'meeting', status: 'new',
      priority: 'high', dueDate: '2026-03-16', entityName: 'Stark Industries', entityType: 'company',
      notes: 'Připravit prezentaci na konferenční místnost 4B.', assignee: 'Martin A.',
      timeline: [
        { id: 1, action: 'Úkol vytvořen', date: '2026-03-13 08:00', user: 'Martin A.' },
      ]
    },
    {
      id: 4, title: 'Odeslat cenovou nabídku', type: 'email', status: 'done',
      priority: 'low', dueDate: '2026-03-10', entityName: 'Global Logistics', entityType: 'company',
      notes: 'PDF příloha s detailní specifikací.', assignee: 'Martin A.',
      timeline: [
        { id: 1, action: 'Úkol vytvořen', date: '2026-03-08 11:00', user: 'Martin A.' },
        { id: 2, action: 'Email odeslán', date: '2026-03-10 09:15', user: 'Martin A.' },
        { id: 3, action: 'Stav změněn na Dokončeno', date: '2026-03-10 09:16', user: 'Martin A.' },
      ]
    },
    {
      id: 5, title: 'Termín: Uzávěrka Q1 reportu', type: 'deadline', status: 'new',
      priority: 'high', dueDate: '2026-03-13', entityName: 'TechNova Inc.', entityType: 'company',
      notes: 'Poskytnout obchodní data za Q1.', assignee: 'Martin A.',
      timeline: [
        { id: 1, action: 'Úkol vytvořen', date: '2026-03-01 10:00', user: 'Martin A.' },
      ]
    },
    {
      id: 6, title: 'Zavolat Jane ohledně smlouvy', type: 'call', status: 'new',
      priority: 'medium', dueDate: '2026-03-14', entityName: 'Jane Smith', entityType: 'contact',
      notes: 'Prodloužení stávající smlouvy na 2 roky.', assignee: 'Martin A.',
      timeline: [
        { id: 1, action: 'Úkol vytvořen', date: '2026-03-12 16:00', user: 'Martin A.' },
      ]
    },
  ]);

  const isOverdue = (task: Task) => {
    return task.status !== 'done' && new Date(task.dueDate) < new Date(new Date().toDateString());
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Math.max(...tasks.map(t => t.id), 0) + 1;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const task: Task = {
      ...newTask as Task,
      id,
      timeline: [{ id: 1, action: 'Úkol vytvořen', date: now, user: 'Martin A.' }],
    };
    setTasks([task, ...tasks]);
    setIsModalOpen(false);
    setNewTask({ type: 'task', status: 'new', priority: 'medium', entityType: 'company', dueDate: new Date().toISOString().split('T')[0], notes: '', assignee: 'Martin A.' });
  };

  const changeStatus = (id: number, status: TaskStatus) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const statusLabels: Record<TaskStatus, string> = { new: 'Nový', in_progress: 'Probíhá', done: 'Dokončeno' };
    setTasks(prev => prev.map(t => t.id === id ? {
      ...t, status,
      timeline: [...t.timeline, { id: t.timeline.length + 1, action: `Stav změněn na ${statusLabels[status]}`, date: now, user: 'Martin A.' }]
    } : t));
  };

  const filteredTasks = tasks.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    return true;
  });

  const getPriorityColor = (p: TaskPriority) => {
    if (p === 'high') return 'bg-destructive/10 text-destructive';
    if (p === 'medium') return 'bg-orange-500/10 text-orange-500';
    return 'bg-emerald-500/10 text-emerald-500';
  };

  const getStatusColor = (s: TaskStatus) => {
    if (s === 'done') return 'bg-emerald-500/10 text-emerald-500';
    if (s === 'in_progress') return 'bg-blue-500/10 text-blue-500';
    return 'bg-muted text-muted-foreground';
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold">{t('tasks.title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('tasks.subtitle')}</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" /> {t('tasks.addTask')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-medium"><Filter className="w-4 h-4" /> Filtr:</div>
        <div className="bg-muted p-1 rounded-lg flex items-center gap-1 shadow-inner">
          <button onClick={() => setFilterStatus('all')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filterStatus === 'all' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t('tasks.all')}
          </button>
          <button onClick={() => setFilterStatus('new')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filterStatus === 'new' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t('tasks.statusNew')}
          </button>
          <button onClick={() => setFilterStatus('in_progress')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filterStatus === 'in_progress' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t('tasks.statusInProgress')}
          </button>
          <button onClick={() => setFilterStatus('done')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filterStatus === 'done' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t('tasks.statusDone')}
          </button>
        </div>
        <div className="bg-muted p-1 rounded-lg flex items-center gap-1 shadow-inner">
          <button onClick={() => setFilterType('all')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filterType === 'all' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t('tasks.all')}
          </button>
          {(Object.keys(taskTypeConfig) as TaskType[]).map(type => {
            const config = taskTypeConfig[type];
            const Icon = config.icon;
            return (
              <button key={type} onClick={() => setFilterType(type)} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${filterType === type ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                <Icon className="w-3 h-3" /> {t(config.label)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Task List */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center">
            <CheckSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground">{t('tasks.noTasks')}</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredTasks.map(task => {
              const config = taskTypeConfig[task.type];
              const TypeIcon = config.icon;
              const overdue = isOverdue(task);
              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className={`p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors cursor-pointer group ${overdue ? 'border-l-4 border-l-destructive' : ''}`}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); changeStatus(task.id, task.status === 'done' ? 'new' : task.status === 'new' ? 'in_progress' : 'done'); }}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                      task.status === 'done' ? 'border-emerald-500 bg-emerald-500 text-white' :
                      task.status === 'in_progress' ? 'border-blue-500 text-blue-500 hover:bg-blue-500/10' :
                      'border-muted text-transparent hover:border-emerald-500 hover:text-emerald-500'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <div className={`p-2 rounded-lg ${config.color} shrink-0`}>
                    <TypeIcon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-semibold text-sm truncate ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                        {task.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${config.color}`}>{t(config.label)}</span>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {task.entityType === 'company' ? <Building2 className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                        <span className="font-medium">{task.entityName}</span>
                      </div>
                      {task.notes && <span className="text-xs text-muted-foreground truncate max-w-[200px]">📝 {task.notes}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${getPriorityColor(task.priority)}`}>
                      <Flag className="w-2.5 h-2.5 inline mr-0.5" />{t(`tasks.priority${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}`)}
                    </span>
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${getStatusColor(task.status)}`}>
                      {t(`tasks.status${task.status === 'new' ? 'New' : task.status === 'in_progress' ? 'InProgress' : 'Done'}`)}
                    </span>
                    <span className={`text-xs font-medium flex items-center gap-1 ${overdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {overdue && <AlertTriangle className="w-3 h-3" />}
                      <CalendarIcon className="w-3 h-3" /> {task.dueDate}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Detail Drawer */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setSelectedTask(null)} />
          <div className="relative w-full max-w-xl bg-card border-l border-border shadow-2xl h-full overflow-y-auto animate-in slide-in-from-right duration-200">
            <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-md p-6 border-b border-border flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${taskTypeConfig[selectedTask.type].color}`}>
                  {(() => { const Icon = taskTypeConfig[selectedTask.type].icon; return <Icon className="w-6 h-6" />; })()}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{selectedTask.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${taskTypeConfig[selectedTask.type].color}`}>{t(taskTypeConfig[selectedTask.type].label)}</span>
                    <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full ${getStatusColor(selectedTask.status)}`}>
                      {t(`tasks.status${selectedTask.status === 'new' ? 'New' : selectedTask.status === 'in_progress' ? 'InProgress' : 'Done'}`)}
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedTask(null)} className="p-1 hover:bg-muted rounded-full"><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status Controls */}
              <div className="flex gap-2">
                {(['new', 'in_progress', 'done'] as TaskStatus[]).map(s => (
                  <button
                    key={s}
                    onClick={() => { changeStatus(selectedTask.id, s); setSelectedTask({...selectedTask, status: s}); }}
                    className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg transition-all ${
                      selectedTask.status === s ? getStatusColor(s) + ' ring-2 ring-offset-2 ring-offset-card ring-current' : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {t(`tasks.status${s === 'new' ? 'New' : s === 'in_progress' ? 'InProgress' : 'Done'}`)}
                  </button>
                ))}
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('tasks.priority')}</p>
                  <p className={`text-sm font-bold ${getPriorityColor(selectedTask.priority).split(' ')[1]}`}>{t(`tasks.priority${selectedTask.priority.charAt(0).toUpperCase() + selectedTask.priority.slice(1)}`)}</p>
                </div>
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('tasks.dueDate')}</p>
                  <p className={`text-sm font-bold ${isOverdue(selectedTask) ? 'text-destructive' : ''}`}>{selectedTask.dueDate}</p>
                </div>
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('tasks.linkedEntity')}</p>
                  <p className="text-sm font-bold flex items-center gap-1.5">
                    {selectedTask.entityType === 'company' ? <Building2 className="w-3.5 h-3.5 text-blue-500" /> : <Users className="w-3.5 h-3.5 text-emerald-500" />}
                    {selectedTask.entityName}
                  </p>
                </div>
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('tasks.assignee')}</p>
                  <p className="text-sm font-bold">{selectedTask.assignee}</p>
                </div>
                {selectedTask.dealName && (
                  <div className="bg-muted/30 rounded-lg p-4 border border-border col-span-2">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('pipeline.linkedDeal')}</p>
                    <p className="text-sm font-bold flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-primary" />{selectedTask.dealName}</p>
                  </div>
                )}
              </div>

              {/* Notes */}
              {selectedTask.notes && (
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-2">{t('tasks.notes')}</p>
                  <p className="text-sm">{selectedTask.notes}</p>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> {t('tasks.timeline')}
                </h4>
                <div className="space-y-0">
                  {selectedTask.timeline.map((entry, i) => (
                    <div key={entry.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-primary' : 'bg-muted-foreground/30'} shrink-0 mt-1`} />
                        {i < selectedTask.timeline.length - 1 && <div className="w-0.5 flex-1 bg-border min-h-[24px]" />}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-medium">{entry.action}</p>
                        <p className="text-xs text-muted-foreground">{entry.date} • {entry.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-lg font-bold">{t('tasks.addTask')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('tasks.taskTitle')}</label>
                <input type="text" required className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Např. Připravit nabídku..."
                  value={newTask.title || ''} onChange={e => setNewTask({...newTask, title: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('tasks.type')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(taskTypeConfig) as TaskType[]).map(type => {
                    const config = taskTypeConfig[type];
                    const Icon = config.icon;
                    return (
                      <button type="button" key={type} onClick={() => setNewTask({...newTask, type})}
                        className={`flex items-center gap-2 p-2 rounded-lg text-xs font-bold transition-all border ${
                          newTask.type === type ? `${config.color} border-current shadow-sm` : 'border-border text-muted-foreground hover:border-primary/30'
                        }`}
                      >
                        <Icon className="w-4 h-4" /> {t(config.label)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('tasks.priority')}</label>
                  <select className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value as TaskPriority})}
                  >
                    <option value="low">{t('tasks.priorityLow')}</option>
                    <option value="medium">{t('tasks.priorityMedium')}</option>
                    <option value="high">{t('tasks.priorityHigh')}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('tasks.dueDate')}</label>
                  <input type="date" required className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('tasks.linkedEntity')}</label>
                  <select className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newTask.entityType} onChange={e => setNewTask({...newTask, entityType: e.target.value as 'company' | 'contact', entityName: ''})}
                  >
                    <option value="company">{t('activities.company')}</option>
                    <option value="contact">{t('activities.contact')}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('activities.selectEntity')}</label>
                  <select required className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    onChange={e => setNewTask({...newTask, entityName: e.target.value})}
                  >
                    <option value="">— {t('activities.selectEntity')} —</option>
                    {(newTask.entityType === 'company' ? mockCompanies : mockContacts).map(item => (
                      <option key={item.id} value={item.name}>{item.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('tasks.notes')}</label>
                <textarea rows={3} className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  placeholder="Volitelné poznámky..."
                  value={newTask.notes || ''} onChange={e => setNewTask({...newTask, notes: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('pipeline.linkedDeal')}</label>
                <select className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newTask.dealId || ''} onChange={e => {
                    const deal = mockDeals.find(d => d.id === e.target.value);
                    setNewTask({...newTask, dealId: e.target.value || undefined, dealName: deal?.title});
                  }}
                >
                  <option value="">{t('pipeline.selectDeal')}</option>
                  {mockDeals.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
                </select>
                <p className="text-[10px] text-muted-foreground">Volitelné – propojí úkol s obchodním případem.</p>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors">{t('common.cancel')}</button>
                <button type="submit" className="px-6 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-md hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20">
                  <Check className="w-4 h-4" /> {t('tasks.addTask')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
