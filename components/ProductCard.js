'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import ExtrasModal from '@/components/ExtrasModal';
import ChoiceModal from '@/components/ChoiceModal';
import { money, iconOf } from '@/lib/cart';
import { categories } from '@/data/products';

export default function ProductCard({ product: p }) {
  const { addToCart } = useCart();
  const [open, setOpen] = useState(false);
  const isBurger = p.cat === 'hamburguer';
  const isExtra = p.cat === 'adicional';
  const hasChoice = Boolean(p.choices);

  return (
    <div className={`product-card ${p.avail ? '' : 'unavailable'}`}>
      <div className="prod-img">
        <span aria-hidden="true">{iconOf(p)}</span>
        {!p.avail && <span className="b-unavail">Esgotado</span>}
      </div>
      <div className="prod-info">
        <div className="prod-cat">{categories.find(c => c.value === p.cat)?.label}</div>
        <div className="prod-name">{p.name}</div>
        <div className="prod-desc">{p.desc}</div>
        <div className="prod-foot">
          <div className="prod-price">{money(p.price)}</div>
          {isExtra
            ? <span className="extra-hint">Escolha no lanche</span>
            : <button className="add-btn" disabled={!p.avail} onClick={() => isBurger || hasChoice ? setOpen(true) : addToCart(p)}>
                {!p.avail ? 'Esgotado' : hasChoice ? 'Escolher sabor' : '+ Adicionar'}
              </button>}
        </div>
      </div>
      {open && (hasChoice
        ? <ChoiceModal product={p} onClose={() => setOpen(false)} />
        : <ExtrasModal product={p} onClose={() => setOpen(false)} />)}
    </div>
  );
}
