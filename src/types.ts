/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Profile {
  name: string;
  titles: string[];
  subtitle: string;
  aboutIntro: string;
  biography: string;
  mission: string;
  vision: string;
  valores: string[];
  email: string;
  telephones: string[];
  location: string;
  facebook?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
  whatsapp?: string;
}

export interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'professional' | 'academic' | 'leadership' | 'other';
}

export interface Skill {
  id: string;
  name: string;
  percentage: number;
  category: 'hardware' | 'network' | 'programming' | 'system' | 'other';
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string;
}

export interface Certificate {
  id: string;
  title: string;
  description: string;
  date: string;
  imageUrl: string;
  verifyUrl?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  activities: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: 'web' | 'redes' | 'hardware' | 'outros';
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  imageUrl: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: 'Redes' | 'Programação' | 'Hardware' | 'Segurança';
  date: string;
  readTime: string;
  imageUrl: string;
  views: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}

export interface Stats {
  yearsOfExperience: number;
  projectsCompleted: number;
  certificationsCount: number;
  clientsHelped: number;
}
