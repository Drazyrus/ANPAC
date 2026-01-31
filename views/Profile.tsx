
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode, UserRole } from '../App';

interface ProfileProps {
  role: UserRole;
  config: any;
  setConfig: (c: any) => void;
  onLogout: () => void;
  viewMode?: ViewMode;
}

const Profile: React.FC<ProfileProps> = ({ role, config, setConfig, onLogout, viewMode }) => {
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const currentUserId = localStorage.getItem('anpac_user_id');

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg({ text: '', type: '' });

    if (passwords.new !== passwords.confirm) {
      setMsg({ text: 'Las nuevas contraseñas no coinciden', type: 'error' });
      return;
    }

    if (role === 'admin') {
      // Cambio de clave maestra para el admin
      if (passwords.current !== config.adminPassword) {
        setMsg({ text: 'La contraseña maestra actual es incorrecta', type: 'error' });
        return;
      }
      setConfig({ ...config, adminPassword: passwords.new });
    } else {
      // Cambio de clave personal para el vendedor
      const staffList = JSON.parse(localStorage.getItem('anpac_staff') || '[]');
      const userIdx = staffList.findIndex((s: any) => s.id === currentUserId);
      
      if (userIdx === -1) {
        setMsg({ text: 'Error de identificación de usuario', type: 'error' });
        return;
      }

      if (staffList[userIdx].password !== passwords.current) {
        setMsg({ text: 'Su contraseña actual es incorrecta', type: 'error' });
        return;
      }
      
      staffList[userIdx].password = passwords.new;
      localStorage.setItem('anpac_staff', JSON.stringify(staffList));
    }

    setMsg({ text: 'Contraseña actualizada con éxito. La sesión se cerrará por seguridad.', type: 'success' });
    setTimeout(() => {
        onLogout();
        navigate('/login');
    }, 2500);
  };

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title="Mi Perfil y Seguridad" subtitle="Gestión de Credenciales">
      <div className="max-w-xl mx-auto space-y-8 pb-20">
        <div className="glass-panel p-10 rounded-[3rem] border-white/10 space-y-8 shadow-2xl">
           <div className="flex flex-col items-center text-center space-y-4">
              <div className="size-24 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center text-primary shadow-2xl">
                 <Icon name="security" style={{fontSize: '48px'}} />
              </div>
              <div>
                 <h2 className="text-2xl font-black text-white uppercase tracking-tight">{role === 'admin' ? 'Administrador Maestro' : 'Vendedor Staff'}</h2>
                 <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Módulo de Protección de Cuenta</p>
              </div>
           </div>

           {msg.text && (
             <div className={`p-4 rounded-xl border text-xs font-bold uppercase flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
                msg.type === 'error' ? 'bg-accent-red/10 border-accent-red/20 text-accent-red' : 'bg-accent-green/10 border-accent-green/20 text-accent-green'
             }`}>
                <Icon name={msg.type === 'error' ? 'lock_open' : 'verified_user'} />
                {msg.text}
             </div>
           )}

           <form onSubmit={handleUpdatePassword} className="space-y-6">
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Contraseña Actual</label>
                 <input 
                  type="password" 
                  required
                  className="w-full h-14 bg-black/40 border-white/10 rounded-2xl px-5 text-white focus:ring-1 focus:ring-primary font-mono"
                  value={passwords.current}
                  onChange={e => setPasswords({...passwords, current: e.target.value})}
                 />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-primary uppercase ml-1">Nueva Contraseña</label>
                   <input 
                    type="password" 
                    required
                    className="w-full h-14 bg-black/40 border-primary/20 rounded-2xl px-5 text-white focus:ring-1 focus:ring-primary font-mono"
                    value={passwords.new}
                    onChange={e => setPasswords({...passwords, new: e.target.value})}
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Repetir Nueva</label>
                   <input 
                    type="password" 
                    required
                    className="w-full h-14 bg-black/40 border-white/10 rounded-2xl px-5 text-white focus:ring-1 focus:ring-primary font-mono"
                    value={passwords.confirm}
                    onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                   />
                </div>
              </div>
              <button className="w-full h-16 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl shadow-xl shadow-primary/20 uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 transition-all active:scale-95">
                 ACTUALIZAR CREDENCIALES <Icon name="update" />
              </button>
           </form>
        </div>
        
        <div className="bg-accent-red/5 border border-accent-red/10 p-6 rounded-2xl flex items-center justify-between">
           <div className="space-y-1">
             <p className="text-accent-red text-[10px] font-black uppercase tracking-widest">Desconexión</p>
             <p className="text-slate-500 text-[9px] font-bold uppercase">Cerrar sesión de forma inmediata</p>
           </div>
           <button onClick={onLogout} className="bg-accent-red text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 shadow-xl transition-all">SALIR DEL ERP</button>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
