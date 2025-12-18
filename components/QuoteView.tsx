
import React, { useState } from 'react';
import { 
  Share2, 
  Trash2, 
  Phone, 
  MessageSquare,
  Building2,
  MapPin,
  CreditCard,
  Banknote,
  Pencil,
  ArrowLeft,
  FileText,
  Loader2,
  Clock,
  Send,
  CheckCircle2,
  XCircle,
  FileIcon,
  Download
} from 'lucide-react';
import { Quote, CompanyProfile, Attachment } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface QuoteViewProps {
  quote: Quote;
  company: CompanyProfile;
  onDelete: () => void;
  onEdit: () => void;
  onBack: () => void;
  onStatusChange: (status: Quote['status']) => void;
}

const statusOptions: { value: Quote['status'], label: string, color: string, icon: React.ReactNode }[] = [
  { value: 'pending', label: 'Pendente', color: 'bg-amber-500', icon: <Clock size={14} /> },
  { value: 'sent', label: 'Enviado', color: 'bg-blue-500', icon: <Send size={14} /> },
  { value: 'accepted', label: 'Aceito', color: 'bg-green-600', icon: <CheckCircle2 size={14} /> },
  { value: 'declined', label: 'Recusado', color: 'bg-red-500', icon: <XCircle size={14} /> },
];

const QuoteView: React.FC<QuoteViewProps> = ({ quote, company, onDelete, onEdit, onBack, onStatusChange }) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const formatQuoteNumber = (num: number) => {
    return num.toString().padStart(3, '0');
  };

  const quoteRefStr = formatQuoteNumber(quote.quoteNumber);

  const handleSharePDF = async () => {
    const element = document.getElementById('quote-document-wrapper');
    if (!element) return;

    // Sugestão de nome padrão
    const defaultFileName = `Orcamento_${quoteRefStr}_${quote.clientName.replace(/\s+/g, '_')}`;
    const userFileName = window.prompt("Digite o nome para o arquivo PDF:", defaultFileName);
    
    // Se o usuário cancelar o prompt, interrompe a geração
    if (userFileName === null) return;

    // Garante a extensão .pdf
    const finalFileName = userFileName.toLowerCase().endsWith('.pdf') 
      ? userFileName 
      : `${userFileName}.pdf`;

    try {
      setIsGeneratingPDF(true);
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });

      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width / 2, canvas.height / 2);
      const pdfBlob = pdf.output('blob');
      const file = new File([pdfBlob], finalFileName, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Orçamento #${quoteRefStr}`,
          text: `Segue orçamento para ${quote.clientName}`
        });
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(pdfBlob);
        link.download = finalFileName;
        link.click();
      }
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Não foi possível gerar o arquivo PDF.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`
*📄 ORÇAMENTO DE SERVIÇO*
---------------------------
*EMPRESA:* ${company.name || 'Prestador de Serviço'}
*CLIENTE:* ${quote.clientName}
*REF:* #${quoteRefStr}
*STATUS:* ${statusOptions.find(o => o.value === quote.status)?.label || 'Pendente'}
*TOTAL: R$ ${quote.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}*
---------------------------
_Estou te enviando o documento completo logo abaixo._
    `.trim());
    
    const phone = quote.clientPhone.replace(/\D/g, '');
    const url = `https://wa.me/${phone ? (phone.startsWith('55') ? phone : '55' + phone) : ''}?text=${text}`;
    window.open(url, '_blank');
  };

  const handleOpenAttachment = (attachment: Attachment) => {
    const link = document.createElement('a');
    link.href = attachment.data;
    link.download = attachment.name;
    link.click();
  };

  const currentStatusInfo = statusOptions.find(o => o.value === quote.status) || statusOptions[0];
  
  const images = quote.attachments?.filter(a => a.mimeType.startsWith('image/')) || [];
  const pdfs = quote.attachments?.filter(a => a.mimeType === 'application/pdf') || [];

  return (
    <div className="space-y-6 pb-32">
      <div className="flex flex-col gap-4 print:hidden">
        <div className="flex items-center justify-between px-1">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-white font-black text-xs uppercase tracking-widest bg-white/10 px-4 py-2 rounded-full hover:bg-white/20 transition-all"
          >
            <ArrowLeft size={16} /> Voltar
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-1.5 rounded-[2rem] border border-white/10 flex justify-between gap-1">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onStatusChange(opt.value)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 rounded-[1.5rem] transition-all ${
                quote.status === opt.value 
                  ? `${opt.color} text-white shadow-lg scale-105 z-10` 
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              {opt.icon}
              <span className="text-[8px] font-black uppercase tracking-tighter">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div id="quote-document-wrapper" className="bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div id="quote-document" className="bg-white border-b border-slate-100">
          <div className="p-10 border-b border-slate-100 flex flex-col sm:flex-row justify-between gap-6">
            <div className="flex gap-5 items-start">
              <div className="w-20 h-20 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                {company.logo ? (
                  <img src={company.logo} className="w-full h-full object-contain" alt="Logo" />
                ) : (
                  <Building2 className="text-slate-300" size={40} />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase leading-none mb-2">{company.name || 'Sua Empresa'}</h2>
                <div className="space-y-1">
                  <p className="text-xs font-black text-blue-600 tracking-wider">CNPJ: {company.cnpj || '---'}</p>
                  {company.phone && (
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 font-bold">
                      <Phone size={12} className="text-blue-500" /> {company.phone}
                    </p>
                  )}
                  {company.address && (
                    <p className="text-[10px] text-slate-400 flex items-start gap-1.5 max-w-[250px] font-medium leading-relaxed">
                      <MapPin size={12} className="mt-0.5 text-slate-300 flex-shrink-0" /> {company.address}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right sm:self-start bg-slate-50 p-4 rounded-2xl relative">
              <div className={`absolute -top-3 right-4 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-white shadow-md ${currentStatusInfo.color}`}>
                {currentStatusInfo.label}
              </div>
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-[0.3em] block mb-1">Documento Oficial</span>
              <p className="text-xl font-black text-slate-900">ORÇAMENTO</p>
              <p className="text-sm font-bold text-blue-600">#{quoteRefStr}</p>
              <p className="text-xs text-slate-400 mt-1 font-bold">{new Date(quote.createdAt).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          <div className="p-10 space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-end">
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                <p className="text-[10px] uppercase font-black text-slate-400 mb-2 tracking-widest">Dados do Cliente</p>
                <h3 className="font-black text-xl text-slate-900">{quote.clientName}</h3>
                {quote.clientPhone && (
                  <p className="text-slate-500 text-sm mt-1 font-bold">Tel: {quote.clientPhone}</p>
                )}
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[10px] uppercase font-black text-slate-400 mb-1 tracking-widest">Investimento Final</p>
                <span className="text-4xl font-black text-slate-900">
                  R$ {quote.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-black text-slate-400 mb-4 tracking-widest">Descrição do Serviço</p>
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                <p className="text-slate-800 leading-relaxed text-base whitespace-pre-wrap font-medium italic">
                  "{quote.description}"
                </p>
              </div>
            </div>

            {quote.items.length > 0 && (
              <div>
                <p className="text-[10px] uppercase font-black text-slate-400 mb-5 tracking-widest">Detalhamento</p>
                <div className="border border-slate-100 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-black border-b border-slate-100">
                        <th className="py-4 px-6 uppercase tracking-tighter">Descrição</th>
                        <th className="py-4 px-4 text-center">Qtd</th>
                        <th className="py-4 px-6 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {quote.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-5 px-6 font-bold text-slate-800">{item.description}</td>
                          <td className="py-5 px-4 text-slate-500 text-center font-black">{item.quantity}x</td>
                          <td className="py-5 px-6 text-slate-900 text-right font-black">
                            R$ {(item.quantity * item.unitPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="pt-2">
              <p className="text-[10px] uppercase font-black text-slate-400 mb-4 tracking-widest">Condições de Pagamento</p>
              <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex items-center gap-6">
                <div className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg flex-shrink-0">
                  {quote.installments ? <CreditCard size={28} /> : <Banknote size={28} />}
                </div>
                <div className="flex-1">
                  <h4 className="text-blue-900 font-black uppercase text-xs tracking-wider mb-1">Método Escolhido</h4>
                  <p className="text-slate-800 font-bold text-base leading-relaxed">
                    {quote.paymentMethods}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-10 bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left">
              <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Emitido por</p>
              <p className="font-black">{company.name || 'Sua Empresa'}</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-[10px] font-bold opacity-70">QuickQuote Pro</p>
            </div>
          </div>
        </div>

        {images.length > 0 && (
          <div className="bg-white p-10 border-t border-slate-100">
            <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight">Relatório Fotográfico</h3>
            <div className="grid grid-cols-2 gap-6">
              {images.map((photo) => (
                <div key={photo.id} className="rounded-2xl overflow-hidden border-2 border-slate-100 shadow-lg aspect-video">
                  <img src={photo.data} className="w-full h-full object-cover" alt={photo.name} />
                </div>
              ))}
            </div>
          </div>
        )}

        {pdfs.length > 0 && (
          <div className="bg-slate-50 p-10 border-t border-slate-100">
            <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight">Documentação e Anexos</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pdfs.map((pdf) => (
                <div 
                  key={pdf.id} 
                  onClick={() => handleOpenAttachment(pdf)}
                  className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 cursor-pointer hover:border-blue-300 transition-all group"
                >
                  <div className="p-3 bg-red-50 text-red-500 rounded-xl group-hover:bg-red-500 group-hover:text-white transition-all">
                    <FileText size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-slate-800 truncate uppercase tracking-tighter">{pdf.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documento PDF</p>
                  </div>
                  <Download size={18} className="text-slate-300 group-hover:text-blue-500" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-lg bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-[2rem] shadow-2xl p-5 flex items-center justify-between gap-3 z-40 print:hidden">
        <div className="flex gap-2">
          <button onClick={onDelete} title="Excluir" className="p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-colors">
            <Trash2 size={22} />
          </button>
          <button onClick={onEdit} title="Editar" className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-colors">
            <Pencil size={22} />
          </button>
        </div>
        
        <div className="flex-1 flex gap-2">
          <button 
            onClick={handleSharePDF} 
            disabled={isGeneratingPDF}
            className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[10px] uppercase tracking-wider transition-all shadow-lg ${
              isGeneratingPDF ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isGeneratingPDF ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
            {isGeneratingPDF ? 'Gerando...' : 'PDF'}
          </button>
          
          <button 
            onClick={handleShareWhatsApp} 
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-green-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-xl hover:bg-green-700 transition-all"
          >
            <MessageSquare size={18} />
            WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuoteView;
