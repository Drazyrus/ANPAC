
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode } from '../App';

interface CashClosure {
  id: string;
  date: string;
  initial: number;
  totalVentas: number;
  totalFinal: number;
  difference: number;
  user: string;
}

// Added onLogout to props interface to match App.tsx usage
const CashControl: React.FC<{ viewMode?: ViewMode, onLogout?: () => void }> = ({ viewMode, onLogout }) => {
  const [closures, setClosures] = useState<CashClosure[]>(() => {
    const saved = localStorage.getItem('anpac_closures');
    return saved ? JSON.parse(saved) : [];
  });

  const [initialBalance, setInitialBalance] = useState(0);
  const [realSystemSales, setRealSystemSales] = useState(0);

  useEffect(() => {
    const logs = JSON.parse(localStorage.getItem('anpac_fin_logs') || '[]');
    // Solo ingresos para simplificar el total de ventas del día actual (simulado)
    const incomeToday = logs
      .filter((l: any) => l.type === 'income')
      .reduce((acc: number, curr: any) => acc + parseFloat(curr.amount), 0);
    setRealSystemSales(incomeToday);
  }, []);

  useEffect(() => {
    localStorage.setItem('anpac_closures', JSON.stringify(closures));
  }, [closures]);

  const handleClosure = () => {
    const closure: CashClosure = {
      id: Date.now().toString(),
      date: new Date().toLocaleString(),
      initial: initialBalance,
      totalVentas: realSystemSales,
      totalFinal: initialBalance + realSystemSales,
      difference: 0,
      user: 'Admin Staff'
    };
    setClosures([closure, ...closures]);
    // Resetear ingresos tras el cierre (en un sistema real esto movería los logs a un estado archivado)
    alert('Cierre de caja ejecutado con éxito. Balance cuadrado.');
  };

  return (
    // Passed onLogout to Layout
    <Layout viewMode={viewMode} onLogout={onLogout} title="Control Maestro de Caja" subtitle="Arqueo y Cierres Diarios" showBack>
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        
        <section className="glass-panel p-8 rounded-3xl border-white/10 space-y-6 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
             <Icon name="point_of_sale" style={{fontSize: '120px'}} />
           </div>
           
           <div className="flex justify-between items-center z-10 relative">
              <h3 className="text-white font-black text-xs uppercase tracking-[0.3em]">Estado de Caja Actual</h3>
              <div className="flex items-center gap-2 bg-accent-green/10 border border-accent-green/20 px-3 py-1.5 rounded-full">
                <Icon name="verified_user" className="text-accent-green text-sm" />
                <span className="text-accent-green text-[10px] font-black uppercase tracking-widest">Caja Lista</span>
              </div>
           </div>

           <div className={`grid gap-4 z-10 relative ${viewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
              <div className="bg-black/20 p-6 rounded-2xl border border-white/5 space-y-1">
                 <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Fondo Inicial</p>
                 <div className="flex items-baseline gap-1">
                   <span className="text-xs font-bold text-slate-500">BS.</span>
                   <input 
                    type="number" 
                    className="bg-transparent border-none p-0 text-2xl font-black font-mono text-white focus:ring-0 w-full"
                    value={initialBalance}
                    onChange={e => setInitialBalance(parseFloat(e.target.value) || 0)}
                   />
                 </div>
              </div>
              <div className="bg-primary/10 p-6 rounded-2xl border border-primary/20 space-y-1">
                 <p className="text-primary text-[9px] font-black uppercase tracking-widest">Ingresos Registrados</p>
                 <p className="text-2xl font-black font-mono text-white">BS. {realSystemSales.toFixed(2)}</p>
              </div>
              <div className="bg-black/20 p-6 rounded-2xl border border-white/5 space-y-1">
                 <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Total en Caja</p>
                 <p className="text-2xl font-black font-mono text-white">BS. {(initialBalance + realSystemSales).toFixed(2)}</p>
              </div>
           </div>

           <button 
            onClick={handleClosure}
            className="w-full h-16 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl shadow-xl transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-[11px] flex items-center justify-center gap-3 z-10 relative"
           >
             GENERAR CIERRE Y ARQUEO <Icon name="point_of_sale" />
           </button>
        </section>

        <section className="space-y-4">
          <h4 className="text-white font-black text-xs uppercase tracking-widest ml-2">Historial de Cierres</h4>
          {closures.length === 0 ? (
            <div className="py-12 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-slate-700">
               <Icon name="history" style={{fontSize: '40px'}} />
               <p className="text-[10px] font-black uppercase tracking-widest mt-2">No hay registros previos</p>
            </div>
          ) : (
            <div className="space-y-3">
              {closures.map(c => (
                <div key={c.id} className="glass-panel p-4 rounded-xl border-white/5 flex items-center justify-between hover:border-primary/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="size-10 bg-surface-dark rounded-lg flex items-center justify-center text-slate-500 border border-white/5"><Icon name="calendar_today" /></div>
                    <div>
                      <p className="text-white font-bold text-xs">{c.date}</p>
                      <p className="text-[9px] text-slate-500 font-black uppercase">Responsable: {c.user}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-black font-mono text-sm">BS. {c.totalFinal.toFixed(2)}</p>
                    <span className="text-accent-green text-[8px] font-black uppercase">Cuadrado</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
};

export default CashControl;
