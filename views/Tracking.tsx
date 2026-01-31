
import React, { useState } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode } from '../App';

// Define explicit interface for Tracking props to include isStaff
interface TrackingProps {
  isStaff?: boolean;
  viewMode?: ViewMode;
  onLogout?: () => void;
  config: any;
}

const Tracking: React.FC<TrackingProps> = ({ isStaff = false, viewMode, onLogout, config }) => {
  const [search, setSearch] = useState('');
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = () => {
    if(!search) return;
    setLoading(true);
    setTimeout(() => {
      const orders = JSON.parse(localStorage.getItem('anpac_orders') || '[]');
      const found = orders.find((o: any) => o.id === search.toUpperCase());
      setActiveOrder(found || 'null');
      setLoading(false);
    }, 850);
  };

  const isApproved = activeOrder?.status === 'Aprobado' || activeOrder?.status === 'En Camino' || activeOrder?.status === 'Entregado';

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title="Rastreo de Pedidos" subtitle="Trazabilidad Industrial">
      <div className="max-w-4xl mx-auto space-y-12 pb-32">
        <section className="text-center space-y-10 animate-in fade-in">
           <div className="space-y-4">
             <h2 className="text-5xl font-black text-white uppercase tracking-tighter leading-none">Monitoreo de Carga</h2>
             <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.5em] opacity-60">SISTEMA INTEGRAL DE TRAZABILIDAD ANPAC</p>
           </div>
           <div className="flex max-w-xl mx-auto gap-4">
             <input value={search} onChange={e => setSearch(e.target.value)} placeholder="EJ: ANP-XG54" className="flex-1 h-18 bg-surface-dark border border-white/10 rounded-2xl px-8 text-white font-mono font-black text-2xl placeholder:text-slate-800 focus:ring-2 focus:ring-primary shadow-inner uppercase" />
             <button onClick={handleSearch} className="h-18 px-10 bg-primary text-white font-black rounded-2xl shadow-xl hover:bg-primary-dark transition-all text-[11px] tracking-widest">
                {loading ? <div className="size-8 border-4 border-white/30 border-t-white rounded-full animate-spin" /> : 'LOCALIZAR'}
             </button>
           </div>
        </section>

        {activeOrder === 'null' && (
          <div className="text-center py-24 animate-in zoom-in">
             <Icon name="search_off" className="text-accent-red text-8xl opacity-20 mb-6" />
             <p className="text-accent-red font-black text-[14px] uppercase tracking-widest">El código no coincide con ningún registro activo</p>
          </div>
        )}

        {activeOrder && activeOrder !== 'null' && (
          <div className="glass-panel p-12 rounded-[4rem] border-white/10 space-y-12 animate-in slide-in-from-bottom-12 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12"><Icon name="local_shipping" style={{fontSize: '200px'}} /></div>
             
             <div className="flex flex-col md:flex-row justify-between items-center gap-10 relative z-10">
                <div className="space-y-2 text-center md:text-left">
                  <p className="text-primary text-[11px] font-black uppercase tracking-[0.4em]">Fase Operativa</p>
                  <h3 className="text-5xl font-black text-white uppercase tracking-tighter leading-none">{activeOrder.status}</h3>
                </div>
                <div className="p-8 bg-black/40 rounded-[2.5rem] border border-white/10 text-center shadow-inner">
                   <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">REF INTERNA</p>
                   <p className="text-3xl font-mono font-black text-white tracking-[0.2em]">{activeOrder.id}</p>
                </div>
             </div>
             
             <div className="space-y-6 relative z-10">
                <div className="flex justify-between text-[11px] font-black uppercase tracking-[0.3em] px-2">
                   <span className="text-primary">Estatus Logístico</span>
                   <span className="text-slate-500">{activeOrder.progress}% COMPLETADO</span>
                </div>
                <div className="h-5 bg-black/60 rounded-full overflow-hidden border border-white/10 p-1 shadow-inner">
                   <div className="h-full bg-primary rounded-full transition-all duration-1500" style={{ width: `${activeOrder.progress}%` }} />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
                <div className="bg-black/30 p-10 rounded-[3rem] border border-white/10 space-y-8 shadow-inner">
                   <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] border-b border-white/10 pb-5">Datos de Consignación</h4>
                   <div className="space-y-6">
                      <div><p className="text-[10px] text-primary uppercase font-black tracking-widest mb-1">Cliente</p><p className="text-xl font-bold text-white uppercase truncate">{activeOrder.customer.company}</p></div>
                      <div><p className="text-[10px] text-primary uppercase font-black tracking-widest mb-1">Total Liquidación</p><p className="text-3xl font-black text-white tracking-tighter">BS. {activeOrder.total.toLocaleString()}</p></div>
                   </div>
                </div>

                {isApproved ? (
                  <div className="bg-accent-green/5 p-10 rounded-[3rem] border border-accent-green/20 space-y-10 animate-in zoom-in shadow-[0_0_50px_rgba(11,218,87,0.05)]">
                     <div className="flex items-center gap-5">
                        <Icon name="verified_user" className="text-accent-green text-3xl" />
                        <h4 className="text-accent-green text-[13px] font-black uppercase tracking-[0.3em]">Instrucciones de Pago Liberadas</h4>
                     </div>
                     <p className="text-[13px] text-slate-300 leading-relaxed font-bold">Pedido validado. Proceda con el pago para habilitar el despacho inmediato:</p>
                     
                     <div className="space-y-4">
                        {config.bankAccounts?.map((acc: any) => (
                           <div key={acc.id} className="p-5 bg-black/50 rounded-3xl border border-white/10 group hover:border-accent-green/40 transition-all shadow-inner">
                              <p className="text-[11px] font-black text-white uppercase tracking-widest">{acc.bank}</p>
                              <p className="text-lg font-mono text-accent-green font-black mt-1 tracking-widest">{acc.number}</p>
                              <p className="text-[10px] text-slate-600 font-black uppercase mt-1">{acc.owner}</p>
                           </div>
                        ))}
                     </div>

                     {config.qrCode && (
                       <div className="text-center space-y-6 pt-10 border-t border-white/10">
                          <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">ESCANEADO DE PAGO CORPORATIVO</p>
                          <div className="relative inline-block p-4 bg-white rounded-3xl shadow-2xl overflow-hidden group">
                             <img src={config.qrCode} className="size-52 object-contain group-hover:scale-110 transition-transform duration-500" alt="QR" />
                          </div>
                       </div>
                     )}
                  </div>
                ) : (
                  <div className="bg-primary/5 p-12 rounded-[4rem] border border-primary/20 flex flex-col items-center justify-center text-center space-y-10">
                     <div className="size-32 bg-primary/10 rounded-full flex items-center justify-center text-primary border border-primary/20 animate-pulse">
                        <Icon name="lock" style={{fontSize: '56px'}} />
                     </div>
                     <div className="space-y-4">
                        <h4 className="text-primary text-[13px] font-black uppercase tracking-[0.3em]">Información Bloqueada</h4>
                        <p className="text-[12px] text-slate-500 leading-relaxed max-w-[280px] mx-auto font-black uppercase tracking-[0.2em]">Los datos de pago se habilitarán una vez que el administrador complete la revisión técnica.</p>
                     </div>
                     <div className="px-10 py-4 bg-white/5 rounded-full border border-white/10 text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">Fase: REVISIÓN DE SEGURIDAD</div>
                  </div>
                )}
             </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Tracking;
