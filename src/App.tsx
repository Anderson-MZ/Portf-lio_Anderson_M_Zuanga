/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Loader from './components/Loader';
import PublicPortfolio from './components/PublicPortfolio';
import AdminPanel from './components/AdminPanel';
import { Cpu, Terminal, Lock, X, RefreshCw, Eye } from 'lucide-react';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

  // Auto-reload indicator triggered when database changes are saved
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Authentication Fields
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    // Check if user session already exists in standard localStorage
    const savedToken = localStorage.getItem('amz_admin_token');
    if (savedToken) {
      setAdminToken(savedToken);
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('amz_admin_token', data.token);
        setAdminToken(data.token);
        setShowLoginModal(false);
        setIsAdminView(true);
        setPassword('');
      } else {
        setLoginError(data.error || 'Credenciais inválidas fornecidas.');
      }
    } catch (err) {
      setLoginError('Impossível comunicar com a retaguarda do servidor.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem('amz_admin_token');
    setAdminToken(null);
    setIsAdminView(false);
  };

  const triggerReload = () => {
    setReloadTrigger(prev => prev + 1);
  };

  if (!loaded) {
    return <Loader onComplete={() => setLoaded(true)} />;
  }

  return (
    <>
      {/* Route views based on admin mode authorization */}
      {isAdminView && adminToken ? (
        <AdminPanel 
          token={adminToken} 
          onLogout={handleLogout} 
          onReload={triggerReload} 
        />
      ) : (
        <PublicPortfolio 
          onAdminLoginTrigger={() => {
            if (adminToken) {
              setIsAdminView(true);
            } else {
              setShowLoginModal(true);
            }
          }} 
          reloadTrigger={reloadTrigger}
        />
      )}

      {/* SECURE POPUP DIALOG FORM CHALLENGE */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md">
          <div className="bg-zinc-90 w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-6 relative shadow-2xl animate-fade-in text-white">
            
            {/* Close button modal */}
            <button 
              onClick={() => {
                setShowLoginModal(false);
                setLoginError(null);
              }}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-850 text-zinc-400"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Shield lock header icon representation */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center rounded-2xl mb-3">
                <Lock className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-widest">Painel Administrativo</h3>
              <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wider font-mono">Verificação Criptográfica</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-zinc-400 font-mono uppercase tracking-widest mb-1.5 font-bold">Utilizador Admin</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 font-mono uppercase tracking-widest mb-1.5 font-bold">Chave de Conexão</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Introduza a palavra-passe..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50 placeholder:text-zinc-700"
                  required
                />
              </div>

              {/* Informative credentials guide help popup */}
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-850 text-[10px] text-zinc-450 leading-relaxed font-mono">
                💡 <span className="text-zinc-300 font-bold">Ajuda de acesso teste:</span><br />
                Utilizador: <span className="text-emerald-400 font-bold leading-none">admin</span><br />
                Senha: <span className="text-emerald-400 font-semibold leading-none">itel2026</span>
              </div>

              {loginError && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/15 text-rose-450 text-[11px] font-bold rounded-xl text-center">
                  ⚠️ {loginError}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loginLoading}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 font-extrabold text-[11px] uppercase tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(16,185,129,0.15)]"
              >
                {loginLoading ? (
                  <>
                    <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                    Autenticando...
                  </>
                ) : (
                  'Entrar com Segurança'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
