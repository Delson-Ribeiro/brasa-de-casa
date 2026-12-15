'use client';

import { useEffect, useState } from 'react';

const STEPS = [
  { key: 'novo', label: 'Recebido' },
  { key: 'preparando', label: 'Preparando' },
  { key: 'pronto', label: 'Pronto' },
  { key: 'entregue', label: 'Entregue' },
];

export default function PedidoStatus({ id, numero, onClose }) {
  const [info, setInfo] = useState(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const r = await fetch(`/api/pedidos/${id}`, { cache: 'no-store' });
        if (r.status === 404) return onClose();
        const d = await r.json();
        if (!stop) { setInfo(d); setOffline(false); }
      } catch { if (!stop) setOffline(true); }
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => { stop = true; clearInterval(t); };
  }, [id, onClose]);

  const status = info?.status || 'novo';
  const cancelado = status === 'cancelado';
  const at = STEPS.findIndex(s => s.key === status);
  const done = status === 'entregue' || cancelado;

  return (
    <div className="status-card" role="status">
      <div className="status-top">
        <div>
          <div className="status-num">Pedido #{numero}</div>
          {info && <div className="status-mesa">Mesa {info.mesa}{info.nome ? ` · ${info.nome}` : ''}</div>}
        </div>
        {done && <button className="m-add" onClick={onClose}>Fazer novo pedido</button>}
      </div>

      {cancelado
        ? <p className="status-msg bad">Este pedido foi cancelado. Fale com o garçom.</p>
        : (
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.key} className={i < at ? 'done' : i === at ? 'now' : ''}>{s.label}</li>
            ))}
          </ol>
        )}

      {!done && <p className="status-msg">Pedido enviado para a cozinha! Esta tela atualiza sozinha.</p>}
      {status === 'pronto' && <p className="status-msg good">Seu pedido está pronto e já vai para a mesa. 🍔</p>}
      {offline && <p className="status-msg bad">Sem conexão. Tentando de novo...</p>}
    </div>
  );
}
