
export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CompanyProfile {
  logo: string; // base64
  name: string;
  cnpj: string;
  address: string;
  phone: string;
}

export interface Attachment {
  id: string;
  data: string; // base64
  mimeType: string;
  name: string;
}

export interface Quote {
  id: string;
  quoteNumber: number;
  clientName: string;
  clientPhone: string;
  serviceDate: string;
  description: string;
  items: LineItem[];
  totalPrice: number;
  paymentMethods: string;
  installments?: number; 
  attachments: Attachment[]; // Substituído photos por anexos estruturados
  createdAt: string;
  status: 'pending' | 'sent' | 'accepted' | 'declined';
  photos: string[]; // Mantido para compatibilidade temporária durante a transição se necessário, mas usaremos attachments
}

export type QuoteFormData = Omit<Quote, 'id' | 'createdAt' | 'totalPrice' | 'quoteNumber'>;
