/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

// --- DATABASE TYPES & SEED DATA ---
import {
  Profile,
  TimelineEvent,
  Skill,
  Education,
  Certificate,
  Experience,
  Project,
  BlogPost,
  ContactMessage,
  Stats
} from './src/types';

interface DbSchema {
  admin: {
    username: string;
    passwordHash: string;
    salt: string;
  };
  profile: Profile;
  timeline: TimelineEvent[];
  skills: Skill[];
  education: Education[];
  certificates: Certificate[];
  experiences: Experience[];
  projects: Project[];
  blog: BlogPost[];
  messages: ContactMessage[];
  stats: Stats;
}

const DB_FILE = path.join(process.cwd(), 'database.json');

// SHA-512 PBKDF2 Password hashing helper
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Generate secure random string for salts/tokens
function generateRandomString(length: number): string {
  return crypto.randomBytes(length).toString('hex');
}

// Default Seed Data based directly on User Request
const defaultDbData: DbSchema = {
  admin: {
    username: 'admin',
    // Default password is 'itel2026' - can be customized or set up securely
    passwordHash: '', 
    salt: ''
  },
  profile: {
    name: 'Anderson Muondo Zuanga',
    titles: [
      'Engenheiro Informático em Formação',
      'Técnico de Informática',
      'Especialista em Redes & Suporte Técnico'
    ],
    subtitle: 'Transformando tecnologia em soluções eficientes para pessoas e organizações.',
    aboutIntro: 'Sou Anderson Muondo Zuanga, profissional apaixonado pela área de Informática e Tecnologias de Informação, com experiência prática em reparação de computadores, redes, suporte técnico e programação web.',
    biography: 'Tenho contacto com a informática desde 2018, desenvolvendo continuamente competências técnicas e profissionais. Realizei estágio profissional de 6 meses no Instituto de Telecomunicações (ITEL), onde adquiri experiência sólida em instalação e manutenção de sistemas operativos, configuração de redes locais e suporte técnico. Atuei também como auxiliar técnico em reparação de computadores, fortalecendo conhecimentos em hardware e software. Atualmente curso Engenharia Informática e procuro continuamente aprimorar os meus conhecimentos em programação, redes e soluções de infraestrutura.',
    mission: 'Fornecer serviços de excelência técnica com foco em integridade, eficiência de rede, estabilidade de sistemas e suporte proativo ao cliente.',
    vision: 'Ser reconhecido como um engenheiro e arquiteto de redes líder no mercado de tecnologias de informação em Angola, impulsionando a transformação digital corporativa.',
    valores: [
      'Ética e Transparência',
      'Inovação e Aprendizado Contínuo',
      'Orientação a Resultados',
      'Comprometimento Social',
      'Liderança Responsável'
    ],
    email: 'andersonmuondo@gmail.com',
    telephones: ['944405144', '951727954'],
    location: 'Luanda – Kilamba Kiaxi, Golf',
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
    instagram: 'https://instagram.com',
    whatsapp: 'https://wa.me/244944405144'
  },
  timeline: [
    {
      id: 't1',
      year: '2018',
      title: 'Primeiros Passos em TI',
      subtitle: 'Iniciação Académica e Prática',
      description: 'Primeiro contacto regular com computadores, montagem de hardware e introdução ao desenvolvimento lógico.',
      category: 'academic'
    },
    {
      id: 't2',
      year: '2019',
      title: 'Liderança de Equipas',
      subtitle: 'Atividade Eclesiástica',
      description: 'Início da atuação regular como líder religioso. Desenvolvimento acelerado de competências de oratória, mediação de conflitos, planeamento estratégico e inteligência emocional.',
      category: 'leadership'
    },
    {
      id: 't3',
      year: '2022',
      title: 'Técnico Médio de Informática',
      subtitle: 'Formação Básica de TI',
      description: 'Conclusão com distinção do curso técnico de informática, adquirindo as bases científicas e práticas do setor.',
      category: 'academic'
    },
    {
      id: 't4',
      year: '2023',
      title: 'Estágio no ITEL',
      subtitle: 'Instituto de Telecomunicações',
      description: 'Período intensivo de 6 meses focado em administração de sistemas operativos, monitorização de tráfego, instalação de redes e suporte imediato a centenas de utilizadores.',
      category: 'professional'
    },
    {
      id: 't5',
      year: '2024',
      title: 'Auxiliar Técnico Autónomo',
      subtitle: 'Suporte de Hardware e Logística',
      description: 'Execução de diagnósticos avançados de hardware em laboratório particular. Reparação eletrónica fina, instalação assistida de cablagem empresarial e manutenção preventiva.',
      category: 'professional'
    },
    {
      id: 't6',
      year: '2025',
      title: 'Engenharia Informática',
      subtitle: 'Bacharelato / Licenciatura (Em curso)',
      description: 'Matrícula no curso superior de Engenharia Informática para aprofundar algoritmos complexos, arquiteturas de computadores, bases de dados relacionais e modelação estrutural.',
      category: 'academic'
    }
  ],
  skills: [
    { id: 's1', name: 'Hardware e Reparação', percentage: 95, category: 'hardware' },
    { id: 's2', name: 'Redes de Computadores', percentage: 90, category: 'network' },
    { id: 's3', name: 'PHP', percentage: 85, category: 'programming' },
    { id: 's4', name: 'MySQL', percentage: 85, category: 'programming' },
    { id: 's5', name: 'HTML', percentage: 95, category: 'programming' },
    { id: 's6', name: 'CSS', percentage: 90, category: 'programming' },
    { id: 's7', name: 'JavaScript', percentage: 85, category: 'programming' },
    { id: 's8', name: 'Suporte Técnico', percentage: 95, category: 'system' },
    { id: 's9', name: 'Windows Server', percentage: 80, category: 'system' },
    { id: 's10', name: 'Linux', percentage: 75, category: 'system' }
  ],
  education: [
    {
      id: 'e1',
      degree: 'Técnico Médio de Informática',
      institution: 'Instituto de Telecomunicações / Escola Técnica',
      period: '2019 - 2022',
      description: 'Enfoque em redes, algoritmos, bases de dados, administração de sistemas e eletrónica essencial.'
    },
    {
      id: 'e2',
      degree: 'Licenciatura em Engenharia Informática',
      institution: 'Universidade Privada de Luanda (Em Curso)',
      period: '2024 - Presente',
      description: 'Aprofundamento em cálculo matemático, estruturas de dados avançadas, engenharia de software e segurança cibernética.'
    }
  ],
  certificates: [
    {
      id: 'c1',
      title: 'CCNA 1: Introduction to Networks',
      description: 'Certificação Cisco abrangendo os conceitos básicos de arquitetura de rede, subredes IP, cabos Cisco e switches.',
      date: '2023',
      imageUrl: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=800&auto=format&fit=crop&q=60',
      verifyUrl: 'https://www.credly.com/'
    },
    {
      id: 'c2',
      title: 'CCNA 2: Switching, Routing, and Wireless Essentials',
      description: 'Configuração avançada de VLANs, segurança de portas, roteamento estático e dinâmico Cisco e WLANs.',
      date: '2023',
      imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60',
      verifyUrl: 'https://www.credly.com/'
    },
    {
      id: 'c3',
      title: 'CCNA 3: Enterprise Networking, Security, and Automation',
      description: 'Competências em arquiteturas WAN de grande escala, VPNs, segurança de rede avançada e automatização programável.',
      date: '2024',
      imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=60',
      verifyUrl: 'https://www.credly.com/'
    },
    {
      id: 'c4',
      title: 'Instalação e Gestão de sistemas CCTV',
      description: 'Técnicas de posicionamento de câmaras de segurança IP/Análogas, cabeamento CCTV profissional, configuração de DVRs e monitoramento remoto.',
      date: '2022',
      imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=60',
      verifyUrl: ''
    },
    {
      id: 'c5',
      title: 'Especialista em Programação Web',
      description: 'Desenvolvimento Web Fullstack abrangendo PHP estruturado, bases de dados MySQL relacionais, padrões CSS modernos e animações JavaScript nativas.',
      date: '2024',
      imageUrl: 'https://images.unsplash.com/photo-1510519138101-570d1dca3d66?w=800&auto=format&fit=crop&q=60',
      verifyUrl: ''
    }
  ],
  experiences: [
    {
      id: 'xp1',
      company: 'Instituto de Telecomunicações (ITEL)',
      role: 'Estagiário Profissional em Suporte e Redes',
      period: 'Estágio de 6 meses (2023)',
      activities: [
        'Análise estrutural e instalação de sistemas operativos de desktop (Windows 10/11, Linux Ubuntu Desktop).',
        'Crimpagem de cabos de rede de categoria 5e/6, mapeamento de patch panels de telecomunicações e testes de integridade LAN.',
        'Prestar suporte técnico presencial e remoto de nível 1-2 a professores, pessoal técnico e alunos da instituição.',
        'Desenho físico e diagnóstico sistemático de falhas em switches e routers locais, configurando acessos padrão.'
      ]
    },
    {
      id: 'xp2',
      company: 'Oficina & Suporte Autónomo',
      role: 'Auxiliar Técnico de Informática e Sistemas',
      period: '2019 - Presente',
      activities: [
        'Diagnósticos completos de hardware a nível de circuitos de alimentação, processadores, integridade de discos flash e RAM.',
        'Execução técnica de formatação limpa de disco, migração inteligente de volumes de dados e instalação pontual de software especializado.',
        'Manutenções preventivas internas detalhadas: limpeza com sopradores, substituição de massa térmica de titânio e alinhamento de coolers de refrigeração.',
        'Consultoria ativa a clientes residenciais e corporativos de pequena escala, otimizando o setup técnico de internet fibra.'
      ]
    }
  ],
  projects: [
    {
      id: 'p1',
      title: 'Sistema de Agendamento ITEL',
      description: 'Aplicação web completa desenvolvida em PHP puro estruturado para otimizar reservas de laboratórios técnicos e recursos de informática.',
      category: 'web',
      technologies: ['PHP', 'MySQL', 'CSS Glassmorphism', 'JavaScript'],
      githubUrl: 'https://github.com',
      demoUrl: '#',
      imageUrl: 'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=800&auto=format&fit=crop&q=60'
    },
    {
      id: 'p2',
      title: 'Topologia Virtual CCNA Enterprise',
      description: 'Design e modelamento de uma rede empresarial de múltiplos nós simulada em Cisco Packet Tracer, contendo VLANs, OSPF multi-área, NAT dinâmico e ACLs de segurança.',
      category: 'redes',
      technologies: ['Cisco IOS', 'Packet Tracer', 'OSPF', 'Segurança de Portas'],
      githubUrl: 'https://github.com',
      demoUrl: '',
      imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60'
    },
    {
      id: 'p3',
      title: 'Bancada Didática de Hardware',
      description: 'Desenvolvimento físico de uma mesa de testes aberta para diagnóstico rápido de barramentos de memória e fontes ATX defeituosas.',
      category: 'hardware',
      technologies: ['Eletrónica', 'Análise de Circuitos', 'Medidores ATX'],
      githubUrl: '',
      imageUrl: 'https://images.unsplash.com/photo-1591405351990-4726e33df58d?w=800&auto=format&fit=crop&q=60'
    },
    {
      id: 'p4',
      title: 'Servidor Windows de Domínio Activo',
      description: 'Planeamento, ativação e controlo lógico de uma floresta institucional ativa gerenciada via Windows Server 2022, implementando controladores GPOs e permissões estruturais.',
      category: 'redes',
      technologies: ['Windows Server', 'Active Directory', 'GPOs', 'DHCP Server'],
      githubUrl: 'https://github.com',
      imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=60'
    }
  ],
  blog: [
    {
      id: 'bp1',
      title: 'Dominando Sub-redes IP com o Método Rápido de Redes',
      excerpt: 'Calcular máscaras CIDR sob stress pode ser difícil. Aprenda técnicas mentais rápidas para calcular subredes VLSM de cabeça nas provas Cisco CCNA.',
      content: 'Configurar subredes é o pilar fundamental dos profissionais de redes. Neste artigo, vamos decompor o processo binário e analisar de forma incisiva como extrair blocos de IP livres em segundos. Um switch de layer 3 trabalha de forma incansável, e sua tabela de roteamento merece uma arquitetura limpa sem desperdício de endereços públicos ou privados...',
      category: 'Redes',
      date: '2026-05-12',
      readTime: '6 min leitura',
      imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60',
      views: 124
    },
    {
      id: 'bp2',
      title: 'PHP 8.3 Puro em 2026: Estratégias de Defesa Contra SQL Injection',
      excerpt: 'Muitos desenvolvedores iniciantes ainda colam variáveis em strings SQL. Veja neste guia prático como implementar PDO Prepared Statements de forma infalível.',
      content: 'O PHP continua a mover uma fatia massiva dos servidores mundiais. No entanto, o código sem frameworks exige uma atenção triplicada à segurança. Nunca confie em inputs vindos do cliente. Vamos exemplificar passo a passo o uso prático de prepared statements e hashing de passwords robusto...',
      category: 'Programação',
      date: '2026-05-28',
      readTime: '8 min leitura',
      imageUrl: 'https://images.unsplash.com/photo-1510519138101-570d1dca3d66?w=800&auto=format&fit=crop&q=60',
      views: 98
    },
    {
      id: 'bp3',
      title: 'Análise Avançada de Fontes ATX e Curtos na Placa-Mãe',
      excerpt: 'Seu computador não dá sinal de vida? Descubra como usar o multímetro digital para isolating curtos-circuitos no rail de 12V e 5V da motherboard.',
      content: 'Muitas vezes, a causa primária para um computador recusar ativação está no barramento de alimentação. Investigar antes de condenar placas dispendiosas poupa custos elevados e constrói reputação técnica. Estudaremos como realizar o teste do descarnador verde-preto e medição de ohms nas pistas...',
      category: 'Hardware',
      date: '2026-06-02',
      readTime: '10 min leitura',
      imageUrl: 'https://images.unsplash.com/photo-1591405351990-4726e33df58d?w=800&auto=format&fit=crop&q=60',
      views: 145
    }
  ],
  messages: [
    {
      id: 'm1',
      name: 'Dr. Lucas Tavares',
      email: 'lucas.tavares@itel.ao',
      subject: 'Proposta de Palestra Técnica em Redes',
      message: 'Olá Anderson, acompanhei de perto o teu estágio no ITEL. Tens demonstrado dedicação em redes Cisco. Gostaríamos de te convidar para falar aos alunos novos sobre a transição do curso técnico para o sector prático.',
      date: '2026-06-07T14:30:00Z',
      read: false
    }
  ],
  stats: {
    yearsOfExperience: 6, // Since 2018
    projectsCompleted: 18,
    certificationsCount: 5,
    clientsHelped: 120
  }
};

const salt = generateRandomString(16);
defaultDbData.admin.salt = salt;
// Pre-set default admin password to: 'it2026' (or user customized)
defaultDbData.admin.passwordHash = hashPassword('itel2026', salt);

// Loader helper for Database
function readDatabase(): DbSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultDbData, null, 2), 'utf-8');
      return defaultDbData;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file... returning default', error);
    return defaultDbData;
  }
}

function writeDatabase(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database file', error);
  }
}

// Ensure database is initialized at start
const db = readDatabase();

// --- SERVER SETUP ---
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simple In-Memory Session Token Storage for instant auth
  const activeTokens = new Set<string>();

  // Security Middlewares for CSRF-like prevention and Custom Auth
  function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Sessão administrativa ausente ou inválida.' });
    }
    const token = authHeader.split(' ')[1];
    if (!activeTokens.has(token)) {
      return res.status(401).json({ error: 'Sessão expirada. Inicie sessão novamente.' });
    }
    next();
  }

  // --- PUBLIC PORTFOLIO ENDPOINTS ---
  app.get('/api/profile', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.profile);
  });

  app.get('/api/timeline', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.timeline);
  });

  app.get('/api/skills', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.skills);
  });

  app.get('/api/education', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.education);
  });

  app.get('/api/certificates', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.certificates);
  });

  app.get('/api/experiences', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.experiences);
  });

  app.get('/api/projects', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.projects);
  });

  app.get('/api/blog', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.blog);
  });

  app.post('/api/blog/:id/view', (req, res) => {
    const currentDb = readDatabase();
    const post = currentDb.blog.find(b => b.id === req.params.id);
    if (post) {
      post.views = (post.views || 0) + 1;
      writeDatabase(currentDb);
      res.json({ views: post.views });
    } else {
      res.status(404).json({ error: 'Artigo não encontrado.' });
    }
  });

  app.get('/api/stats', (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.stats);
  });

  // Public: Contact form submission with severe anti-XSS stripping
  app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
    }

    // HTML stripping and sanitization (anti-CSS and anti-XSS)
    const cleanXss = (str: string) => str.replace(/<[^>]*>/g, '').trim();

    const cleanName = cleanXss(name);
    const cleanEmail = cleanXss(email);
    const cleanSubject = cleanXss(subject);
    const cleanMessage = cleanXss(message);

    const currentDb = readDatabase();
    const newMessage: ContactMessage = {
      id: generateRandomString(8),
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      date: new Date().toISOString(),
      read: false
    };

    currentDb.messages.unshift(newMessage);
    writeDatabase(currentDb);

    res.status(201).json({ message: 'Mensagem enviada com sucesso! Obrigado pelo contacto.' });
  });

  // --- AUTHENTICATION ENDPOINTS ---
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Utilizador e senha são necessários.' });
    }

    const currentDb = readDatabase();
    const admin = currentDb.admin;

    // Check username matches
    if (username.trim() !== admin.username) {
      return res.status(401).json({ error: 'Dados credenciais inválidos.' });
    }

    // Validate password hash
    const computedHash = hashPassword(password, admin.salt);
    if (computedHash !== admin.passwordHash) {
      return res.status(401).json({ error: 'Dados credenciais inválidos.' });
    }

    // Auth succeeded! Create token
    const token = generateRandomString(32);
    activeTokens.add(token);

    res.json({
      success: true,
      token,
      username: admin.username
    });
  });

  app.get('/api/auth/verify', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.json({ authenticated: false });
    }
    const token = authHeader.split(' ')[1];
    if (activeTokens.has(token)) {
      return res.json({ authenticated: true });
    }
    res.json({ authenticated: false });
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      activeTokens.delete(token);
    }
    res.json({ success: true });
  });

  // Change security password inside Admin panel
  app.put('/api/auth/change-password', authenticate, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(451).json({ error: 'Campos incompletos fornecidos.' });
    }

    const currentDb = readDatabase();
    const admin = currentDb.admin;

    const matchedHash = hashPassword(currentPassword, admin.salt);
    if (matchedHash !== admin.passwordHash) {
      return res.status(422).json({ error: 'Senha atual do administrador incorreta.' });
    }

    const newSalt = generateRandomString(16);
    admin.salt = newSalt;
    admin.passwordHash = hashPassword(newPassword, newSalt);

    writeDatabase(currentDb);
    res.json({ message: 'Senha administrativa atualizada com total segurança.' });
  });

  // --- SECURE CRUD ENDPOINTS (ADMIN ONLY) ---

  // PUT: Update complete profile settings
  app.put('/api/profile', authenticate, (req, res) => {
    const updatedProfile: Profile = req.body;
    const currentDb = readDatabase();
    currentDb.profile = { ...currentDb.profile, ...updatedProfile };
    writeDatabase(currentDb);
    res.json({ message: 'Perfil do Anderson atualizado.', data: currentDb.profile });
  });

  // PUT: Stats counters
  app.put('/api/stats', authenticate, (req, res) => {
    const updatedStats: Stats = req.body;
    const currentDb = readDatabase();
    currentDb.stats = updatedStats;
    writeDatabase(currentDb);
    res.json({ message: 'Estatísticas de performance atualizadas.', data: currentDb.stats });
  });

  // GET: Read contact messages
  app.get('/api/messages', authenticate, (req, res) => {
    const currentDb = readDatabase();
    res.json(currentDb.messages);
  });

  // PUT: Mark message as read
  app.put('/api/messages/:id/read', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const message = currentDb.messages.find(m => m.id === req.params.id);
    if (message) {
      message.read = true;
      writeDatabase(currentDb);
      res.json({ message: 'Mensagem arquivada como lida.' });
    } else {
      res.status(404).json({ error: 'Mensagem não encontrada.' });
    }
  });

  // DELETE: Remove contact message
  app.delete('/api/messages/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const initialLen = currentDb.messages.length;
    currentDb.messages = currentDb.messages.filter(m => m.id !== req.params.id);
    if (currentDb.messages.length < initialLen) {
      writeDatabase(currentDb);
      res.json({ message: 'Mensagem excluída com sucesso.' });
    } else {
      res.status(404).json({ error: 'Mensagem não encontrada.' });
    }
  });

  // --- CRUD: PROJECTS ---
  app.post('/api/projects', authenticate, (req, res) => {
    const project: Project = req.body;
    project.id = generateRandomString(8);
    const currentDb = readDatabase();
    currentDb.projects.push(project);
    writeDatabase(currentDb);
    res.json({ message: 'Projeto inserido com sucesso.', data: project });
  });

  app.put('/api/projects/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const index = currentDb.projects.findIndex(p => p.id === req.params.id);
    if (index !== -1) {
      currentDb.projects[index] = { ...req.body, id: req.params.id };
      writeDatabase(currentDb);
      res.json({ message: 'Projeto editado com sucesso.', data: currentDb.projects[index] });
    } else {
      res.status(404).json({ error: 'Projeto não encontrado.' });
    }
  });

  app.delete('/api/projects/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    currentDb.projects = currentDb.projects.filter(p => p.id !== req.params.id);
    writeDatabase(currentDb);
    res.json({ message: 'Projeto excluído com sucesso.' });
  });

  // --- CRUD: CERTIFICATES ---
  app.post('/api/certificates', authenticate, (req, res) => {
    const cert: Certificate = req.body;
    cert.id = generateRandomString(8);
    const currentDb = readDatabase();
    currentDb.certificates.push(cert);
    writeDatabase(currentDb);
    res.json({ message: 'Certificado registado com sucesso.', data: cert });
  });

  app.put('/api/certificates/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const index = currentDb.certificates.findIndex(c => c.id === req.params.id);
    if (index !== -1) {
      currentDb.certificates[index] = { ...req.body, id: req.params.id };
      writeDatabase(currentDb);
      res.json({ message: 'Certificado editado com sucesso.', data: currentDb.certificates[index] });
    } else {
      res.status(404).json({ error: 'Certificado não encontrado.' });
    }
  });

  app.delete('/api/certificates/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    currentDb.certificates = currentDb.certificates.filter(c => c.id !== req.params.id);
    writeDatabase(currentDb);
    res.json({ message: 'Certificado excluído com sucesso.' });
  });

  // --- CRUD: EXPERIENCES ---
  app.post('/api/experiences', authenticate, (req, res) => {
    const xp: Experience = req.body;
    xp.id = generateRandomString(8);
    const currentDb = readDatabase();
    currentDb.experiences.push(xp);
    writeDatabase(currentDb);
    res.json({ message: 'Experiência profissional inserida.', data: xp });
  });

  app.put('/api/experiences/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const index = currentDb.experiences.findIndex(e => e.id === req.params.id);
    if (index !== -1) {
      currentDb.experiences[index] = { ...req.body, id: req.params.id };
      writeDatabase(currentDb);
      res.json({ message: 'Experiência editada com sucesso.', data: currentDb.experiences[index] });
    } else {
      res.status(404).json({ error: 'Experiência não encontrada.' });
    }
  });

  app.delete('/api/experiences/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    currentDb.experiences = currentDb.experiences.filter(e => e.id !== req.params.id);
    writeDatabase(currentDb);
    res.json({ message: 'Experiência eliminada com êxito.' });
  });

  // --- CRUD: COMPETENCIAS (SKILLS) ---
  app.post('/api/skills', authenticate, (req, res) => {
    const skill: Skill = req.body;
    skill.id = generateRandomString(8);
    const currentDb = readDatabase();
    currentDb.skills.push(skill);
    writeDatabase(currentDb);
    res.json({ message: 'Competência técnica adicionada.', data: skill });
  });

  app.put('/api/skills/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const index = currentDb.skills.findIndex(s => s.id === req.params.id);
    if (index !== -1) {
      currentDb.skills[index] = { ...req.body, id: req.params.id };
      writeDatabase(currentDb);
      res.json({ message: 'Competência editada com sucesso.', data: currentDb.skills[index] });
    } else {
      res.status(404).json({ error: 'Competência não encontrada.' });
    }
  });

  app.delete('/api/skills/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    currentDb.skills = currentDb.skills.filter(s => s.id !== req.params.id);
    writeDatabase(currentDb);
    res.json({ message: 'Competência removida do sistema de dados.' });
  });

  // --- CRUD: BLOG POSTS ---
  app.post('/api/blog', authenticate, (req, res) => {
    const post: BlogPost = req.body;
    post.id = generateRandomString(8);
    post.views = 0;
    post.date = new Date().toISOString().split('T')[0];
    const currentDb = readDatabase();
    currentDb.blog.unshift(post);
    writeDatabase(currentDb);
    res.json({ message: 'Artigo do blog publicado com sucesso.', data: post });
  });

  app.put('/api/blog/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    const index = currentDb.blog.findIndex(b => b.id === req.params.id);
    if (index !== -1) {
      currentDb.blog[index] = { ...currentDb.blog[index], ...req.body, id: req.params.id };
      writeDatabase(currentDb);
      res.json({ message: 'Artigo do blog atualizado.', data: currentDb.blog[index] });
    } else {
      res.status(404).json({ error: 'Artigo não encontrado.' });
    }
  });

  app.delete('/api/blog/:id', authenticate, (req, res) => {
    const currentDb = readDatabase();
    currentDb.blog = currentDb.blog.filter(b => b.id !== req.params.id);
    writeDatabase(currentDb);
    res.json({ message: 'Artigo do blog excluído.' });
  });

  // Serve static files in production or hook into Vite dev engine
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfólio Backend rodando com sucesso em http://0.0.0.0:${PORT}`);
  });
}

startServer();
