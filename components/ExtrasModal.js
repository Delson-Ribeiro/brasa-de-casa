'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '@/context/CartContext';
import { money, extraGroups, unitPrice } from '@/lib/cart';

export default function ExtrasModal({ product, onClose }) {
  const { addToCart } = useCart();
  const [extras, setExtras] = useState({});

  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);

  const change = (key, delta) => setExtras(prev => {
    const next = { ...prev, [key]: Math.max(0, (prev[key] || 0) + delta) };
    if (!next[key]) delete next[key];
    return next;
  });

  return createPortal(
    <div className="overlay open" onClick={onClose}>
      <div className="modal extras-modal" role="dialog" aria-modal="true" aria-label={product.name} onClick={e => e.stopPropagation()}>
        <h3>{product.name}</h3>
        <p>{product.desc}</p>
        {extraGroups().map(g => (
          <fieldset key={g.id}>
            <legend>{g.name} · {money(g.price)} cada</legend>
            {g.options.map(o => {
              const key = `${g.id}:${o}`;
              return (
                <div className="extra-row" key={key}>
                  <span>{o}</span>
                  <div className="qty-row">
                    <button className="qty-btn" aria-label={`Tirar ${o}`} disabled={!extras[key]} onClick={() => change(key, -1)}>−</button>
                    <span className="qty-n">{extras[key] || 0}</span>
                    <button className="qty-btn" aria-label={`Colocar ${o}`} onClick={() => change(key, 1)}>+</button>
                  </div>
                </div>
              );
            })}
          </fieldset>
        ))}
        <div className="m-btns">
          <button className="m-cancel" onClick={onClose}>Cancelar</button>
          <button className="m-add" onClick={() => { addToCart(product, extras); onClose(); }}>
            Adicionar · {money(unitPrice({ id: product.id, extras }))}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
