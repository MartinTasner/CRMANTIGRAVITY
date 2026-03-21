import { useState, useMemo } from 'react';
import { Plus, Percent, DollarSign, X, Check, Building2, Users, Pencil, Trash2, Clock, CheckSquare, Calendar as CalendarIcon, MessageSquare, StickyNote, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../components/Layout';
import { 
  DndContext, 
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent
} from '@dnd-kit/core';
import { 
  SortableContext, 
  arrayMove, 
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type TimelineEventType = 'note' | 'task' | 'event' | 'stage_change' | 'deal_created';

interface TimelineEntry {
  id: string;
  type: TimelineEventType;
  title: string;
  description?: string;
  date: string;
  status?: string;
  dueDate?: string;
}

type Deal = {
  id: string;
  title: string;
  company: string;
  value: string;
  stageId: string;
  contact?: string;
  notes?: string;
  createdAt?: string;
  timeline: TimelineEntry[];
};

type Stage = {
  id: string;
  name: string;
  color: string;
  probability: number;
};

const now = () => new Date().toISOString().replace('T', ' ').substring(0, 16);

const initialDeals: Deal[] = [
  { id: 'deal-3', title: 'Security Audit', company: 'Stark Industries', value: '$85,000', stageId: 'lead', contact: 'Tony Stark', notes: '', createdAt: '2026-03-01', timeline: [
    { id: 't1', type: 'deal_created', title: 'Obchod vytvořen', date: '2026-03-01 09:00' },
    { id: 't2', type: 'note', title: 'Potřeba bezpečnostního auditu celé infrastruktury.', date: '2026-03-02 14:30' },
  ]},
  { id: 'deal-4', title: 'Cloud Migration', company: 'Wayne Ent.', value: '$250,000', stageId: 'contacted', contact: 'Bruce Wayne', notes: '', createdAt: '2026-02-15', timeline: [
    { id: 't3', type: 'deal_created', title: 'Obchod vytvořen', date: '2026-02-15 10:00' },
    { id: 't4', type: 'stage_change', title: 'Fáze změněna na Kontaktováno', date: '2026-02-20 11:00' },
    { id: 't5', type: 'task', title: 'Připravit migrační plán', description: 'Detailní plán přechodu na AWS.', date: '2026-02-22 09:00', status: 'Probíhá', dueDate: '2026-03-15' },
    { id: 't6', type: 'note', title: 'Bruce potvrdil zájem o AWS řešení.', date: '2026-03-01 16:00' },
  ]},
  { id: 'deal-2', title: 'Fleet Management System', company: 'Global Logistics', value: '$120,000', stageId: 'meeting', contact: 'Jane Smith', notes: '', createdAt: '2026-02-28', timeline: [
    { id: 't7', type: 'deal_created', title: 'Obchod vytvořen', date: '2026-02-28 08:00' },
    { id: 't8', type: 'event', title: 'Schůzka: Demo produktu', date: '2026-03-05 14:00', dueDate: '2026-03-16' },
    { id: 't9', type: 'task', title: 'Připravit demo prostředí', date: '2026-03-10 10:00', status: 'Dokončeno' },
  ]},
  { id: 'deal-1', title: 'Q3 Enterprise License', company: 'TechNova Inc.', value: '$45,000', stageId: 'negotiation', contact: 'John Doe', notes: '', createdAt: '2026-01-10', timeline: [
    { id: 't10', type: 'deal_created', title: 'Obchod vytvořen', date: '2026-01-10 08:00' },
    { id: 't11', type: 'stage_change', title: 'Fáze změněna na Vyjednávání', date: '2026-02-20 09:00' },
    { id: 't12', type: 'note', title: 'Finální nabídka odeslána.', date: '2026-03-05 15:00' },
    { id: 't13', type: 'event', title: 'Call: Projednání podmínek', date: '2026-03-08 11:00', dueDate: '2026-03-14' },
  ]}
];

const timelineIcons: Record<TimelineEventType, { icon: typeof StickyNote; color: string; bg: string }> = {
  note: { icon: StickyNote, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  task: { icon: CheckSquare, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  event: { icon: CalendarIcon, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  stage_change: { icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  deal_created: { icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10' },
};

function SortableDeal({ deal, onClick }: { deal: Deal; onClick: (deal: Deal) => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: deal.id, data: { type: 'Deal', deal } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => { e.stopPropagation(); onClick(deal); }}
      className={`bg-card p-4 rounded-lg border border-border shadow-sm cursor-grab active:cursor-grabbing hover:border-primary/50 transition-colors ${isDragging ? 'shadow-lg border-primary opacity-50' : ''}`}
    >
      <h4 className="font-medium text-sm mb-1">{deal.title}</h4>
      <p className="text-xs text-muted-foreground mb-2">{deal.company}</p>
      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold text-primary">{deal.value}</span>
        <div className="flex items-center gap-1.5">
          {deal.timeline.length > 0 && (
            <span className="text-[9px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground font-medium">{deal.timeline.length}</span>
          )}
          <div className="w-6 h-6 rounded-full bg-secondary/30 flex items-center justify-center text-xs text-secondary-foreground font-medium">
            {deal.company.charAt(0)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Column({ stage, deals, onDealClick }: { stage: Stage, deals: Deal[], onDealClick: (deal: Deal) => void }) {
  const { setNodeRef } = useDroppable({
    id: stage.id,
    data: { type: 'Column', stage }
  });

  const { t } = useTranslation();

  return (
    <div ref={setNodeRef} className="p-3 flex-1 overflow-y-auto flex flex-col gap-3 min-h-[150px]">
      <SortableContext items={deals.map(d => d.id)} strategy={verticalListSortingStrategy}>
        {deals.map(deal => (
          <SortableDeal key={deal.id} deal={deal} onClick={onDealClick} />
        ))}
      </SortableContext>
      <button className="w-full py-2 flex items-center justify-center gap-2 text-sm text-muted-foreground border border-dashed border-border rounded-lg hover:bg-muted/50 hover:text-foreground transition-colors mt-2">
        <Plus className="w-4 h-4" /> {t('pipeline.addDeal')}
      </button>
    </div>
  );
}

export default function Pipeline() {
  const { t } = useTranslation();
  const { user, tenant } = useAuth();
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Deal>>({});
  const [isNewDealModalOpen, setIsNewDealModalOpen] = useState(false);
  const [newDealData, setNewDealData] = useState<Partial<Deal>>({ title: '', company: '', value: '', stageId: 'lead', contact: '', notes: '' });
  
  // Quick-add states inside deal
  const [quickAddMode, setQuickAddMode] = useState<'note' | 'task' | 'event' | null>(null);
  const [quickNote, setQuickNote] = useState('');
  const [quickTask, setQuickTask] = useState({ title: '', dueDate: '' });
  const [quickEvent, setQuickEvent] = useState({ title: '', dueDate: '' });

  const initialStages: Stage[] = useMemo(() => [
    { id: 'lead', name: t('pipeline.lead'), color: 'border-blue-500', probability: 10 },
    { id: 'contacted', name: t('pipeline.contacted'), color: 'border-yellow-500', probability: 25 },
    { id: 'meeting', name: t('pipeline.meeting'), color: 'border-orange-500', probability: 50 },
    { id: 'negotiation', name: t('pipeline.negotiation'), color: 'border-primary', probability: 75 },
    { id: 'won', name: t('pipeline.closedWon'), color: 'border-emerald-500', probability: 100 },
  ], [t]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const deal = deals.find((d: Deal) => d.id === event.active.id);
    if (deal) setActiveDeal(deal);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;
    const isActiveDeal = active.data.current?.type === 'Deal';
    const isOverDeal = over.data.current?.type === 'Deal';
    const isOverColumn = over.data.current?.type === 'Column';
    if (!isActiveDeal) return;

    if (isOverDeal) {
      setDeals((prev: Deal[]) => {
        const activeIndex = prev.findIndex((d: Deal) => d.id === activeId);
        const overIndex = prev.findIndex((d: Deal) => d.id === overId);
        if (prev[activeIndex].stageId !== prev[overIndex].stageId) {
          const newDeals = [...prev];
          newDeals[activeIndex] = { ...newDeals[activeIndex], stageId: newDeals[overIndex].stageId };
          return arrayMove(newDeals, activeIndex, overIndex);
        }
        return arrayMove(prev, activeIndex, overIndex);
      });
    }
    if (isOverColumn) {
      setDeals((prev: Deal[]) => {
        const activeIndex = prev.findIndex((d: Deal) => d.id === activeId);
        if (prev[activeIndex].stageId !== overId) {
          const newDeals = [...prev];
          newDeals[activeIndex] = { ...newDeals[activeIndex], stageId: overId as string };
          return arrayMove(newDeals, activeIndex, newDeals.length - 1);
        }
        return prev;
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDeal(null);
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;
    setDeals((prev: Deal[]) => {
      const activeIndex = prev.findIndex((d: Deal) => d.id === active.id);
      const overIndex = prev.findIndex((d: Deal) => d.id === over.id);
      if (overIndex !== -1) return arrayMove(prev, activeIndex, overIndex);
      return prev;
    });
  };

  const openDealDetail = (deal: Deal) => {
    setSelectedDeal(deal);
    setIsEditing(false);
    setEditData({});
    setQuickAddMode(null);
  };

  const startEdit = () => {
    if (selectedDeal) { setEditData({ ...selectedDeal }); setIsEditing(true); }
  };

  const saveEdit = () => {
    if (selectedDeal && editData) {
      const updated = { ...selectedDeal, ...editData } as Deal;
      setDeals((prev: Deal[]) => prev.map((d: Deal) => d.id === selectedDeal.id ? updated : d));
      setSelectedDeal(updated);
      setIsEditing(false);
    }
  };

  const deleteDeal = () => {
    if (selectedDeal) {
      setDeals((prev: Deal[]) => prev.filter((d: Deal) => d.id !== selectedDeal.id));
      setSelectedDeal(null);
    }
  };

  // Timeline actions
  const addTimelineEntry = (dealId: string, entry: TimelineEntry) => {
    setDeals((prev: Deal[]) => prev.map((d: Deal) => d.id === dealId ? { ...d, timeline: [entry, ...d.timeline] } : d));
    // Update selectedDeal if it's the same
    if (selectedDeal?.id === dealId) {
      setSelectedDeal((prev: Deal | null) => prev ? { ...prev, timeline: [entry, ...prev.timeline] } : prev);
    }
  };

  const addQuickNote = () => {
    if (!selectedDeal || !quickNote.trim()) return;
    addTimelineEntry(selectedDeal.id, {
      id: `tl-${Date.now()}`,
      type: 'note',
      title: quickNote.trim(),
      date: now(),
    });
    setQuickNote('');
    setQuickAddMode(null);
  };

  const addQuickTask = () => {
    if (!selectedDeal || !quickTask.title.trim()) return;
    addTimelineEntry(selectedDeal.id, {
      id: `tl-${Date.now()}`,
      type: 'task',
      title: quickTask.title.trim(),
      date: now(),
      status: 'Nový',
      dueDate: quickTask.dueDate || undefined,
    });
    setQuickTask({ title: '', dueDate: '' });
    setQuickAddMode(null);
  };

  const addQuickEvent = () => {
    if (!selectedDeal || !quickEvent.title.trim()) return;
    addTimelineEntry(selectedDeal.id, {
      id: `tl-${Date.now()}`,
      type: 'event',
      title: quickEvent.title.trim(),
      date: now(),
      dueDate: quickEvent.dueDate || undefined,
    });
    setQuickEvent({ title: '', dueDate: '' });
    setQuickAddMode(null);
  };

  const removeTimelineEntry = (entryId: string) => {
    if (!selectedDeal) return;
    const updated = { ...selectedDeal, timeline: selectedDeal.timeline.filter((e: TimelineEntry) => e.id !== entryId) };
    setDeals((prev: Deal[]) => prev.map((d: Deal) => d.id === selectedDeal.id ? updated : d));
    setSelectedDeal(updated);
  };

  const handleCreateDeal = () => {
    const id = `deal-${Date.now()}`;
    const createdAt = new Date().toISOString().split('T')[0];
    const deal: Deal = {
      id,
      title: newDealData.title || '',
      company: newDealData.company || '',
      value: newDealData.value || '',
      stageId: newDealData.stageId || 'lead',
      contact: newDealData.contact,
      notes: newDealData.notes,
      createdAt,
      timeline: [
        { id: `tl-${Date.now()}`, type: 'deal_created', title: t('pipeline.dealCreated'), date: now() },
      ],
    };
    setDeals((prev: Deal[]) => [deal, ...prev]);
    setIsNewDealModalOpen(false);
    setNewDealData({ title: '', company: '', value: '', stageId: 'lead', contact: '', notes: '' });
  };

  const getStageForDeal = (deal: Deal) => initialStages.find(s => s.id === deal.stageId);

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <div>
          <h2 className="text-2xl font-bold">{t('pipeline.title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('pipeline.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          {tenant?.subscriptionTier === 'free' && deals.length >= 10 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-orange-500/10 text-orange-600 rounded-lg text-xs font-bold border border-orange-200">
              <AlertTriangle className="w-4 h-4" />
              {t('auth.limitReached')} (10/10)
            </div>
          )}
          <button 
            onClick={() => {
              if (tenant?.subscriptionTier === 'free' && deals.length >= 10) {
                alert(t('auth.limitReachedDesc', { count: 10 }));
                return;
              }
              setIsNewDealModalOpen(true);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20",
              tenant?.subscriptionTier === 'free' && deals.length >= 10 && "opacity-50 cursor-not-allowed"
            )}
          >
            <Plus className="w-4 h-4" /> {t('pipeline.newDeal')}
          </button>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners}
        onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}
      >
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 items-start h-full">
          {initialStages.map((stage: Stage) => {
            const stageDeals = deals.filter((d: Deal) => d.stageId === stage.id);
            const totalValue = stageDeals.reduce((sum: number, d: Deal) => sum + parseInt(d.value.replace(/[^0-9]/g, '')), 0);
            const weightedValue = Math.round(totalValue * (stage.probability / 100));
            return (
              <div key={stage.id} className="flex-shrink-0 w-80 bg-card/50 border border-border rounded-xl flex flex-col max-h-full">
                <div className={`p-4 border-t-4 rounded-t-xl ${stage.color} border-x-0 border-b border-b-border bg-card`}>
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="font-semibold text-card-foreground">{stage.name}</h3>
                    <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{stageDeals.length}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1"><Percent className="w-3 h-3" /> {stage.probability}%</span>
                    <span className="flex items-center gap-1" title="Weighted ARR">
                      <DollarSign className="w-3 h-3" /> ARR: ${weightedValue.toLocaleString()}
                    </span>
                  </div>
                </div>
                <Column stage={stage} deals={stageDeals} onDealClick={openDealDetail} />
              </div>
            );
          })}
        </div>
        <DragOverlay>
          {activeDeal ? (
            <div className="bg-card p-4 rounded-lg border border-primary shadow-2xl opacity-80 cursor-grabbing">
              <h4 className="font-medium text-sm mb-1">{activeDeal.title}</h4>
              <p className="text-xs text-muted-foreground mb-3">{activeDeal.company}</p>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-primary">{activeDeal.value}</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Deal Detail Drawer */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setSelectedDeal(null)} />
          <div className="relative w-full max-w-xl bg-card border-l border-border shadow-2xl h-full overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-md p-6 border-b border-border">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shadow-sm">
                    <DollarSign className="w-6 h-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    {isEditing ? (
                      <input type="text" className="text-lg font-bold bg-muted/50 border border-border rounded-md px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={editData.title || ''} onChange={e => setEditData({...editData, title: e.target.value})} />
                    ) : (
                      <h3 className="text-lg font-bold truncate">{selectedDeal.title}</h3>
                    )}
                    <span className={`inline-block mt-1 text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary`}>
                      {getStageForDeal(selectedDeal)?.name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!isEditing && <button onClick={startEdit} className="p-2 hover:bg-muted rounded-full text-muted-foreground" title={t('common.edit')}><Pencil className="w-4 h-4" /></button>}
                  <button onClick={() => setSelectedDeal(null)} className="p-2 hover:bg-muted rounded-full text-muted-foreground" title={t('common.close')}><X className="w-5 h-5" /></button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Key Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('pipeline.dealValue')}</p>
                  {isEditing ? (
                    <input type="text" className="text-sm font-bold bg-card border border-border rounded-md px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-primary/20"
                      value={editData.value || ''} onChange={e => setEditData({...editData, value: e.target.value})} />
                  ) : <p className="text-sm font-bold text-primary">{selectedDeal.value}</p>}
                </div>
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('pipeline.dealCompany')}</p>
                  {isEditing ? (
                    <input type="text" className="text-sm font-bold bg-card border border-border rounded-md px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-primary/20"
                      value={editData.company || ''} onChange={e => setEditData({...editData, company: e.target.value})} />
                  ) : <p className="text-sm font-bold flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-blue-500" />{selectedDeal.company}</p>}
                </div>
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('pipeline.dealContact')}</p>
                  {isEditing ? (
                    <input type="text" className="text-sm font-bold bg-card border border-border rounded-md px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-primary/20"
                      value={editData.contact || ''} onChange={e => setEditData({...editData, contact: e.target.value})} />
                  ) : <p className="text-sm font-bold flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-emerald-500" />{selectedDeal.contact || '—'}</p>}
                </div>
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">{t('pipeline.dealStage')}</p>
                  {isEditing ? (
                    <select className="text-sm font-bold bg-card border border-border rounded-md px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-primary/20"
                      value={editData.stageId || ''} onChange={e => setEditData({...editData, stageId: e.target.value})}
                    >{initialStages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                  ) : <p className="text-sm font-bold">{getStageForDeal(selectedDeal)?.name}</p>}
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex gap-2">
                <button onClick={() => setQuickAddMode(quickAddMode === 'note' ? null : 'note')}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${quickAddMode === 'note' ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'border-border hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
                  <StickyNote className="w-3.5 h-3.5" /> {t('pipeline.addNote')}
                </button>
                <button onClick={() => setQuickAddMode(quickAddMode === 'task' ? null : 'task')}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${quickAddMode === 'task' ? 'bg-blue-500/10 border-blue-500/30 text-blue-500' : 'border-border hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
                  <CheckSquare className="w-3.5 h-3.5" /> {t('pipeline.addTask')}
                </button>
                <button onClick={() => setQuickAddMode(quickAddMode === 'event' ? null : 'event')}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${quickAddMode === 'event' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'border-border hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
                  <CalendarIcon className="w-3.5 h-3.5" /> {t('pipeline.addEvent')}
                </button>
              </div>

              {/* Quick-add forms */}
              {quickAddMode === 'note' && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4 space-y-3 animate-in fade-in duration-150">
                  <textarea rows={3} placeholder="Napište poznámku..." autoFocus
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    value={quickNote} onChange={e => setQuickNote(e.target.value)} />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setQuickAddMode(null)} className="px-3 py-1.5 text-xs font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
                    <button onClick={addQuickNote} disabled={!quickNote.trim()}
                      className="px-3 py-1.5 bg-amber-500 text-white text-xs font-bold rounded-md hover:bg-amber-600 disabled:opacity-50 flex items-center gap-1">
                      <Check className="w-3 h-3" /> {t('common.add')}
                    </button>
                  </div>
                </div>
              )}
              {quickAddMode === 'task' && (
                <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 space-y-3 animate-in fade-in duration-150">
                  <input type="text" placeholder="Název úkolu..." autoFocus
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={quickTask.title} onChange={e => setQuickTask({...quickTask, title: e.target.value})} />
                  <input type="date" className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={quickTask.dueDate} onChange={e => setQuickTask({...quickTask, dueDate: e.target.value})} />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setQuickAddMode(null)} className="px-3 py-1.5 text-xs font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
                    <button onClick={addQuickTask} disabled={!quickTask.title.trim()}
                      className="px-3 py-1.5 bg-blue-500 text-white text-xs font-bold rounded-md hover:bg-blue-600 disabled:opacity-50 flex items-center gap-1">
                      <Check className="w-3 h-3" /> {t('common.add')}
                    </button>
                  </div>
                </div>
              )}
              {quickAddMode === 'event' && (
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-4 space-y-3 animate-in fade-in duration-150">
                  <input type="text" placeholder="Název události..." autoFocus
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    value={quickEvent.title} onChange={e => setQuickEvent({...quickEvent, title: e.target.value})} />
                  <input type="datetime-local" className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    value={quickEvent.dueDate} onChange={e => setQuickEvent({...quickEvent, dueDate: e.target.value})} />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setQuickAddMode(null)} className="px-3 py-1.5 text-xs font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
                    <button onClick={addQuickEvent} disabled={!quickEvent.title.trim()}
                      className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-bold rounded-md hover:bg-emerald-600 disabled:opacity-50 flex items-center gap-1">
                      <Check className="w-3 h-3" /> {t('common.add')}
                    </button>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="text-xs uppercase font-bold text-muted-foreground tracking-widest mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> {t('pipeline.timeline')}
                </h4>
                {selectedDeal.timeline.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">{t('pipeline.noTimeline')}</p>
                ) : (
                  <div className="relative">
                    {/* Vertical line */}
                    <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
                    <div className="space-y-0">
                      {[...selectedDeal.timeline].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => {
                        const cfg = timelineIcons[entry.type as TimelineEventType];
                        const Icon = cfg.icon;
                        return (
                          <div key={entry.id} className="flex gap-4 group relative py-3">
                            <div className={`w-8 h-8 rounded-full ${cfg.bg} flex items-center justify-center z-10 shrink-0 ring-2 ring-card`}>
                              <Icon className={`w-4 h-4 ${cfg.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium leading-tight">{entry.title}</p>
                              {entry.description && <p className="text-xs text-muted-foreground mt-0.5">{entry.description}</p>}
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[10px] text-muted-foreground">{entry.date}</span>
                                {entry.status && <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500">{entry.status}</span>}
                                {entry.dueDate && <span className="text-[10px] text-muted-foreground flex items-center gap-0.5"><CalendarIcon className="w-3 h-3" /> {entry.dueDate}</span>}
                              </div>
                            </div>
                            {entry.type !== 'deal_created' && (
                              <button onClick={() => removeTimelineEntry(entry.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 rounded text-destructive transition-opacity shrink-0"
                                title={t('common.delete')}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-border">
                {isEditing ? (
                  <>
                    <button onClick={() => setIsEditing(false)} className="flex-1 px-4 py-2.5 text-sm font-medium hover:bg-muted rounded-lg transition-colors border border-border">{t('common.cancel')}</button>
                    <button onClick={saveEdit} className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-lg hover:bg-primary/90 shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                      <Check className="w-4 h-4" /> {t('common.save')}
                    </button>
                  </>
                ) : (
                  <>
                    {user?.role === 'admin' && (
                      <button onClick={deleteDeal} className="flex-1 px-4 py-2.5 text-sm font-bold text-destructive hover:bg-destructive/5 rounded-lg transition-all border border-destructive/20 flex items-center justify-center gap-2">
                        <Trash2 className="w-4 h-4" /> {t('common.delete')}
                      </button>
                    )}
                    <button onClick={startEdit} className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-lg hover:bg-primary/90 shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                      <Pencil className="w-4 h-4" /> {t('common.edit')}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Deal Modal */}
      {isNewDealModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-lg font-bold">{t('pipeline.newDeal')}</h3>
              <button onClick={() => setIsNewDealModalOpen(false)} className="text-muted-foreground hover:text-foreground" title={t('common.close')}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('pipeline.dealTitle')}</label>
                <input type="text" placeholder="Název obchodního případu"
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newDealData.title || ''} onChange={e => setNewDealData({...newDealData, title: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('pipeline.dealCompany')}</label>
                  <input type="text" placeholder="Název firmy"
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newDealData.company || ''} onChange={e => setNewDealData({...newDealData, company: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('pipeline.dealValue')}</label>
                  <input type="text" placeholder="$10,000"
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newDealData.value || ''} onChange={e => setNewDealData({...newDealData, value: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('pipeline.dealContact')}</label>
                  <input type="text" placeholder="Kontaktní osoba"
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newDealData.contact || ''} onChange={e => setNewDealData({...newDealData, contact: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('pipeline.dealStage')}</label>
                  <select className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newDealData.stageId || 'lead'} onChange={e => setNewDealData({...newDealData, stageId: e.target.value})}
                  >{initialStages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('tasks.notes')}</label>
                <textarea rows={3} placeholder="Poznámky k obchodu..."
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newDealData.notes || ''} onChange={e => setNewDealData({...newDealData, notes: e.target.value})} />
              </div>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3 bg-muted/30">
              <button onClick={() => setIsNewDealModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
              <button onClick={handleCreateDeal} disabled={!newDealData.title || !newDealData.company}
                className="px-6 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-primary/20">
                <Check className="w-4 h-4" /> {t('pipeline.addDeal')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
