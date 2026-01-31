
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import { ViewMode, UserRole } from '../App';

interface QuoteItem { productId: string; name: string; price: number; quantity: number; }
interface Quote { id: string; date: string; clientName: string; nit: string; sellerId: string; sellerName: string; status: 'Borrador' | 'Enviada' | 'Aceptada' | 'Rechazada'; items: QuoteItem[]; total: number; }

const Quotes: React.FC<{ role: UserRole, viewMode?: ViewMode, onLogout?: () => void }> = ({ role, viewMode, onLogout }) => {
  const [quotes, setQuotes] = useState<Quote[]>(() => JSON.parse(localStorage.getItem('anpac_quotes') || '[]'));
  const [showAdd, setShowAdd] = useState(false);
  const [inventory] = useState<any[]>(() => JSON.parse(localStorage.getItem('anpac_products') || '[]'));
  
  const [newQuote, setNewQuote] = useState({ clientName: '', nit: '', items: [] as QuoteItem[] });
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => { localStorage.setItem('anpac_quotes', JSON.stringify(quotes)); }, [quotes]);

  const handleAddQuote = () => {
    if(!newQuote.clientName || newQuote.items.length === 0) return;

    // 1. Sincronizar Directorio
    const contacts = JSON.parse(localStorage.getItem('anpac_contacts') || '[]');
    if (!contacts.find((c: any) => c.nit === newQuote.nit)) {
      const newContact = {
        id: Date.now().toString(),
        name: newQuote.clientName,
        nit: newQuote.nit,
        status: 'Activo',
        assignedStaffId: localStorage.getItem('anpac_user_id') || 'admin'
      };
      localStorage.setItem('anpac_contacts', JSON.stringify([newContact, ...contacts]));
    }

    const total = newQuote.items.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const quote: Quote = {
      id: `COT-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      clientName: newQuote.clientName,
      nit: newQuote.nit,
      sellerId: localStorage.getItem('anpac_user_id') || 'admin',
      sellerName: role === 'admin' ? 'Master Admin' : 'Staff Comercial',
      status: 'Borrador',
      items: newQuote.items,
      total
    };
    setQuotes([quote, ...quotes]);
    setShowAdd(false);
    setNewQuote({ clientName: '', nit: '', items: [] });
  };

  const addItem = () => {
    const prod = inventory.find(p => p.id === selectedProduct);
    if (!prod) return;
    setNewQuote({ ...newQuote, items: [...newQuote.items, { productId: prod.id, name: prod.name, price: prod.price, quantity: qty }] });
    setSelectedProduct('');
    setQty(1);
  };

  const handlePrintPDF = (quote: Quote) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const itemsHtml = quote.items.map(item => `
      <tr>
        <td style="padding:15px; border-bottom:1px solid #eee; font-size:12px">${item.name}</td>
        <td align="center" style="padding:15px; border-bottom:1px solid #eee; font-size:12px">${item.quantity}</td>
        <td align="right" style="padding:15px; border-bottom:1px solid #eee; font-size:12px">BS. ${item.price.toLocaleString()}</td>
        <td align="right" style="padding:15px; border-bottom:1px solid #eee; font-size:12px; font-weight:bold">BS. ${(item.price * item.quantity).toLocaleString()}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html><head><title>Propuesta ANPAC Industrial</title><style>
        body { font-family: 'Inter', sans-serif; padding: 60px; color: #1a2c35; background: #fff; line-height: 1.6; }
        .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 6px solid #1193d4; padding-bottom: 30px; margin-bottom: 40px; }
        .logo-box h1 { font-size: 42px; font-weight: 900; color: #1193d4; margin: 0; letter-spacing: -2px; }
        .info-card { background: #f8fafc; padding: 30px; border-radius: 16px; border-left: 6px solid #1193d4; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { text-align: left; background: #1193d4; color: white; padding: 15px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
        .total-row { margin-top: 40px; text-align: right; border-top: 3px solid #1193d4; padding-top: 20px; }
        .total-val { font-size: 32px; font-weight: 900; color: #1193d4; }
        .footer { margin-top: 80px; font-size: 9px; text-align: center; color: #94a3b8; border-top: 1px solid #eee; padding-top: 30px; text-transform: uppercase; letter-spacing: 1px; }
      </style></head><body>
        <div class="header">
          <div class="logo-box"><h1>ANPAC INDUSTRIAL</h1><p style="margin:0; font-weight:bold; color:#64748b">SOLUCIONES EN REPUESTOS CRÍTICOS</p></div>
          <div style="text-align: right"><h2>COTIZACIÓN</h2><p style="font-family:monospace; font-weight:black; font-size:20px; color:#1193d4">${quote.id}</p></div>
        </div>
        <div class="info-card">
          <div><h4 style="margin:0 0 10px 0; font-size:10px; color:#1193d4; text-transform:uppercase">Consignatario</h4><p style="margin:0"><strong>${quote.clientName}</strong></p><p style="margin:5px 0 0 0">NIT: ${quote.nit || 'S/N'}</p></div>
          <div style="text-align: right"><h4 style="margin:0 0 10px 0; font-size:10px; color:#1193d4; text-transform:uppercase">Fecha y Emisión</h4><p style="margin:0">${new Date(quote.date).toLocaleDateString()}</p><p style="margin:5px 0 0 0">Responsable: ${quote.sellerName}</p></div>
        </div>
        <table><thead><tr><th>Descripción de Item / Especificación</th><th align="center">Cant.</th><th align="right">Unitario</th><th align="right">Subtotal</th></tr></thead><tbody>${itemsHtml}</tbody></table>
        <div class="total-row"><p style="margin:0; font-size:10px; font-weight:black; color:#64748b">MONTO TOTAL NETO A PAGAR</p><div class="total-val">BS. ${quote.total.toLocaleString()}</div></div>
        <div class="footer"><p>Este documento es una propuesta formal de ANPAC Industrial válida por 15 días. Sujeta a inventario.</p></div>
      </body></html>
    `);
    printWindow.document.close(); printWindow.print();
  };

  return (
    <Layout viewMode={viewMode} onLogout={onLogout} title="Cotizaciones y Ventas" subtitle="Módulo Comercial"
      headerActions={<button onClick={() => setShowAdd(true)} className="bg-primary text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-2xl hover:bg-primary-dark transition-all scale-100 active:scale-95"><Icon name="add_circle" /> NUEVA COTIZACIÓN</button>}
    >
      <div className="space-y-8 pb-32">
        {showAdd && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl">
            <div className="glass-panel w-full max-w-4xl p-10 rounded-[3.5rem] border-primary/20 max-h-[92vh] overflow-y-auto shadow-[0_0_100px_rgba(0,0,0,0.8)]">
               <div className="flex justify-between items-center mb-10">
                 <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Nueva Propuesta Comercial</h2>
                 <button onClick={() => setShowAdd(false)} className="size-12 rounded-2xl hover:bg-white/5 flex items-center justify-center transition-all"><Icon name="close" /></button>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-primary uppercase ml-1 tracking-widest">Empresa / Razón Social</label>
                    <input required placeholder="CLIENTE S.R.L." className="w-full h-14 bg-black/40 rounded-2xl px-6 text-white text-sm border-white/5 focus:ring-1 focus:ring-primary" value={newQuote.clientName} onChange={e => setNewQuote({...newQuote, clientName: e.target.value})} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">NIT / CI (Sincroniza Directorio)</label>
                    <input required placeholder="Documento" className="w-full h-14 bg-black/40 rounded-2xl px-6 text-white text-sm font-mono border-white/5 focus:ring-1 focus:ring-primary" value={newQuote.nit} onChange={e => setNewQuote({...newQuote, nit: e.target.value})} />
                 </div>
               </div>
               
               <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 space-y-6 mb-10">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-white/5 pb-4">Búsqueda en Inventario Real</h4>
                  <div className="flex flex-col md:flex-row gap-4">
                    <select className="flex-1 h-14 bg-black/40 rounded-2xl px-6 text-white text-xs border-white/5 focus:ring-1 focus:ring-primary" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                      <option value="">Seleccione un repuesto...</option>
                      {inventory.map(p => <option key={p.id} value={p.id}>{p.name} — [STOCK: {p.stock}] — BS. {p.price.toLocaleString()}</option>)}
                    </select>
                    <div className="flex gap-4">
                      <input type="number" min="1" className="w-24 h-14 bg-black/40 rounded-2xl px-6 text-white text-sm text-center border-white/5" value={qty} onChange={e => setQty(parseInt(e.target.value) || 1)} />
                      <button onClick={addItem} className="px-8 h-14 bg-primary text-white rounded-2xl text-[10px] font-black uppercase shadow-xl hover:bg-primary-dark active:scale-95 transition-all">AÑADIR</button>
                    </div>
                  </div>
                  
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-3">
                    {newQuote.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center p-6 bg-black/40 rounded-3xl border border-white/5 animate-in slide-in-from-left duration-500 hover:border-primary/30 transition-all">
                        <div className="flex-1">
                          <p className="text-sm font-bold text-white uppercase tracking-tight">{it.name}</p>
                          <p className="text-[10px] text-slate-500 mt-1">Cant: {it.quantity} unidades × BS. {it.price.toLocaleString()}</p>
                        </div>
                        <div className="text-right flex items-center gap-6">
                           <p className="text-lg font-black text-primary tracking-tighter">BS. {(it.price * it.quantity).toLocaleString()}</p>
                           <button onClick={() => setNewQuote({...newQuote, items: newQuote.items.filter((_, i) => i !== idx)})} className="text-accent-red size-12 hover:bg-accent-red/10 rounded-2xl flex items-center justify-center transition-all"><Icon name="delete_sweep" /></button>
                        </div>
                      </div>
                    ))}
                    {newQuote.items.length === 0 && (
                      <div className="text-center py-16 opacity-20 border-2 border-dashed border-white/5 rounded-[3rem] flex flex-col items-center">
                        <Icon name="description" className="text-6xl mb-4" />
                        <p className="text-[11px] font-black uppercase tracking-widest italic">Prepare su propuesta añadiendo items</p>
                      </div>
                    )}
                  </div>
               </div>

               <div className="flex flex-col sm:flex-row gap-5 pt-4">
                 <button onClick={() => setShowAdd(false)} className="flex-1 h-16 bg-white/5 text-slate-500 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:text-white transition-all">DESCARTAR</button>
                 <button onClick={handleAddQuote} className="flex-2 h-16 bg-primary text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] shadow-2xl hover:bg-primary-dark transition-all flex items-center justify-center gap-4">
                   CONFIRMAR Y GENERAR DOCUMENTO <Icon name="verified" />
                 </button>
               </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-32">
          {quotes.map(q => (
            <div key={q.id} className="glass-panel p-10 rounded-[3rem] border-white/5 space-y-8 hover:border-primary/40 transition-all group relative overflow-hidden shadow-2xl">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono font-black text-primary px-4 py-2 bg-primary/10 rounded-xl border border-primary/20">{q.id}</span>
                <select value={q.status} onChange={e => setQuotes(quotes.map(item => item.id === q.id ? {...item, status: e.target.value as any} : item))} className="bg-surface-dark border-white/10 rounded-xl text-[10px] font-black text-slate-400 uppercase focus:ring-1 focus:ring-primary cursor-pointer px-5 py-2">
                   <option value="Borrador">Borrador</option>
                   <option value="Enviada">Enviada</option>
                   <option value="Aceptada">Aceptada</option>
                   <option value="Rechazada">Rechazada</option>
                </select>
              </div>
              <div className="space-y-1">
                <h4 className="text-white font-black uppercase text-lg group-hover:text-primary transition-colors truncate tracking-tighter">{q.clientName}</h4>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">{new Date(q.date).toLocaleDateString()} • {q.items.length} POSICIONES TÉCNICAS</p>
              </div>
              <div className="flex justify-between items-end pt-6 border-t border-white/10">
                <div>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Valor Comercial</p>
                  <p className="text-3xl font-black text-white tracking-tighter">BS. {q.total.toLocaleString()}</p>
                </div>
                <button onClick={() => handlePrintPDF(q)} className="size-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center text-slate-400 hover:bg-primary/20 hover:text-primary transition-all shadow-2xl border border-white/10 active:scale-90"><Icon name="print" style={{fontSize: '28px'}}/></button>
              </div>
            </div>
          ))}
          {quotes.length === 0 && (
            <div className="col-span-full py-40 text-center opacity-20 flex flex-col items-center">
              <Icon name="description" className="text-7xl mb-6" />
              <p className="text-[12px] font-black uppercase tracking-[0.5em]">Historial Comercial Vacío</p>
              <button onClick={() => setShowAdd(true)} className="mt-10 text-primary font-black uppercase text-[11px] underline tracking-[0.2em] hover:text-white transition-colors">Iniciar primera cotización industrial</button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Quotes;
