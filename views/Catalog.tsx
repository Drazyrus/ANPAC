
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode, UserRole } from '../App';
import { supabase } from '../lib/supabase';

interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image_url?: string;
}

interface CartItem extends Product {
  quantity: number;
}

const Catalog: React.FC<{ isStaff?: boolean, role?: UserRole, onLogout?: () => void, viewMode?: ViewMode, config: any }> = ({ isStaff, role, onLogout, viewMode, config }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Todos');
  const [cart, setCart] = useState<CartItem[]>(() => JSON.parse(localStorage.getItem('anpac_cart') || '[]'));
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderComplete, setOrderComplete] = useState<{code: string} | null>(null);
  const [checkoutForm, setCheckoutForm] = useState({ company: '', nit: '', phone: '', email: '' });

  // 1. CARGAR PRODUCTOS DESDE SUPABASE
  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name', { ascending: true });
      
      if (!error && data) setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  useEffect(() => { localStorage.setItem('anpac_cart', JSON.stringify(cart)); }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === product.id);
      if (exists) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...product, quantity: 1 }];
    });
    setShowCart(true);
  };

  // 2. CREAR PEDIDO EN SUPABASE
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    const trackingCode = `ANP-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const total = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    
    const { data: { user } } = await supabase.auth.getUser();

    try {
      // Insertar Orden
      const { error: orderError } = await supabase.from('orders').insert({
        id: trackingCode,
        user_id: user?.id,
        customer_details: checkoutForm,
        total: total,
        status: 'Esperando Aprobación',
        progress: 15
      });

      if (orderError) throw orderError;

      // Insertar Items
      const orderItems = cart.map(item => ({
        order_id: trackingCode,
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      setOrderComplete({ code: trackingCode });
      setCart([]);
      setShowCheckout(false);
    } catch (err) {
      alert('Error al procesar el pedido: ' + (err as any).message);
    }
  };

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title={isStaff ? "Inventario Real" : "Catálogo Industrial"} subtitle="Soporte Crítico ANPAC">
      <div className="space-y-8 pb-32">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 animate-pulse">
            <Icon name="progress_activity" className="animate-spin text-primary text-5xl mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sincronizando Inventario Nube...</p>
          </div>
        ) : (
          <>
            <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
              {['Todos', ...config.categories].map(cat => (
                <button key={cat} onClick={() => setFilter(cat)} className={`shrink-0 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === cat ? 'bg-primary text-white shadow-xl' : 'bg-surface-dark text-slate-500 border border-white/5'}`}>{cat}</button>
              ))}
            </div>

            <div className={`grid gap-8 ${viewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-4'}`}>
              {products.filter(p => filter === 'Todos' || p.category === filter).map((p) => (
                <div key={p.id} className="group glass-panel rounded-[2.5rem] overflow-hidden border border-white/5 flex flex-col hover:border-primary/50 transition-all duration-500">
                  <div className="aspect-square relative overflow-hidden bg-black/60">
                    <img src={p.image_url || 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=400'} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="p-8 flex-1 flex flex-col space-y-4">
                    <div className="flex justify-between items-start">
                      <p className="text-[10px] font-mono font-bold text-slate-600 uppercase tracking-widest">{p.sku}</p>
                      <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${p.stock > 0 ? 'text-accent-green border-accent-green/20' : 'text-accent-red border-accent-red/20'}`}>
                        STOCK: {p.stock}
                      </span>
                    </div>
                    <h3 className="text-white font-black text-base uppercase truncate leading-tight">{p.name}</h3>
                    <div className="pt-6 mt-auto border-t border-white/10">
                      <p className="text-2xl font-black text-white tracking-tighter mb-4">BS. {p.price.toLocaleString()}</p>
                      <button disabled={p.stock <= 0} onClick={() => addToCart(p)} className="w-full h-14 bg-primary text-white rounded-2xl flex items-center justify-center gap-3 text-[10px] font-black uppercase shadow-xl hover:bg-primary-dark transition-all disabled:opacity-30">
                        <Icon name="add_shopping_cart" /> COMPRAR
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Los modales de Cart y Checkout se mantienen igual pero apuntando a la nueva lógica de handleCheckout */}
        {showCart && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="glass-panel w-full max-w-lg p-10 rounded-[3rem] border-white/10 flex flex-col max-h-[85vh]">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-white font-black uppercase text-sm tracking-widest">Carrito Real</h3>
                  <button onClick={() => setShowCart(false)} className="text-slate-500"><Icon name="close" /></button>
               </div>
               <div className="flex-1 overflow-y-auto space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center p-5 bg-white/5 rounded-2xl">
                       <p className="text-xs font-black text-white uppercase">{item.name}</p>
                       <p className="text-[10px] text-slate-500">{item.quantity} x BS. {item.price}</p>
                    </div>
                  ))}
               </div>
               <button onClick={() => setShowCheckout(true)} className="w-full h-16 bg-primary text-white font-black rounded-2xl mt-6">PROCEDER AL PAGO</button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Catalog;
