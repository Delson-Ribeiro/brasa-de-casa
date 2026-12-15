'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const STATUS_LABELS = { pendente: '🟡 Pendente', confirmado: '🔵 Confirmado', enviado: '🟠 Enviado', entregue: '🟢 Entregue', cancelado: '🔴 Cancelado' };

export default function AdminPage() {
  const { isLoja, isAuth, loading, apiFetch } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('pedidos');
  const [orders, setOrders]     = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers]       = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!loading && (!isAuth || !isLoja)) router.push('/login');
  }, [loading, isAuth, isLoja]);

  useEffect(() => {
    if (!isLoja) return;
    fetchData();
  }, [tab, isLoja]);

  const fetchData = async () => {
    setLoadingData(true);
    if (tab === 'pedidos') {
      const d = await apiFetch('/api/orders');
      if (d.success) setOrders(d.data);
    } else if (tab === 'produtos') {
      const d = await apiFetch('/api/products');
      if (d.success) setProducts(d.data);
    } else if (tab === 'usuarios') {
      const d = await apiFetch('/api/users');
      if (d.success) setUsers(d.data);
    }
    setLoadingData(false);
  };

  const atualizarStatus = async (id, status) => {
    await apiFetch(`/api/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
    fetchData();
  };

  const toggleProduto = async (id, available) => {
    await apiFetch(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify({ available: !available }) });
    fetchData();
  };

  if (loading) return <div className="section" style={{ textAlign: 'center' }}>Carregando...</div>;

  return (
    <>
      <div className="page-header">
        <div className="ph-inner">
          <h1>🛠️ Painel Administrativo</h1>
          <p>Gerencie pedidos, produtos e usuários da Brasa de Casa</p>
        </div>
      </div>

      <div className="admin-tabs">
        {['pedidos', 'produtos', 'usuarios'].map(t => (
          <button key={t} className={`filter-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {{ pedidos: '📦 Pedidos', produtos: '🍔 Produtos', usuarios: '👥 Usuários' }[t]}
          </button>
        ))}
      </div>

      <div className="section">
        {loadingData && <p style={{ color: 'var(--gray)' }}>Carregando dados...</p>}

        {/* ── PEDIDOS ── */}
        {tab === 'pedidos' && !loadingData && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Nº Pedido</th><th>Cliente</th><th>Total</th><th>Status</th><th>Data</th><th>Ação</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><strong>{o.order_number}</strong></td>
                    <td>{o.client_name}</td>
                    <td>R$ {parseFloat(o.total).toFixed(2)}</td>
                    <td><span className={`status-badge status-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                    <td>{new Date(o.created_at).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <select value={o.status} onChange={e => atualizarStatus(o.id, e.target.value)} className="status-select">
                        {Object.keys(STATUS_LABELS).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
                {!orders.length && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--gray)' }}>Nenhum pedido encontrado.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* ── PRODUTOS ── */}
        {tab === 'produtos' && !loadingData && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Nome</th><th>Categoria</th><th>Preço</th><th>Promo</th><th>Disponível</th><th>Ação</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category}</td>
                    <td>R$ {parseFloat(p.price).toFixed(2)}</td>
                    <td>{p.promo ? '✅' : '—'}</td>
                    <td><span style={{ color: p.available ? 'var(--green)' : '#e74c3c' }}>{p.available ? '✅ Sim' : '❌ Não'}</span></td>
                    <td>
                      <button className="add-btn" style={{ fontSize: '0.75rem' }} onClick={() => toggleProduto(p.id, p.available)}>
                        {p.available ? 'Desativar' : 'Ativar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── USUÁRIOS ── */}
        {tab === 'usuarios' && !loadingData && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Nome</th><th>E-mail</th><th>Role</th><th>Cadastro</th><th>Ativo</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                    <td>{new Date(u.created_at).toLocaleDateString('pt-BR')}</td>
                    <td>{u.active ? '✅' : '❌'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
