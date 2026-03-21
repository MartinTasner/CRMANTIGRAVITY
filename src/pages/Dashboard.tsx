import { ArrowUpRight, TrendingUp, Users, DollarSign, Target, BarChart3, PieChart, Activity, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Dashboard() {
  const { t } = useTranslation();
  
  const stats = [
    { label: t('dashboard.totalContacts'), value: '1,248', change: '+12%', icon: Users, color: 'bg-blue-500/10 text-blue-500' },
    { label: t('dashboard.activeDeals'), value: '42', change: '+4 total', icon: TrendingUp, color: 'bg-primary/10 text-primary' },
    { label: t('dashboard.totalArr'), value: '€458,200', change: '+8.2%', icon: DollarSign, color: 'bg-emerald-500/10 text-emerald-500' },
    { label: t('dashboard.winRate'), value: '64%', change: '+2%', icon: Target, color: 'bg-purple-500/10 text-purple-500' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t('dashboard.overview')}</h2>
          <p className="text-muted-foreground mt-1">Vítejte zpět, Martine. Zde je dnešní přehled vašeho CRM.</p>
        </div>
        <div className="flex gap-2">
           <button className="px-4 py-2 bg-card border border-border rounded-md text-sm font-medium hover:bg-muted transition-colors">Posledních 30 dní</button>
           <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-bold shadow-lg shadow-primary/20">Stáhnout Report</button>
        </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-card p-6 rounded-2xl border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-emerald-500 flex items-center bg-emerald-500/5 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" /> {stat.change}
              </span>
            </div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart Mockup */}
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border flex justify-between items-center bg-muted/5">
            <div className="flex items-center gap-2 font-bold">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h3>{t('dashboard.revenueForecast')}</h3>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" /> ARR
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-2.5 h-2.5 rounded-full bg-primary/30" /> MRR
              </div>
            </div>
          </div>
          <div className="p-8 flex-1 flex items-end gap-3 min-h-[300px]">
            {[45, 62, 55, 78, 90, 85, 110, 105, 125, 140, 135, 160].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col gap-1 group relative">
                <div 
                  className="bg-primary/20 rounded-t-md w-full transition-all group-hover:bg-primary/30" 
                  style={{ height: `${h * 0.8}px` }} 
                />
                <div 
                  className="bg-primary rounded-t-md w-full transition-all group-hover:shadow-lg group-hover:shadow-primary/20" 
                  style={{ height: `${h * 1.5}px` }} 
                />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity font-bold shadow-md z-10 whitespace-nowrap">
                  €{(h * 1000).toLocaleString()}
                </div>
                <span className="text-[10px] text-muted-foreground font-bold mt-2 text-center uppercase">
                  {['J','F','M','A','M','J','J','A','S','O','N','D'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Win Rate / Activity */}
        <div className="space-y-8">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <div className="flex items-center gap-2 font-bold mb-6">
              <PieChart className="w-5 h-5 text-purple-500" />
              <h3>{t('dashboard.dealVelocity')}</h3>
            </div>
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="12" className="text-muted/20" />
                  <circle cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="12" strokeDasharray="364" strokeDashoffset="130" className="text-primary" />
                  <circle cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="12" strokeDasharray="364" strokeDashoffset="280" className="text-purple-500" />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-bold">14.2</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Dní v průměru</span>
                </div>
              </div>
              <div className="mt-8 space-y-3 w-full">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> Kvalifikace</span>
                  <span className="font-bold">4.5 d</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Vyjednávání</span>
                  <span className="font-bold">9.7 d</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary to-primary/80 p-6 rounded-2xl shadow-xl text-primary-foreground relative overflow-hidden group">
             <Activity className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
             <div className="relative z-10">
               <h4 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">Smart Insight</h4>
               <p className="text-lg font-semibold leading-snug">Společnost Stark Industries má 85% šanci na uzavření do konce března.</p>
               <button className="mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-bold transition-all backdrop-blur-md">Zobrazit detail</button>
             </div>
          </div>
        </div>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-muted/5">
            <h3 className="font-bold text-card-foreground flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> {t('dashboard.recentActivity')}</h3>
            <button className="text-xs font-bold text-primary hover:underline uppercase tracking-wider">{t('dashboard.viewAll')}</button>
          </div>
          <div className="divide-y divide-border">
            {[
              { company: 'TechNova Inc.', deal: 'Enterprise License Q3', stage: 'Negotiation', color: 'bg-primary/10 text-primary', date: 'Před 2h' },
              { company: 'Global Logistics', deal: 'Fleet Management Plan', stage: 'Initial Meeting', color: 'bg-muted text-muted-foreground', date: 'Před 5h' },
              { company: 'Acme Corp', deal: 'Software Migration', stage: 'Qualified', color: 'bg-blue-500/10 text-blue-500', date: 'Včera' }
            ].map((row, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-bold">{row.company}</p>
                  <p className="text-xs text-muted-foreground">{row.deal}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase mb-1 ${row.color}`}>
                    {row.stage}
                  </span>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase">{row.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-muted/5">
            <h3 className="font-bold text-card-foreground flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> {t('dashboard.recentWins')}</h3>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              {[
                { company: 'Hooli Systems', val: '€120,000', sales: 'Martin A.', img: 'H' },
                { company: 'Pied Piper', val: '€45,000', sales: 'Martin A.', img: 'P' },
                { company: 'Initech Corp', val: '€32,500', sales: 'Martin A.', img: 'I' },
              ].map((win, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-bold text-lg shadow-sm border border-emerald-500/20">
                    {win.img}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">{win.company}</p>
                    <p className="text-xs text-muted-foreground">Uzavřeno obchodníkem {win.sales}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-emerald-500">{win.val}</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Closed Won</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
