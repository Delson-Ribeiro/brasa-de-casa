'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, mesa } = useCart();
  const [search, setSearch] = useState('');

  // Painel da equipe: cabeçalho enxuto
  if (pathname.startsWith('/cozinha')) {
    return (
      <header>
        <div className="header-inner">
          <Link href="/cozinha" className="logo"><img src="/logo.png" alt="Brasa de Casa" /></Link>
          <strong className="staff-title">Painel da equipe</strong>
        </div>
      </header>
    );
  }

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Cardápio', href: '/cardapio' },
    { label: 'Pedido', href: '/carrinho' },
  ];

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      router.push(`/cardapio?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header>
      <div className="header-inner">
        <Link href="/" className="logo">
          <img src="/logo.png" alt="Brasa de Casa" />
        </Link>

        <nav>
          {navLinks.map(({ label, href }) => (
            <Link key={href} href={href} className={pathname === href ? 'active' : ''}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="search-bar">
          <span className="s-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </span>
          <input
            type="search"
            placeholder="Buscar no cardápio..."
            aria-label="Buscar no cardápio"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        {mesa && <span className="mesa-pill">🪑 Mesa {mesa}</span>}

        <Link href="/carrinho" className="cart-btn">
          🛒 <span className="cart-label">Pedido</span>
          <span className="badge">{cartCount}</span>
        </Link>
      </div>
    </header>
  );
}
