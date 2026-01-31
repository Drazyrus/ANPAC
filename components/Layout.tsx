
import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Icon from './Icon';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  headerActions?: React.ReactNode;
  viewMode?: 'auto' | 'mobile' | 'tablet' | 'desktop';
  onLogout?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  title, 
  subtitle, 
  showBack = false, 
  onBack,
  headerActions,
  viewMode = 'auto',
  onLogout
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem('anpac_role');
  const isStaff = !!role;
  
  const savedConfig = localStorage.getItem('anpac_config');
  const config = savedConfig ? JSON.parse(savedConfig) : { logo: '' };

  const isDesktopUI = viewMode === 'desktop' || viewMode === 'tablet' || (viewMode === 'auto' && window.innerWidth >= 768);
  const isMobileUI = viewMode === 'mobile' || (viewMode === 'auto' && window.innerWidth < 768);

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  // Menú dinámico basado en roles
  const navItems = isStaff 
    ? role === 'admin' 
      ? [
          { id: 'dash', label: 'Panel', icon: 'dashboard', path: '/dashboard' },
          { id: 'quotes', label: 'Cotizaciones', icon: 'description', path: '/quotes' },
          { id: 'finance', label: 'Finanzas', icon: 'bar_chart', path: '/financials' },
          { id: 'stock', label: 'Stock', icon: 'inventory_2', path: '/catalog' },
          { id: 'cash', label: 'Caja', icon: 'point_of_sale', path: '/cash-control' },
          { id: 'dir', label: 'Directorio', icon: 'groups', path: '/directory' },
          { id: 'sets', label: 'Ajustes', icon: 'settings', path: '/settings' },
        ]
      : [
          { id: 'dash', label: 'Mi Panel', icon: 'dashboard', path: '/dashboard' },
          { id: 'quotes', label: 'Cotizaciones', icon: 'description', path: '/quotes' },
          { id: 'stock', label: 'Stock', icon: 'inventory_2', path: '/catalog' },
          { id: 'dir', label: 'Clientes', icon: 'groups', path: '/directory' },
        ]
    : [
        { id: 'home', label: 'Inicio', icon: 'home', path: '/' },
        { id: 'cat', label: 'Catálogo', icon: 'grid_view', path: '/catalog' },
        { id: 'track', label: 'Mi Pedido', icon: 'package_2', path: '/tracking' },
      ];

  const handleLogoutAction = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('anpac_role');
      localStorage.removeItem('anpac_user_id');
      window.location.reload();
    }
    navigate('/');
  };

  return (
    <div className={`flex min-h-screen bg-background-dark text-white ${viewMode === 'mobile' ? 'overflow-y-auto hide-scrollbar h-full' : ''}`}>
      {/* Sidebar */}
      {isDesktopUI && (
        <aside className="flex flex-col w-64 bg-surface-dark border-r border-white/5 sticky top-0 h-screen z-50">
          <div className="p-6 flex items-center gap-3 border-b border-white/5">
            {config.logo ? (
              <img src={config.logo} alt="Logo" className="h-10 w-10 object-cover rounded-lg border border-white/10" />
            ) : (
              <Icon name="hexagon" fill className="text-primary text-3xl" />
            )}
            <h1 className="text-xl font-display font-bold tracking-tight uppercase">ANPAC</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-4 mb-4">
              {role === 'admin' ? 'Administrador' : role === 'vendedor' ? 'Vendedor' : 'Portal Público'}
            </p>
            {navItems.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  location.pathname === item.path 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20 font-bold' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon name={item.icon} fill={location.pathname === item.path} />
                <span className="text-sm tracking-wide">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/5">
            {isStaff ? (
              <div className="bg-background-dark p-3 rounded-xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-10 shrink-0 rounded-full bg-primary/20 flex items-center justify-center text-primary border border-primary/20">
                    <Icon name="person" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate uppercase tracking-tight">{role === 'admin' ? 'Master Admin' : 'Vendedor'}</p>
                    <p className="text-[9px] text-accent-green font-bold uppercase animate-pulse">Sesión Activa</p>
                  </div>
                </div>
                <button onClick={handleLogoutAction} className="size-10 shrink-0 flex items-center justify-center rounded-xl bg-white/5 text-slate-500 hover:text-accent-red hover:bg-accent-red/10 transition-all border border-white/5">
                  <Icon name="logout" style={{ fontSize: '18px' }} />
                </button>
              </div>
            ) : (
              <button onClick={() => navigate('/login')} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-[10px] font-black tracking-widest hover:bg-white/5 transition-all uppercase">
                <Icon name="lock" style={{fontSize: '16px'}} /> STAFF LOGIN
              </button>
            )}
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col relative overflow-hidden">
        <header className="sticky top-0 z-40 glass-panel border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {showBack && (
              <button onClick={handleBack} className="size-10 flex items-center justify-center rounded-full hover:bg-white/5">
                <Icon name="arrow_back" />
              </button>
            )}
            <div className="flex flex-col">
              {subtitle && <span className="text-[10px] text-primary uppercase font-black tracking-[0.2em]">{subtitle}</span>}
              <h1 className="text-white text-lg font-bold tracking-tight">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {headerActions}
            {isMobileUI && (
              config.logo ? (
                <img src={config.logo} alt="Logo" className="h-8 w-8 object-cover rounded-lg border border-white/10" />
              ) : (
                <Icon name="hexagon" fill className="text-primary text-2xl" />
              )
            )}
          </div>
        </header>

        <main className={`flex-1 overflow-y-auto ${isDesktopUI ? 'p-8' : 'p-4 pb-28'}`}>
          <div className={`${isDesktopUI ? 'max-w-7xl mx-auto' : 'w-full'}`}>
            {children}
          </div>
        </main>

        {isMobileUI && (
          <nav className="fixed bottom-0 left-0 right-0 bg-background-dark/95 backdrop-blur-xl border-t border-white/5 pb-8 pt-2 px-2 z-50">
            <ul className="flex justify-around items-center">
              {navItems.map((item) => (
                <li key={item.id}>
                  <Link 
                    to={item.path}
                    className={`flex flex-col items-center gap-1 p-2 transition-colors ${
                      location.pathname === item.path ? 'text-primary' : 'text-slate-500'
                    }`}
                  >
                    <Icon name={item.icon} fill={location.pathname === item.path} />
                    <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
};

export default Layout;
