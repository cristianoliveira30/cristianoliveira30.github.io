import apexFinance from '@/assets/images/projects/apex-finance-1280.webp'
import apexFinanceMobile from '@/assets/images/projects/apex-finance-mobile-384.webp'
import ecommerce from '@/assets/images/projects/ecomerce-1280.webp'
import microempresas from '@/assets/images/projects/microempresas-1280.webp'
import tudoHero from '@/assets/images/projects/tudo-hero.png'
import { parishDiagram, pereDiagram, platformDiagram, tudoCoreDiagram } from '@/data/diagrams'
import type { Project } from '@/types/portfolio'

export const projects: Project[] = [
  {
    slug: 'tudo-core',
    color: '#064e3b',
    accent: '#34d399',
    titleKey: 'project.core.title',
    descriptionKey: 'project.core.description',
    technologies: ['PHP 7.3 → 8.3', 'Laravel 12', 'PostgreSQL', 'Reverb', 'Node worker', 'Pest', 'Docker', 'GitHub Actions'],
    highlightKeys: ['project.core.highlight1', 'project.core.highlight2'],
    diagram: { data: tudoCoreDiagram, altKey: 'project.core.alt' },
    metrics: [
      { before: '5+ min', value: '~7 s', label: { pt: 'Carga do dashboard principal', en: 'Main dashboard load', de: 'Ladezeit Haupt-Dashboard' } },
      { value: '~750', label: { pt: 'Casos de teste no CI', en: 'Test cases in CI', de: 'Testfälle in der CI' } },
      { before: '325k', value: '49k', label: { pt: 'Linhas PHP (legado → nova app)', en: 'PHP lines (legacy → new app)', de: 'PHP-Zeilen (Alt → neu)' } },
      { value: '1.000+', label: { pt: 'Commits em 12 meses', en: 'Commits in 12 months', de: 'Commits in 12 Monaten' } },
    ],
    linkNoteKey: 'projects.client',
  },
  {
    slug: 'tudo-conveniencias',
    color: '#7f1d1d',
    accent: '#f8c52b',
    titleKey: 'project.tudo.title',
    descriptionKey: 'project.tudo.description',
    technologies: ['Astro', 'TypeScript', 'GSAP', 'ScrollTrigger', 'Lenis', 'Docker'],
    highlightKeys: ['project.tudo.highlight1', 'project.tudo.highlight2'],
    image: { src: tudoHero, altKey: 'project.tudo.alt' },
    metrics: [
      { value: '15', label: { pt: 'Lojas na vitrine com rota no Maps', en: 'Stores in the showcase with Maps directions', de: 'Filialen mit Maps-Route' } },
      { value: '5', label: { pt: 'Cenas fixadas no scroll', en: 'Scroll-pinned scenes', de: 'Beim Scrollen fixierte Szenen' } },
    ],
    showcase: 'tudo',
    demoUrl: 'https://tudoconveniencias.com.br',
    linkNoteKey: 'projects.client',
  },
  {
    slug: 'pere',
    color: '#1e1b4b',
    accent: '#818cf8',
    titleKey: 'project.pere.title',
    descriptionKey: 'project.pere.description',
    technologies: ['Python', 'FastAPI', 'Ollama', 'Whisper', 'Qdrant', 'Flutter', 'Terraform'],
    highlightKeys: ['project.pere.highlight1', 'project.pere.highlight2'],
    diagram: { data: pereDiagram, altKey: 'project.pere.alt' },
    linkNoteKey: 'projects.private',
  },
  {
    slug: 'dashboard-platform',
    color: '#134e4a',
    accent: '#2dd4bf',
    titleKey: 'project.platform.title',
    descriptionKey: 'project.platform.description',
    technologies: ['Laravel', 'PostgreSQL', 'JavaScript', 'Node.js', 'Playwright', 'Reverb', 'Docker', 'GitHub Actions'],
    highlightKeys: ['project.platform.highlight1', 'project.platform.highlight2'],
    diagram: { data: platformDiagram, altKey: 'project.platform.alt' },
    linkNoteKey: 'projects.client',
  },
  {
    slug: 'apex-finance',
    color: '#3b0764',
    accent: '#c084fc',
    titleKey: 'project.finance.title',
    descriptionKey: 'project.finance.description',
    technologies: ['Laravel', 'Vue 3', 'TypeScript', 'MySQL', 'FastAPI', 'Flutter', 'Docker', 'GitHub Actions'],
    highlightKeys: ['project.finance.highlight1', 'project.finance.highlight2'],
    image: {
      src: apexFinance,
      altKey: 'project.finance.desktopAlt',
      mobile: {
        src: apexFinanceMobile,
        altKey: 'project.finance.mobileAlt',
      },
    },
    linkNoteKey: 'projects.private',
  },
  {
    slug: 'parish-portal',
    color: '#0c4a6e',
    accent: '#38bdf8',
    titleKey: 'project.parish.title',
    descriptionKey: 'project.parish.description',
    technologies: ['Laravel 12', 'Tailwind CSS', 'MySQL', 'Reverb', 'Web Push', 'Pest', 'Docker'],
    highlightKeys: ['project.parish.highlight1', 'project.parish.highlight2'],
    diagram: { data: parishDiagram, altKey: 'project.parish.alt' },
    metrics: [{ value: '85', label: { pt: 'Testes Pest, incluindo criptografia', en: 'Pest tests, including encryption', de: 'Pest-Tests inkl. Verschlüsselung' } }],
    codeUrl: 'https://github.com/cristianoliveira30/ProjJuventudeParoquial',
  },
  {
    slug: 'financas-pessoais',
    color: '#500724',
    accent: '#f472b6',
    titleKey: 'project.micro.title',
    descriptionKey: 'project.micro.description',
    technologies: ['JetStream', 'Laravel', 'Vue.js', 'Tailwind', 'AgGrid.js + AgChart.js'],
    highlightKeys: ['project.micro.highlight1', 'project.micro.highlight2'],
    image: {
      src: microempresas,
      altKey: 'project.micro.alt',
    },
    codeUrl: 'https://github.com/cristianoliveira30/Microempresas',
  },
  {
    slug: 'ecommerce-dropbrasil',
    color: '#172554',
    accent: '#60a5fa',
    titleKey: 'project.ecommerce.title',
    descriptionKey: 'project.ecommerce.description',
    technologies: ['PHP', 'MVC', 'MySQL', 'PDO', 'Bootstrap'],
    highlightKeys: ['project.ecommerce.highlight1', 'project.ecommerce.highlight2'],
    image: {
      src: ecommerce,
      altKey: 'project.ecommerce.alt',
    },
    codeUrl: 'https://github.com/cristianoliveira30/ecomerce',
  },
]
