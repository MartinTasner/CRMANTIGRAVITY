import { useState } from 'react';
import { Plus, Search, Mail, Phone, ExternalLink, X, Check, Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as XLSX from 'xlsx';

interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  companyId: number;
  companyName: string;
  position: string;
  status: string;
}

const mockCompanies = [
  { id: 1, name: 'TechNova Inc.' },
  { id: 2, name: 'Global Logistics' },
  { id: 3, name: 'Stark Industries' },
  { id: 4, name: 'Wayne Ent.' },
];

export default function Contacts() {
  const { t } = useTranslation();
  
  const handleExportTemplate = () => {
    const templateData = [
      { [t('contacts.name')]: '', [t('contacts.email')]: '', [t('contacts.phone')]: '', [t('contacts.position')]: '', [t('companies.title')]: '' }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Contacts_Template.xlsx");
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

        const importedContacts: Contact[] = jsonData.map((item, index) => {
          const companyName = item[t('companies.title')] || item['Company'] || item['Firma'] || '';
          return {
            id: Date.now() + index,
            name: item[t('contacts.name')] || item['Name'] || item['Jméno'] || '',
            email: item[t('contacts.email')] || item['Email'] || '',
            phone: String(item[t('contacts.phone')] || item['Phone'] || item['Telefon'] || ''),
            companyName,
            companyId: 1, // Default or find mapping
            position: item[t('contacts.position')] || item['Position'] || item['Pozice'] || '',
            status: 'Active'
          };
        }).filter(c => c.name);

        setContacts(prev => [...prev, ...importedContacts]);
        alert(t('auth.importSuccess'));
      } catch (error) {
        console.error('Import error:', error);
        alert(t('auth.importError'));
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Partial<Contact> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [contacts, setContacts] = useState<Contact[]>([
    { id: 1, name: 'John Doe', email: 'john@technova.com', phone: '+420 123 456 789', companyId: 1, companyName: 'TechNova Inc.', position: 'CTO', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@globallogistics.com', phone: '+420 987 654 321', companyId: 2, companyName: 'Global Logistics', position: 'Logistics Manager', status: 'Active' },
    { id: 3, name: 'Tony Stark', email: 'tony@stark.com', phone: '+1 555-IRONMAN', companyId: 3, companyName: 'Stark Industries', position: 'CEO', status: 'Inactive' },
    { id: 4, name: 'Bruce Wayne', email: 'bruce@wayne.com', phone: '+1 555-BATMAN', companyId: 4, companyName: 'Wayne Ent.', position: 'Owner', status: 'Active' },
  ]);

  const filteredContacts = contacts.filter((c: Contact) => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (editingContact && editingContact.name) {
      if (editingContact.id) {
        setContacts((prev: Contact[]) => prev.map((c: Contact) => c.id === editingContact.id ? (editingContact as Contact) : c));
      } else {
        const newId = Math.max(...contacts.map((c: Contact) => c.id), 0) + 1;
        setContacts((prev: Contact[]) => [...prev, { ...(editingContact as Contact), id: newId }]);
      }
      setIsModalOpen(false);
      setEditingContact(null);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold">{t('contacts.title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('contacts.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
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
            onClick={() => { setEditingContact({ name: '', email: '', phone: '', companyId: 1, companyName: 'TechNova Inc.', position: '', status: 'Active' }); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> {t('contacts.addContact')}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder={t('contacts.search')}
              className="w-full bg-muted/50 border-none rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('contacts.name')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.title')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('contacts.contactInfo')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('companies.status')}</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredContacts.map((contact: Contact) => (
                <tr key={contact.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {contact.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-semibold">{contact.name}</div>
                        <div className="text-xs text-muted-foreground">{contact.position}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      {contact.companyName}
                    </div>
                  </td>
                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="w-3.5 h-3.5" />
                      {contact.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-3.5 h-3.5" />
                      {contact.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      contact.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'
                    }`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleEdit(contact)}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && editingContact && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg font-bold">{editingContact.id ? t('contacts.editContact') : t('contacts.addContact')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('contacts.name')}</label>
                  <input 
                    type="text" 
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={editingContact.name}
                    onChange={(e) => setEditingContact({...editingContact, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('contacts.position')}</label>
                  <input 
                    type="text" 
                    className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={editingContact.position}
                    onChange={(e) => setEditingContact({...editingContact, position: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('companies.title')}</label>
                <select 
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingContact.companyId}
                  onChange={(e) => {
                    const id = parseInt(e.target.value);
                    const company = mockCompanies.find(c => c.id === id);
                    setEditingContact({...editingContact, companyId: id, companyName: company?.name || ''});
                  }}
                >
                  {mockCompanies.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('contacts.email')}</label>
                <input 
                  type="email" 
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingContact.email}
                  onChange={(e) => setEditingContact({...editingContact, email: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('contacts.phone')}</label>
                <input 
                  type="text" 
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingContact.phone}
                  onChange={(e) => setEditingContact({...editingContact, phone: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('companies.status')}</label>
                <select 
                  className="w-full bg-muted/50 border border-border rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={editingContact.status}
                  onChange={(e) => setEditingContact({...editingContact, status: e.target.value})}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="p-6 bg-muted/30 border-t border-border flex justify-end gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button 
                onClick={handleSave}
                disabled={!editingContact.name}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
              >
                <Check className="w-4 h-4" /> {t('contacts.saveContact')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
