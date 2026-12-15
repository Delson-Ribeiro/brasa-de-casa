'use client';

import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { byId, lineKey } from '@/lib/cart';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState({ show: false, msg: '' });
  const [mesa, setMesaState] = useState(null);
  const [mesaKey, setMesaKey] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('brasaCart') || '[]');
      // descarta itens que saíram do cardápio ou esgotaram
      setCart(saved.filter(i => { const p = byId(i.id); return p?.avail && i.qty > 0 && (!p.choices || p.choices.includes(i.choice)); }));
    } catch {
      setCart([]);
    }
  }, []);

  // Mesa vinda do QR code (vale por 6 horas neste aparelho)
  useEffect(() => {
    try {
      const m = JSON.parse(localStorage.getItem('brasaMesa') || 'null');
      if (m && m.k && Date.now() - m.t < 6 * 3600 * 1000) { setMesaState(m.n); setMesaKey(m.k); }
    } catch {}
  }, []);

  const setMesa = useCallback((n, k) => {
    try { localStorage.setItem('brasaMesa', JSON.stringify({ n, k, t: Date.now() })); } catch {}
    setMesaState(n);
    setMesaKey(k);
  }, []);

  const clearMesa = useCallback(() => {
    try { localStorage.removeItem('brasaMesa'); } catch {}
    setMesaState(null);
    setMesaKey('');
  }, []);

  const update = (fn) => setCart(prev => {
    const next = fn(prev);
    try { localStorage.setItem('brasaCart', JSON.stringify(next)); } catch {}
    return next;
  });

  const showToast = useCallback((msg) => {
    clearTimeout(timer.current);
    setToast({ show: true, msg });
    timer.current = setTimeout(() => setToast({ show: false, msg: '' }), 3000);
  }, []);

  const addToCart = (product, extras = {}, choice = '', qty = 1, silent = false) => {
    if (!product.avail) return;
    const key = lineKey(product.id, extras, choice);
    update(prev => prev.some(i => i.key === key)
      ? prev.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i)
      : [...prev, { key, id: product.id, extras, choice, qty }]);
    if (!silent) showToast(`"${product.name}${choice ? ` · ${choice}` : ''}" adicionado! 🛒`);
  };

  const changeQty = (key, delta) =>
    update(prev => prev.map(i => i.key === key ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0));

  const removeItem = (key) => {
    update(prev => prev.filter(i => i.key !== key));
    showToast('Item removido! 🗑️');
  };

  const clearCart = () => update(() => []);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ mesa, mesaKey, setMesa, clearMesa, cart, addToCart, changeQty, removeItem, clearCart, cartCount, showToast, toast }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
