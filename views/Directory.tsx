
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode, UserRole } from '../App';

interface Contact {
  id: string;
  name: string;
  nit: string;
  status: 'Activo' | 'Deuda' | 'Bloqueado';
  phone: string;
  email?: string;
  assignedStaffId?: string;
}

const Directory: React.FC<{ role: UserRole, viewMode?: ViewMode, onLogout?: () => void }> = ({ role, viewMode, onLogout }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>(() => JSON.parse(localStorage.getItem('anpac_contacts') || '[]'));
  const staff = JSON.parse(localStorage.getItem('anpac_staff') || '[]');
  const currentUserId = localStorage.getItem('anpac_user_id');

  const [newContact, setNewContact] = useState({ 
    name: '', 
    nit: '', 
    status: 'Activo' as const, 
    phone: '', 
    email: '', 
    assignedStaffId: role === 'vendedor' ? currentUserId || '' : '' 
  });

  useEffect(() => {
    localStorage.setItem('anpac_contacts', JSON.stringify(contacts));
  }, [contacts]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newContact.name) return;
    
    setContacts([{ ...newContact, id: Date.now().toString() }, ...contacts]);
    setShowAdd(false);
    setNewContact({ 
      name: '', 
      nit: '', 
      status: 'Activo', 
      phone: '', 
      email: '', 
      assignedStaffId: role === 'vendedor' ? currentUserId || '' : '' 
    });
  };

  const getStaffName = (id?: string) => {
    if (!id) return 'Sin asignar';
    return staff.find((s: any) => s.id === id)?.name || 'Admin Master';
  };

  const filteredContacts = role === 'admin' 
    ? contacts 
    : contacts.filter(c => c.assignedStaffId === currentUserId);

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title={role === 'admin' ? "Directorio Maestro" : "Mi Cartera de Clientes"} subtitle="Gestión de Cuentas" showBack>
      <div className="space-y-8 pb-20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="space-y-1 text-center md:text-left">
             <h3 className="text-white font-black text-xs uppercase tracking-[0.4em]">Base de Datos de Clientes</h3>
             <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{role === 'admin' ? 'Supervisión Global de Cuentas' : 'Contactos Asignados a su Gestión'}</p>
           </div>
           <button 
            onClick={() => setShowAdd(!showAdd)} 
            className={`px-8 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-3 shadow-xl ${
              showAdd ? 'bg-white/5 border border-white/10 text-white' : 'bg-primary text-white shadow-primary/20 hover:bg-primary-dark'
            }`}
           >
             {showAdd ? 'CANCELAR REGISTRO' : 'REGISTRAR CLIENTE'} <Icon name={showAdd ? 'close' : 'person_add'} />
           </button>
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} className="glass-panel p-8 rounded-[2rem] border-primary/20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in slide-in-from-top-6 duration-300">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Nombre o Empresa</label>
              <input required placeholder="Razon Social" className="w-full h-12 bg-black/40 rounded-xl px-4 text-xs text-white border-white/5" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">NIT / CI</label>
              <input placeholder="Sin NIT" className="w-full h-12 bg-black/40 rounded-xl px-4 text-xs font-mono text-white" value={newContact.nit} onChange={e => setNewContact({...newContact, nit: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Teléfono de Contacto</label>
              <input placeholder="Ej: 71234567" className="w-full h-12 bg-black/40 rounded-xl px-4 text-xs text-white" value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Correo Electrónico</label>
              <input type="email" placeholder="opcional@correo.com" className="w-full h-12 bg-black/40 rounded-xl px-4 text-xs text-white" value={newContact.email} onChange={e => setNewContact({...newContact, email: e.target.value})} />
            </div>
            {role === 'admin' && (
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Asignar a Staff</label>
                <select className="w-full h-12 bg-black/40 rounded-xl px-4 text-xs text-white border-white/5" value={newContact.assignedStaffId} onChange={e => setNewContact({...newContact, assignedStaffId: e.target.value})}>
                  <option value="">-- Sin asignar (Admin) --</option>
                  {staff.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <div className="flex items-end">
              <button className="w-full h-12 bg-primary text-white rounded-xl font-black text-[10px] uppercase shadow-lg hover:bg-primary-dark transition-all">FINALIZAR REGISTRO</button>
            </div>
          </form>
        )}

        {filteredContacts.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center text-center opacity-30">
             <div className="size-20 bg-white/5 rounded-full flex items-center justify-center mb-4 border border-white/5">
                <Icon name="search_off" style={{fontSize: '32px'}} />
             </div>
             <p className="text-[11px] font-black uppercase tracking-[0.3em]">No se encontraron clientes registrados en su cartera</p>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredContacts.map(c => (
              <div key={c.id} className="group glass-panel p-8 rounded-[2rem] border-white/5 space-y-6 hover:border-primary/40 transition-all duration-300 relative">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="size-14 rounded-2xl bg-surface-dark border border-white/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all"><Icon name="account_circle" style={{fontSize: '32px'}} /></div>
                      <div className="space-y-1">
                        <h4 className="text-white font-black uppercase tracking-tight text-base leading-none group-hover:text-primary transition-colors">{c.name}</h4>
                        <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                          <Icon name="verified" style={{fontSize: '12px'}} className="text-primary" /> {getStaffName(c.assignedStaffId)}
                        </p>
                      </div>
                    </div>
                    {role === 'admin' && (
                      <button 
                        onClick={() => setContacts(contacts.filter(item => item.id !== c.id))} 
                        className="size-10 flex items-center justify-center rounded-xl text-slate-700 hover:text-accent-red transition-all"
                      >
                        <Icon name="delete" />
                      </button>
                    )}
                  </div>

                  <div className="pt-6 border-t border-white/5 space-y-4">
                    <div className="flex justify-between items-center">
                       <div>
                          <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest">NIT / DOCUMENTO</p>
                          <p className="text-xs font-mono font-bold text-white uppercase tracking-wider">{c.nit || 'NO REGISTRA'}</p>
                       </div>
                    </div>
                    <div className="flex gap-2">
                      <a href={`https://wa.me/${c.phone}`} target="_blank" className="flex-1 text-accent-green flex items-center justify-center gap-2 text-[9px] font-black uppercase bg-accent-green/10 px-4 py-3 rounded-xl border border-accent-green/20 hover:bg-accent-green hover:text-white transition-all shadow-xl">
                        <Icon name="chat" style={{fontSize: '16px'}} /> CONTACTAR
                      </a>
                    </div>
                  </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Directory;
