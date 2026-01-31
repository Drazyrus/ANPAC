
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode } from '../App';

// Added onLogout to props interface to match App.tsx usage
const FinancialLog: React.FC<{ viewMode?: ViewMode, onLogout?: () => void }> = ({ viewMode, onLogout }) => {
  const navigate = useNavigate();
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');

  const handleSave = () => {
    if (!amount) return;
    const logs = JSON.parse(localStorage.getItem('anpac_fin_logs') || '[]');
    const newEntry = { type, amount, desc, date: new Date().toISOString() };
    localStorage.setItem('anpac_fin_logs', JSON.stringify([newEntry, ...logs]));
    navigate('/financials');
  };

  return (
    // Passed onLogout to Layout
    <Layout viewMode={viewMode} onLogout={onLogout} title="Nuevo Registro" subtitle="Finance Log Maestro">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="glass-panel rounded-3xl p-8 space-y-8 border-white/10 shadow-2xl">
          <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5">
            <button onClick={() => setType('expense')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${type === 'expense' ? 'bg-primary text-white shadow-lg' : 'text-slate-500'}`}>Egreso</button>
            <button onClick={() => setType('income')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${type === 'income' ? 'bg-primary text-white shadow-lg' : 'text-slate-500'}`}>Ingreso</button>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Monto (BS.)</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full h-16 bg-black/20 border-white/5 rounded-2xl text-4xl font-display font-black text-center text-white focus:ring-primary" placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Concepto / Glosa</label>
              <input type="text" value={desc} onChange={e => setDesc(e.target.value)} className="w-full h-14 bg-black/20 border-white/5 rounded-xl px-4 text-white focus:ring-primary" placeholder="Ej. Pago Proveedor Cummins" />
            </div>
          </div>
          <button onClick={handleSave} className="w-full h-16 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl shadow-xl transition-all active:scale-95 uppercase tracking-widest flex items-center justify-center gap-3">
            REGISTRAR MOVIMIENTO <Icon name="save" />
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default FinancialLog;
