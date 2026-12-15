'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '@/context/CartContext';
import { money } from '@/lib/cart';

// Janela para escolher o sabor (ex.: refrigerante), com quantidade por sabor
export default function ChoiceModal({ product, onClose }) {
  const { addToCart, showToast } = useCart();
  const [qty, setQty] = useState({});

  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);

  const total = Object.values(qty).reduce((s, n) => s + n, 0);
  const change = (c, d) => setQty(prev => {
    const n = Math.max(0, Math.min(20, (prev[c] || 0) + d));
    const next = { ...prev, [c]: n };
    if (!n) delete next[c];
    return next;
  });

  const add = () => {
    Object.entries(qty).forEach(([c, n]) => addToCart(product, {}, c, n, true));
    showToast(`${total}x "${product.name}" adicionado! 🛒`);
    onClose();
  };

  return createPortal(
    <div className="overlay open" onClick={onClose}>
      <div className="modal extras-modal" role="dialog" aria-modal="true" aria-label={product.name} onClick={e => e.stopPropagation()}>
        <h3>{product.name}</h3>
        <p>Escolha o sabor · {money(product.price)} cada</p>
        {product.choices.map(c => (
          <div className="extra-row" key={c}>
            <span>{c}</span>
            <div className="qty-row">
              <button className="qty-btn" aria-label={`Tirar ${c}`} disabled={!qty[c]} onClick={() => change(c, -1)}>−</button>
              <span className="qty-n">{qty[c] || 0}</span>
              <button className="qty-btn" aria-label={`Colocar ${c}`} onClick={() => change(c, 1)}>+</button>
            </div>
          </div>
        ))}
        <div className="m-btns">
          <button className="m-cancel" onClick={onClose}>Cancelar</button>
          <button className="m-add" disabled={!total} onClick={add}>
            {total ? `Adicionar ${total} · ${money(product.price * total)}` : 'Escolha o sabor'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
