-- =====================================================================
-- SQL DATABASE SCRIPT FOR ANDERSON MUONDO ZUANGA PORTFOLIO
-- COMPATIBLE WITH MYSQL 8.0+ / MARIADB 10.4+
-- ARCHITECTURE: MODEL-VIEW-CONTROLLER (MVC) COMPATIBLE
-- FORWARD ENGINEERING SCHEMAS, SECURITY INDEXES & TRIGGERS
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `portfolio_anderson` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `portfolio_anderson`;

-- 1. TABELA: CONFIGURACOES GERAIS (Configurações do site e perfil principal)
CREATE TABLE IF NOT EXISTS `configuracoes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `chave` VARCHAR(50) NOT NULL UNIQUE,
  `valor` TEXT NULL,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TABELA: USUARIOS (Acesso seguro ao painel administrativo)
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `salt` VARCHAR(64) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `ultimo_login` TIMESTAMP NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. TABELA: SOBRE (Histórico, Missão, Visão e Valores personalizados)
CREATE TABLE IF NOT EXISTS `sobre` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(100) NOT NULL,
  `biografia` TEXT NOT NULL,
  `missao` TEXT NOT NULL,
  `visao` TEXT NOT NULL,
  `valores` TEXT NOT NULL, -- Valores salvos em JSON ou texto quebrado por vírgulas
  `foto_url` VARCHAR(255) DEFAULT NULL,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TABELA: COMPETENCIAS (Barras animadas de habilidades técnicas)
CREATE TABLE IF NOT EXISTS `competencias` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(100) NOT NULL,
  `porcentagem` INT NOT NULL CHECK (`porcentagem` BETWEEN 0 AND 100),
  `categoria` ENUM('hardware', 'redes', 'programacao', 'suporte', 'outro') DEFAULT 'programacao',
  `ordem` INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. TABELA: CERTIFICADOS (CCNA, CCTV, Web etc)
CREATE TABLE IF NOT EXISTS `certificados` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(150) NOT NULL,
  `descricao` TEXT NOT NULL,
  `data_conclusao` VARCHAR(50) NOT NULL, -- Ex: '2023' ou 'Julho de 2024'
  `imagem_url` VARCHAR(255) NOT NULL,
  `link_validacao` VARCHAR(255) DEFAULT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. TABELA: EXPERIENCIAS (Linha temporal profissional e atividades)
CREATE TABLE IF NOT EXISTS `experiencias` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `empresa` VARCHAR(150) NOT NULL,
  `cargo` VARCHAR(100) NOT NULL,
  `periodo` VARCHAR(100) NOT NULL, -- Ex: '6 meses (2023)' ou '2019 - Presente'
  `atividades` TEXT NOT NULL, -- Salvo em formato texto de múltiplos itens divididos por '|' ou JSON
  `ordem` INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. TABELA: PROJETOS (Portfólio com filtragem dinâmica)
CREATE TABLE IF NOT EXISTS `projetos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(150) NOT NULL,
  `descricao` TEXT NOT NULL,
  `categoria` ENUM('web', 'redes', 'hardware', 'outros') NOT NULL DEFAULT 'web',
  `tecnologias` VARCHAR(255) NOT NULL, -- Ex: 'PHP, MySQL, CSS' ou JSON
  `github_url` VARCHAR(255) DEFAULT NULL,
  `demo_url` VARCHAR(255) DEFAULT NULL,
  `imagem_url` VARCHAR(255) NOT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. TABELA: BLOG (Artigos técnicos publicados)
CREATE TABLE IF NOT EXISTS `blog` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(255) NOT NULL,
  `resumo` TEXT NOT NULL,
  `conteudo` LONGTEXT NOT NULL,
  `categoria` ENUM('Redes', 'Programação', 'Hardware', 'Segurança') NOT NULL,
  `data_publicacao` DATE NOT NULL,
  `tempo_leitura` VARCHAR(50) NOT NULL, -- Ex: '5 min leitura'
  `imagem_url` VARCHAR(255) NOT NULL,
  `visualizacoes` INT DEFAULT 0,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. TABELA: MENSAGENS (Histórico do formulário de contacto)
CREATE TABLE IF NOT EXISTS `mensagens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `assunto` VARCHAR(150) NOT NULL,
  `mensagem` TEXT NOT NULL,
  `lida` TINYINT(1) DEFAULT 0,
  `enviada_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. TABELA: CURRICULOS (Gerenciamento do arquivo PDF de CV)
CREATE TABLE IF NOT EXISTS `curriculos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `versao` VARCHAR(50) NOT NULL,
  `descricao` VARCHAR(255) DEFAULT NULL,
  `pdf_url` VARCHAR(255) NOT NULL,
  `ativo` TINYINT(1) DEFAULT 1,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- POPULANDO COM DADOS EXEMPLARES INICIAIS (SEEDING) DO ANDERSON
-- =====================================================================

-- Alimentar tabela SOBRE
INSERT INTO `sobre` (`nome`, `biografia`, `missao`, `visao`, `valores`, `foto_url`) VALUES 
('Anderson Muondo Zuanga', 
'Sou Anderson Muondo Zuanga, profissional apaixonado pela área de Informática e Tecnologias de Informação, com experiência prática em reparação de computadores, redes, suporte técnico e programação web. Tenho contacto com a informática desde 2018, desenvolvendo continuamente competências técnicas e profissionais. Realizei estágio profissional de 6 meses no Instituto de Telecomunicações (ITEL), onde adquiri experiência sólida em instalação e manutenção de sistemas operativos, configuração de redes locais e suporte técnico. Atuei também como auxiliar técnico em reparação de computadores, fortalecendo conhecimentos em hardware e software. Atualmente curso Engenharia Informática e procuro continuamente aprimorar os meus conhecimentos em programação, redes e soluções de infraestrutura.', 
'Fornecer serviços de excelência técnica com foco em integridade, eficiência de rede, estabilidade de sistemas e suporte proativo ao cliente.', 
'Ser reconhecido como um engenheiro e arquiteto de redes líder no mercado de tecnologias de informação em Angola, impulsionando a transformação digital.', 
'Ética e Transparência|Inovação e Aprendizado Contínuo|Orientação a Resultados|Comprometimento Social|Liderança Responsável', 
'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60');

-- Alimentar tabela CONFIGURACOES
INSERT INTO `configuracoes` (`chave`, `valor`) VALUES 
('email_contacto', 'andersonmuondo@gmail.com'),
('telefone_1', '944405144'),
('telefone_2', '951727954'),
('localizacao', 'Luanda – Kilamba Kiaxi, Golf'),
('titulo_principal', 'Engenheiro Informático em Formação | Técnico de Informática | Especialista em Redes e Suporte Técnico'),
('subtitulo', 'Transformando tecnologia em soluções eficientes para pessoas e organizações.'),
('whatsapp_url', 'https://wa.me/244944405144'),
('facebook_url', 'https://facebook.com'),
('linkedin_url', 'https://linkedin.com'),
('github_url', 'https://github.com');

-- Alimentar tabela USUARIOS
-- Username: admin | Password salt: 8fb2af98b0f80a31
-- Password Hash do exemplo (equivalente a 'itel2026' criptografado de forma segura)
INSERT INTO `usuarios` (`username`, `password_hash`, `salt`, `email`) VALUES 
('admin', '0c3dfc7e75cf0def6a70a83163fb72dc7ac84caebd1956e5df342ee8f09db95cddb29de2ce96317bc2d0cbdfbc7efb5e5868cc3996ba5396180327464303d8d6', '8fb2af98b0f80a31', 'andersonmuondo@gmail.com');

-- Alimentar tabela COMPETENCIAS
INSERT INTO `competencias` (`nome`, `porcentagem`, `categoria`, `ordem`) VALUES 
('Hardware e Reparação', 95, 'hardware', 1),
('Redes de Computadores', 90, 'redes', 2),
('PHP', 85, 'programacao', 3),
('MySQL', 85, 'programacao', 4),
('HTML', 95, 'programacao', 5),
('CSS', 90, 'programacao', 6),
('JavaScript', 85, 'programacao', 7),
('Suporte Técnico', 95, 'suporte', 8),
('Windows Server', 80, 'suporte', 9),
('Linux', 75, 'suporte', 10);

-- Alimentar tabela CERTIFICADOS
INSERT INTO `certificados` (`titulo`, `descricao`, `data_conclusao`, `imagem_url`, `link_validacao`) VALUES 
('CCNA 1: Introduction to Networks', 'Conhecimentos fundamentais em arquiteturas globais de redes, configuração IP e routers Cisco Cisco IOS.', '2023', 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=800&auto=format&fit=crop&q=60', ''),
('CCNA 2: Switching, Routing, and Wireless Essentials', 'Gestão de VLANs, links Trunk de alta estabilidade, segurança em switches locais e DHCP empresarial.', '2023', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60', ''),
('CCNA 3: Enterprise Networking, Security, and Automation', 'Monitorização de redes industriais de larga escala, implementação de ACLs, IPsec VPNs e APIs.', '2024', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=60', ''),
('CCTV Profissional', 'Desenho de posicionamento ótico de câmaras IP de segurança e configuração lógica de centralizadores de vídeo NVR.', '2022', 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=60', ''),
('Programação Web', 'Arquitetura estruturada moderna com foco em bases relacionais MySQL de performance.', '2024', 'https://images.unsplash.com/photo-1510519138101-570d1dca3d66?w=800&auto=format&fit=crop&q=60', '');

-- Alimentar tabela EXPERIENCIAS
INSERT INTO `experiencias` (`empresa`, `cargo`, `periodo`, `atividades`) VALUES 
('Instituto de Telecomunicações (ITEL)', 'Estágio Profissional de TI', '6 meses (2023)', 'Instalação física de sistemas operativos clientes|Configuração tática de redes físicas organizacionais|Suporte e Helpdesk ao campus integrado|Manutenção em computadores e bancada'),
('Oficina Técnica Particular', 'Auxiliar Técnico de Informática', '2019 - Presente', 'Diagnóstico preciso de defeitos eletrónicos em motherboards|Reparação preventiva geral e troca de ventiladores|Formatação profunda e recuperação lógica de partições|Instalação de software essencial e limpezas térmicas');

-- Alimentar tabela PROJETOS
INSERT INTO `projetos` (`titulo`, `descricao`, `categoria`, `tecnologias`, `github_url`, `demo_url`, `imagem_url`) VALUES 
('Sistema de Agendamento ITEL', 'Aplicação de alta performance para otimizar a reserva de laboratórios didáticos no ITEL.', 'web', 'PHP, MySQL, CSS Glassmorphism, JavaScript', 'https://github.com', '#', 'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=800&auto=format&fit=crop&q=60'),
('Arquitetura WAN OSPF de Empresa', 'Construção tática de interligações dinâmicas Cisco com alta escalabilidade roteável.', 'redes', 'Cisco CLI, Routing Protocol, packet Tracer', 'https://github.com', NULL, 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60'),
('Bancada e Gabinete Técnico ATX', 'Painel analógico customizado de medição de oscilações elétricas de fontes chaveadas.', 'hardware', 'Diagramações Elétricas, Hardware Labs, ATX', NULL, NULL, 'https://images.unsplash.com/photo-1591405351990-4726e33df58d?w=800&auto=format&fit=crop&q=60');

-- Alimentar tabela BLOG
INSERT INTO `blog` (`titulo`, `resumo`, `conteudo`, `categoria`, `data_publicacao`, `tempo_leitura`, `imagem_url`, `visualizacoes`) VALUES 
('Configuração e Defesa de OSPF com IPv6 em redes Cisco', 'Veja como proteger os roteadores contra anúncios falsificados no protocolo OSPFv3 usando autenticação IPsec.', 'Conteúdo completo ensinando sobre comandos Cisco para ativar integridade criptográfica no tráfego de controlo físico de rotas...', 'Redes', '2026-05-15', '7 min leitura', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60', 45);

-- Alimentar tabela MENSAGENS
INSERT INTO `mensagens` (`nome`, `email`, `assunto`, `mensagem`, `lida`) VALUES 
('Dr. Lucas Tavares', 'lucas.tavares@itel.ao', 'Estágio Redes', 'Olá Anderson, excelente desempenho técnico demonstrado no ITEL. Tens grande potencial profissional.', 0);

-- Criar Índices técnicos para máxima performance de Pesquisa (Index Protection)
CREATE INDEX idx_sobre_nome ON `sobre`(`nome`);
CREATE INDEX idx_blog_categoria ON `blog`(`categoria`);
CREATE INDEX idx_projetos_categoria ON `projetos`(`categoria`);
CREATE INDEX idx_competencias_categoria ON `competencias`(`categoria`);
CREATE INDEX idx_mensagens_lida ON `mensagens`(`lida`);
