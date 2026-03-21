import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Check, X, MessageSquare, LayoutGrid, List, CalendarDays } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type CalendarViewMode = 'month' | 'week' | 'day';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'task' | 'meeting' | 'call' | 'deadline';
  contact?: string;
  notes?: string;
}

export default function CalendarView() {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: '1', title: 'Discovery Call', date: '2024-03-15', time: '10:00', type: 'call' },
    { id: '2', title: 'Stark Demo', date: '2024-03-20', time: '14:00', type: 'meeting' },
  ]);

  const [booking, setBooking] = useState<Partial<CalendarEvent>>({ title: '', date: '', time: '', type: 'task', contact: '', notes: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSlotClick = (date: string, time?: string) => {
    setBooking({ ...booking, date, time: time || '09:00', type: 'task', title: '' });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (e: React.MouseEvent, event: CalendarEvent) => {
    e.stopPropagation();
    setBooking(event);
    setEditingId(event.id);
    setIsModalOpen(true);
  };

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrev = () => {
    const d = new Date(currentDate);
    if (viewMode === 'month') {
      d.setMonth(d.getMonth() - 1);
    } else if (viewMode === 'week') {
      d.setDate(d.getDate() - 7);
    } else {
      d.setDate(d.getDate() - 1);
    }
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (viewMode === 'month') {
      d.setMonth(d.getMonth() + 1);
    } else if (viewMode === 'week') {
      d.setDate(d.getDate() + 7);
    } else {
      d.setDate(d.getDate() + 1);
    }
    setCurrentDate(d);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleGoogleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setIsConnected(true);
    }, 1500);
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setEvents(events.map(ev => ev.id === editingId ? { ...ev, ...booking } as CalendarEvent : ev));
    } else {
      const { id: _unused, ...bookingRest } = booking as CalendarEvent;
      const newEvent: CalendarEvent = {
        id: Math.random().toString(36).substr(2, 9),
        ...bookingRest
      };
      setEvents([...events, newEvent]);
    }
    setIsModalOpen(false);
    setBooking({ title: '', date: '', time: '', type: 'task', contact: '', notes: '' });
  };

  const renderMonthGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const firstDay = (firstDayOfMonth(year, month) + 6) % 7;
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-32 border-b border-r border-border bg-muted/5"></div>);
    }

    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isToday = new Date().toDateString() === new Date(year, month, i).toDateString();
      const dayEvents = events.filter(e => e.date === dateStr);

      days.push(
        <div 
          key={i} 
          onClick={() => handleSlotClick(dateStr)}
          className="h-32 border-b border-r border-border p-2 hover:bg-muted/30 transition-colors group cursor-pointer relative"
        >
          <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-primary text-primary-foreground' : ''}`}>
            {i}
          </span>
          <div className="mt-1 space-y-1">
            {dayEvents.map(ev => (
              <div 
                key={ev.id} 
                onClick={(e) => handleEventClick(e, ev)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border truncate transition-all hover:scale-105 ${
                  ev.type === 'task' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                  ev.type === 'meeting' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                  ev.type === 'call' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                  'bg-destructive/10 text-destructive border-destructive/20'
                }`}
              >
                {ev.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  const renderWeekGrid = () => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - (day === 0 ? 6 : day - 1); 
    startOfWeek.setDate(diff);

    const hours = Array.from({ length: 12 }, (_, i) => i + 8);

    return (
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="grid grid-cols-8 border-b border-border bg-muted/20 shrink-0">
          <div className="p-4 border-r border-border"></div>
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + i);
            const isToday = date.toDateString() === new Date().toDateString();
            return (
              <div key={`header-${i}`} className={`p-3 text-center border-r border-border last:border-r-0 ${isToday ? 'bg-primary/5' : ''}`}>
                <p className="text-xs font-bold text-muted-foreground uppercase">{['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'][i]}</p>
                <p className={`text-lg font-bold ${isToday ? 'text-primary' : ''}`}>{date.getDate()}</p>
              </div>
            );
          })}
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-8">
            {hours.map(hour => (
              <React.Fragment key={hour}>
                <div className="p-4 border-b border-r border-border text-right text-xs text-muted-foreground font-medium h-20">
                  {hour}:00
                </div>
                {Array.from({ length: 7 }).map((_, i) => {
                  const date = new Date(startOfWeek);
                  date.setDate(date.getDate() + i);
                  const dateStr = date.toISOString().split('T')[0];
                  const timeStr = `${String(hour).padStart(2, '0')}:00`;
                  const dayEvents = events.filter(e => e.date === dateStr && e.time === timeStr);

                  return (
                    <div 
                      key={i} 
                      onClick={() => handleSlotClick(dateStr, timeStr)}
                      className="border-b border-r border-border last:border-r-0 relative group h-20 hover:bg-muted/10 cursor-pointer"
                    >
                      {dayEvents.map(ev => (
                        <div 
                          key={ev.id} 
                          onClick={(e) => handleEventClick(e, ev)}
                          className={`absolute inset-1 p-2 border-l-4 rounded text-[10px] font-bold overflow-hidden transition-all hover:scale-[1.02] z-10 ${
                            ev.type === 'task' ? 'bg-blue-500/10 border-blue-500 text-blue-600' :
                            ev.type === 'meeting' ? 'bg-purple-500/10 border-purple-500 text-purple-600' :
                            ev.type === 'call' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600' :
                            'bg-destructive/10 border-destructive text-destructive'
                          }`}
                        >
                          {ev.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const hours = Array.from({ length: 14 }, (_, i) => i + 7);
    const dateStr = currentDate.toISOString().split('T')[0];
    
    return (
      <div className="flex-1 flex flex-col min-h-0">
        <div className="grid grid-cols-[100px_1fr] flex-1 overflow-y-auto">
          {hours.map(hour => {
            const timeStr = `${String(hour).padStart(2, '0')}:00`;
            const hourEvents = events.filter(e => e.date === dateStr && e.time === timeStr);
            
            return (
              <React.Fragment key={hour}>
                <div className="p-6 border-b border-r border-border text-right text-xs font-bold text-muted-foreground h-24">
                  {hour}:00
                </div>
                <div 
                  onClick={() => handleSlotClick(dateStr, timeStr)}
                  className="border-b border-border relative group h-24 hover:bg-muted/10 transition-colors cursor-pointer"
                >
                  {hourEvents.map(ev => (
                    <div 
                      key={ev.id} 
                      onClick={(e) => handleEventClick(e, ev)}
                      className={`absolute inset-2 p-3 border-l-4 rounded text-sm font-bold shadow-sm z-10 transition-all hover:scale-[1.01] ${
                        ev.type === 'task' ? 'bg-blue-500/10 border-blue-500 text-blue-600' :
                        ev.type === 'meeting' ? 'bg-purple-500/10 border-purple-500 text-purple-600' :
                        ev.type === 'call' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600' :
                        'bg-destructive/10 border-destructive text-destructive'
                      }`}
                    >
                      {ev.title}
                      <div className="text-xs font-normal opacity-70 mt-1">{ev.notes || 'No extra notes'}</div>
                    </div>
                  ))}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col p-8">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <div className="flex items-center gap-6">
          <div>
            <h2 className="text-2xl font-bold">{t('calendar.title')}</h2>
            <p className="text-muted-foreground text-sm mt-1">{t('calendar.subtitle')}</p>
          </div>
          <div className="bg-muted p-1 rounded-lg flex items-center gap-1 shadow-inner">
            <button onClick={() => setViewMode('month')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'month' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              <LayoutGrid className="w-3.5 h-3.5" /> {t('calendar.month')}
            </button>
            <button onClick={() => setViewMode('week')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'week' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              <CalendarDays className="w-3.5 h-3.5" /> {t('calendar.week')}
            </button>
            <button onClick={() => setViewMode('day')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'day' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              <List className="w-3.5 h-3.5" /> {t('calendar.day')}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleGoogleSync} disabled={isSyncing} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${isConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}>
            {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {isConnected ? t('calendar.connected') : t('calendar.syncGoogle')}
          </button>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">
            <Plus className="w-4 h-4" /> {t('calendar.newBooking')}
          </button>
        </div>
      </div>

      <div className="flex-1 bg-card border border-border rounded-xl shadow-xl overflow-hidden flex flex-col min-h-0">
        <div className="p-4 border-b border-border flex items-center justify-between shrink-0 bg-muted/5">
          <div className="flex items-center gap-4">
            <h3 className="text-xl font-bold">
              {viewMode === 'day' ? currentDate.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' }) : 
               viewMode === 'week' ? `Týden od ${currentDate.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'short' })}` :
               `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`}
            </h3>
            <div className="flex items-center gap-1">
              <button onClick={handlePrev} className="p-1.5 hover:bg-muted rounded-full text-muted-foreground transition-colors border border-transparent hover:border-border">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={handleNext} className="p-1.5 hover:bg-muted rounded-full text-muted-foreground transition-colors border border-transparent hover:border-border">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-xs font-bold bg-muted hover:bg-muted/80 rounded-md transition-all">{t('calendar.today')}</button>
        </div>

        {viewMode === 'month' && (
          <div className="flex-1 flex flex-col overflow-hidden text-center">
            <div className="grid grid-cols-7 bg-muted/30 border-b border-border shrink-0">
              {['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'].map(day => (
                <div key={day} className="py-3 px-4 text-[10px] font-bold text-muted-foreground uppercase text-center border-r border-border last:border-r-0 tracking-widest">
                  {day}
                </div>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-7 border-l border-t border-border -mt-[1px] -ml-[1px]">
                {renderMonthGrid()}
              </div>
            </div>
          </div>
        )}

        {viewMode === 'week' && renderWeekGrid()}
        {viewMode === 'day' && renderDayView()}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-lg font-bold">{editingId ? t('calendar.editEvent') : t('calendar.newBooking')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleBooking} className="p-6 space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Typ události</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['task', 'meeting', 'call', 'deadline'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setBooking({ ...booking, type })}
                      className={`py-2 px-1 rounded-md text-[10px] font-bold uppercase border transition-all ${
                        booking.type === type 
                          ? 'bg-primary text-primary-foreground border-primary' 
                          : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
                      }`}
                    >
                      {t(`calendar.eventTypes.${type}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Název události</label>
                <div className="relative group">
                  <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="text" required className="w-full bg-muted/50 border border-border rounded-md py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Např. Projektová schůzka" value={booking.title} onChange={e => setBooking({...booking, title: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Datum</label>
                  <input type="date" required className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" value={booking.date} onChange={e => setBooking({...booking, date: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Čas</label>
                  <input type="time" required className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" value={booking.time} onChange={e => setBooking({...booking, time: e.target.value})} />
                </div>
              </div>
              <div className="pt-4 flex justify-between gap-3">
                {editingId && (
                  <button 
                    type="button" 
                    onClick={() => { setEvents(events.filter(e => e.id !== editingId)); setIsModalOpen(false); }}
                    className="px-4 py-2 text-sm font-bold text-destructive hover:bg-destructive/5 rounded-md transition-all border border-transparent hover:border-destructive/20"
                  >
                    {t('calendar.deleteEvent')}
                  </button>
                )}
                <div className="flex gap-3 ml-auto">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors">{t('common.cancel')}</button>
                  <button type="submit" className="px-6 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-md hover:bg-primary/90 shadow-lg shadow-primary/20 flex items-center gap-2"><Check className="w-4 h-4" /> {editingId ? t('common.save') : t('calendar.confirmBooking')}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
