
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode } from '../App';

interface PublicHomeProps {
  isStaff?: boolean;
  onLogout?: () => void;
  viewMode?: ViewMode;
  config: any;
}

// Updated component signature to use optional props with default values
const PublicHome: React.FC<PublicHomeProps> = ({ isStaff = false, onLogout, viewMode, config }) => {
  const navigate = useNavigate();

  return (
    <Layout 
      viewMode={viewMode}
      onLogout={onLogout}
      title="ANPAC Portal" 
      subtitle="Soporte Industrial & Automotriz"
      headerActions={
        !isStaff && (
          <button onClick={() => navigate('/login')} className="text-primary text-[10px] font-black flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 uppercase tracking-widest hover:bg-primary/20 transition-all">
            STAFF ACCESS <Icon name="lock" style={{ fontSize: '14px' }} />
          </button>
        )
      }
    >
      <div className="space-y-12">
        <section className={`relative ${viewMode === 'mobile' ? 'h-[350px]' : 'h-[500px]'} rounded-3xl overflow-hidden shadow-2xl group border border-white/5`}>
           <img 
            src={config.bgImage || "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2000&auto=format&fit=crop"} 
            className="absolute inset-0 w-full h-full object-cover grayscale opacity-40 group-hover:scale-105 transition-transform duration-[2s]" 
            alt="Hero Background" 
           />
           <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/60 to-transparent" />
           <div className="absolute inset-0 bg-gradient-to-r from-background-dark/80 to-transparent" />
           <div className="absolute bottom-10 left-6 right-6 md:left-12 space-y-4">
              <h2 className="text-4xl md:text-6xl font-display font-black text-white uppercase tracking-tighter leading-[0.9]">
                {config.homeTitle || 'MÁXIMA DISPONIBILIDAD'}
              </h2>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest max-w-xl">
                {config.homeSubtitle || 'Gestión avanzada de repuestos y mantenimiento crítico para flotas industriales.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button onClick={() => navigate('/catalog')} className="bg-primary hover:bg-primary-dark text-white h-14 px-8 rounded-xl font-black flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl uppercase tracking-[0.2em] text-[10px]">
                  CATÁLOGO <Icon name="grid_view" />
                </button>
                <button onClick={() => navigate('/tracking')} className="bg-white/5 hover:bg-white/10 backdrop-blur-md text-white h-14 px-8 rounded-xl font-black flex items-center justify-center gap-3 transition-all border border-white/10 uppercase tracking-[0.2em] text-[10px]">
                  RASTREO <Icon name="package_2" />
                </button>
              </div>
           </div>
        </section>

        <section className={`grid gap-6 ${viewMode === 'desktop' ? 'grid-cols-3' : viewMode === 'tablet' ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {[
            { icon: 'verified', title: 'Certificación ISO', desc: 'Garantía total en componentes hidráulicos y mecánicos de alta presión.' },
            { icon: 'local_shipping', title: 'Logística ANPAC', desc: 'Distribución nacional con trazabilidad minuto a minuto para piezas críticas.' },
            { icon: 'support_agent', title: 'Soporte 24/7', desc: 'Asignación inmediata de técnicos especializados en soporte preventivo.' },
          ].map((b, i) => (
            <div key={i} className="glass-panel p-8 rounded-2xl border border-white/5 space-y-4 hover:border-primary/30 transition-colors group">
              <div className="size-14 rounded-2xl bg-surface-dark flex items-center justify-center text-primary border border-white/5 group-hover:bg-primary group-hover:text-white transition-all">
                <Icon name={b.icon} className="text-3xl" />
              </div>
              <h3 className="text-xl font-bold text-white uppercase tracking-tight leading-none">{b.title}</h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </section>
      </div>
    </Layout>
  );
};

export default PublicHome;
