/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Lock, LogOut, FileText, BarChart3, Mail, Plus, Trash2, Edit2, 
  Settings, Key, AlertCircle, CheckCircle2, Sliders, FolderGit2, 
  Award, Briefcase, ChevronRight, Eye, RefreshCw, Smartphone
} from 'lucide-react';
import { 
  Profile, Skill, Certificate, Experience, Project, BlogPost, ContactMessage, Stats 
} from '../types';

interface AdminPanelProps {
  token: string;
  onLogout: () => void;
  onReload: () => void;
}

export default function AdminPanel({ token, onLogout, onReload }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'messages' | 'skills' | 'projects' | 'certificates' | 'blog' | 'stats' | 'security'>('profile');
  
  // States for database entities
  const [profile, setProfile] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [blog, setBlog] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  // Status/Alerts feedback states
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form Editor Auxiliary States
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Password fields
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  // Add/Edit dynamic forms placeholders
  const [skillForm, setSkillForm] = useState<Partial<Skill>>({ name: '', percentage: 80, category: 'hardware' });
  const [projectForm, setProjectForm] = useState<Partial<Project>>({ 
    title: '', description: '', category: 'web', technologies: [], githubUrl: '', demoUrl: '', imageUrl: '' 
  });
  const [certForm, setCertForm] = useState<Partial<Certificate>>({ 
    title: '', description: '', date: '2026', imageUrl: '', verifyUrl: '' 
  });
  const [blogForm, setBlogForm] = useState<Partial<BlogPost>>({ 
    title: '', category: 'Redes', content: '', excerpt: '', imageUrl: '', readTime: '5 min leitura' 
  });

  // Load database items on mount
  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      if (activeTab === 'profile') {
        const res = await fetch('/api/profile');
        const data = await res.json();
        setProfile(data);
      } else if (activeTab === 'messages') {
        const res = await fetch('/api/messages', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setMessages(data);
      } else if (activeTab === 'skills') {
        const res = await fetch('/api/skills');
        const data = await res.json();
        setSkills(data);
      } else if (activeTab === 'projects') {
        const res = await fetch('/api/projects');
        const data = await res.json();
        setProjects(data);
      } else if (activeTab === 'certificates') {
        const res = await fetch('/api/certificates');
        const data = await res.json();
        setCertificates(data);
      } else if (activeTab === 'blog') {
        const res = await fetch('/api/blog');
        const data = await res.json();
        setBlog(data);
      } else if (activeTab === 'stats') {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      triggerFeedback('error', 'Falha ao conectar ao servidor. Verifique a ligação.');
    } finally {
      setLoading(false);
    }
  };

  const triggerFeedback = (type: 'success' | 'error', msg: string) => {
    setFeedback({ type, message: msg });
    setTimeout(() => setFeedback(null), 5000);
  };

  // Profile Save
  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        triggerFeedback('success', 'Perfil profissional atualizado com sucesso.');
        onReload();
      } else {
        triggerFeedback('error', 'Erro ao salvar alterações do perfil.');
      }
    } catch (err) {
      triggerFeedback('error', 'Conexão falhou.');
    } finally {
      setLoading(false);
    }
  };

  // Stats Save
  const handleStatsSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stats) return;
    setLoading(true);
    try {
      const res = await fetch('/api/stats', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(stats)
      });
      if (res.ok) {
        triggerFeedback('success', 'Contadores e estatísticas de Anderson gravados com sucesso.');
        onReload();
      } else {
        triggerFeedback('error', 'Houve um erro no processamento das estatísticas.');
      }
    } catch (err) {
      triggerFeedback('error', 'Servidor inacessível.');
    } finally {
      setLoading(false);
    }
  };

  // Messages operations
  const markMessageRead = async (id: string) => {
    try {
      const res = await fetch(`/api/messages/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
        onReload();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteMessage = async (id: string) => {
    if (!confirm('Deseja realmente eliminar esta mensagem de contacto de forma permanente?')) return;
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== id));
        triggerFeedback('success', 'Mensagem eliminada com sucesso.');
        setSelectedMessage(null);
      }
    } catch (err) {
      triggerFeedback('error', 'Falha ao deletar contacto.');
    }
  };

  // Skill CRUD
  const handleSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillForm.name || !skillForm.percentage) return;
    setLoading(true);
    try {
      const url = editingItemId ? `/api/skills/${editingItemId}` : '/api/skills';
      const method = editingItemId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(skillForm)
      });
      if (res.ok) {
        triggerFeedback('success', editingItemId ? 'Competência editada com sucesso.' : 'Nova competência adicionada.');
        setSkillForm({ name: '', percentage: 80, category: 'hardware' });
        setEditingItemId(null);
        fetchAdminData();
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Falha na submissão.');
    } finally {
      setLoading(false);
    }
  };

  const deleteSkill = async (id: string) => {
    if (!confirm('Eliminar esta competência do portfólio?')) return;
    try {
      const res = await fetch(`/api/skills/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSkills(prev => prev.filter(s => s.id !== id));
        triggerFeedback('success', 'Competência eliminada do portfólio.');
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Erro.');
    }
  };

  // Project CRUD
  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.description || !projectForm.imageUrl) {
      triggerFeedback('error', 'Preencha o título, descrição e link de imagem.');
      return;
    }
    setLoading(true);
    try {
      const url = editingItemId ? `/api/projects/${editingItemId}` : '/api/projects';
      const method = editingItemId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projectForm)
      });
      if (res.ok) {
        triggerFeedback('success', editingItemId ? 'Projeto alterado com sucesso.' : 'Novo projeto inserido no portfólio.');
        setProjectForm({ title: '', description: '', category: 'web', technologies: [], githubUrl: '', demoUrl: '', imageUrl: '' });
        setEditingItemId(null);
        fetchAdminData();
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Aconteceu um erro no servidor.');
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id: string) => {
    if (!confirm('Eliminar este projeto permanentemente?')) return;
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== id));
        triggerFeedback('success', 'Projeto retirado do portfólio.');
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Sem ligação.');
    }
  };

  // Certificate CRUD
  const handleCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.title || !certForm.description || !certForm.imageUrl) {
      triggerFeedback('error', 'Indique título, data, descrição e imagem.');
      return;
    }
    setLoading(true);
    try {
      const url = editingItemId ? `/api/certificates/${editingItemId}` : '/api/certificates';
      const method = editingItemId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(certForm)
      });
      if (res.ok) {
        triggerFeedback('success', editingItemId ? 'Certificado alterado.' : 'Certificado adicionado.');
        setCertForm({ title: '', description: '', date: '2026', imageUrl: '', verifyUrl: '' });
        setEditingItemId(null);
        fetchAdminData();
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Erro ao salvar.');
    } finally {
      setLoading(false);
    }
  };

  const deleteCert = async (id: string) => {
    if (!confirm('Eliminar este certificado?')) return;
    try {
      const res = await fetch(`/api/certificates/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setCertificates(prev => prev.filter(c => c.id !== id));
        triggerFeedback('success', 'Certificado eliminado.');
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Tente novamente.');
    }
  };

  // Blog CRUD
  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title || !blogForm.content || !blogForm.imageUrl) {
      triggerFeedback('error', 'Por favor, indique um título, link de imagem e o conteúdo.');
      return;
    }
    setLoading(true);
    try {
      const url = editingItemId ? `/api/blog/${editingItemId}` : '/api/blog';
      const method = editingItemId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(blogForm)
      });
      if (res.ok) {
        triggerFeedback('success', editingItemId ? 'Artigo atualizado.' : 'Artigo publicado no blog do portfólio.');
        setBlogForm({ title: '', category: 'Redes', content: '', excerpt: '', imageUrl: '', readTime: '5 min leitura' });
        setEditingItemId(null);
        fetchAdminData();
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Falha no processamento.');
    } finally {
      setLoading(false);
    }
  };

  const deleteBlogPost = async (id: string) => {
    if (!confirm('Eliminar artigo de blog de forma irrevogável?')) return;
    try {
      const res = await fetch(`/api/blog/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setBlog(prev => prev.filter(b => b.id !== id));
        triggerFeedback('success', 'Artigo de blog eliminado.');
        onReload();
      }
    } catch (err) {
      triggerFeedback('error', 'Bloqueio do servidor.');
    }
  };

  // Change Password
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      triggerFeedback('error', 'Preencha a senha atual e a nova senha.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      triggerFeedback('error', 'A nova senha e a confirmação não coincidem.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      const resData = await res.json();
      if (res.ok) {
        triggerFeedback('success', 'Senha administrativa alterada com segurança máxima.');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        triggerFeedback('error', resData.error || 'Erro no processo de redefinição de chave.');
      }
    } catch (err) {
      triggerFeedback('error', 'Falta de comunicação de rede.');
    } finally {
      setLoading(false);
    }
  };

  // Helpers to select images directly inside forms using tech-tuned placeholders
  const selectStockImage = (url: string, type: 'project' | 'cert' | 'blog' | 'profile') => {
    if (type === 'project') setProjectForm(prev => ({ ...prev, imageUrl: url }));
    if (type === 'cert') setCertForm(prev => ({ ...prev, imageUrl: url }));
    if (type === 'blog') setBlogForm(prev => ({ ...prev, imageUrl: url }));
    if (type === 'profile' && profile) setProfile(prev => prev ? ({ ...prev, imageUrl: url }) : null);
  };

  const techStockImages = [
    { name: 'Engenharia Redes CCNA', url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60' },
    { name: 'Bancada e Hardware TI', url: 'https://images.unsplash.com/photo-1591405351990-4726e33df58d?w=800&auto=format&fit=crop&q=60' },
    { name: 'Código & PHP IDE', url: 'https://images.unsplash.com/photo-1510519138101-570d1dca3d66?w=800&auto=format&fit=crop&q=60' },
    { name: 'Servidor Windows/Linux Rack', url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=60' },
    { name: 'Segurança & CCTV', url: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=60' },
    { name: 'Tecnico no Lab', url: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=800&auto=format&fit=crop&q=60' }
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col md:flex-row">
      
      {/* Sidebar de Administração */}
      <aside className="w-full md:w-80 bg-zinc-900 border-b md:border-b-0 md:border-r border-zinc-800 p-6 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center gap-3 mb-8 pb-6 border-b border-zinc-800">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-zinc-950 font-bold">
              AM
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-100">Anderson M. Z.</h2>
              <p className="text-[10px] text-emerald-400 font-mono tracking-wider">MODO ADMINISTRADOR</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button 
              onClick={() => { setActiveTab('profile'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'profile' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <Settings className="w-4 h-4" />
                Definições de Perfil
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('messages'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'messages' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <Mail className="w-4 h-4" />
                Mensagens de Contacto
                {messages.filter(m => !m.read).length > 0 && (
                  <span className="bg-emerald-500 text-zinc-950 font-extrabold text-[9px] px-1.5 py-0.5 rounded-full">
                    {messages.filter(m => !m.read).length}
                  </span>
                )}
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('skills'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'skills' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <Sliders className="w-4 h-4" />
                Competências Técnicas
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('projects'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'projects' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <FolderGit2 className="w-4 h-4" />
                Gestão de Projetos
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('certificates'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'certificates' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <Award className="w-4 h-4" />
                Certificados (CCNA/Web)
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('blog'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'blog' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <FileText className="w-4 h-4" />
                Artigos do Blog
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('stats'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'stats' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4" />
                Indicadores & Estatísticas
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button 
              onClick={() => { setActiveTab('security'); setEditingItemId(null); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeTab === 'security' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <span className="flex items-center gap-3">
                <Key className="w-4 h-4" />
                Mudar Chave (Acesso)
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>
          </nav>
        </div>

        {/* Footer actions inside Sidebar */}
        <div className="mt-8 pt-6 border-t border-zinc-800 space-y-3">
          <button 
            onClick={fetchAdminData}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-zinc-800 border border-zinc-700/50 hover:bg-zinc-750 text-zinc-300 font-medium text-xs rounded-xl transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar Dados
          </button>
          
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 font-bold text-xs rounded-xl transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair do Painel Admin
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 max-w-5xl overflow-y-auto">
        
        {/* Flash dynamic feedback notices */}
        {feedback && (
          <div className={`p-4 rounded-xl border mb-6 flex items-start gap-3 transition-all ${feedback.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
            {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <div>
              <p className="text-xs font-semibold leading-relaxed">{feedback.message}</p>
            </div>
          </div>
        )}

        {/* LOADING INDICATOR METER */}
        {loading && !profile && !messages.length && !skills.length && (
          <div className="flex items-center gap-3 text-zinc-400 font-mono text-xs py-10">
            <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
            <span>A carregar repositório de dados...</span>
          </div>
        )}

        {/* TAB 1: EDIT PROFILE */}
        {activeTab === 'profile' && profile && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Definições de Perfil</h2>
              <p className="text-xs text-zinc-400">Configure a identidade principal, frase de impacto, textos biografados e dados diretos para o currículo.</p>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Nome do Profissional</label>
                    <input 
                      type="text" 
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Cargo Principal (Hero Title)</label>
                    <input 
                      type="text" 
                      value={profile.subtitle}
                      onChange={(e) => setProfile({ ...profile, subtitle: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Sub-cargos de TI (Títulos que rodam no banner, um por linha)</label>
                  <textarea 
                    value={profile.titles.join('\n')}
                    onChange={(e) => setProfile({ ...profile, titles: e.target.value.split('\n') })}
                    rows={3}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                    placeholder="Instale um cargo em cada linha para animação fluida..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Descrição Curta (Hero Intro)</label>
                  <textarea 
                    value={profile.aboutIntro}
                    onChange={(e) => setProfile({ ...profile, aboutIntro: e.target.value })}
                    rows={2}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Biografia Detalhada (História e Trajetória)</label>
                  <textarea 
                    value={profile.biography}
                    onChange={(e) => setProfile({ ...profile, biography: e.target.value })}
                    rows={5}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-100 leading-relaxed focus:outline-none focus:border-emerald-500/50"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">A nossa Missão</label>
                    <textarea 
                      value={profile.mission}
                      onChange={(e) => setProfile({ ...profile, mission: e.target.value })}
                      rows={3}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">A nossa Visão</label>
                    <textarea 
                      value={profile.vision}
                      onChange={(e) => setProfile({ ...profile, vision: e.target.value })}
                      rows={3}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Lista de Valores Principais (um por linha)</label>
                  <textarea 
                    value={profile.valores.join('\n')}
                    onChange={(e) => setProfile({ ...profile, valores: e.target.value.split('\n') })}
                    rows={4}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                    required
                  />
                </div>

                <div className="pt-4 border-t border-zinc-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">E-mail Corporativo</label>
                    <input 
                      type="email" 
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Localização de Trabalho</label>
                    <input 
                      type="text" 
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none..."
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Contacto Principal</label>
                    <input 
                      type="text" 
                      value={profile.telephones[0] || ''}
                      onChange={(e) => {
                        const tel = [...profile.telephones];
                        tel[0] = e.target.value;
                        setProfile({ ...profile, telephones: tel });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Contacto Secundário</label>
                    <input 
                      type="text" 
                      value={profile.telephones[1] || ''}
                      onChange={(e) => {
                        const tel = [...profile.telephones];
                        tel[1] = e.target.value;
                        setProfile({ ...profile, telephones: tel });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none..."
                    />
                  </div>
                </div>

                {/* Social media links */}
                <div className="pt-4 border-t border-zinc-800 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Hiperligações de Redes Sociais</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-zinc-400 font-mono mb-1">GitHub</label>
                      <input 
                        type="url" 
                        value={profile.github || ''} 
                        onChange={(e) => setProfile({ ...profile, github: e.target.value })} 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 font-mono mb-1">LinkedIn</label>
                      <input 
                        type="url" 
                        value={profile.linkedin || ''} 
                        onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })} 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 font-mono mb-1">WhatsApp URL completo</label>
                      <input 
                        type="url" 
                        value={profile.whatsapp || ''} 
                        onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })} 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 font-mono mb-1">Facebook</label>
                      <input 
                        type="url" 
                        value={profile.facebook || ''} 
                        onChange={(e) => setProfile({ ...profile, facebook: e.target.value })} 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs" 
                      />
                    </div>
                  </div>
                </div>

              </div>

              <div className="flex justify-end gap-3">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-zinc-950 font-bold text-xs rounded-xl transition"
                >
                  {loading ? 'A guardar alterações...' : 'Gravar Alterações de Perfil'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: CONTACT MESSAGES */}
        {activeTab === 'messages' && (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Inbox de Mensagens</h2>
                <p className="text-xs text-zinc-400">Gerencie contatos recebidos diretamente do formulário de contacto do site.</p>
              </div>
              <span className="text-xs font-mono text-zinc-500 uppercase">Mensagens: {messages.length}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Messages list */}
              <div className="lg:col-span-5 space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {messages.length === 0 ? (
                  <div className="text-zinc-500 text-xs py-10 font-mono text-center border border-dashed border-zinc-800 rounded-2xl">
                    Sem novas mensagens.
                  </div>
                ) : (
                  messages.map(m => (
                    <button 
                      key={m.id}
                      onClick={() => {
                        setSelectedMessage(m);
                        if (!m.read) markMessageRead(m.id);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-1.5 ${selectedMessage?.id === m.id ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-900 border-zinc-800 hover:bg-zinc-850'} ${!m.read ? 'border-l-4 border-l-emerald-500' : ''}`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold text-zinc-200 truncate pr-2">{m.name}</span>
                        <span className="text-[10px] text-zinc-500 font-mono shrink-0">
                          {new Date(m.date).toLocaleDateString('pt-PT')}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-zinc-300 truncate">{m.subject}</span>
                      <p className="text-[10px] text-zinc-500 line-clamp-1 truncate">{m.message}</p>
                    </button>
                  ))
                )}
              </div>

              {/* Message detail container */}
              <div className="lg:col-span-7">
                {selectedMessage ? (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between items-start border-b border-zinc-800 pb-4">
                      <div>
                        <h4 className="text-sm font-extrabold text-white">{selectedMessage.name}</h4>
                        <p className="text-xs text-emerald-400 font-mono">{selectedMessage.email}</p>
                      </div>
                      <button 
                        onClick={() => deleteMessage(selectedMessage.id)}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                        title="Eliminar contacto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block">ASSUNTO:</span>
                      <p className="text-xs font-bold text-zinc-200 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                        {selectedMessage.subject}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block font-bold">MENSAGEM:</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-4 rounded-xl border border-zinc-800 leading-relaxed whitespace-pre-wrap">
                        {selectedMessage.message}
                      </p>
                    </div>

                    <div className="text-[10px] text-zinc-500 font-mono pt-4 border-t border-zinc-800/50 flex justify-between">
                      <span>ID: {selectedMessage.id}</span>
                      <span>Enviado em: {new Date(selectedMessage.date).toLocaleString('pt-PT')}</span>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-500">
                    <Mail className="w-10 h-10 text-zinc-700 mb-3" />
                    <p className="text-xs font-mono">Selecione uma mensagem da lista para ler completos detalhes técnicos.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: COMPETENCY PANEL */}
        {activeTab === 'skills' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Competências Técnicas</h2>
              <p className="text-xs text-zinc-400">Configure as barras dinâmicas animadas do portfólio. Controle porcentagens precisas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Form: Add/Edit */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-4">
                  {editingItemId ? 'Editar Habilidade' : 'Nova Habilidade'}
                </h3>
                <form onSubmit={handleSkillSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Designação Técnica</label>
                    <input 
                      type="text" 
                      value={skillForm.name}
                      onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                      placeholder="Ex: Roteamento Cisco, Linux, etc."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">Proficiência (%)</label>
                      <span className="text-xs font-mono font-bold text-emerald-400">{skillForm.percentage}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="100"
                      value={skillForm.percentage}
                      onChange={(e) => setSkillForm({ ...skillForm, percentage: parseInt(e.target.value) })}
                      className="w-full accent-emerald-500 bg-zinc-950 rounded-lg cursor-pointer h-1.5"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Categoria Estrutural</label>
                    <select 
                      value={skillForm.category}
                      onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value as any })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                    >
                      <option value="hardware">Hardware & Eletrónica de PC</option>
                      <option value="redes">Redes e Telecomunicações</option>
                      <option value="programming">Linguagens de Programação</option>
                      <option value="suporte">Sistemas Operativos (Helpdesk)</option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button 
                      type="submit" 
                      className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 text-xs font-extrabold rounded-xl"
                    >
                      {editingItemId ? 'Guardar Modificações' : 'Adicionar Competência'}
                    </button>
                    {editingItemId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditingItemId(null); setSkillForm({ name: '', percentage: 80, category: 'hardware' }); }}
                        className="px-4 py-2 bg-zinc-800 text-zinc-350 text-xs font-semibold rounded-xl"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Right Side: Skill items list */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold">Competências Registadas ({skills.length})</span>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 divide-y divide-zinc-800 max-h-[400px] overflow-y-auto">
                  {skills.length === 0 ? (
                    <p className="text-xs text-zinc-500 font-mono text-center py-6">Sem competências.</p>
                  ) : (
                    skills.map(s => (
                      <div key={s.id} className="py-2.5 flex justify-between items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between mb-1">
                            <span className="text-xs font-bold text-zinc-200 truncate">{s.name}</span>
                            <span className="text-[10px] font-mono font-bold text-emerald-400">{s.percentage}%</span>
                          </div>
                          <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full" style={{ width: `${s.percentage}%` }}></div>
                          </div>
                          <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono font-bold mt-1 block">
                            {s.category === 'hardware' ? 'HARDWARE' : s.category === 'redes' ? 'REDES' : s.category === 'programming' ? 'PROGRAMAÇÃO' : 'SUPORTE/SO'}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => { setEditingItemId(s.id); setSkillForm(s); }}
                            className="p-1.5 hover:bg-zinc-800 text-teal-400 rounded-lg transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => deleteSkill(s.id)}
                            className="p-1.5 hover:bg-zinc-800 text-rose-400 rounded-lg transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PORTFOLIO PROJECTS */}
        {activeTab === 'projects' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Gestão de Projetos</h2>
              <p className="text-xs text-zinc-400">Monte, modifique e organize a galeria técnica de projetos (Web, Redes ou Hardware).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Add form left */}
              <div className="md:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-wider pb-2 border-b border-zinc-800">
                  {editingItemId ? 'Editar Projeto' : 'Anexar Novo Projeto'}
                </h3>
                <form onSubmit={handleProjectSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Título do Projeto</label>
                    <input 
                      type="text" 
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      placeholder="Ex: Gestor de Laboratórios"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-zinc-100 placeholder:text-zinc-650"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Categoria</label>
                    <select 
                      value={projectForm.category}
                      onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value as any })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                    >
                      <option value="web">Desenvolvimento Web (PHP/MySQL)</option>
                      <option value="redes">Engenharia de Redes CISCO / OS</option>
                      <option value="hardware">Hardware e Eletrónica Preventiva</option>
                      <option value="outros">Outros / Atuação Diversa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Tecnologias Usadas (separadas por vírgula)</label>
                    <input 
                      type="text" 
                      value={projectForm.technologies?.join(', ')}
                      onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                      placeholder="PHP, MySQL, Cisco GNS3, Windows Server"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Link de Imagem Ilustrativa</label>
                    <input 
                      type="text" 
                      value={projectForm.imageUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, imageUrl: e.target.value })}
                      placeholder="Insira URL ou escolha abaixo"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono"
                      required
                    />
                    
                    {/* Choose beautiful stock fast */}
                    <div className="mt-2 space-y-1">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase">Imagens Predefinidas úteis:</span>
                      <div className="grid grid-cols-3 gap-1.5 pb-2">
                        {techStockImages.slice(0, 5).map((img, i) => (
                          <button 
                            key={i}
                            type="button"
                            onClick={() => selectStockImage(img.url, 'project')}
                            className="bg-zinc-950 border border-zinc-850 hover:border-emerald-500 text-[10px] py-1 px-1.5 rounded truncate text-zinc-400"
                            title={img.name}
                          >
                            {img.name.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">GitHub URL (opcional)</label>
                      <input 
                        type="text" 
                        value={projectForm.githubUrl}
                        onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono text-zinc-200" 
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Demo link (opcional)</label>
                      <input 
                        type="text" 
                        value={projectForm.demoUrl}
                        onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono text-zinc-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Descrição do Projeto</label>
                    <textarea 
                      value={projectForm.description}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      rows={3}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs leading-relaxed"
                      required
                    ></textarea>
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 text-xs font-black rounded-xl">
                      {editingItemId ? 'Guardar Projeto' : 'Adicionar Projeto'}
                    </button>
                    {editingItemId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditingItemId(null); setProjectForm({ title: '', description: '', category: 'web', technologies: [], githubUrl: '', demoUrl: '', imageUrl: '' }); }}
                        className="px-4 py-2 bg-zinc-800 text-xs font-bold rounded-xl"
                      >
                        Sair
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Live list right */}
              <div className="md:col-span-7 space-y-4">
                <span className="text-[10px] font-mono text-zinc-450 uppercase tracking-widest block font-extrabold">PROJETOS NO REPOSITÓRIO ({projects.length})</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                  {projects.map(p => (
                    <div key={p.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between shrink-0">
                      <div className="relative h-28 bg-zinc-950">
                        <img src={p.imageUrl} alt="" className="w-full h-full object-cover opacity-80" />
                        <span className="absolute top-2 right-2 bg-zinc-950/80 backdrop-blur-md text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full text-emerald-400 border border-zinc-800 uppercase">
                          {p.category}
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <h4 className="text-xs font-black text-white truncate leading-tight mb-1">{p.title}</h4>
                          <p className="text-[10px] text-zinc-400 line-clamp-2 leading-relaxed">{p.description}</p>
                        </div>
                        <div className="pt-2 border-t border-zinc-800/60 flex justify-between items-center">
                          <div className="flex gap-0.5 max-w-xs overflow-hidden truncate">
                            {p.technologies.slice(0, 3).map((t, idx) => (
                              <span key={idx} className="bg-zinc-950 text-[8px] font-bold text-zinc-400 border border-zinc-850 px-1 rounded">
                                {t}
                              </span>
                            ))}
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button 
                              onClick={() => { setEditingItemId(p.id); setProjectForm(p); }}
                              className="p-1 text-teal-400 hover:bg-zinc-800 rounded"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => deleteProject(p.id)}
                              className="p-1 text-rose-400 hover:bg-zinc-800 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: CERTIFICATES PANEL */}
        {activeTab === 'certificates' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Licenças e Certificações</h2>
              <p className="text-xs text-zinc-400">Publique credenciais (CCNA Cisco, CCTV, Engenharia Informática).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Cert form */}
              <div className="md:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-wider pb-2 border-b border-zinc-800">
                  {editingItemId ? 'Alterar Credencial' : 'Nova Credencial Técnica'}
                </h3>
                <form onSubmit={handleCertSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">Título da Certificação</label>
                    <input 
                      type="text" 
                      value={certForm.title}
                      onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                      placeholder="Ex: Cisco CCNA 1"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-400 mb-1">Ano / Emissão</label>
                      <input 
                        type="text" 
                        value={certForm.date}
                        onChange={(e) => setCertForm({ ...certForm, date: e.target.value })}
                        placeholder="Ex: 2026"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-400 mb-1">URL Validação (Ex: Credly)</label>
                      <input 
                        type="text" 
                        value={certForm.verifyUrl}
                        onChange={(e) => setCertForm({ ...certForm, verifyUrl: e.target.value })}
                        placeholder="Link externo de prova"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">Link de Imagem (Miniatura ilustrativa)</label>
                    <input 
                      type="text" 
                      value={certForm.imageUrl}
                      onChange={(e) => setCertForm({ ...certForm, imageUrl: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono"
                      required
                    />
                    <div className="mt-2 space-y-1">
                      <span className="text-[10px] text-zinc-550 font-bold block">Preset rápido:</span>
                      <div className="flex gap-2">
                        {techStockImages.slice(0, 3).map((img, i) => (
                          <button 
                            key={i}
                            type="button" 
                            onClick={() => selectStockImage(img.url, 'cert')}
                            className="bg-zinc-950 border border-zinc-800 text-[9px] text-zinc-400 p-1 px-2 rounded hover:border-emerald-500"
                          >
                            {img.name.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">Resumo das Competências Atestadas</label>
                    <textarea 
                      value={certForm.description}
                      onChange={(e) => setCertForm({ ...certForm, description: e.target.value })}
                      rows={3}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs leading-relaxed"
                      required
                    ></textarea>
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 text-xs font-extrabold rounded-xl">
                      {editingItemId ? 'Ativar Edição' : 'Guardar Credencial'}
                    </button>
                    {editingItemId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditingItemId(null); setCertForm({ title: '', description: '', date: '2026', imageUrl: '', verifyUrl: '' }); }}
                        className="px-4 py-2 bg-zinc-800 text-xs text-zinc-350 rounded-xl font-bold"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Cert list */}
              <div className="md:col-span-7 space-y-3">
                <span className="text-[10px] font-mono text-zinc-450 uppercase tracking-widest block font-bold">CERTIFICADOS REGISTADOS EM PORT COMPLETO ({certificates.length})</span>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 divide-y divide-zinc-800 max-h-[420px] overflow-y-auto">
                  {certificates.map(c => (
                    <div key={c.id} className="py-3 flex justify-between gap-4 items-center">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={c.imageUrl} alt="" className="w-12 h-10 object-cover rounded-lg border border-zinc-800 bg-zinc-950 shrink-0" />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-zinc-200 truncate">{c.title}</h4>
                          <span className="text-[10px] font-mono text-emerald-400">{c.date}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => { setEditingItemId(c.id); setCertForm(c); }}
                          className="p-1.5 text-teal-400 hover:bg-zinc-800 rounded-lg"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => deleteCert(c.id)}
                          className="p-1.5 text-rose-450 hover:bg-zinc-800 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 6: BLOG POSTS CRUD */}
        {activeTab === 'blog' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Artigos do Blog Técnico</h2>
              <p className="text-xs text-zinc-400">Escreva tutorias táticos para divulgar a rede Cisco, reparação de hardware e programação de bases relacionais.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Blog Form */}
              <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-wider pb-2 border-b border-zinc-800">
                  {editingItemId ? 'Editar Artigo' : 'Publicar Novo Tutorial'}
                </h3>
                <form onSubmit={handleBlogSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Título do Artigo</label>
                    <input 
                      type="text" 
                      value={blogForm.title}
                      onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                      placeholder="Ex: Como isolar curtos em memorias RAM..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Categoria</label>
                      <select 
                        value={blogForm.category}
                        onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value as any })}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                      >
                        <option value="Redes">Redes e Roteamento Cisco</option>
                        <option value="Programação">Programação (PHP, SQL, Web)</option>
                        <option value="Hardware">Hardware de Computadores</option>
                        <option value="Segurança">Segurança Cibernética & CCTV</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Tempo de Leitura Estimado</label>
                      <input 
                        type="text" 
                        value={blogForm.readTime}
                        onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                        placeholder="Ex: 5 min leitura"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Link de Imagem do Banner</label>
                    <input 
                      type="text" 
                      value={blogForm.imageUrl}
                      onChange={(e) => setBlogForm({ ...blogForm, imageUrl: e.target.value })}
                      placeholder="Indique URL de imagem"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Breve Excerpto (Resumo do Card)</label>
                    <input 
                      type="text" 
                      value={blogForm.excerpt}
                      onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                      placeholder="Visualização sumária na lista inicial"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Conteúdo Integral (Manual Completo)</label>
                    <textarea 
                      value={blogForm.content}
                      onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                      rows={8}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs font-mono leading-relaxed"
                      placeholder="Insira as explicações, comandos de roteador ou códigos teóricos aqui..."
                      required
                    ></textarea>
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 text-xs font-extrabold rounded-xl">
                      {editingItemId ? 'Guardar Modificações' : 'Publicar no Blog publico'}
                    </button>
                    {editingItemId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditingItemId(null); setBlogForm({ title: '', category: 'Redes', content: '', excerpt: '', imageUrl: '', readTime: '5 min leitura' }); }}
                        className="px-4 py-2 bg-zinc-800 text-xs rounded-xl"
                      >
                        Parar
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Blog articles list right */}
              <div className="lg:col-span-6 space-y-4 max-h-[550px] overflow-y-auto pr-1">
                <span className="text-[10px] font-mono text-zinc-450 uppercase tracking-widest font-black block">MANUAIS ATIVOS NO PORTAL ({blog.length})</span>
                {blog.map(post => (
                  <div key={post.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between gap-3.5">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="bg-emerald-500/10 text-[9px] font-mono text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                          {post.category}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                          <Eye className="w-3.5 h-3.5" />
                          <span>{post.views || 0} visualizações</span>
                        </div>
                      </div>
                      <h4 className="text-xs font-extrabold text-white line-clamp-1">{post.title}</h4>
                      <p className="text-[10px] text-zinc-450 line-clamp-2 mt-1">{post.excerpt}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-zinc-800/80">
                      <span className="text-[9px] text-zinc-550 font-mono italic">Editado em: {post.date}</span>
                      <div className="flex gap-1 shrink-0">
                        <button 
                          onClick={() => { setEditingItemId(post.id); setBlogForm(post); }}
                          className="p-1 px-2.5 text-teal-400 bg-teal-500/5 hover:bg-teal-500/15 border border-teal-500/13 rounded-lg text-[10px] font-bold"
                        >
                          Editar
                        </button>
                        <button 
                          onClick={() => deleteBlogPost(post.id)}
                          className="p-1 px-2.5 text-rose-400 bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/13 rounded-lg text-[10px] font-bold"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {/* TAB 7: EDIT STATS */}
        {activeTab === 'stats' && stats && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Indicadores de Performance</h2>
              <p className="text-xs text-zinc-400">Contadores numéricos em tempo real que aparecem integrados na página inicial do site.</p>
            </div>

            <form onSubmit={handleStatsSave} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 max-w-xl space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Anos Ativos de TI (desde 2018)</label>
                  <input 
                    type="number" 
                    value={stats.yearsOfExperience}
                    onChange={(e) => setStats({ ...stats, yearsOfExperience: parseInt(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Projetos Executados</label>
                  <input 
                    type="number" 
                    value={stats.projectsCompleted}
                    onChange={(e) => setStats({ ...stats, projectsCompleted: parseInt(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Certificados Técnicos</label>
                  <input 
                    type="number" 
                    value={stats.certificationsCount}
                    onChange={(e) => setStats({ ...stats, certificationsCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Clientes Ajudados</label>
                  <input 
                    type="number" 
                    value={stats.clientsHelped}
                    onChange={(e) => setStats({ ...stats, clientsHelped: parseInt(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex justify-end">
                <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 text-xs font-black rounded-xl">
                  Salvar Contadores Públicos
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 8: CHANGE SECURITY PASSWORD */}
        {activeTab === 'security' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight">Alteração de Senha Segura</h2>
              <p className="text-xs text-zinc-400">Proteja a integridade administrativa. A senha é cifrada com salt dinâmico PBKDF2 sha-512.</p>
            </div>

            <form onSubmit={handlePasswordChange} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 max-w-md space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Chave Administrativa Atual</label>
                <input 
                  type="password" 
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono text-zinc-200"
                  required
                />
              </div>

              <div className="pt-2 border-t border-zinc-800/60">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Nova Chave de Acesso</label>
                <input 
                  type="password" 
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Selecione senha forte"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono text-zinc-200"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Confirmar Nova Chave</label>
                <input 
                  type="password" 
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono text-zinc-200"
                  required
                />
              </div>

              <button type="submit" className="w-full mt-2 py-3 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 text-xs font-black rounded-xl">
                Atualizar Chave de Encriptação
              </button>
            </form>
          </div>
        )}

      </main>
    </div>
  );
}
