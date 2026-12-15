'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import products, { categories } from '@/data/products';

const normalize = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function CardapioContent() {
  const { mesa } = useCart();
  const q = useSearchParams().get('q') || '';
  const [activeFilter, setActiveFilter] = useState('todos');

  useEffect(() => {
    if (q) setActiveFilter('todos');
  }, [q]);

  const visible = products.filter(p =>
    (!q || normalize(`${p.name} ${p.desc} ${(p.choices || []).join(' ')}`).includes(normalize(q))) &&
    (activeFilter === 'todos' || p.cat === activeFilter));

  return (
    <>
      <div className="filter-bar">
        {[{ value: 'todos', label: 'Todos', icon: '🔥' }, ...categories].map(f => (
          <button
            key={f.value}
            className={`filter-btn ${activeFilter === f.value ? 'active' : ''}`}
            onClick={() => setActiveFilter(f.value)}
          >
            {f.icon} {f.label}
          </button>
        ))}
      </div>

      {mesa && <p className="mesa-banner">🪑 Você está na <strong>Mesa {mesa}</strong>. Escolha os itens e finalize na aba <strong>Pedido</strong>.</p>}

      {q && <p className="search-info">Resultados para: <strong>{q}</strong></p>}

      {categories.map(c => {
        const items = visible.filter(p => p.cat === c.value);
        if (!items.length) return null;
        return (
          <div className="section menu-section" key={c.value}>
            <h2 className="sec-title">{c.label}</h2>
            <div className="products-grid">
              {items.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        );
      })}
      {!visible.length && <p className="search-info">Nenhum item encontrado.</p>}
    </>
  );
}

export default function CardapioPage() {
  return (
    <>
      <div className="page-header">
        <div className="ph-inner">
          <h1>Cardápio</h1>
          <p>Hambúrgueres, adicionais e bebidas da Brasa de Casa</p>
        </div>
      </div>
      <Suspense fallback={<div className="section">Carregando cardápio...</div>}>
        <CardapioContent />
      </Suspense>
    </>
  );
}
