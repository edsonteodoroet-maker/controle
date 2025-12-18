
import React from 'react';
import { X, TrendingUp, Calendar } from 'lucide-react';
import { Quote } from '../types';

interface QuotesChartProps {
  quotes: Quote[];
  onClose: () => void;
}

const QuotesChart: React.FC<QuotesChartProps> = ({ quotes, onClose }) => {
  // Gerar os últimos 6 meses
  const getLastMonths = () => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        name: d.toLocaleString('pt-BR', { month: 'short' }).replace('.', ''),
        month: d.getMonth(),
        year: d.getFullYear(),
        count: 0
      });
    }
    return months;
  };

  const chartData = getLastMonths();

  // Contabilizar orçamentos por mês
  quotes.forEach(quote => {
    const date = new Date(quote.createdAt);
    const monthIndex = chartData.findIndex(d => d.month === date.getMonth() && d.year === date.getFullYear());
    if (monthIndex !== -1) {
      chartData[monthIndex].count++;
    }
  });

  const maxCount = Math.max(...chartData.map(d => d.count), 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <TrendingUp size={20} />
            </div>
            <div>
              <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Desempenho</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Últimos 6 meses</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={24} />
          </button>
        </div>

        <div className="p-8">
          <div className="flex items-end justify-between h-48 gap-2">
            {chartData.map((data, index) => {
              const heightPercentage = (data.count / maxCount) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="relative w-full flex justify-center items-end h-full">
                    {/* Tooltip com o número */}
                    <div className="absolute -top-8 bg-slate-800 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {data.count}
                    </div>
                    {/* Barra do Gráfico */}
                    <div 
                      className="w-full max-w-[32px] bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-1000 ease-out"
                      style={{ height: `${Math.max(heightPercentage, 5)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                    {data.name}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
              <span className="block text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Geral</span>
              <span className="text-2xl font-black text-blue-700">{quotes.length}</span>
              <span className="text-[9px] block font-bold text-blue-500 mt-1 italic">Orçamentos emitidos</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Média Mensal</span>
              <span className="text-2xl font-black text-slate-700">
                {(quotes.length / 6).toFixed(1)}
              </span>
              <span className="text-[9px] block font-bold text-slate-400 mt-1 italic">Por período</span>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-5 bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-800 transition-colors"
        >
          Fechar Relatório
        </button>
      </div>
    </div>
  );
};

export default QuotesChart;
