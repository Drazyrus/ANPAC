
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicHome from './views/PublicHome';
import Login from './views/Login';
import AdminDashboard from './views/AdminDashboard';
import FinancialResults from './views/FinancialResults';
import FinancialLog from './views/FinancialLog';
import Directory from './views/Directory';
import CashControl from './views/CashControl';
import Catalog from './views/Catalog';
import Tracking from './views/Tracking';
import Settings from './views/Settings';
import Quotes from './views/Quotes';
import Profile from './views/Profile';
import Icon from './components/Icon';

export type ViewMode = 'auto' | 'mobile' | 'tablet' | 'desktop';
export type UserRole = 'admin' | 'vendedor' | null;

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole>(() => localStorage.getItem('anpac_role') as UserRole);
  const [viewMode, setViewMode] = useState<ViewMode>('auto');
  
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('anpac_config');
    return saved ? JSON.parse(saved) : {
      logo: '',
      bgImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2000&auto=format&fit=crop',
      qrCode: '',
      adminProfit: 10.0,
      adminPassword: '123',
      bankAccounts: [],
      categories: ['Químicos', 'Pinturas', 'Limpieza', 'Aislantes', 'Protección', 'Frenos', 'Soldadura', 'Alimenticio', 'Lubricantes', 'Seguridad', 'Grasas', 'Montaje', 'Transmisión'],
      homeTitle: 'MÁXIMA DISPONIBILIDAD',
      homeSubtitle: 'Gestión avanzada de repuestos y mantenimiento crítico para flotas industriales.',
      catalogTitle: 'Catálogo Industrial',
      catalogSubtitle: 'Repuestos de Alta Gama',
      trackingTitle: 'SISTEMA DE SEGUIMIENTO',
      trackingSubtitle: 'Consulta de estados críticos y trazabilidad'
    };
  });

  useEffect(() => {
    localStorage.setItem('anpac_config', JSON.stringify(config));
  }, [config]);

  const handleLogin = (role: UserRole, userId?: string) => {
    setUserRole(role);
    localStorage.setItem('anpac_role', role || '');
    if (userId) localStorage.setItem('anpac_user_id', userId);
  };

  const handleLogout = () => {
    setUserRole(null);
    localStorage.removeItem('anpac_role');
    localStorage.removeItem('anpac_user_id');
  };

  const getContainerClass = () => {
    switch(viewMode) {
      case 'mobile': return 'max-w-[375px] h-[812px] border-[8px] border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden my-8';
      case 'tablet': return 'max-w-[768px] h-[1024px] border-[8px] border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden my-8';
      case 'desktop': return 'w-full min-h-screen';
      default: return 'w-full min-h-screen';
    }
  };

  return (
    <HashRouter>
      <div className="bg-black min-h-screen flex flex-col items-center">
        <div className="fixed top-4 right-4 z-[100] flex bg-surface-dark/90 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 shadow-2xl items-center gap-1">
          <button onClick={() => setViewMode('mobile')} title="Vista Móvil" className={`p-2 rounded-xl transition-all ${viewMode === 'mobile' ? 'bg-primary text-white' : 'text-slate-500 hover:text-white'}`}><Icon name="smartphone" /></button>
          <button onClick={() => setViewMode('tablet')} title="Vista Tablet" className={`p-2 rounded-xl transition-all ${viewMode === 'tablet' ? 'bg-primary text-white' : 'text-slate-500 hover:text-white'}`}><Icon name="tablet_mac" /></button>
          <button onClick={() => setViewMode('desktop')} title="Vista Desktop" className={`p-2 rounded-xl transition-all ${viewMode === 'desktop' ? 'bg-primary text-white' : 'text-slate-500 hover:text-white'}`}><Icon name="desktop_windows" /></button>
          <div className="w-px h-6 bg-white/10 mx-1" />
          <button onClick={() => setViewMode('auto')} className={`px-3 py-2 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest ${viewMode === 'auto' ? 'bg-primary text-white' : 'text-slate-500 hover:text-white'}`}>Auto</button>
        </div>

        <div className={`${getContainerClass()} transition-all duration-500 bg-background-dark relative flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.5)]`}>
          <Routes>
            <Route path="/" element={<PublicHome isStaff={!!userRole} onLogout={handleLogout} viewMode={viewMode} config={config} />} />
            <Route path="/login" element={<Login onLogin={handleLogin} config={config} />} />
            <Route path="/catalog" element={<Catalog isStaff={!!userRole} role={userRole} onLogout={handleLogout} viewMode={viewMode} config={config} />} />
            <Route path="/tracking" element={<Tracking isStaff={!!userRole} onLogout={handleLogout} viewMode={viewMode} config={config} />} />

            <Route path="/dashboard" element={userRole ? <AdminDashboard role={userRole} onLogout={handleLogout} viewMode={viewMode} /> : <Navigate to="/login" />} />
            <Route path="/quotes" element={userRole ? <Quotes role={userRole} viewMode={viewMode} onLogout={handleLogout} /> : <Navigate to="/login" />} />
            <Route path="/directory" element={userRole ? <Directory role={userRole} onLogout={handleLogout} viewMode={viewMode} /> : <Navigate to="/login" />} />
            <Route path="/profile" element={userRole ? <Profile role={userRole} config={config} setConfig={setConfig} onLogout={handleLogout} viewMode={viewMode} /> : <Navigate to="/login" />} />
            
            <Route path="/financials" element={userRole === 'admin' ? <FinancialResults onLogout={handleLogout} viewMode={viewMode} /> : <Navigate to="/dashboard" />} />
            <Route path="/financial-log" element={userRole === 'admin' ? <FinancialLog onLogout={handleLogout} viewMode={viewMode} /> : <Navigate to="/dashboard" />} />
            <Route path="/cash-control" element={userRole === 'admin' ? <CashControl onLogout={handleLogout} viewMode={viewMode} /> : <Navigate to="/dashboard" />} />
            <Route path="/settings" element={userRole === 'admin' ? <Settings onLogout={handleLogout} viewMode={viewMode} config={config} setConfig={setConfig} /> : <Navigate to="/dashboard" />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
