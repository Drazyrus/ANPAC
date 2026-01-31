
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode } from '../App';

const Settings: React.FC<{ onLogout: () => void, viewMode?: ViewMode, config: any, setConfig: (c: any) => void }> = ({ onLogout, viewMode, config, setConfig }) => {
  const [activeTab, setActiveTab] = useState<'branding' | 'finance' | 'staff'>('branding');
  const [newBank, setNewBank] = useState({ bank: '', number: '', owner: '' });
  const [staffList, setStaffList] = useState(() => JSON.parse(localStorage.getItem('anpac_staff') || '[]'));
  const [newStaff, setNewStaff] = useState({ name: '', email: '', password: '', profitPercent: 0 });

  useEffect(() => { localStorage.setItem('anpac_staff', JSON.stringify(staffList)); }, [staffList]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setConfig({ ...config, [key]: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const addBankAccount = () => {
    if(newBank.bank && newBank.number) {
      const updatedAccounts = [...(config.bankAccounts || []), { ...newBank, id: Date.now().toString() }];
      setConfig({ ...config, bankAccounts: updatedAccounts });
      setNewBank({ bank: '', number: '', owner: '' });
    }
  };

  const addStaff = () => {
    if(newStaff.name && newStaff.password) {
      setStaffList([...staffList, { ...newStaff, id: Date.now().toString() }]);
      setNewStaff({ name: '', email: '', password: '', profitPercent: 0 });
    }
  };

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title="Configuración ERP" subtitle="Control Maestro">
      <div className="max-w-5xl mx-auto space-y-10 pb-32">
        <div className="flex bg-surface-dark p-2 rounded-2xl border border-white/5 overflow-x-auto hide-scrollbar shadow-2xl">
          {['branding', 'finance', 'staff'].map((t) => (
            <button key={t} onClick={() => setActiveTab(t as any)} className={`flex-1 px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === t ? 'bg-primary text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}>
              {t === 'branding' ? 'Identidad' : t === 'finance' ? 'Finanzas / Pagos' : 'Equipo Interno'}
            </button>
          ))}
        </div>

        {activeTab === 'branding' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-500">
            <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-6">
              <h4 className="text-white font-black uppercase text-xs tracking-widest border-b border-white/5 pb-4">Identidad Industrial</h4>
              <div className="h-52 bg-black/40 rounded-3xl flex items-center justify-center border-2 border-dashed border-white/10 overflow-hidden relative group">
                {config.logo ? <img src={config.logo} className="h-full object-contain p-8" alt="Logo" /> : <Icon name="image" className="text-6xl text-slate-800" />}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleImageUpload(e, 'logo')} />
              </div>
              <p className="text-[9px] text-slate-500 uppercase text-center font-black tracking-widest">Logo Principal Corporativo</p>
            </div>
            <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-6">
              <h4 className="text-white font-black uppercase text-xs tracking-widest border-b border-white/5 pb-4">Seguridad Maestra</h4>
              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-primary uppercase ml-1 tracking-widest">Clave Administrador Global</label>
                    <input type="text" className="w-full h-14 bg-black/40 rounded-2xl px-6 text-white text-2xl font-mono text-center border-white/10 focus:ring-1 focus:ring-primary" value={config.adminPassword} onChange={e => setConfig({...config, adminPassword: e.target.value})} />
                 </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'finance' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-6">
                <div className="flex items-center gap-3">
                  <Icon name="qr_code_2" className="text-primary" />
                  <h4 className="text-white font-black uppercase text-xs tracking-widest">QR Institucional de Recaudación</h4>
                </div>
                <div className="h-64 bg-black/40 rounded-3xl flex items-center justify-center border-2 border-dashed border-white/10 overflow-hidden relative group">
                  {config.qrCode ? <img src={config.qrCode} className="h-full object-contain p-4 bg-white" alt="QR" /> : <Icon name="qr_code_scanner" className="text-7xl text-slate-800" />}
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleImageUpload(e, 'qrCode')} />
                </div>
                <button className="w-full py-4 bg-accent-green/20 text-accent-green font-black text-[10px] uppercase rounded-xl border border-accent-green/20 tracking-[0.2em] shadow-xl">ACTUALIZAR QR DE PAGO</button>
              </div>
              <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-4">
                <div className="flex items-center gap-3">
                  <Icon name="account_balance" className="text-primary" />
                  <h4 className="text-white font-black uppercase text-xs tracking-widest">Habilitar Cuenta Bancaria</h4>
                </div>
                <input placeholder="NOMBRE DEL BANCO" className="w-full h-12 bg-black/40 rounded-xl px-5 text-xs text-white border-white/10" value={newBank.bank} onChange={e => setNewBank({...newBank, bank: e.target.value})} />
                <input placeholder="NÚMERO DE CUENTA" className="w-full h-12 bg-black/40 rounded-xl px-5 text-xs font-mono text-white border-white/10" value={newBank.number} onChange={e => setNewBank({...newBank, number: e.target.value})} />
                <input placeholder="TITULAR DE CUENTA" className="w-full h-12 bg-black/40 rounded-xl px-5 text-xs text-white border-white/10" value={newBank.owner} onChange={e => setNewBank({...newBank, owner: e.target.value})} />
                <button onClick={addBankAccount} className="w-full h-14 bg-primary text-white font-black text-[10px] uppercase rounded-xl shadow-2xl mt-4 tracking-widest hover:bg-primary-dark transition-all">REGISTRAR CUENTA</button>
              </div>
            </div>
            <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-6">
               <h4 className="text-white font-black uppercase text-xs tracking-widest">Cuentas Disponibles en Sistema</h4>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                 {config.bankAccounts?.map((b: any) => (
                   <div key={b.id} className="flex justify-between items-center p-5 bg-black/30 rounded-2xl border border-white/5 group hover:border-primary/40 transition-all">
                      <div>
                        <p className="text-xs font-black text-white uppercase tracking-tight leading-none">{b.bank}</p>
                        <p className="text-[11px] text-slate-500 font-mono mt-2">{b.number}</p>
                        <p className="text-[9px] text-slate-700 font-black uppercase mt-1">{b.owner}</p>
                      </div>
                      <button onClick={() => setConfig({...config, bankAccounts: config.bankAccounts.filter((a:any) => a.id !== b.id)})} className="text-accent-red hover:bg-accent-red/10 size-10 flex items-center justify-center rounded-xl transition-all"><Icon name="delete" style={{fontSize:'20px'}}/></button>
                   </div>
                 ))}
                 {(!config.bankAccounts || config.bankAccounts.length === 0) && <p className="col-span-full text-center py-12 text-[10px] text-slate-700 uppercase font-black tracking-widest opacity-30">Sin cuentas configuradas para cobros</p>}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-6">
                <h4 className="text-white font-black uppercase text-xs tracking-widest">Registro de Nuevo Staff Comercial</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                   <input placeholder="Nombre Completo" className="w-full h-12 bg-black/40 rounded-2xl px-5 text-xs text-white border-white/10" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
                   <input placeholder="Email Acceso" className="w-full h-12 bg-black/40 rounded-2xl px-5 text-xs text-white border-white/10" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} />
                   <input type="password" placeholder="Contraseña Inicial" className="w-full h-12 bg-black/40 rounded-2xl px-5 text-xs text-white border-white/10" value={newStaff.password} onChange={e => setNewStaff({...newStaff, password: e.target.value})} />
                   <div className="flex items-center gap-4">
                      <input type="number" placeholder="% Comisión" className="flex-1 h-12 bg-black/40 rounded-2xl px-5 text-xs text-white border-white/10" value={newStaff.profitPercent} onChange={e => setNewStaff({...newStaff, profitPercent: parseFloat(e.target.value) || 0})} />
                      <button onClick={addStaff} className="h-12 px-8 bg-primary text-white rounded-2xl font-black text-[10px] uppercase shadow-xl tracking-widest">CREAR CUENTA</button>
                   </div>
                </div>
             </div>
             <div className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-6">
                <h4 className="text-white font-black uppercase text-xs tracking-widest">Personal Registrado</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {staffList.map((s: any) => (
                     <div key={s.id} className="flex justify-between items-center p-5 bg-black/30 rounded-3xl border border-white/5">
                        <div className="flex items-center gap-5">
                           <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-sm border border-primary/20">{s.name[0]}</div>
                           <div>
                              <p className="text-sm font-black text-white uppercase tracking-tight">{s.name}</p>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{s.email} • {s.profitPercent}% COMISIÓN</p>
                           </div>
                        </div>
                        <button onClick={() => setStaffList(staffList.filter((item:any) => item.id !== s.id))} className="text-accent-red p-3 hover:bg-accent-red/10 rounded-2xl transition-all"><Icon name="person_remove" /></button>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Settings;
