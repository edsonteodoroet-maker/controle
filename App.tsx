
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  FileText, 
  ArrowLeft,
  Settings,
  Camera,
  Save,
  Building2,
  BarChart3,
  Search,
  X as CloseIcon,
  Clock,
  Send,
  CheckCircle2,
  XCircle,
  FileIcon
} from 'lucide-react';
import { Quote, CompanyProfile } from './types';
import QuoteForm from './components/QuoteForm';
import QuoteView from './components/QuoteView';
import QuotesChart from './components/QuotesChart';

const App: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [company, setCompany] = useState<CompanyProfile>({
    logo: '',
    name: '',
    cnpj: '',
    address: '',
    phone: ''
  });
  const [view, setView] = useState<'list' | 'create' | 'detail' | 'settings' | 'edit'>('list');
  const [showChart, setShowChart] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Load from local storage
  useEffect(() => {
    const savedQuotes = localStorage.getItem('quick-quotes');
    if (savedQuotes) {
      const parsed = JSON.parse(savedQuotes);
      // Migração de dados legados (photos para attachments se necessário)
      const migrated = parsed.map((q: any) => {
        if (!q.attachments && q.photos) {
          return {
            ...q,
            attachments: q.photos.map((p: string, i: number) => ({
              id: Math.random().toString(36).substr(2, 9),
              data: p,
              mimeType: 'image/jpeg',
              name: `Foto ${i + 1}`
            }))
          };
        }
        return q;
      });
      setQuotes(migrated);
    }

    const savedCompany = localStorage.getItem('quick-company');
    if (savedCompany) setCompany(JSON.parse(savedCompany));
  }, []);

  // Save company to local storage
  useEffect(() => {
    localStorage.setItem('quick-company', JSON.stringify(company));
  }, [company]);

  // Save quotes to local storage
  useEffect(() => {
    localStorage.setItem('quick-quotes', JSON.stringify(quotes));
  }, [quotes]);

  const handleSaveQuote = (newQuoteData: Omit<Quote, 'quoteNumber'>) => {
    const lastNumber = quotes.length > 0 
      ? Math.max(...quotes.map(q => q.quoteNumber || 0)) 
      : 0;
    
    const newQuote: Quote = {
      ...newQuoteData,
      quoteNumber: lastNumber + 1
    };

    setQuotes([newQuote, ...quotes]);
    setView('list');
  };

  const handleUpdateQuote = (updatedData: Omit<Quote, 'quoteNumber'>) => {
    if (!selectedQuote) return;
    
    const updatedQuotes = quotes.map(q => 
      q.id === selectedQuote.id 
        ? { ...updatedData, quoteNumber: selectedQuote.quoteNumber } 
        : q
    );
    
    setQuotes(updatedQuotes);
    setSelectedQuote({ ...updatedData, quoteNumber: selectedQuote.quoteNumber });
    setView('detail');
  };

  const handleUpdateStatus = (id: string, newStatus: Quote['status']) => {
    const updatedQuotes = quotes.map(q => 
      q.id === id ? { ...q, status: newStatus } : q
    );
    setQuotes(updatedQuotes);
    if (selectedQuote?.id === id) {
      setSelectedQuote(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleDeleteQuote = (id: string) => {
    if (window.confirm('Deseja realmente excluir este orçamento?')) {
      setQuotes(quotes.filter(q => q.id !== id));
      setView('list');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCompany({ ...company, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const formatQuoteNumber = (num: number) => {
    return num.toString().padStart(3, '0');
  };

  const filteredQuotes = quotes.filter(quote => {
    const query = searchQuery.toLowerCase();
    const numStr = formatQuoteNumber(quote.quoteNumber);
    return (
      quote.clientName.toLowerCase().includes(query) ||
      quote.description.toLowerCase().includes(query) ||
      numStr.includes(query)
    );
  });

  const getStatusBadge = (status: Quote['status']) => {
    switch (status) {
      case 'pending': return { icon: <Clock size={12} />, label: 'Pendente', color: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'sent': return { icon: <Send size={12} />, label: 'Enviado', color: 'bg-blue-100 text-blue-700 border-blue-200' };
      case 'accepted': return { icon: <CheckCircle2 size={12} />, label: 'Aceito', color: 'bg-green-100 text-green-700 border-green-200' };
      case 'declined': return { icon: <XCircle size={12} />, label: 'Recusado', color: 'bg-red-100 text-red-700 border-red-200' };
      default: return { icon: <Clock size={12} />, label: 'Pendente', color: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  return (
    <div className="min-h-screen bg-blue-600 flex flex-col max-w-2xl mx-auto">
      {showChart && <QuotesChart quotes={quotes} onClose={() => setShowChart(false)} />}

      <header className="bg-blue-700 text-white p-4 sticky top-0 z-30 shadow-lg border-b border-blue-500/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {view !== 'list' && (
              <button onClick={() => setView('list')} className="p-1 hover:bg-blue-500 rounded-full transition-colors">
                <ArrowLeft size={24} />
              </button>
            )}
            <h1 className="text-xl font-bold tracking-tight">QuickQuote Pro</h1>
          </div>
          <div className="flex items-center gap-1">
            {view === 'list' && (
              <>
                <button onClick={() => setShowChart(true)} className="p-2 hover:bg-blue-500 rounded-xl transition-colors flex items-center gap-2" title="Estatísticas">
                  <BarChart3 size={22} />
                </button>
                <button onClick={() => setView('settings')} className="p-2 hover:bg-blue-500 rounded-xl transition-colors" title="Configurar Empresa">
                  <Settings size={22} />
                </button>
                <button onClick={() => setView('create')} className="bg-white text-blue-600 p-2 rounded-xl shadow-lg hover:bg-blue-50 transition-all flex items-center gap-1 px-4 font-black text-xs uppercase ml-1">
                  <Plus size={18} /> Novo
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {view === 'list' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-white/20 flex items-center gap-4 shadow-xl">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center overflow-hidden border border-blue-100">
                {company.logo ? (
                  <img src={company.logo} className="w-full h-full object-contain" />
                ) : (
                  <Building2 className="text-blue-300" size={24} />
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-800 text-sm">{company.name || 'Sua Empresa'}</h3>
                <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">{company.cnpj || 'CNPJ não configurado'}</p>
              </div>
              <button onClick={() => setView('settings')} className="text-xs text-blue-600 font-bold hover:underline">Editar Perfil</button>
            </div>

            <div className="relative group mt-6">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-blue-300 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="text" 
                placeholder="Buscar por cliente, descrição ou número..."
                className="w-full pl-11 pr-12 py-4 bg-blue-700/50 border border-blue-400/30 rounded-2xl text-white placeholder:text-blue-200 focus:bg-white focus:text-slate-900 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-0 pr-4 flex items-center text-blue-200 hover:text-white">
                  <CloseIcon size={18} />
                </button>
              )}
            </div>

            <div className="flex justify-between items-center mb-2 mt-4 px-1">
              <h2 className="text-lg font-black text-white drop-shadow-sm uppercase tracking-tight">
                {searchQuery ? 'Resultados da Busca' : 'Meus Orçamentos'}
              </h2>
              <span className="text-[10px] font-black bg-blue-500/50 text-white px-3 py-1 rounded-full uppercase tracking-widest border border-blue-400/30">
                {filteredQuotes.length} de {quotes.length}
              </span>
            </div>
            
            {filteredQuotes.length === 0 ? (
              <div className="text-center py-20 bg-blue-500/20 rounded-3xl border-2 border-dashed border-blue-400/30">
                <div className="bg-blue-400/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="text-blue-100" size={32} />
                </div>
                <p className="text-blue-100 font-medium">{searchQuery ? 'Nenhum resultado encontrado.' : 'Nenhum orçamento criado ainda.'}</p>
              </div>
            ) : (
              filteredQuotes.map(quote => {
                const badge = getStatusBadge(quote.status);
                return (
                  <div 
                    key={quote.id} 
                    onClick={() => { setSelectedQuote(quote); setView('detail'); }}
                    className="bg-white p-5 rounded-3xl border border-transparent shadow-xl hover:scale-[1.02] transition-all cursor-pointer group mb-4 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex gap-3">
                        <div className="bg-blue-50 text-blue-700 w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs">
                          {formatQuoteNumber(quote.quoteNumber)}
                        </div>
                        <div>
                          <h3 className="font-black text-slate-800 group-hover:text-blue-600 transition-colors text-lg uppercase tracking-tight leading-tight flex items-center gap-2">
                            {quote.clientName}
                          </h3>
                          <div className={`mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${badge.color}`}>
                            {badge.icon} {badge.label}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-blue-600 font-black text-lg">
                          R$ {quote.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                          {new Date(quote.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3 overflow-hidden">
                      <p className="text-xs text-slate-500 line-clamp-1 italic bg-slate-50 px-3 py-2 rounded-xl flex-1">
                        "{quote.description}"
                      </p>
                      <div className="flex gap-1">
                        {quote.attachments?.filter(a => a.mimeType.startsWith('image')).length > 0 && (
                          <div className="flex-shrink-0 bg-blue-50 text-blue-600 text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-1">
                            <Camera size={10} /> {quote.attachments.filter(a => a.mimeType.startsWith('image')).length}
                          </div>
                        )}
                        {quote.attachments?.filter(a => a.mimeType === 'application/pdf').length > 0 && (
                          <div className="flex-shrink-0 bg-red-50 text-red-600 text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-1">
                            <FileIcon size={10} /> {quote.attachments.filter(a => a.mimeType === 'application/pdf').length}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {view === 'settings' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-transparent shadow-2xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800">Perfil da Empresa</h2>
              <div className="flex flex-col items-center gap-4">
                <div 
                  onClick={() => logoInputRef.current?.click()}
                  className="w-24 h-24 rounded-2xl border-2 border-dashed border-blue-200 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition-all overflow-hidden bg-blue-50/50"
                >
                  {company.logo ? (
                    <img src={company.logo} className="w-full h-full object-contain" />
                  ) : (
                    <>
                      <Camera size={24} className="text-blue-300" />
                      <span className="text-[10px] text-blue-400 uppercase mt-1 font-bold">Logo</span>
                    </>
                  )}
                </div>
                <input type="file" hidden ref={logoInputRef} accept="image/*" onChange={handleLogoUpload} />
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Nome da Empresa</label>
                  <input type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl mt-1 outline-none font-medium" value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">CNPJ</label>
                  <input type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl mt-1 outline-none font-medium" value={company.cnpj} onChange={(e) => setCompany({ ...company, cnpj: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Telefone / WhatsApp</label>
                  <input type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl mt-1 outline-none font-medium" value={company.phone} onChange={(e) => setCompany({ ...company, phone: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Endereço Completo</label>
                  <textarea className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl mt-1 outline-none h-24 resize-none font-medium" value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} />
                </div>
              </div>
            </div>
            <button onClick={() => setView('list')} className="w-full py-5 bg-white text-blue-600 rounded-3xl font-black shadow-xl uppercase text-xs tracking-[0.2em]">Salvar Perfil</button>
          </div>
        )}

        {view === 'create' && <QuoteForm onSave={handleSaveQuote} onCancel={() => setView('list')} />}

        {view === 'edit' && selectedQuote && (
          <QuoteForm initialData={selectedQuote} onSave={handleUpdateQuote} onCancel={() => setView('detail')} />
        )}

        {view === 'detail' && selectedQuote && (
          <QuoteView 
            quote={selectedQuote} 
            company={company}
            onDelete={() => handleDeleteQuote(selectedQuote.id)}
            onEdit={() => setView('edit')}
            onBack={() => setView('list')}
            onStatusChange={(status) => handleUpdateStatus(selectedQuote.id, status)}
          />
        )}
      </main>
    </div>
  );
};

export default App;
