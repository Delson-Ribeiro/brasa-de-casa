'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import config from '@/data/config';
import products from '@/data/products';
import { money, byId, unitPrice, extraGroups, subtotal } from '@/lib/cart';
import { linhaParaEdicao } from '@/lib/pedido';

const menu = products.filter(p => p.cat !== 'adicional');
const sameLine = (a, b) => a.id === b.id && a.choice === b.choice && JSON.stringify(a.extras) === JSON.stringify(b.extras);

// Janela da equipe para corrigir um pedido (também depois de finalizado)
export default function EditarPedido({ order, onClose, onSaved }) {
  const perdidos = [];
  const [draft, setDraft] = useState(() => ({
    mesa: String(order.mesa),
    nome: order.nome || '',
    obs: order.obs || '',
    itens: order.itens.flatMap(l => {
      const x = linhaParaEdicao(l);
      if (!x) perdidos.push(l.nome);
      return x ? [x] : [];
    }),
  }));
  const [novo, setNovo] = useState({ id: '', choice: '' });
  const [erro, setErro] = useState('');
  const [saving, setSaving] = useState(false);
  const [removidos] = useState(perdidos);

  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);

  const set = f => e => setDraft(d => ({ ...d, [f]: e.target.value }));
  const setLine = (i, fn) => setDraft(d => ({ ...d, itens: d.itens.map((l, n) => n === i ? fn(l) : l).filter(l => l.qty > 0) }));
  const extra = (i, key, delta) => setLine(i, l => {
    const q = Math.max(0, Math.min(10, (l.extras[key] || 0) + delta));
    const ex = { ...l.extras, [key]: q };
    if (!q) delete ex[key];
    return { ...l, extras: ex };
  });

  const escolhido = novo.id ? byId(Number(novo.id)) : null;
  const add = () => {
    if (!escolhido) return;
    if (escolhido.choices && !novo.choice) return setErro(`Escolha o sabor de "${escolhido.name}".`);
    setErro('');
    const line = { id: escolhido.id, qty: 1, extras: {}, choice: escolhido.choices ? novo.choice : '' };
    setDraft(d => d.itens.some(l => sameLine(l, line))
      ? { ...d, itens: d.itens.map(l => sameLine(l, line) ? { ...l, qty: l.qty + 1 } : l) }
      : { ...d, itens: [...d.itens, line] });
    setNovo({ id: '', choice: '' });
  };

  const total = subtotal(draft.itens);

  const salvar = async () => {
    setErro('');
    setSaving(true);
    try {
      const r = await fetch(`/api/pedidos/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ edit: { mesa: Number(draft.mesa), nome: draft.nome, obs: draft.obs, itens: draft.itens } }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return setErro(d.error || 'Não foi possível salvar.');
      onSaved();
    } catch {
      setErro('Sem conexão. Tente de novo.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="overlay open" onClick={onClose}>
      <div className="modal extras-modal edit-modal" role="dialog" aria-modal="true" aria-label="Editar pedido" onClick={e => e.stopPropagation()}>
        <h3>Editar pedido #{order.numero}</h3>

        <div className="ed-grid">
          <div className="fg">
            <label htmlFor="ed-mesa">Mesa</label>
            <select id="ed-mesa" value={draft.mesa} onChange={set('mesa')}>
              {Array.from({ length: config.mesas }, (_, n) => <option key={n + 1} value={n + 1}>Mesa {n + 1}</option>)}
            </select>
          </div>
          <div className="fg">
            <label htmlFor="ed-nome">Nome do cliente</label>
            <input id="ed-nome" value={draft.nome} maxLength={60} onChange={set('nome')} />
          </div>
        </div>
        <div className="fg">
          <label htmlFor="ed-obs">Observações</label>
          <textarea id="ed-obs" rows="2" maxLength={300} value={draft.obs} onChange={set('obs')} />
        </div>

        {removidos.length > 0 && <p className="form-error">Estes itens não existem mais no cardápio e serão removidos: {removidos.join(', ')}.</p>}

        <h4 className="ed-h">Itens</h4>
        {draft.itens.map((l, i) => {
          const p = byId(l.id);
          return (
            <div className="ed-line" key={i}>
              <div className="ed-top">
                <div>
                  <strong>{p.name}</strong>{l.choice && <strong className="k-escolha"> — {l.choice}</strong>}
                  <div className="ed-price">{money(unitPrice(l) * l.qty)}</div>
                </div>
                <div className="qty-row">
                  <button className="qty-btn" aria-label={`Diminuir ${p.name}`} onClick={() => setLine(i, x => ({ ...x, qty: x.qty - 1 }))}>−</button>
                  <span className="qty-n">{l.qty}</span>
                  <button className="qty-btn" aria-label={`Aumentar ${p.name}`} onClick={() => setLine(i, x => ({ ...x, qty: Math.min(20, x.qty + 1) }))}>+</button>
                </div>
              </div>
              {p.cat === 'hamburguer' && (
                <details>
                  <summary>Adicionais{Object.keys(l.extras).length ? ` (${Object.values(l.extras).reduce((s, n) => s + n, 0)})` : ''}</summary>
                  {extraGroups().flatMap(g => g.options.map(o => {
                    const key = `${g.id}:${o}`;
                    return (
                      <div className="extra-row" key={key}>
                        <span>{o} · {money(g.price)}</span>
                        <div className="qty-row">
                          <button className="qty-btn" aria-label={`Tirar ${o} de ${p.name}`} disabled={!l.extras[key]} onClick={() => extra(i, key, -1)}>−</button>
                          <span className="qty-n">{l.extras[key] || 0}</span>
                          <button className="qty-btn" aria-label={`Colocar ${o} em ${p.name}`} onClick={() => extra(i, key, 1)}>+</button>
                        </div>
                      </div>
                    );
                  }))}
                </details>
              )}
            </div>
          );
        })}
        {!draft.itens.length && <p className="k-empty">Sem itens. Inclua pelo menos um, ou cancele o pedido.</p>}

        <div className="ed-add">
          <select aria-label="Item para incluir" value={novo.id} onChange={e => { setNovo({ id: e.target.value, choice: '' }); setErro(''); }}>
            <option value="">+ Incluir item...</option>
            {menu.map(p => <option key={p.id} value={p.id}>{p.name} · {money(p.price)}{p.avail ? '' : ' (esgotado)'}</option>)}
          </select>
          {escolhido?.choices && (
            <select aria-label="Sabor" value={novo.choice} onChange={e => setNovo(n => ({ ...n, choice: e.target.value }))}>
              <option value="">Sabor...</option>
              {escolhido.choices.map(c => <option key={c}>{c}</option>)}
            </select>
          )}
          <button className="k-sec" disabled={!escolhido} onClick={add}>Incluir</button>
        </div>

        <div className="ed-total"><span>Total</span><strong>{money(total)}</strong></div>
        {erro && <p className="form-error">{erro}</p>}

        <div className="m-btns">
          <button className="m-cancel" onClick={onClose}>Cancelar</button>
          <button className="m-add" disabled={saving || !draft.itens.length} onClick={salvar}>{saving ? 'Salvando...' : 'Salvar alterações'}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
