'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { money, subtotal } from '@/lib/cart';

// Barra fixa no rodapé do celular: leva o cliente ao pedido
export default function CartBar() {
  const pathname = usePathname();
  const { cart, cartCount } = useCart();
  if (!cartCount || ['/carrinho', '/login'].includes(pathname) || pathname.startsWith('/cozinha') || pathname.startsWith('/mesa')) return null;
  return (
    <>
      <div className="cart-bar-spacer" />
      <Link href="/carrinho" className="cart-bar">
        <span>🛒 Ver pedido ({cartCount})</span>
        <strong>{money(subtotal(cart))}</strong>
      </Link>
    </>
  );
}
