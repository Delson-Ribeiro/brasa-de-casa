'use client';

import { createContext, useContext } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data: session, status } = useSession();

  const user     = session?.user   || null;
  const token    = session?.backendToken || null;
  const loading  = status === 'loading';
  const isAuth   = status === 'authenticated';
  const isAdmin  = user?.role === 'admin';
  const isLoja   = user?.role === 'loja' || isAdmin;

  const loginGoogle = () => signIn('google');
  const logout      = () => signOut({ callbackUrl: '/' });

  const apiFetch = async (url, options = {}) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    return res.json();
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuth, isAdmin, isLoja, loginGoogle, logout, apiFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
