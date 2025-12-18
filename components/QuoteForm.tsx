
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Trash2, X, Sparkles, Loader2, CreditCard, Banknote, Check, PlusCircle, FileIcon, FileText, Wallet, Landmark, QrCode, Coins } from 'lucide-react';
import { Quote, LineItem, Attachment } from '../types';
import { optimizeDescription } from '../geminiService';

interface QuoteFormProps {
  initialData?: Quote;
  onSave: (quote: Omit<Quote, 'quoteNumber'>) => void;
  onCancel: () => void;
}

const QuoteForm: React.FC<QuoteFormProps> = ({ initialData, onSave, onCancel }) => {
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [clientPhone, setClientPhone] = useState(initialData?.clientPhone || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [items, setItems] = useState<LineItem[]>(initialData?.items || []);
  const [attachments, setAttachments] = useState<Attachment[]>(initialData?.attachments || []);
  
  const isCreditInitial = initialData?.paymentMethods.includes('Crédito');
  const [paymentType, setPaymentType] = useState<'vista' | 'credito'>(isCreditInitial ? 'credito' : 'vista');
  const [selectedVistaMethod, setSelectedVistaMethod] = useState(initialData?.paymentMethods || 'Pix');
  const [installments, setInstallments] = useState<number>(initialData?.installments || 1);
  
  const [isOptimizing, setIsOptimizing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const vistaOptions = [
    { id: 'Pix', label: 'Pix', icon: <QrCode size={20} /> },
    { id: 'Dinheiro', label: 'Dinheiro', icon: <Coins size={20} /> },
    { id: 'Boleto', label: 'Boleto', icon: <FileText size={20} /> },
    { id: 'Débito', label: 'Débito', icon: <Wallet size={20} /> },
    { id: 'Transferência', label: 'Transf.', icon: <Landmark size={20} /> },
  ];

  const addItem = () => {
    const newItem: LineItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      quantity: 1,
      unitPrice: 0
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof LineItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    (Array.from(files) as File[]).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAttachment: Attachment = {
          id: Math.random().toString(36).substr(2, 9),
          data: reader.result as string,
          mimeType: file.type,
          name: file.name
        };
        setAttachments(prev => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const handleOptimizeDescription = async () => {
    if (!description) return;
    setIsOptimizing(true);
    const optimized = await optimizeDescription(description);
    setDescription(optimized);
    setIsOptimizing(false);
  };

  const calculateTotal = () => {
    return items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !description) {
      alert('Por favor, preencha o nome do cliente e a descrição.');
      return;
    }

    const finalPaymentStr = paymentType === 'credito' 
      ? `Cartão de Crédito (${installments}x)` 
      : selectedVistaMethod;

    const newQuote: Omit<Quote, 'quoteNumber'> = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      clientName,
      clientPhone,
      serviceDate: initialData?.serviceDate || new Date().toISOString(),
      description,
      items,
      totalPrice: calculateTotal(),
      paymentMethods: finalPaymentStr,
      installments: paymentType === 'credito' ? installments : undefined,
      attachments,
      photos: [], 
      createdAt: initialData?.createdAt || new Date().toISOString(),
      status: initialData?.status || 'sent'
    };

    onSave(newQuote);
  };

  const total = calculateTotal();

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-40">
      <div className="flex items-center gap-3 px-1">
        <div className="w-2 h-8 bg-blue-300 rounded-full"></div>
        <h2 className="text-2xl font-black text-white uppercase tracking-tight">
          {initialData ? 'Editar Orçamento' : 'Novo Orçamento'}
        </h2>
      </div>

      {/* Cliente */}
      <div className="bg-white p-6 rounded-3xl border border-transparent shadow-xl space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
          Informações do Cliente
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <input 
            type="text" 
            placeholder="Nome Completo"
            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            required
          />
          <input 
            type="tel" 
            placeholder="Telefone (WhatsApp)"
            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
          />
        </div>
      </div>

      {/* Descrição */}
      <div className="bg-white p-6 rounded-3xl border border-transparent shadow-xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
            Descrição do Serviço
          </h3>
          <button 
            type="button"
            onClick={handleOptimizeDescription}
            disabled={isOptimizing || !description}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black transition-all shadow-sm ${
              description 
                ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isOptimizing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            IA PROFISSIONAL
          </button>
        </div>
        <textarea 
          placeholder="Descreva o serviço com suas palavras..."
          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl h-40 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none font-medium leading-relaxed text-slate-700"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      {/* Itens & Preços */}
      <div className="bg-white p-6 rounded-3xl border border-transparent shadow-xl space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
          Itens & Preços
        </h3>
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
              <input 
                type="text" 
                placeholder="Ex: Mão de obra, Peça X..."
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-800"
                value={item.description}
                onChange={(e) => updateItem(item.id, 'description', e.target.value)}
              />
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Qtd</label>
                  <input 
                    type="number" 
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-center"
                    value={item.quantity}
                    min="1"
                    onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="flex-[2]">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Valor Unit. (R$)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <button type="button" onClick={() => removeItem(item.id)} className="self-end p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
          <button 
            type="button" 
            onClick={addItem}
            className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:text-blue-600 hover:border-blue-300 transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <PlusCircle size={18} />
            Adicionar Item
          </button>
        </div>
      </div>

      {/* Condições de Pagamento */}
      <div className="bg-white p-6 rounded-3xl border border-transparent shadow-xl space-y-6">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
          Forma de Pagamento
        </h3>
        
        <div className="flex p-1.5 bg-slate-100 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => setPaymentType('vista')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs uppercase transition-all ${
              paymentType === 'vista' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Banknote size={16} /> À Vista
          </button>
          <button
            type="button"
            onClick={() => setPaymentType('credito')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs uppercase transition-all ${
              paymentType === 'credito' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <CreditCard size={16} /> Crédito
          </button>
        </div>

        {paymentType === 'vista' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {vistaOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedVistaMethod(opt.id)}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                  selectedVistaMethod === opt.id 
                    ? 'border-blue-500 bg-blue-50 text-blue-600' 
                    : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                }`}
              >
                {opt.icon}
                <span className="text-[10px] font-black uppercase tracking-tight">{opt.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-3">Selecione o Parcelamento</p>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setInstallments(num)}
                    className={`aspect-square flex flex-col items-center justify-center rounded-xl font-black transition-all ${
                      installments === num 
                        ? 'bg-blue-600 text-white shadow-lg scale-110' 
                        : 'bg-white text-slate-400 border border-slate-100 hover:border-blue-200'
                    }`}
                  >
                    <span className="text-sm">{num}x</span>
                    <span className="text-[8px] opacity-60">R$ {(total / num).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase italic text-center">
              O valor de R$ {(total / installments).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} será pago em {installments} parcelas.
            </p>
          </div>
        )}
      </div>

      {/* Anexos */}
      <div className="bg-white p-6 rounded-3xl border border-transparent shadow-xl space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
          Anexos (Fotos & PDFs)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {attachments.map((file) => (
            <div key={file.id} className="relative group">
              {file.mimeType.startsWith('image/') ? (
                <div className="aspect-square">
                  <img src={file.data} className="w-full h-full object-cover rounded-2xl border-2 border-slate-100" alt={file.name} />
                </div>
              ) : (
                <div className="aspect-square bg-red-50 rounded-2xl border-2 border-red-100 flex flex-col items-center justify-center p-4 text-center">
                  <FileText size={32} className="text-red-500 mb-2" />
                  <span className="text-[9px] font-black text-red-800 uppercase line-clamp-2 break-all">{file.name}</span>
                </div>
              )}
              <button 
                type="button" 
                onClick={() => removeAttachment(file.id)} 
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <div className="flex gap-2">
              <Camera size={24} />
              <FileIcon size={24} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-tighter text-center px-2">Adicionar Arquivos</span>
          </button>
        </div>
        <input 
          type="file" 
          accept="image/*,application/pdf" 
          multiple 
          hidden 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-5 bg-blue-700/80 backdrop-blur-xl border-t border-blue-500/30 flex gap-4 max-w-2xl mx-auto z-40">
        <button type="button" onClick={onCancel} className="flex-1 py-4 bg-white/10 text-white rounded-2xl font-black hover:bg-white/20 transition-all border border-white/10">
          VOLTAR
        </button>
        <button type="submit" className="flex-[2] py-4 bg-white text-blue-600 rounded-2xl font-black shadow-2xl shadow-black/20 flex items-center justify-center gap-2 active:scale-95 transition-all uppercase text-xs tracking-widest">
          {initialData ? 'SALVAR ALTERAÇÕES' : 'FINALIZAR ORÇAMENTO'}
        </button>
      </div>
    </form>
  );
};

export default QuoteForm;
