'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import config from '@/data/config';

// Endereço do QR code de cada mesa: /mesa/5?k=codigo
export default function MesaPage() {
  const { n } = useParams();
  const router = useRouter();
  const { setMesa } = useCart();
  const [semCodigo, setSemCodigo] = useState(false);
  const num = Number(n);
  const valid = Number.isInteger(num) && num >= 1 && num <= config.mesas;

  useEffect(() => {
    if (!valid) return;
    const k = new URLSearchParams(window.location.search).get('k');
    if (!k) return setSemCodigo(true);
    setMesa(num, k);
    router.replace('/cardapio');
  }, [valid, num, setMesa, router]);

  const ok = valid && !semCodigo;
  return (
    <div className="empty-cart">
      <div className="e-icon">🪑</div>
      {ok
        ? <h3>Abrindo o cardápio da mesa {num}...</h3>
        : <>
            <h3>QR code inválido</h3>
            <p>Escaneie de novo o QR code da sua mesa ou chame o garçom.</p>
            <Link href="/cardapio" className="go-btn">Ver Cardápio</Link>
          </>}
    </div>
  );
}
