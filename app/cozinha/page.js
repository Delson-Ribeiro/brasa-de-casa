'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { money } from '@/lib/cart';
import EditarPedido from '@/components/EditarPedido';

const COLS = [
  { status: 'novo',       title: 'Novos',       next: 'preparando', label: 'Começar a preparar' },
  { status: 'preparando', title: 'Preparando',  next: 'pronto',     label: 'Pronto' },
  { status: 'pronto',     title: 'Prontos',     next: 'entregue',   label: 'Entregue na mesa' },
];
const BACK = { preparando: 'novo', pronto: 'preparando', entregue: 'pronto', cancelado: 'novo' };
const LABEL = { entregue: 'Entregue', cancelado: 'Cancelado' };

const hhmm = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

function beep(ctx) {
  [0, 0.32].forEach(delay => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.start(t); o.stop(t + 0.3);
  });
}

export default function CozinhaPage() {
  const [auth, setAuth] = useState('loading'); // loading | no | yes
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');
  const [orders, setOrders] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState('');
  const [sound, setSound] = useState(false);
  const [editing, setEditing] = useState(null);
  const audio = useRef(null);
  const soundOn = useRef(false);
  const seen = useRef(null);

  useEffect(() => {
    fetch('/api/equipe', { cache: 'no-store' }).then(r => r.json()).then(d => setAuth(d.ok ? 'yes' : 'no')).catch(() => setAuth('no'));
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/pedidos', { cache: 'no-store' });
      if (r.status === 401) return setAuth('no');
      const d = await r.json();
      setOrders(d.orders); setNow(d.agora); setError('');
      if (seen.current && soundOn.current && audio.current &&
          d.orders.some(o => o.status === 'novo' && !seen.current.has(o.id))) beep(audio.current);
      seen.current = new Set(d.orders.map(o => o.id));
    } catch {
      setError('Sem conexão com o servidor. Tentando de novo...');
    }
  }, []);

  useEffect(() => {
    if (auth !== 'yes') return;
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [auth, load]);

  const login = async (e) => {
    e.preventDefault();
    setLoginError('');
    const r = await fetch('/api/equipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setPin(''); setAuth('yes'); } else setLoginError(d.error || 'Erro ao entrar.');
  };

  const logout = async () => { await fetch('/api/equipe', { method: 'DELETE' }); seen.current = null; setAuth('no'); };

  const toggleSound = () => {
    if (!sound) {
      audio.current ||= new (window.AudioContext || window.webkitAudioContext)();
      audio.current.resume();
      beep(audio.current); // toca uma vez para confirmar
    }
    soundOn.current = !sound;
    setSound(!sound);
  };

  const setStatus = async (o, status) => {
    if (status === 'cancelado' && !window.confirm(`Cancelar o pedido #${o.numero} da mesa ${o.mesa}?`)) return;
    setOrders(prev => prev.map(x => x.id === o.id ? { ...x, status } : x));
    const r = await fetch(`/api/pedidos/${o.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    if (!r.ok) setError('Não foi possível atualizar o pedido.');
    load();
  };

  if (auth === 'loading') return <div className="section">Carregando...</div>;

  if (auth === 'no') {
    return (
      <div className="auth-wrap">
        <form className="auth-card" onSubmit={login}>
          <div className="auth-logo"><img src="/logo.png" alt="Brasa de Casa" /><p>Acesso da cozinha e dos garçons</p></div>
          <div className="fg">
            <label htmlFor="pin">PIN da equipe</label>
            <input id="pin" type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={e => setPin(e.target.value)} required autoFocus />
          </div>
          {loginError && <p className="form-error">{loginError}</p>}
          <button className="sub-btn" type="submit">Entrar</button>
        </form>
      </div>
    );
  }

  const active = orders.filter(o => COLS.some(c => c.status === o.status));
  const finished = orders.filter(o => !COLS.some(c => c.status === o.status)).sort((a, b) => Date.parse(b.atualizadoEm) - Date.parse(a.atualizadoEm));

  return (
    <div className="kitchen">
      <div className="k-bar">
        <h1>Pedidos <small>({active.length} em andamento)</small></h1>
        <div className="k-actions">
          <button className={`filter-btn ${sound ? 'active' : ''}`} onClick={toggleSound}>{sound ? '🔔 Som ligado' : '🔕 Ligar som'}</button>
          <button className="filter-btn" onClick={logout}>Sair</button>
        </div>
      </div>
      {error && <p className="form-error">{error}</p>}

      <div className="k-cols">
        {COLS.map(c => {
          const list = active.filter(o => o.status === c.status);
          return (
            <section key={c.status} className="k-col">
              <h2>{c.title} <span>{list.length}</span></h2>
              {!list.length && <p className="k-empty">Nenhum pedido</p>}
              {list.map(o => (
                <article key={o.id} className={`k-card ${o.status}`}>
                  <div className="k-head">
                    <div className="k-mesa">Mesa {o.mesa}</div>
                    <div className="k-meta">#{o.numero} · {hhmm(o.criadoEm)} · há {Math.max(0, Math.floor((now - Date.parse(o.criadoEm)) / 60000))} min</div>
                  </div>
                  <div className="k-nome">{o.nome ? `👤 ${o.nome}` : 'Sem nome'}</div>
                  {o.editadoEm && <div className="k-edited">✏️ Pedido editado às {hhmm(o.editadoEm)}. Confira os itens.</div>}
                  <ul>
                    {o.itens.map((it, n) => (
                      <li key={n}>
                        <strong>{it.qty}x {it.nome}</strong>{it.escolha && <strong className="k-escolha"> — {it.escolha}</strong>}
                        {it.extras.map(x => <div className="k-extra" key={x.nome}>+ {x.qty}x {x.nome}{it.qty > 1 ? ' (em cada)' : ''}</div>)}
                      </li>
                    ))}
                  </ul>
                  {o.obs && <div className="k-obs">📝 {o.obs}</div>}
                  <div className="k-total">{money(o.total)}</div>
                  <div className="k-btns">
                    <button className="k-main" onClick={() => setStatus(o, c.next)}>{c.label}</button>
                    {BACK[o.status] && <button className="k-sec" onClick={() => setStatus(o, BACK[o.status])}>↩ Voltar</button>}
                    <button className="k-sec" onClick={() => setEditing(o)}>✏️ Editar</button>
                    <button className="k-sec danger" onClick={() => setStatus(o, 'cancelado')}>Cancelar</button>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>

      {editing && <EditarPedido order={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}

      <details className="k-done">
        <summary>Finalizados nas últimas 6 horas ({finished.length})</summary>
        {finished.map(o => (
          <div key={o.id} className="k-done-row">
            <span>
              <strong>Mesa {o.mesa}</strong> · <strong className="k-done-nome">{o.nome || 'Sem nome'}</strong>{o.editadoEm && <em className="k-edited-tag"> ✏️ editado</em>}
              <span className="k-done-det"> · #{o.numero} · {hhmm(o.criadoEm)} · {money(o.total)}<br />{o.itens.map(i => `${i.qty}x ${i.nome}${i.escolha ? ` (${i.escolha})` : ''}`).join(', ')}</span>
            </span>
            <span className={`k-tag ${o.status}`}>{LABEL[o.status]}</span>
            <button className="k-sec" onClick={() => setEditing(o)}>✏️ Editar</button>
            <button className="k-sec" onClick={() => setStatus(o, BACK[o.status])}>↩ Reabrir</button>
          </div>
        ))}
      </details>
    </div>
  );
}
