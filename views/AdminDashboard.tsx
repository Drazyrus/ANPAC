
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode, UserRole } from '../App';
import { supabase } from '../lib/supabase';

const AdminDashboard: React.FC<{ viewMode?: ViewMode, onLogout?: () => void, role: UserRole }> = ({ viewMode, onLogout, role }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({ products: 0, totalSales: 0 });

  // 1. CARGA INICIAL Y SUBSCRIPCIÓN REALTIME
  useEffect(() => {
    const fetchOrders = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setOrders(data);
    };

    fetchOrders();

    // ESCUCHAR CAMBIOS EN TIEMPO REAL
    const channel = supabase
      .channel('realtime_orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        setOrders(prev => [payload.new, ...prev]);
        // Podrías añadir un sonido de notificación aquí
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus, progress: newStatus === 'Aprobado' ? 50 : 10 })
      .eq('id', id);
    
    if (!error) {
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    }
  };

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title="Centro de Comando Nube" subtitle="Operaciones Real-time">
      <div className="space-y-10 pb-32">
        <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Panel de Gestión</h1>
        
        <div className="glass-panel p-10 rounded-[3rem] border-white/5 shadow-2xl">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[12px] font-black text-primary uppercase tracking-[0.4em]">Cola de Pedidos Entrantes</h3>
            <div className="flex items-center gap-2">
               <span className="size-2 bg-accent-green rounded-full animate-ping"></span>
               <span className="text-[10px] text-accent-green font-black">CANAL EN VIVO</span>
            </div>
          </div>

          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="bg-black/40 p-6 rounded-3xl border border-white/5 flex justify-between items-center hover:bg-white/5 transition-all">
                <div className="space-y-1">
                  <p className="text-white font-bold uppercase">{o.customer_details?.company || 'Cliente Final'}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{o.id} • BS. {o.total.toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  {o.status === 'Esperando Aprobación' && (
                    <>
                      <button onClick={() => updateStatus(o.id, 'Rechazado')} className="p-3 text-accent-red hover:bg-accent-red/10 rounded-xl transition-all"><Icon name="close" /></button>
                      <button onClick={() => updateStatus(o.id, 'Aprobado')} className="px-6 py-3 bg-primary text-white text-[10px] font-black rounded-xl uppercase">APROBAR</button>
                    </>
                  )}
                  <span className="px-4 py-2 bg-white/5 text-slate-400 text-[9px] font-black rounded-xl border border-white/10">{o.status}</span>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-center py-20 text-slate-600 text-[10px] font-black uppercase">Sin actividad reciente</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
