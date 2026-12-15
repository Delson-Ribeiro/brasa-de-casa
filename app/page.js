import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import products, { categories } from '@/data/products';
import { money } from '@/lib/cart';

export default function Home() {
  const adicional = products.find(p => p.id === 8);
  const blend = products.find(p => p.id === 9);

  return (
    <>
      <div className="hero">
        <div className="hero-content">
          <div className="eyebrow">🔥 Brasa de Casa</div>
          <h1>Hambúrguer com gosto de churrasco</h1>
          <p>Blend de 140g, queijo prato e maionese de churrasco. Escolha o seu e monte do seu jeito.</p>
          <div className="hero-btns">
            <Link href="/cardapio" className="btn-w">Ver Cardápio</Link>
            <a href="#hamburguer" className="btn-g">Hambúrgueres ↓</a>
          </div>
        </div>
      </div>

      {categories.filter(c => c.value !== 'adicional').map(c => (
        <div key={c.value}>
          <div className="section" id={c.value}>
            <h2 className="sec-title">{c.label}</h2>
            <div className="products-grid">
              {products.filter(p => p.cat === c.value).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>

          {c.value === 'hamburguer' && (
            <div className="promo-wrap">
              <div className="promo-banner">
                <div className="promo-text">
                  <h2>Monte do seu jeito</h2>
                  <p><strong>Adicionais por {money(adicional.price)}</strong> a unidade: {adicional.options.join(', ').toLowerCase()}.</p>
                  <p><strong>Blend extra de 140g por {money(blend.price)}</strong>: bovino ou suíno.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
