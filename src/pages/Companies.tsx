import { useState } from 'react';
import { Building2, Plus, Search, ExternalLink, Loader2, Check, X, Users, GitMerge, LayoutDashboard, History, Phone, Mail, MapPin, Pencil, Trash2, Edit, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { fetchCompanyByIco } from '../lib/ares';
import { cn } from '../components/Layout';
import * as XLSX from 'xlsx';

interface Company {
  id: number;
  name: string;
  industry: string;
  employees: string;
  revenue: string;
  status: string;
  ico?: string;
  address?: string;
}

interface Deal {
  id: string;
  title: string;
  value: string;
  stage: string;
}

interface Activity {
  id: number;
  type: string;
  subject: string;
  date: string;
  status: string;
}

export default function Companies() {
  const { t } = useTranslation();
  const { user, tenant } = useAuth();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'contacts' | 'deals' | 'history'>('overview');
  
  const [icoQuery, setIcoQuery] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [newCompany, setNewCompany] = useState<Partial<Company>>({});
  const [error, setError] = useState<string | null>(null);

  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [newDealData, setNewDealData] = useState({ title: '', value: '', contactId: '' });
  const [newContactData, setNewContactData] = useState({ name: '', position: '', email: '', phone: '', notes: '' });
  const [editingCompany, setEditingCompany] = useState<Partial<Company>>({});

  const [companies, setCompanies] = useState<Company[]>([
    { id: 1, name: 'TechNova Inc.', industry: 'Software', employees: '250-500', revenue: '$45M', status: 'Active', ico: '12345678', address: 'Prague, Czech Republic' },
    { id: 2, name: 'Global Logistics', industry: 'Shipping', employees: '1000+', revenue: '$120M', status: 'Active', ico: '87654321', address: 'Brno, Czech Republic' },
    { id: 3, name: 'Stark Industries', industry: 'Defense', employees: '500-1000', revenue: '$850M', status: 'Inactive', ico: '11223344', address: 'New York, USA' },
    { id: 4, name: 'Wayne Ent.', industry: 'Diversified', employees: '1000+', revenue: '$2B', status: 'Active', ico: '44332211', address: 'Gotham City' },
  ]);

  // Mock data for detail view
  const mockContacts = [
    { id: 1, name: 'John Doe', position: 'CTO', companyId: 1 },
    { id: 2, name: 'Jane Smith', position: 'Manager', companyId: 1 },
  ];

  const mockDeals: Deal[] = [
    { id: 'd1', title: 'Q3 Enterprise License', value: '$45,000', stage: 'Negotiation' },
    { id: 'd2', title: 'Server Upgrade', value: '$12,000', stage: 'Lead' },
  ];

  const mockActivities: Activity[] = [
    { id: 1, type: 'Call', subject: 'Initial Discovery', date: '2024-03-10', status: 'Completed' },
    { id: 2, type: 'Email', subject: 'Proposal Sent', date: '2024-03-12', status: 'Pending' },
  ];

  const handleFetchAres = async () => {
    if (!/^\d{8}$/.test(icoQuery)) {
      setError(t('companies.invalidIco'));
      return;
    }
    setError(null);
    setIsFetching(true);
    try {
      const data = await fetchCompanyByIco(icoQuery);
      if (data) {
        setNewCompany({
          ...newCompany,
          name: data.obchodniJmeno,
          ico: data.ico,
          address: data.sidlo?.textovaAdresa || `${data.sidlo?.nazevUlice} ${data.sidlo?.cisloDomovni}, ${data.sidlo?.nazevObce}`,
        });
      } else {
        setError(t('companies.notFound'));
      }
    } catch (err) {
      setError(t('companies.fetchError'));
    } finally {
      setIsFetching(false);
    }
  };

  const handleAddCompany = () => {
    if (newCompany.name) {
      const companyToAdd: Company = {
        id: Math.max(...companies.map(c => c.id)) + 1,
        name: newCompany.name,
        industry: newCompany.industry || 'Unknown',
        employees: newCompany.employees || 'N/A',
        revenue: newCompany.revenue || 'N/A',
        status: 'Active',
        ico: newCompany.ico,
        address: newCompany.address
      };
      setCompanies((prev: Company[]) => [...prev, companyToAdd]);
      setIsAddModalOpen(false);
      setNewCompany({});
      setIcoQuery('');
    }
  };

  const handleExportTemplate = () => {
    const templateData = [
      { [t('companies.name')]: '', [t('companies.ico')]: '', [t('companies.address')]: '', Web: '' }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Companies_Template.xlsx");
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        const importedCompanies: Company[] = jsonData.map((item, index) => ({
          id: Date.now() + index,
          name: item[t('companies.name')] || item['Name'] || item['Název'] || '',
          industry: 'Unknown',
          employees: 'N/A',
          revenue: 'N/A',
          ico: String(item[t('companies.ico')] || item['ICO'] || item['IČO'] || ''),
          address: item[t('companies.address')] || item['Address'] || item['Adresa'] || '',
          status: 'Active'
        })).filter(c => c.name);

        if (tenant?.subscriptionTier === 'free' && companies.length + importedCompanies.length > 20) {
          alert(t('auth.limitReachedDesc', { count: 20 }));
          return;
        }

        setCompanies((prev: Company[]) => [...prev, ...importedCompanies]);
        alert(t('auth.importSuccess'));
      } catch (error) {
        console.error('Import error:', error);
        alert(t('auth.importError'));
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="p-8 relative min-h-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold">{t('companies.title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('companies.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          {tenant?.subscriptionTier === 'free' && companies.length >= 20 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-orange-500/10 text-orange-600 rounded-lg text-xs font-bold border border-orange-200">
              <AlertTriangle className="w-4 h-4" />
              {t('auth.limitReached')} (20/20)
            </div>
          )}
          <div className="flex bg-muted rounded-md p-0.5 border border-border">
            <button 
              onClick={handleExportTemplate}
              className="px-3 py-1.5 text-xs font-medium hover:bg-card rounded-sm transition-colors flex items-center gap-1.5"
              title={t('auth.exportTemplate')}
            >
              Export
            </button>
            <div className="w-px h-4 bg-border self-center" />
            <label className="px-3 py-1.5 text-xs font-medium hover:bg-card rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer">
              Import
              <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
            </label>
          </div>
          <button 
            onClick={() => {
              if (tenant?.subscriptionTier === 'free' && companies.length >= 20) {
                alert(t('auth.limitReachedDesc', { count: 20 }));
                return;
              }
              setIsAddModalOpen(true);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20",
              tenant?.subscriptionTier === 'free' && companies.length >= 20 && "opacity-50 cursor-not-allowed"
            )}
          >
            <Plus className="w-4 h-4" /> {t('companies.addCompany')}
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder={t('companies.search')}
              className="w-full bg-muted/50 border-none rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.name')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.industry')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.employees')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.revenue')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.status')}</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {companies.map((company) => (
                <tr 
                  key={company.id} 
                  className="hover:bg-muted/30 transition-colors group cursor-pointer"
                  onClick={() => { setSelectedCompany(company); setActiveTab('overview'); }}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold">{company.name}</div>
                        {company.address && <div className="text-xs text-muted-foreground truncate max-w-[200px]">{company.address}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{company.industry}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{company.employees}</td>
                  <td className="px-6 py-4 text-sm font-medium">{company.revenue}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      company.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'
                    }`}>
                      {company.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      {user?.role !== 'salesperson' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingCompany(company); setIsEditModalOpen(true); }}
                          className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
                          title={t('companies.editCompany')}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                      {user?.role === 'admin' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setCompanies((prev: Company[]) => prev.filter((c: Company) => c.id !== company.id)); }}
                          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                          title={t('companies.deleteCompany')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Drawer (Slide-over) */}
      {selectedCompany && (
        <>
          <div className="fixed inset-0 bg-background/40 backdrop-blur-[2px] z-40" onClick={() => setSelectedCompany(null)} />
          <div className="fixed right-0 top-0 h-screen w-full max-w-2xl bg-card border-l border-border z-50 shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-6 border-b border-border flex items-center justify-between bg-muted/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{selectedCompany.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedCompany.address?.split(',')[0]}</span>
                    <span>•</span>
                    <span>IČO: {selectedCompany.ico}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {user?.role !== 'salesperson' && (
                  <button 
                    onClick={() => { setIsEditModalOpen(true); setEditingCompany(selectedCompany); }}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all"
                  >
                    {t('companies.editCompany')}
                  </button>
                )}
                {user?.role === 'admin' && (
                  <button 
                    onClick={() => { setCompanies((prev: Company[]) => prev.filter((c: Company) => c.id !== selectedCompany.id)); setSelectedCompany(null); }}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <button 
                  onClick={() => setSelectedCompany(null)} 
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
            </div>

            <div className="flex border-b border-border px-6 overflow-x-auto no-scrollbar">
              {[
                { id: 'overview', label: t('companies.overview'), icon: LayoutDashboard },
                { id: 'contacts', label: t('companies.contacts'), icon: Users },
                { id: 'deals', label: t('companies.deals'), icon: GitMerge },
                { id: 'history', label: t('companies.history'), icon: History },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                    activeTab === tab.id 
                      ? 'border-primary text-primary bg-primary/5' 
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              {activeTab === 'overview' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-4 bg-muted/20 border border-border rounded-xl">
                      <p className="text-xs text-muted-foreground mb-1 uppercase font-bold tracking-wider">{t('companies.industry')}</p>
                      <p className="font-semibold">{selectedCompany.industry}</p>
                    </div>
                    <div className="p-4 bg-muted/20 border border-border rounded-xl">
                      <p className="text-xs text-muted-foreground mb-1 uppercase font-bold tracking-wider">{t('companies.employees')}</p>
                      <p className="font-semibold">{selectedCompany.employees}</p>
                    </div>
                    <div className="p-4 bg-muted/20 border border-border rounded-xl">
                      <p className="text-xs text-muted-foreground mb-1 uppercase font-bold tracking-wider">{t('companies.revenue')}</p>
                      <p className="font-semibold text-primary">{selectedCompany.revenue}</p>
                    </div>
                    <div className="p-4 bg-muted/20 border border-border rounded-xl">
                      <p className="text-xs text-muted-foreground mb-1 uppercase font-bold tracking-wider">{t('companies.status')}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                        {selectedCompany.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold mb-4 uppercase tracking-wider text-muted-foreground">{t('companies.recentActivity')}</h4>
                    <div className="space-y-4">
                      {mockActivities.map(act => (
                        <div key={act.id} className="flex gap-4">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                            {act.type === 'Call' ? <Phone className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 border-b border-border pb-3">
                            <div className="flex justify-between">
                              <p className="text-sm font-medium">{act.subject}</p>
                              <span className="text-xs text-muted-foreground">{act.date}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{act.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'contacts' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {mockContacts.filter(c => c.companyId === selectedCompany.id).map(contact => (
                    <div key={contact.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl hover:shadow-md transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {contact.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold">{contact.name}</p>
                          <p className="text-xs text-muted-foreground">{contact.position}</p>
                        </div>
                      </div>
                      <button className="text-muted-foreground hover:text-primary"><ExternalLink className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button 
                    onClick={() => setIsAddContactModalOpen(true)}
                    className="w-full py-3 border border-dashed border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> {t('companies.addContact')}
                  </button>
                </div>
              )}

              {activeTab === 'deals' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {mockDeals.map(deal => (
                    <div key={deal.id} className="p-4 bg-card border border-border rounded-xl hover:shadow-md transition-all">
                      <div className="flex justify-between mb-2">
                        <p className="font-bold">{deal.title}</p>
                        <span className="text-primary font-bold">{deal.value}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground font-medium">{deal.stage}</span>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => setIsAddDealModalOpen(true)}
                    className="w-full py-3 border border-dashed border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> {t('companies.addDeal')}
                  </button>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-[1px] before:bg-border">
                  {[...mockActivities, ...mockActivities].map((act, i) => (
                    <div key={i} className="relative pl-10">
                      <div className="absolute left-0 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center z-10 shadow-sm">
                        {act.type === 'Call' ? <Phone className="w-4 h-4 text-blue-500" /> : <Mail className="w-4 h-4 text-orange-500" />}
                      </div>
                      <div className="p-4 bg-muted/10 border border-border rounded-xl">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-semibold text-sm">{act.subject}</p>
                          <time className="text-[10px] text-muted-foreground uppercase">{act.date}</time>
                        </div>
                        <p className="text-xs text-muted-foreground">Created by Martin Antigravity • {act.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Removed footer buttons as per instruction */}
          </div>
        </>
      )}

      {/* Add Company Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg font-bold">{t('companies.addCompany')}</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Našeptávání z ARES (IČO)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input 
                      type="text" 
                      placeholder="Zadejte IČO (8 číslic)"
                      className="w-full bg-muted/50 border border-border rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      value={icoQuery}
                      onChange={(e) => setIcoQuery(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleFetchAres}
                    disabled={isFetching || icoQuery.length !== 8}
                    className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80 disabled:opacity-50 flex items-center gap-2"
                  >
                    {isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Načíst
                  </button>
                </div>
                {error && <p className="text-destructive text-xs mt-2">{error}</p>}
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('companies.name')}</label>
                  <input 
                    type="text" 
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm"
                    value={newCompany.name || ''}
                    onChange={(e) => setNewCompany({...newCompany, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">{t('companies.industry')}</label>
                    <input 
                      type="text" 
                      className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm"
                      value={newCompany.industry || ''}
                      onChange={(e) => setNewCompany({...newCompany, industry: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">IČO</label>
                    <input 
                      type="text" 
                      className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm bg-muted/30"
                      value={newCompany.ico || ''}
                      readOnly
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Adresa</label>
                  <textarea 
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm h-20"
                    value={newCompany.address || ''}
                    onChange={(e) => setNewCompany({...newCompany, address: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="p-6 bg-muted/30 border-t border-border flex justify-end gap-3">
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button 
                onClick={handleAddCompany}
                disabled={!newCompany.name}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
              >
                <Check className="w-4 h-4" /> {t('companies.addCompany')}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add Contact to Company Modal */}
      {isAddContactModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg font-bold">{t('companies.addContact')}</h3>
              <button onClick={() => setIsAddContactModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('contacts.name')}</label>
                <input 
                  type="text" 
                  placeholder="Zadejte jméno kontaktu"
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newContactData.name}
                  onChange={e => setNewContactData({...newContactData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('contacts.position')}</label>
                <input 
                  type="text" 
                  placeholder="Např. CTO, Manažer..."
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newContactData.position}
                  onChange={e => setNewContactData({...newContactData, position: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('contacts.email')}</label>
                  <input 
                    type="email" 
                    placeholder="email@firma.cz"
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newContactData.email}
                    onChange={e => setNewContactData({...newContactData, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('contacts.phone')}</label>
                  <input 
                    type="tel" 
                    placeholder="+420 xxx xxx xxx"
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newContactData.phone}
                    onChange={e => setNewContactData({...newContactData, phone: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('tasks.notes')}</label>
                <textarea 
                  rows={3}
                  placeholder="Poznámky ke kontaktu..."
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newContactData.notes}
                  onChange={e => setNewContactData({...newContactData, notes: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3 bg-muted/30">
              <button onClick={() => setIsAddContactModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
              <button 
                onClick={() => { setIsAddContactModalOpen(false); setNewContactData({ name: '', position: '', email: '', phone: '', notes: '' }); }}
                disabled={!newContactData.name}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
              >
                <Check className="w-4 h-4" /> {t('common.add')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Deal to Company Modal */}
      {isAddDealModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg font-bold">{t('companies.addDeal')}</h3>
              <button onClick={() => setIsAddDealModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('pipeline.title')}</label>
                <input 
                  type="text" 
                  placeholder="Název obchodního případu"
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm"
                  value={newDealData.title}
                  onChange={e => setNewDealData({...newDealData, title: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('products.price')}</label>
                <input 
                  type="text" 
                  placeholder="Hodnota (napr. €10,000)"
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm"
                  value={newDealData.value}
                  onChange={e => setNewDealData({...newDealData, value: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('common.contacts')}</label>
                <select 
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm"
                  value={newDealData.contactId}
                  onChange={e => setNewDealData({...newDealData, contactId: e.target.value})}
                >
                  <option value="">Vyberte kontakt...</option>
                  {mockContacts.filter(c => c.companyId === selectedCompany?.id).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.position})</option>
                  ))}
                </select>
                <p className="text-[10px] text-muted-foreground mt-1">Lze přiřadit ke konkrétnímu kontaktu ve firmě.</p>
              </div>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3 bg-muted/30">
              <button onClick={() => setIsAddDealModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
              <button 
                onClick={() => { setIsAddDealModalOpen(false); /* Logic to save */ }}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90"
              >
                {t('common.add')}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Company Modal */}
      {isEditModalOpen && selectedCompany && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-lg font-bold flex items-center gap-2"><Pencil className="w-5 h-5 text-primary" /> {t('companies.editCompany')}</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('companies.name')}</label>
                <input 
                  type="text" 
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingCompany.name || ''}
                  onChange={e => setEditingCompany({...editingCompany, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('companies.industry')}</label>
                  <input 
                    type="text" 
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={editingCompany.industry || ''}
                    onChange={e => setEditingCompany({...editingCompany, industry: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('companies.employees')}</label>
                  <input 
                    type="text" 
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={editingCompany.employees || ''}
                    onChange={e => setEditingCompany({...editingCompany, employees: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t('companies.revenue')}</label>
                  <input 
                    type="text" 
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={editingCompany.revenue || ''}
                    onChange={e => setEditingCompany({...editingCompany, revenue: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">IČO</label>
                  <input 
                    type="text" 
                    className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm bg-muted/30"
                    value={editingCompany.ico || ''}
                    readOnly
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Adresa</label>
                <textarea 
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm h-20 resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingCompany.address || ''}
                  onChange={e => setEditingCompany({...editingCompany, address: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">{t('companies.status')}</label>
                <select 
                  className="w-full bg-card border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingCompany.status || 'Active'}
                  onChange={e => setEditingCompany({...editingCompany, status: e.target.value})}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3 bg-muted/30">
              <button onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md">{t('common.cancel')}</button>
              <button 
                onClick={() => {
                  setCompanies((prev: Company[]) => prev.map((c: Company) => c.id === selectedCompany.id ? { ...c, ...editingCompany } as Company : c));
                  setSelectedCompany({ ...selectedCompany, ...editingCompany } as Company);
                  setIsEditModalOpen(false);
                }}
                className="px-6 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-md hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20"
              >
                <Check className="w-4 h-4" /> {t('common.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
