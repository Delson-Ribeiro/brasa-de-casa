'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import PedidoStatus from '@/components/PedidoStatus';
import config from '@/data/config';
import { money, byId, iconOf, extrasList, unitPrice, subtotal, orderText } from '@/lib/cart';

const LAST = 'brasaUltimoPedido';

function PageHeader({ mesa }) {
  return (
    <div className="page-header">
      <div className="ph-inner">
        <h1>Meu Pedido{mesa ? ` · Mesa ${mesa}` : ''}</h1>
        <p>Revise os itens antes de enviar</p>
      </div>
    </div>
  );
}

export default function CarrinhoPage() {
  const { cart, changeQty, removeItem, clearCart, showToast, mesa: mesaQr, mesaKey, clearMesa } = useCart();
  const [confirmKey, setConfirmKey] = useState(null);
  const [sending, setSending] = useState(false);
  const [last, setLast] = useState(null);
  const [form, setForm] = useState({ nome: '', tipo: 'mesa', mesa: '', endereco: '', pagamento: config.pagamentos[0], obs: '' });
  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }));

  useEffect(() => {
    try { setLast(JSON.parse(localStorage.getItem(LAST) || 'null')); } catch {}
    // /carrinho?mesa=5 também escolhe a mesa
    const m = Number(new URLSearchParams(window.location.search).get('mesa'));
    if (Number.isInteger(m) && m >= 1 && m <= config.mesas) setForm(f => ({ ...f, tipo: 'mesa', mesa: String(m) }));
  }, []);

  const closeLast = useCallback(() => {
    try { localStorage.removeItem(LAST); } catch {}
    setLast(null);
  }, []);

  const locked = Boolean(mesaQr);            // veio do QR code: só pode pedir para a própria mesa
  const tipo = locked ? 'mesa' : form.tipo;
  const mesaNum = locked ? String(mesaQr) : form.mesa;
  const isMesa = tipo === 'mesa';
  const delivery = tipo === 'entrega';

  const sub = subtotal(cart);
  const total = sub + (delivery ? config.taxaEntrega || 0 : 0);
  const totalItens = cart.reduce((s, i) => s + i.qty, 0);

  const enviarPedido = async (e) => {
    e.preventDefault();
    if (sending) return;

    if (isMesa) {
      if (!mesaNum) return showToast('Escolha a mesa.');
      setSending(true);
      try {
        const r = await fetch('/api/pedidos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mesa: Number(mesaNum), k: locked ? mesaKey : undefined, nome: form.nome, obs: form.obs,
            itens: cart.map(i => ({ id: i.id, qty: i.qty, extras: i.extras, choice: i.choice })),
          }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) return showToast(d.error || 'Não foi possível enviar o pedido.');
        const info = { id: d.id, numero: d.numero };
        try { localStorage.setItem(LAST, JSON.stringify(info)); } catch {}
        setLast(info);
        clearCart();
        setForm(f => ({ ...f, obs: '' }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        showToast('Sem conexão. Tente de novo.');
      } finally {
        setSending(false);
      }
      return;
    }

    // Entrega e retirada: WhatsApp (ou copiar o texto)
    if (!form.nome.trim() || (delivery && !form.endereco.trim())) return showToast('Preencha nome e endereço.');
    const text = orderText(cart, { ...form, tipo }, config.taxaEntrega);
    if (config.whatsapp) {
      window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } else {
      try {
        await navigator.clipboard.writeText(text);
        showToast('Pedido copiado! Cole na conversa da loja. 📋');
      } catch {
        return showToast('Não foi possível copiar o pedido.');
      }
    }
  };

  const status = last && <PedidoStatus id={last.id} numero={last.numero} onClose={closeLast} />;

  if (!cart.length) {
    return (
      <>
        <PageHeader mesa={mesaQr} />
        {status && <div className="status-wrap">{status}</div>}
        <div className="empty-cart">
          <div className="e-icon">🍔</div>
          <h3>{last ? 'Quer pedir mais alguma coisa?' : 'Seu pedido está vazio'}</h3>
          <p>Escolha seu hambúrguer para começar!</p>
          <Link href="/cardapio" className="go-btn">Ver Cardápio</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader mesa={mesaQr} />
      {status && <div className="status-wrap">{status}</div>}

      {confirmKey && (
        <div className="overlay open">
          <div className="modal">
            <h3>Remover item</h3>
            <p>Deseja remover este item do seu pedido?</p>
            <div className="m-btns">
              <button className="m-cancel" onClick={() => setConfirmKey(null)}>Cancelar</button>
              <button className="m-confirm" onClick={() => { removeItem(confirmKey); setConfirmKey(null); }}>Remover</button>
            </div>
          </div>
        </div>
      )}

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map(i => {
            const p = byId(i.id);
            return (
              <div key={i.key} className="cart-item">
                <div className="c-thumb">{iconOf(p)}</div>
                <div className="c-info">
                  <div className="c-name">{p.name}</div>
                  {i.choice && <div className="c-choice">{i.choice}</div>}
                  {extrasList(i.extras).map(x => <div className="c-extra" key={x.name}>+ {x.qty}x {x.name}</div>)}
                  <div className="qty-row">
                    <button className="qty-btn" aria-label="Diminuir" onClick={() => i.qty > 1 ? changeQty(i.key, -1) : setConfirmKey(i.key)}>−</button>
                    <span className="qty-n">{i.qty}</span>
                    <button className="qty-btn" aria-label="Aumentar" onClick={() => changeQty(i.key, 1)}>+</button>
                  </div>
                </div>
                <div className="c-price">{money(unitPrice(i) * i.qty)}</div>
                <button className="rm-btn" onClick={() => setConfirmKey(i.key)} title="Remover" aria-label="Remover">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14H6L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                    <path d="M9 6V4h6v2"/>
                  </svg>
                </button>
              </div>
            );
          })}
          <button className="clear-btn" onClick={clearCart}>Esvaziar pedido</button>
        </div>

        <form className="cart-summary" onSubmit={enviarPedido}>
          <h3>Finalizar Pedido</h3>

          {locked ? (
            <div className="mesa-lock">
              🪑 <strong>Mesa {mesaQr}</strong>
              <button type="button" onClick={clearMesa}>Trocar</button>
            </div>
          ) : (
            <>
              <div className="fg">
                <label htmlFor="tipo">Tipo do pedido</label>
                <select id="tipo" value={form.tipo} onChange={set('tipo')}>
                  <option value="mesa">Mesa (salão)</option>
                  <option value="entrega">Entrega</option>
                  <option value="retirada">Retirada no local</option>
                </select>
              </div>
              {isMesa && (
                <div className="fg">
                  <label htmlFor="mesa">Mesa</label>
                  <select id="mesa" value={form.mesa} onChange={set('mesa')} required>
                    <option value="">Escolha a mesa</option>
                    {Array.from({ length: config.mesas }, (_, n) => <option key={n + 1} value={n + 1}>Mesa {n + 1}</option>)}
                  </select>
                </div>
              )}
            </>
          )}

          <div className="fg">
            <label htmlFor="nome">{isMesa ? 'Nome de quem está pedindo' : 'Nome'}</label>
            <input id="nome" value={form.nome} onChange={set('nome')} maxLength={60} autoComplete="given-name" required />
          </div>
          {delivery && (
            <div className="fg">
              <label htmlFor="endereco">Endereço</label>
              <input id="endereco" placeholder="Rua, número, bairro" value={form.endereco} onChange={set('endereco')} required />
            </div>
          )}
          {!isMesa && (
            <div className="fg">
              <label htmlFor="pagamento">Pagamento</label>
              <select id="pagamento" value={form.pagamento} onChange={set('pagamento')}>
                {config.pagamentos.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          )}
          <div className="fg">
            <label htmlFor="obs">Observações</label>
            <textarea id="obs" rows="2" maxLength={300} placeholder="Sabor da bebida, ponto da carne, sem cebola..." value={form.obs} onChange={set('obs')} />
          </div>

          <div className="s-row">
            <span>Subtotal ({totalItens} {totalItens === 1 ? 'item' : 'itens'})</span>
            <span>{money(sub)}</span>
          </div>
          {delivery && (
            <div className="s-row">
              <span>Entrega</span>
              <span>{config.taxaEntrega === null ? 'A combinar' : money(config.taxaEntrega)}</span>
            </div>
          )}
          <div className="s-total">
            <span>Total</span>
            <span>{money(total)}{delivery && config.taxaEntrega === null && <small> + entrega</small>}</span>
          </div>
          <button className="chk-btn" type="submit" disabled={sending}>
            {sending ? 'Enviando...' : isMesa ? 'Enviar pedido para a cozinha' : config.whatsapp ? 'Enviar pelo WhatsApp' : 'Copiar pedido'}
          </button>
          <Link href="/cardapio" className="cont-btn">← Continuar escolhendo</Link>
        </form>
      </div>
    </>
  );
}
