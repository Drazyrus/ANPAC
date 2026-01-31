
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode } from '../App';

// Added onLogout to props interface to match App.tsx usage
const FinancialResults: React.FC<{ viewMode?: ViewMode, onLogout?: () => void }> = ({ viewMode, onLogout }) => {
  const [logs, setLogs] = useState<any[]>(() => JSON.parse(localStorage.getItem('anpac_fin_logs') || '[]'));
  const [totals, setTotals] = useState({ income: 0, expense: 0, net: 0 });

  useEffect(() => {
    const inc = logs.filter(l => l.type === 'income').reduce((acc, curr) => acc + parseFloat(curr.amount), 0);
    const exp = logs.filter(l => l.type === 'expense').reduce((acc, curr) => acc + parseFloat(curr.amount), 0);
    setTotals({ income: inc, expense: exp, net: inc - exp });
  }, [logs]);

  return (
    // Passed onLogout to Layout
    <Layout viewMode={viewMode} onLogout={onLogout} title="Resultados Financieros" subtitle="Control de Utilidades" showBack>
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/30 to-background-dark p-10 border border-primary/20 shadow-2xl">
          <div className="absolute right-0 top-0 p-12 opacity-5 rotate-12 pointer-events-none"><Icon name="account_balance_wallet" style={{fontSize: '180px'}} /></div>
          <div className="relative z-10 space-y-4">
            <span className="text-primary font-black text-[10px] uppercase tracking-[0.4em]">Utilidad Neta del Sistema</span>
            <p className="text-white text-6xl font-display font-black tracking-tighter uppercase leading-none">BS. {totals.net.toLocaleString()}</p>
            <div className="flex gap-6 pt-4 border-t border-white/5">
               <div><p className="text-slate-500 text-[9px] font-black uppercase">Ingresos Brutos</p><p className="text-xl font-bold text-accent-green">BS. {totals.income.toLocaleString()}</p></div>
               <div><p className="text-slate-500 text-[9px] font-black uppercase">Egresos Totales</p><p className="text-xl font-bold text-accent-red">BS. {totals.expense.toLocaleString()}</p></div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em]">Libro Diario de Movimientos</h3>
            <span className="text-slate-500 text-[10px] font-bold uppercase">{logs.length} Registros</span>
          </div>
          <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
            {logs.length === 0 ? (
              <div className="p-20 text-center opacity-20"><Icon name="history" style={{fontSize: '48px'}} /><p className="mt-2 font-black uppercase text-[10px]">Sin movimientos registrados</p></div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="p-5 flex items-center justify-between hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`size-10 rounded-xl flex items-center justify-center ${log.type === 'income' ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'}`}><Icon name={log.type === 'income' ? 'trending_up' : 'trending_down'} /></div>
                    <div>
                      <p className="text-white font-bold text-sm uppercase">{log.desc || 'Sin descripción'}</p>
                      <p className="text-slate-500 text-[9px] font-black uppercase">{new Date(log.date).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black font-mono text-sm ${log.type === 'income' ? 'text-accent-green' : 'text-accent-red'}`}>{log.type === 'income' ? '+' : '-'} BS. {parseFloat(log.amount).toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FinancialResults;
