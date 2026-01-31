
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { UserRole } from '../App';
import { supabase } from '../lib/supabase';

interface LoginProps {
  onLogin: (role: UserRole, userId?: string) => void;
  config: any;
}

const Login: React.FC<LoginProps> = ({ onLogin, config }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Obtener el rol desde el perfil
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      onLogin(profile.role as UserRole, data.user.id);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background-dark relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <img src={config.bgImage} className="w-full h-full object-cover grayscale" />
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-background-dark" />
      </div>

      <div className="w-full max-w-md z-10 space-y-8 animate-fade-in">
        <div className="text-center space-y-4">
           <div className="inline-block p-4 bg-surface-dark rounded-2xl border border-white/10 shadow-2xl">
              <Icon name="engineering" className="text-primary text-5xl" />
           </div>
           <h1 className="text-4xl font-display font-black tracking-tighter uppercase">ANPAC <span className="text-primary">ERP</span></h1>
           <p className="text-slate-500 text-sm font-bold uppercase tracking-[0.3em]">Acceso a la Nube</p>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6">
          {error && (
            <div className="bg-accent-red/10 border border-accent-red/20 p-4 rounded-xl flex items-center gap-3">
               <Icon name="error" className="text-accent-red" />
               <p className="text-accent-red text-[10px] font-bold uppercase">{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Email Corporativo</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-14 bg-black/40 border-white/5 rounded-xl px-4 text-white focus:ring-1 focus:ring-primary transition-all font-mono text-sm"
                placeholder="usuario@anpac.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Contraseña</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 bg-black/40 border-white/5 rounded-xl px-4 text-white focus:ring-1 focus:ring-primary transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
            <button 
              disabled={loading}
              className="w-full h-14 bg-primary hover:bg-primary-dark text-white font-black rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 tracking-widest uppercase text-xs disabled:opacity-50"
            >
              {loading ? 'CONECTANDO...' : 'ENTRAR AL SISTEMA'} <Icon name="login" />
            </button>
          </form>
          
          <button onClick={() => navigate('/')} className="w-full text-slate-500 text-[9px] font-black hover:text-white transition-colors uppercase tracking-[0.3em]">
            REGRESAR AL PORTAL PÚBLICO
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
