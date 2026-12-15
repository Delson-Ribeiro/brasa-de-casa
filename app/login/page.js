'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function LoginPage() {
  const { loginGoogle, apiFetch, isAuth, user } = useAuth();
  const { showToast } = useCart();
  const router = useRouter();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm]       = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', confirm: '' });

  if (!process.env.NEXT_PUBLIC_API_URL) {
    return (
      <div className="auth-wrap">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div className="auth-logo"><img src="/logo.png" alt="Brasa de Casa" /></div>
          <h2 style={{ color: 'var(--green)', marginBottom: 8 }}>Login em breve</h2>
          <p style={{ color: 'var(--gray)', marginBottom: 20 }}>Você não precisa de conta para fazer seu pedido.</p>
          <button className="sub-btn" onClick={() => router.push('/cardapio')}>Ver Cardápio</button>
        </div>
      </div>
    );
  }

  if (isAuth) {
    return (
      <div className="auth-wrap">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          {user?.image && <img src={user.image} alt={user.name} style={{ width: 64, borderRadius: '50%', marginBottom: 12 }} />}
          <h2 style={{ color: 'var(--green)' }}>Olá, {user?.name}! 🍔</h2>
          <p style={{ color: 'var(--gray)', margin: '8px 0 20px' }}>Você já está conectado.</p>
          <button className="btn-w" style={{ background: 'var(--green)', color: 'white' }} onClick={() => router.push('/')}>Ir para a loja</button>
          {(user?.role === 'admin' || user?.role === 'loja') && (
            <button className="cont-btn" style={{ display: 'block', marginTop: 10 }} onClick={() => router.push('/admin')}>Painel Admin</button>
          )}
        </div>
      </div>
    );
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(loginForm) });
    setLoading(false);
    if (data.success) {
      showToast('Login realizado! Bem-vindo(a)! 🍔');
      router.push('/');
    } else {
      showToast(data.message || 'Erro ao fazer login.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirm)
      return showToast('As senhas não coincidem.');
    setLoading(true);
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: registerForm.name, email: registerForm.email, password: registerForm.password }),
    });
    setLoading(false);
    if (data.success) {
      showToast('Cadastro realizado! Bem-vindo(a)! 🎉');
      router.push('/');
    } else {
      showToast(data.message || 'Erro ao cadastrar.');
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/logo.png" alt="Brasa de Casa" />
          <p>Acesse sua conta ou crie uma nova</p>
        </div>

        {/* Login com Google */}
        <button className="google-btn" onClick={loginGoogle}>
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.1-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7l-6.5 5C9.5 39.5 16.3 44 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.5-2.6 4.6-4.9 6l6.2 5.2C40.3 35.8 44 30.3 44 24c0-1.3-.1-2.7-.4-4z"/></svg>
          Continuar com Google
        </button>

        <div className="divider"><span>ou</span></div>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Entrar</button>
          <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Cadastrar</button>
        </div>

        {tab === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="fg">
              <label>E-mail</label>
              <input type="email" placeholder="seu@email.com" value={loginForm.email}
                onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="fg">
              <label>Senha</label>
              <input type="password" placeholder="••••••••" value={loginForm.password}
                onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} required />
            </div>
            <button className="sub-btn" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister}>
            <div className="fg">
              <label>Nome completo</label>
              <input type="text" placeholder="Seu nome" value={registerForm.name}
                onChange={e => setRegisterForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="fg">
              <label>E-mail</label>
              <input type="email" placeholder="seu@email.com" value={registerForm.email}
                onChange={e => setRegisterForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="fg">
              <label>Senha</label>
              <input type="password" placeholder="Mínimo 8 caracteres" value={registerForm.password}
                onChange={e => setRegisterForm(p => ({ ...p, password: e.target.value }))} required minLength={8} />
            </div>
            <div className="fg">
              <label>Confirmar senha</label>
              <input type="password" placeholder="Repita a senha" value={registerForm.confirm}
                onChange={e => setRegisterForm(p => ({ ...p, confirm: e.target.value }))} required />
            </div>
            <button className="sub-btn" type="submit" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Criar Conta'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
