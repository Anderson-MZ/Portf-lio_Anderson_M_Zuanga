/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Sun, Moon, Cpu, Globe, Phone, Mail, MapPin, 
  Download, Award, ArrowUpRight, ChevronRight, Send, 
  Terminal, ShieldCheck, CheckCircle2, ChevronUp, Lock, Eye, BookOpen, Clock, Heart, Pocket
} from 'lucide-react';
import { 
  Profile, TimelineEvent, Skill, Education, Certificate, Experience, Project, BlogPost, Stats 
} from '../types';

interface PublicPortfolioProps {
  onAdminLoginTrigger: () => void;
  reloadTrigger: number;
}

export default function PublicPortfolio({ onAdminLoginTrigger, reloadTrigger }: PublicPortfolioProps) {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Database loaded states
  const [profile, setProfile] = useState<Profile | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [blog, setBlog] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  // Layout states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'todos' | 'web' | 'redes' | 'hardware' | 'outros'>('todos');
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // Interactive Modals and AJAX states
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  // Contact Form Inputs
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; msg: string }>({ type: 'idle', msg: '' });

  // Rotating subtitle index for technological hero
  const [titleIdx, setTitleIdx] = useState(0);

  // Local clock hook
  const [angolaTime, setAngolaTime] = useState('');

  useEffect(() => {
    // Sync theme to document body
    const doc = document.documentElement;
    if (theme === 'dark') {
      doc.classList.add('dark');
    } else {
      doc.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    // Dynamic subtitle rotator
    if (profile && profile.titles.length > 0) {
      const interval = setInterval(() => {
        setTitleIdx(prev => (prev + 1) % profile.titles.length);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [profile]);

  useEffect(() => {
    // Angola timezone live clock representation
    const tick = () => {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Africa/Luanda',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      setAngolaTime(new Date().toLocaleTimeString('pt-PT', options));
    };
    tick();
    const clockInterval = setInterval(tick, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    // Load portfolio data from fullstack API endpoints
    const loadData = async () => {
      try {
        const [profRes, lineRes, skillRes, eduRes, certRes, expRes, projRes, blogRes, statsRes] = await Promise.all([
          fetch('/api/profile').then(r => r.json()),
          fetch('/api/timeline').then(r => r.json()),
          fetch('/api/skills').then(r => r.json()),
          fetch('/api/education').then(r => r.json()),
          fetch('/api/certificates').then(r => r.json()),
          fetch('/api/experiences').then(r => r.json()),
          fetch('/api/projects').then(r => r.json()),
          fetch('/api/blog').then(r => r.json()),
          fetch('/api/stats').then(r => r.json())
        ]);

        setProfile(profRes);
        setTimeline(lineRes);
        setSkills(skillRes);
        setEducation(eduRes);
        setCertificates(certRes);
        setExperiences(expRes);
        setProjects(projRes);
        setBlog(blogRes);
        setStats(statsRes);
      } catch (err) {
        console.error('Failed to load initial portfolio endpoints. Falling back gracefully.', err);
      }
    };
    loadData();
  }, [reloadTrigger]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) return;
    setContactStatus({ type: 'loading', msg: 'A transmitir dados de contacto...' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      if (res.ok) {
        setContactStatus({ type: 'success', msg: 'Mensagem transmitida com sucesso! Obrigado pelo contacto.' });
        setContactForm({ name: '', email: '', subject: '', message: '' });
      } else {
        const errData = await res.json();
        setContactStatus({ type: 'error', msg: errData.error || 'Aconteceu um erro no servidor.' });
      }
    } catch (err) {
      setContactStatus({ type: 'error', msg: 'Sem ligação ao servidor.' });
    } finally {
      setTimeout(() => {
        setContactStatus(prev => prev.type === 'success' ? { type: 'idle', msg: '' } : prev);
      }, 5000);
    }
  };

  const handlePostView = async (postId: string) => {
    try {
      const res = await fetch(`/api/blog/${postId}/view`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBlog(prev => prev.map(p => p.id === postId ? { ...p, views: data.views } : p));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const printableRef = React.useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    window.print();
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white font-mono text-xs">
        <Cpu className="w-6 h-6 animate-spin text-emerald-400 mr-3" />
        <span>Sincronizando infraestrutura...</span>
      </div>
    );
  }

  const filteredProjects = activeFilter === 'todos' 
    ? projects 
    : projects.filter(p => p.category.toLowerCase() === activeFilter);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300 font-sans relative overflow-x-hidden select-none selection:bg-emerald-500 selection:text-white">
      {/* Decorative cyber grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>

      {/* 2. MENU FIXO INTELIGENTE (Header) */}
      <header className="sticky top-0 z-45 w-full bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-900/50 transition">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-500 animate-pulse" />
            <span className="font-extrabold tracking-wider text-sm font-mono text-zinc-800 dark:text-zinc-200 uppercase">
              AMZ.<span className="text-emerald-400">NET</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            <a href="#sobre" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Sobre</a>
            <a href="#competencias" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Competências</a>
            <a href="#certificacoes" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Certificações</a>
            <a href="#projetos" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Projetos</a>
            <a href="#blog" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Blog</a>
            <a href="#contactos" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Contactar</a>
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 sm:p-2.5 rounded-xl hover:bg-zinc-150 dark:hover:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800/40 text-zinc-500 dark:text-zinc-400 transition"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400 animate-spin" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            <button 
              onClick={onAdminLoginTrigger}
              className="p-2 sm:p-2.5 lg:px-4 lg:py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold transition flex items-center gap-2"
              title="Acesso Administrador"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Acesso Restrito</span>
            </button>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl lg:hidden text-zinc-500 hover:bg-zinc-150 dark:hover:bg-zinc-900 border border-zinc-250 dark:border-zinc-850"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-zinc-200/50 dark:border-zinc-900/50 bg-white dark:bg-zinc-950 p-6 space-y-4">
            <nav className="flex flex-col gap-4 text-xs font-bold uppercase tracking-widest text-zinc-500">
              <a href="#sobre" onClick={() => setMobileMenuOpen(false)} className="hover:text-emerald-400">Sobre</a>
              <a href="#competencias" onClick={() => setMobileMenuOpen(false)} className="hover:text-emerald-400">Competências</a>
              <a href="#certificacoes" onClick={() => setMobileMenuOpen(false)} className="hover:text-emerald-400">Certificações</a>
              <a href="#projetos" onClick={() => setMobileMenuOpen(false)} className="hover:text-emerald-400">Projetos</a>
              <a href="#blog" onClick={() => setMobileMenuOpen(false)} className="hover:text-emerald-400">Blog</a>
              <a href="#contactos" onClick={() => setMobileMenuOpen(false)} className="hover:text-emerald-400">Contactar</a>
            </nav>
          </div>
        )}
      </header>

      {/* 3. HERO BANNER PRINCIPAL WITH INTUITIVE SPACED GRAPHICS */}
      <section className="relative min-h-[85vh] flex items-center justify-center py-12 px-6">
        
        {/* Apple/Cisco cyber glow ambient background sphere */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-[500px] h-80 sm:h-[500px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          
          {/* Hero Bio Left */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Tech Status Tag with Live Active Clock */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold tracking-widest uppercase rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Angola/Luanda: {angolaTime || 'Carregando fusos...'}</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-zinc-900 dark:text-white leading-tight tracking-tight">
                {profile.name}
              </h1>
              
              {/* Dynamic Rotating Techno Title Header */}
              <div className="h-10 sm:h-12 flex items-center justify-center lg:justify-start">
                <span className="text-sm sm:text-base md:text-lg font-bold font-mono tracking-wider text-emerald-500 bg-emerald-500/5 px-4 py-1.5 rounded-xl border border-emerald-500/10 animate-pulse">
                  {profile.titles[titleIdx] || profile.subtitle}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto lg:mx-0 leading-relaxed font-semibold">
              {profile.aboutIntro}
            </p>

            {/* Main Interactive Button Actions */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-center lg:justify-start pt-4">
              <a 
                href="#contactos"
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-zinc-950 font-extrabold text-[11px] uppercase tracking-widest rounded-xl transition shadow-[0_4px_20px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4 text-zinc-950" />
                Contactar Anderson
              </a>
              <a 
                href="#projetos"
                className="w-full sm:w-auto px-6 py-3 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-extrabold text-[11px] uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2"
              >
                Ver Projetos
              </a>
              <button 
                onClick={() => setCvModalOpen(true)}
                className="w-full sm:w-auto px-6 py-3 bg-zinc-800/10 hover:bg-zinc-800/20 text-zinc-600 dark:text-zinc-400 border border-dashed border-zinc-300 dark:border-zinc-800 font-extrabold text-[11px] uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                Baixar / Visualizar CV
              </button>
            </div>
          </div>

          {/* Hero Profile Photo Right with Glowing Hardware circuit frames */}
          <div className="lg:col-span-5 flex items-center justify-center mt-6 lg:mt-0">
            <div className="relative group">
              
              {/* Outer floating network circles */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl opacity-20 blur-xl group-hover:opacity-45 transition duration-500 pointer-events-none"></div>
              
              {/* Main Profile image container */}
              <div className="relative w-64 sm:w-72 h-64 sm:h-72 rounded-3xl overflow-hidden border-2 border-zinc-300 dark:border-zinc-800 bg-zinc-900 group-hover:border-emerald-500/50 transition duration-500">
                {/* Tech stock placeholder in style of unsplash */}
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60" 
                  alt="Anderson Muondo Zuanga" 
                  className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 transition duration-500"
                />
                
                {/* Glass layer overlay label */}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent flex flex-col justify-end p-4">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 tracking-widest uppercase">Anderson M. Zuanga</span>
                  <span className="text-[9px] text-zinc-400/95 font-sans leading-tight">Mapeador de Sistemas & Telecomunicação</span>
                </div>
              </div>

              {/* Float Cisco Switch graphic overlay icon */}
              <div className="absolute -bottom-3 -right-3 p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 shadow-xl flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-500 animate-spin" />
                <div className="text-left">
                  <p className="text-[8px] font-mono font-extrabold uppercase leading-none text-zinc-400">CCNA CERTIFIED</p>
                  <p className="text-[9px] font-bold text-zinc-800 dark:text-zinc-100 leading-none mt-1">Cisco Systems</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ANIMATED PERFORMANCE STATISTICS COUNTERS */}
      {stats && (
        <section className="py-12 bg-zinc-100/50 dark:bg-zinc-900/30 border-y border-zinc-200/40 dark:border-zinc-900/40">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              
              <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200/40 dark:border-zinc-900/45 text-center group hover:-translate-y-1 transition duration-300">
                <span className="block text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-500 font-mono">
                  +{stats.yearsOfExperience}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-500 mt-2">
                  Anos de Atividade
                </span>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200/40 dark:border-zinc-900/45 text-center group hover:-translate-y-1 transition duration-300">
                <span className="block text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-500 font-mono">
                  {stats.projectsCompleted}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-500 mt-2">
                  Projetos Concluídos
                </span>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200/40 dark:border-zinc-900/45 text-center group hover:-translate-y-1 transition duration-300">
                <span className="block text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-500 font-mono">
                  {stats.certificationsCount}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-500 mt-2">
                  Licenças & Certificados
                </span>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200/40 dark:border-zinc-900/45 text-center group hover:-translate-y-1 transition duration-300">
                <span className="block text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-500 font-mono">
                  {stats.clientsHelped}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-500 mt-2">
                  Clientes Satisfeitos
                </span>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* 5. SEÇÃO SOBRE MIM WITH INTEGRATED TIMELINE SECTION */}
      <section id="sobre" className="py-20 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-zinc-200/50 dark:border-zinc-900/50">
        
        {/* Left biography */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black uppercase">01 // IDENTIDADE</span>
            <h2 className="text-3xl font-black text-zinc-900 dark:text-white uppercase">Sobre Mim</h2>
          </div>

          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed text-slate-400 font-semibold">
            {profile.biography}
          </p>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-zinc-100/55 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-zinc-900/40">
              <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase mb-1">A nossa Missão</h4>
              <p className="text-[10px] sm:text-xs text-zinc-500 leading-relaxed">{profile.mission}</p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-100/55 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-zinc-900/40">
              <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase mb-1">A nossa Visão</h4>
              <p className="text-[10px] sm:text-xs text-zinc-500 leading-relaxed">{profile.vision}</p>
            </div>
          </div>

          {/* Values labels list */}
          <div className="space-y-2 pt-2">
            <h4 className="text-[10px] font-mono font-bold text-zinc-450 uppercase uppercase">Cultura de Atuação e Valores</h4>
            <div className="flex flex-wrap gap-1.5">
              {profile.valores.map((v, i) => (
                <span key={i} className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 px-2.5 py-1 rounded-lg">
                  {v}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right timeline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black uppercase">CRONOLOGIA</span>
            <h3 className="text-xl font-bold uppercase text-zinc-800 dark:text-zinc-200">A Minha Jornada (desde 2018)</h3>
          </div>

          <div className="relative border-l-2 border-zinc-200 dark:border-zinc-900 pl-6 ml-2 space-y-6">
            {timeline.slice(0, 6).map((item) => (
              <div key={item.id} className="relative group">
                <div className="absolute -left-[31px] top-1 w-4.5 h-4.5 rounded-full bg-zinc-100 dark:bg-zinc-950 border-2 border-emerald-500/60 flex items-center justify-center text-[10px] group-hover:scale-135 transition duration-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                </div>
                <div className="bg-white dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-900/50 rounded-2xl p-4 hover:border-emerald-500/30 transition duration-300">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-mono font-extrabold text-emerald-500">{item.year}</span>
                    <span className="text-[9px] bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 px-1.5 py-0.5 rounded uppercase font-mono font-bold text-zinc-400">
                      {item.category === 'academic' ? 'ACADÉMICO' : item.category === 'professional' ? 'EXPERIÊNCIA' : 'LIDERANÇA'}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100">{item.title}</h4>
                  <p className="text-[10px] text-zinc-450 font-mono mt-0.5">{item.subtitle}</p>
                  <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. COMPETÊNCIAS SECTION */}
      <section id="competencias" className="py-20 px-6 max-w-7xl mx-auto border-b border-zinc-200/50 dark:border-zinc-900/50 space-y-12">
        <div className="text-center space-y-1.5 max-w-xl mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black">02 // HABILIDADES</span>
          <h2 className="text-3xl font-black text-zinc-955 dark:text-white uppercase">Competências Técnicas</h2>
          <p className="text-xs text-zinc-500">Proficiência operacional em reparações de desktops, topologias Cisco e bases relacionais.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          
          {/* Loop over structural categories */}
          {(['hardware', 'redes', 'programming', 'suporte'] as const).map((catName) => {
            const catSkills = skills.filter(s => s.category === catName);
            if (catSkills.length === 0) return null;
            return (
              <div key={catName} className="space-y-4 bg-white dark:bg-zinc-900/10 p-6 rounded-2xl border border-zinc-200/40 dark:border-zinc-900/40">
                <h4 className="text-xs font-black uppercase text-emerald-500 tracking-wider font-mono border-b border-zinc-200 dark:border-zinc-900 pb-2">
                  {catName === 'hardware' && 'Hardware e Eletrónica Preventiva'}
                  {catName === 'redes' && 'Construção & Engenharia de Redes'}
                  {catName === 'programming' && 'Linguagens de Programação'}
                  {catName === 'suporte' && 'Sistemas Operativos (Helpdesk)'}
                </h4>
                
                <div className="space-y-3">
                  {catSkills.map(s => (
                    <div key={s.id} className="space-y-1.5 group">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-zinc-700 dark:text-zinc-300">{s.name}</span>
                        <span className="font-mono text-emerald-500">{s.percentage}%</span>
                      </div>
                      <div className="h-2 bg-zinc-205 dark:bg-zinc-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full group-hover:opacity-100 transition duration-500"
                          style={{ width: `${s.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. LICENÇAS E CERTIFICAÇÕES WITH ACCORDING LIGHTBOXES */}
      <section id="certificacoes" className="py-20 px-6 max-w-7xl mx-auto border-b border-zinc-200/50 dark:border-zinc-900/50 space-y-12">
        <div className="text-center space-y-1.5 max-w-xl mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black">03 // CERTIFICAÇÕES</span>
          <h2 className="text-3xl font-black text-zinc-950 dark:text-white uppercase">Certificações Reconhecidas</h2>
          <p className="text-xs text-zinc-500 font-medium">Acreditações académicas oficiais obtidas ao longo da formação em Angola.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map(cert => (
            <div 
              key={cert.id} 
              className="bg-white dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-9000/50 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/30 transition duration-300"
            >
              <div className="relative h-44 bg-zinc-950 overflow-hidden">
                <img src={cert.imageUrl} alt="" className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition" />
                <span className="absolute top-3 left-3 bg-zinc-950/80 backdrop-blur-md text-[10px] text-emerald-400 font-mono font-bold px-2.5 py-1 rounded-full border border-zinc-800">
                  {cert.date}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black text-zinc-850 dark:text-zinc-100 line-clamp-1">{cert.title}</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-3">{cert.description}</p>
                </div>
                <div className="flex gap-2 pt-2 border-t border-zinc-200/50 dark:border-zinc-900/40">
                  <button 
                    onClick={() => setActiveCert(cert)}
                    className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-extrabold tracking-wider uppercase rounded-xl transition-all"
                  >
                    Visualizar Credencial
                  </button>
                  {cert.verifyUrl && (
                    <a 
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 border border-zinc-200/50 dark:border-zinc-850 text-zinc-500 hover:text-zinc-200 rounded-xl transition"
                      title="Provar Credencial"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. DYNAMIC PORTFOLIO OF PROJECTS WITH CATEGORY TABS */}
      <section id="projetos" className="py-20 px-6 max-w-7xl mx-auto border-b border-zinc-200/50 dark:border-zinc-900/50 space-y-12 animate-fade-in">
        <div className="text-center space-y-1.5 max-w-sm mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black">04 // PORTFÓLIO</span>
          <h2 className="text-3xl font-black text-zinc-950 dark:text-white uppercase">Projetos Executados</h2>
          <p className="text-xs text-zinc-500 font-semibold">Exposição de desenvolvimentos de bases estruturados.</p>
        </div>

        {/* Dynamic tabs filter selector */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {[
            { id: 'todos', label: 'Todos os Projetos' },
            { id: 'web', label: 'Aplicações Web' },
            { id: 'redes', label: 'Infraestruturas Cisco' },
            { id: 'hardware', label: 'Laboratório Hardware' },
            { id: 'outros', label: 'Outros Programas' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className={`px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all border ${activeFilter === tab.id ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-transparent border-zinc-200/40 dark:border-zinc-900/40 text-zinc-450 hover:text-zinc-200'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic projects card grid render */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map(proj => (
            <div 
              key={proj.id}
              className="bg-white dark:bg-zinc-900/20 border border-zinc-200/55 dark:border-zinc-900/50 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/20 transition-all duration-300 shrink-0 group"
            >
              <div className="relative h-48 bg-zinc-950 overflow-hidden">
                <img 
                  src={proj.imageUrl} 
                  alt="" 
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition duration-500" 
                />
                
                {/* Tech category badge overlay */}
                <div className="absolute top-3 left-3 bg-zinc-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-zinc-800 text-[9px] font-mono font-bold tracking-widest text-emerald-400 capitalize">
                  {proj.category}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black text-zinc-850 dark:text-zinc-100 group-hover:text-emerald-400 transition truncate">{proj.title}</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-3">{proj.description}</p>
                </div>

                <div className="space-y-3.5">
                  <div className="flex flex-wrap gap-1">
                    {proj.technologies.slice(0, 4).map((tech, i) => (
                      <span key={i} className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 px-2 py-0.5 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Git connection links */}
                  <div className="flex gap-2 pt-2 border-t border-zinc-200/50 dark:border-zinc-900/40">
                    {proj.githubUrl && (
                      <a 
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 text-center text-[10px] font-extrabold tracking-wider uppercase bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-250 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-350 border border-zinc-200 dark:border-zinc-800 rounded-lg transition"
                      >
                        GitHub Código
                      </a>
                    )}
                    {proj.demoUrl && (
                      <a 
                        href={proj.demoUrl}
                        className="flex-1 py-1.5 text-center text-[10px] font-extrabold tracking-wider uppercase bg-emerald-500 text-zinc-950 hover:opacity-90 rounded-lg transition"
                      >
                        Demonstração
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EXPERIÊNCIAS E LIDERANÇA DETAILED */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-b border-zinc-200/50 dark:border-zinc-900/50 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Professional Experience */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black uppercase">JORNADA PRÁTICA</span>
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white uppercase">Experiência Profissional</h2>
          </div>

          <div className="space-y-4">
            {experiences.map(xp => (
              <div key={xp.id} className="bg-white dark:bg-zinc-900/20 border border-zinc-200/50 dark:border-zinc-900/50 p-6 rounded-2xl hover:border-emerald-500/15 transition-all">
                <div className="flex justify-between items-start flex-wrap gap-2 mb-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-zinc-850 dark:text-zinc-100">{xp.role}</h4>
                    <span className="text-xs font-semibold text-emerald-500">{xp.company}</span>
                  </div>
                  <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 px-2 py-0.5 rounded text-zinc-500 align-middle">
                    {xp.period}
                  </span>
                </div>
                <ul className="space-y-1.5 pt-2 border-t border-zinc-250 dark:border-zinc-900 pr-2">
                  {xp.activities.map((act, i) => (
                    <li key={i} className="flex gap-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed align-top">
                      <ChevronRight className="w-4 h-4 text-emerald-450 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Leadership Card representation */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black uppercase">ORGANIZAÇÃO E GESTÃO</span>
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white uppercase">Liderança Eclesiástica</h2>
          </div>

          <div className="bg-gradient-to-br from-white to-zinc-50 dark:from-zinc-900/20 dark:to-zinc-950/20 border border-zinc-250 dark:border-zinc-900/40 p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-3.5 pb-4 border-b border-zinc-200 dark:border-zinc-900/50">
              <div className="w-11 h-11 bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center rounded-xl text-emerald-500">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase leading-none">Líder Religioso</h4>
                <span className="text-[10px] font-mono text-zinc-400 block mt-1.5">Ativo desde 2019</span>
              </div>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Atuação crucial como conselheiro e condutor comunitário. O trabalho contínuo sob responsabilidade desde 2019 permitiu consolidar excelentes competências de liderança, comunicação pública, mediação empática e planeamento focado na organização.
            </p>

            <div className="pt-2 space-y-2">
              <span className="text-[10px] font-mono font-bold block text-zinc-400 tracking-wider">COMPETÊNCIAS PESSOAIS APURADAS:</span>
              <div className="flex flex-wrap gap-1.5">
                {['Liderança Estrutural', 'Comunicação Eloquente', 'Gestão de Crises', 'Planeamento Estratégico', 'Desenho de Orçamentos'].map((skill, i) => (
                  <span key={i} className="text-[9px] font-bold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 px-2 py-1 rounded">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. BLOG MANUAL SECTION WITH INLINE ARTICLE READING MODAL */}
      <section id="blog" className="py-20 px-6 max-w-7xl mx-auto border-b border-zinc-200/50 dark:border-zinc-900/50 space-y-12 animate-fade-in">
        <div className="text-center space-y-1.5 max-w-sm mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black uppercase">05 // BLOG TÉCNICO</span>
          <h2 className="text-3xl font-black text-zinc-950 dark:text-white uppercase">Manuais e Artigos</h2>
          <p className="text-xs text-zinc-500 font-medium">Guias técnicos criados por Anderson para documentar processos de redes cisco e hardware.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blog.slice(0, 3).map(post => (
            <article 
              key={post.id} 
              onClick={() => {
                setActivePost(post);
                handlePostView(post.id);
              }}
              className="bg-white dark:bg-zinc-900/25 border border-zinc-200/50 dark:border-zinc-900/50 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/20 transition duration-300 cursor-pointer"
            >
              <div className="relative h-40 bg-zinc-950 overflow-hidden">
                <img src={post.imageUrl} alt="" className="w-full h-full object-cover opacity-80" />
                <span className="absolute top-3 left-3 bg-zinc-950/85 backdrop-blur-md text-[9px] font-mono font-bold text-zinc-350 px-2 py-0.5 rounded">
                  {post.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[10px] text-zinc-500">
                    <span className="font-mono">{post.date}</span>
                    <span>•</span>
                    <span className="font-mono">{post.readTime}</span>
                  </div>
                  <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-150 line-clamp-2 leading-snug">{post.title}</h3>
                  <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-2">{post.excerpt}</p>
                </div>
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-900 flex justify-between items-center">
                  <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1">
                    Ler artigo completo
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{post.views || 0}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 10. CURRÍCULO ONLINE FORM WITH PRINT DESIGN */}
      <section id="currículo" className="py-20 px-6 max-w-7xl mx-auto border-b border-zinc-200/50 dark:border-zinc-900/50 text-center space-y-6">
        <div className="space-y-1.5 max-w-sm mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-black uppercase">06 // DOCUMENTO</span>
          <h2 className="text-3xl font-black text-zinc-950 dark:text-white uppercase font-black">Curriculum Vitae</h2>
          <p className="text-xs text-zinc-500 font-semibold">Consulte de forma online ou imprima o CV em PDF formatado.</p>
        </div>

        <div className="max-w-md mx-auto p-6 bg-white dark:bg-zinc-900/20 border border-zinc-200/50 dark:border-zinc-900/50 rounded-2xl space-y-4">
          <Award className="w-12 h-12 text-emerald-450 mx-auto" />
          <h4 className="text-sm font-extrabold text-zinc-800 dark:text-zinc-100">Ficha Curricular de Anderson Zuanga</h4>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Consulte a folha profissional estruturada no padrão europeu (CV Europass). Este template está otimizado para exportação para folha A4 em suporte físico.
          </p>
          <div className="flex gap-2">
            <button 
              onClick={() => setCvModalOpen(true)}
              className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black tracking-wider uppercase rounded-xl transition shadow-lg shadow-emerald-500/10"
            >
              Visualizar Online
            </button>
            <button 
              onClick={() => setCvModalOpen(true)}
              className="px-4 py-3 bg-zinc-105 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-300 text-xs font-black rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              Imprimir / PDF
            </button>
          </div>
        </div>
      </section>

      {/* 11. CONTACTOS & INTERACTIVE AJAX FORM */}
      <section id="contactos" className="py-20 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-widest text-emerald-500 uppercase font-bold uppercase">07 // CONTACTAR</span>
            <h2 className="text-3xl font-black text-zinc-900 dark:text-white uppercase">Canais de Contacto</h2>
            <p className="text-xs text-zinc-500 font-semibold leading-relaxed">
              Inicie diálogo sobre parcerias e montagens de redes. Anderson responderá em minutos.
            </p>
          </div>

          <div className="space-y-4 pt-4 divide-y divide-zinc-200 dark:divide-zinc-900/50">
            <div className="flex items-center gap-3.5 py-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 shrink-0">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-mono block uppercase">EMAIL</span>
                <a href={`mailto:${profile.email}`} className="text-xs sm:text-sm font-extrabold text-zinc-800 dark:text-zinc-100 hover:text-emerald-400">
                  {profile.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3.5 py-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 shrink-0">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-mono block uppercase">TELEFONES DE CONTACTO</span>
                <div className="flex flex-col">
                  {profile.telephones.map((tel, idx) => (
                    <a key={idx} href={`tel:${tel}`} className="text-xs sm:text-sm font-extrabold text-zinc-805 dark:text-zinc-100 hover:text-emerald-400">
                      +244 {tel.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3')}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 py-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 shrink-0">
                <MapPin className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-mono block uppercase">ENDEREÇO</span>
                <span className="text-xs sm:text-sm font-extrabold text-zinc-800 dark:text-zinc-100">
                  {profile.location}
                </span>
              </div>
            </div>
          </div>

          {/* Social icons */}
          <div className="space-y-3.5 pt-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-450 uppercase block font-semibold uppercase">Redes Sociais Oficiais</span>
            <div className="flex gap-2">
              {[
                { label: 'LinkedIn', url: profile.linkedin, classes: 'hover:text-[#0077b5]' },
                { label: 'GitHub', url: profile.github, classes: 'hover:text-[#171515]' },
                { label: 'WhatsApp', url: profile.whatsapp, classes: 'hover:text-[#25d366]' },
                { label: 'Facebook', url: profile.facebook, classes: 'hover:text-[#1877f2]' }
              ].map((soc, i) => {
                if (!soc.url) return null;
                return (
                  <a 
                    key={i}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border border-zinc-200/50 dark:border-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg transition ${soc.classes}`}
                  >
                    {soc.label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* AJAX Form Right */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900/20 border border-zinc-250 dark:border-zinc-900/50 p-6.5 sm:p-8 rounded-2xl relative">
          
          <h2 className="text-lg font-black text-zinc-850 dark:text-white uppercase mb-1">Transmissão de Mensagem</h2>
          <p className="text-xs text-zinc-500 mb-6">Esta mensagem é tratada de forma automatizada e salva na base de dados.</p>

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1.5 font-bold">O Seu Nome</label>
                <input 
                  type="text" 
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Ex: Lucas Tavares"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-zinc-850 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/50 placeholder:text-zinc-600"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1.5 font-bold">O Seu E-mail</label>
                <input 
                  type="email" 
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="Ex: lucas@itel.ao"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-zinc-850 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/50 placeholder:text-zinc-650"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1.5 font-bold">Designação do Assunto</label>
              <input 
                type="text" 
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                placeholder="Ex: Oportunidade de Estágio / Orçamento Redes"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl px-4 py-2.5 text-xs focus:outline-none placeholder:text-zinc-650"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1.5 font-bold">O Conteúdo do Ofício / Mensagem</label>
              <textarea 
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                rows={4}
                placeholder="Detalhe o seu requerimento passo a passo..."
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl p-4 text-xs leading-relaxed focus:outline-none placeholder:text-zinc-650"
                required
              ></textarea>
            </div>

            <button 
              type="submit" 
              disabled={contactStatus.type === 'loading'}
              className="w-full py-3 bg-emerald-500 text-zinc-950 font-extrabold text-[11px] uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 "
            >
              {contactStatus.type === 'loading' ? (
                <>
                  <Cpu className="w-4 h-4 animate-spin" />
                  Transmitindo Dados...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-zinc-950" />
                  Emitir Mensagem Segura
                </>
              )}
            </button>

            {/* Status dynamic prompt overlays */}
            {contactStatus.type === 'success' && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2 mt-4 animate-pulse">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                <span>{contactStatus.msg}</span>
              </div>
            )}
            {contactStatus.type === 'error' && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2 mt-4">
                <span>{contactStatus.msg}</span>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-200/50 dark:border-zinc-900/50 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Cpu className="w-4.5 h-4.5 text-emerald-500" />
            <span className="font-mono font-bold uppercase tracking-wider text-zinc-850 dark:text-zinc-200">AMZ Portfolio v2026</span>
          </div>
          <div className="flex gap-4">
            <span>● Servidor: <span className="text-emerald-500 font-bold font-mono">ONLINE</span></span>
            <span>- Arquitetura MVC Node/Express</span>
          </div>
          <p className="text-center font-mono text-[10px]">
            © {new Date().getFullYear()} Anderson Muondo Zuanga. Desenvolvido para o ITEL & Licenciatura.
          </p>
        </div>
      </footer>

      {/* BACK TO TOP FLOATING BUTTON BUTTON */}
      {showScrollTop && (
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 p-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition z-40 cursor-pointer"
          aria-label="Voltar ao início"
        >
          <ChevronUp className="w-5 h-5 text-zinc-950" />
        </button>
      )}

      {/* ACCORDING LICENCE DETAILS AND LIGHTBOX MODAL */}
      {activeCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative">
            <button 
              onClick={() => setActiveCert(null)}
              className="absolute top-4 right-4 p-2 bg-zinc-950/80 backdrop-blur text-zinc-400 hover:text-white rounded-full border border-zinc-800 z-10"
            >
              <X className="w-4.5 h-4.5" />
            </button>
            <div className="h-56 bg-zinc-950">
              <img src={activeCert.imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="p-6 space-y-4">
              <div>
                <span className="text-[9px] font-mono text-emerald-400 font-bold tracking-widest block uppercase mb-1">CERTIFICADO REGISTADO - ANO {activeCert.date}</span>
                <h3 className="text-base font-black text-white">{activeCert.title}</h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">{activeCert.description}</p>
              {activeCert.verifyUrl && (
                <a 
                  href={activeCert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-2.5 text-center bg-emerald-500 text-zinc-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition"
                >
                  Provar Credencial Oficialmente
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BLOG FULL ARTICLE DETAILS MODAL */}
      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-804 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl my-8 relative">
            <button 
              onClick={() => setActivePost(null)}
              className="absolute top-4 right-4 p-2 bg-zinc-950/80 backdrop-blur text-zinc-400 hover:text-white rounded-full border border-zinc-800 z-10"
            >
              <X className="w-4.5 h-4.5" />
            </button>
            <div className="h-64 bg-zinc-950 relative">
              <img src={activePost.imageUrl} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent"></div>
              <div className="absolute bottom-4 left-6">
                <span className="bg-emerald-500 text-zinc-950 text-[9px] font-bold font-mono px-2 py-0.5 rounded tracking-wider uppercase">
                  {activePost.category}
                </span>
                <h3 className="text-lg md:text-xl font-black text-white mt-2 pr-6 leading-tight">{activePost.title}</h3>
              </div>
            </div>
            <div className="p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-4 text-xs text-zinc-405 font-mono pb-3 border-b border-zinc-800">
                <span>Publicado em: {activePost.date}</span>
                <span>•</span>
                <span>{activePost.readTime}</span>
              </div>
              
              <div className="text-xs md:text-sm text-zinc-304 leading-relaxed font-sans space-y-4 whitespace-pre-wrap">
                {activePost.content}
              </div>

              <div className="pt-4 border-t border-zinc-800/60 flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                <span>Anderson Muondo Zuanga</span>
                <span>Código & Artilharia TI</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ONLINE CV MODEL/PRINT DRAWER */}
      {cvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-90 w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl relative my-8">
            <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-850 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400">CURRICULO PROFISSIONAL DE ANDERSON ZUANGA</span>
              <div className="flex gap-2">
                <button 
                  onClick={handlePrint}
                  className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-[10.5px] font-black uppercase tracking-widest rounded-lg flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-950" />
                  Imprimir / Emitir PDF
                </button>
                <button 
                  onClick={() => setCvModalOpen(false)}
                  className="p-1 px-3 text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg border border-zinc-800"
                >
                  X
                </button>
              </div>
            </div>

            {/* Printable Europass A4 Structure */}
            <div 
              ref={printableRef}
              id="printable-cv-area"
              className="p-8 pb-12 text-black bg-white font-serif max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-0 print:m-0"
            >
              <div className="space-y-6">
                
                {/* Header Profile Identity */}
                <div className="pb-6 border-b-2 border-zinc-300 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-serif font-black tracking-tight">{profile.name}</h1>
                    <p className="text-xs font-bold font-sans text-zinc-650 tracking-wider uppercase mt-1">
                      {profile.subtitle}
                    </p>
                  </div>
                  <div className="text-right text-xs font-sans text-zinc-700 leading-normal">
                    <p>Luanda - Kilamba Kiaxi, Golf</p>
                    <p>andersonmuondo@gmail.com</p>
                    <p>+244 944 405 144 / +244 951 727 954</p>
                  </div>
                </div>

                {/* About Profile */}
                <div>
                  <h3 className="text-sm font-sans font-extrabold uppercase tracking-widest text-zinc-800 border-b pb-1 mb-2">Perfil Profissional</h3>
                  <p className="text-xs font-serif text-zinc-700 leading-relaxed text-justify">
                    {profile.biography}
                  </p>
                </div>

                {/* Formal education and study */}
                <div>
                  <h3 className="text-sm font-sans font-extrabold uppercase tracking-widest text-zinc-800 border-b pb-1 mb-3">Habilitações Literárias</h3>
                  <div className="space-y-3">
                    <div className="text-xs">
                      <div className="flex justify-between font-bold">
                        <span>Licenciatura em Engenharia Informática</span>
                        <span>2024 - Em Curso</span>
                      </div>
                      <p className="italic text-zinc-600">Universidade de Luanda, Angola</p>
                      <p className="text-[11px] text-zinc-600 leading-relaxed mt-0.5">Enfoque em Engenharia de Software, Algoritmos, Modelação Estrutural de Dados e Redes.</p>
                    </div>
                    <div className="text-xs">
                      <div className="flex justify-between font-bold font-serif">
                        <span>Técnico Médio de Informática</span>
                        <span>2019 - 2022</span>
                      </div>
                      <p className="italic text-zinc-600 font-serif">Instituto de Telecomunicações / Escola Secundária</p>
                      <p className="text-[11px] text-zinc-605 mt-0.5 font-serif">Bases científicas concluídas de telecomunicações, reparação preventiva de hardware, lógica e redes locais.</p>
                    </div>
                  </div>
                </div>

                {/* Practical Experience */}
                <div>
                  <h3 className="text-sm font-sans font-extrabold uppercase tracking-widest text-zinc-800 border-b pb-1 mb-3">Experiência Profissional</h3>
                  <div className="space-y-4">
                    {experiences.map(xp => (
                      <div key={xp.id} className="text-xs">
                        <div className="flex justify-between font-bold">
                          <span>{xp.role}</span>
                          <span className="font-sans text-[11px] text-zinc-550 border border-zinc-200 px-1">{xp.period}</span>
                        </div>
                        <p className="italic text-emerald-800 font-sans font-bold">{xp.company}</p>
                        <ul className="list-disc pl-4 space-y-1 mt-1.5 text-zinc-700 font-serif leading-relaxed">
                          {xp.activities.map((act, i) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Certifications Row */}
                <div>
                  <h3 className="text-sm font-sans font-extrabold uppercase tracking-widest text-zinc-850 border-b pb-1 mb-3">Títulos e Certificações</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    {certificates.map(c => (
                      <div key={c.id} className="text-xs">
                        <span className="font-bold">{c.title}</span>
                        <span className="text-[10px] text-zinc-500 font-sans ml-1">({c.date})</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical Skills bar */}
                <div>
                  <h3 className="text-sm font-sans font-extrabold uppercase tracking-widest text-zinc-800 border-b pb-1 mb-2">Resumo de Competências</h3>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {skills.map(s => (
                      <span key={s.id} className="bg-zinc-100 text-zinc-800 border border-zinc-200 px-2.5 py-0.5 rounded font-sans font-semibold">
                        {s.name} ({s.percentage}%)
                      </span>
                    ))}
                  </div>
                </div>

                {/* Leadership Religion */}
                <div>
                  <h3 className="text-sm font-sans font-extrabold uppercase tracking-widest text-zinc-800 border-b pb-1 mb-2">Liderança Eclesiástica</h3>
                  <p className="text-xs text-zinc-700 leading-relaxed text-justify">
                    Líder eclesiástico desde 219. Capacidades maduras de comunicação interpessoal no setor prático, gestão de conflitos, liderança de equipas e planeamento orçamentário.
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
