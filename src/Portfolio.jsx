import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import './styles.css';
import { lazy, Suspense } from 'react';
const ParticleFaceScene = lazy(() => import('./components/ParticleFaceScene.jsx'));

const portrait = '/ezmaker_cabc36d0da9eb2aa3bc5eabb1113cfd1.png';
const skills = ['Python','SQL','Java','C++','JavaScript','React','Node.js','Pandas','NumPy','Scikit-learn','Machine Learning','Agentic AI','LangChain','LangGraph','CrewAI','Power BI','Tableau','Excel','Git'];
const roles = [
  { title: 'AI Developer Intern', company: 'NEXVORA', start: '2026-11', end: null, description: 'Working on applied AI development as an intern, contributing to practical product and engineering work.', tags: ['AI','Python','Development'] },
  { title: 'Agentic AI Role', company: 'Zetheta Algorithms Private Limited', start: '2026-11', end: null, description: 'Designing production-grade autonomous and multi-agent AI systems for financial services use cases, including investment research, regulatory compliance, customer service and portfolio management.', tags: ['Agentic AI','LLMs','Multi-agent systems'] },
  { title: 'Student · B.Tech Computer Science & Engineering (AI/ML)', company: 'Bennett University', start: '2024-08', end: null, description: 'Pursuing a B.Tech in Computer Science and Engineering with an AI/ML specialization; actively building projects and developing practical engineering skills.', tags: ['AI/ML','Computer Science','Engineering'] },
  { title: 'Data Analyst', company: 'Bee Skilled', start: '2026-09', end: '2026-11', description: 'Applied Python, SQL and Excel to real-world data analysis projects in a collaborative, cross-functional environment.', tags: ['Python','SQL','Excel'] },
  { title: 'Machine Learning & AI Intern', company: 'Skill Nexis', start: '2026-09', end: '2026-11', description: 'Completed an internship focused on practical machine learning and AI development.', tags: ['Machine Learning','AI','Python'] },
  { title: 'AI Pioneers Intern · Machine Learning', company: 'Yuva Intern by Henry Harvin', start: '2026-07', end: '2026-10', description: 'Completed a machine learning internship in the AI Pioneers program.', tags: ['Machine Learning','AI','Python'] },
  { title: 'Data Science with Python Apprentice Intern', company: 'Yuva Intern by Henry Harvin', start: '2026-06', end: '2026-07', description: 'Completed hands-on work across data acquisition, cleaning, preprocessing, exploratory data analysis, hypothesis testing, visualization and predictive model development. Used Scikit-learn, Matplotlib and Seaborn to evaluate models and communicate findings.', tags: ['Python','Pandas','NumPy','Scikit-learn','EDA'] },
  { title: 'Data Analyst · Convexity Sensitivity AI Agent', company: 'Zetheta Algorithms Private Limited', start: '2026-09', end: '2026-09', description: 'Built a project combining machine learning and data analysis: Convexity Sensitivity AI Agent.', tags: ['Data Analysis','Machine Learning','AI Agents'], link: 'https://github.com/pranav1237/Zetheta-Internship-Project-1B' },
  { title: 'Data Analyst', company: 'Zetheta Algorithms Private Limited', start: '2026-08', end: '2026-09', description: 'Analyzed structured financial datasets related to securitization and built and tested predictive models using training and test data splits to evaluate performance.', tags: ['Financial Analytics','Python','Predictive Modeling'] },
  { title: 'Software Engineering Job Simulation', company: 'Wells Fargo · Forage', start: '2026-06', end: '2026-06', description: 'Completed a software engineering simulation, practicing feature development, coding standards and collaborative software delivery workflows in an enterprise banking context.', tags: ['Software Engineering','Development'] },
  { title: 'Software Engineer at a Startup · Job Simulation', company: 'Y Combinator · Forage', start: '2026-06', end: '2026-06', description: 'Simulated startup engineering work by prioritizing features, writing production-oriented code and adapting to changing requirements.', tags: ['Software Engineering','Startups'] },
  { title: 'Operations Job Simulation', company: 'Goldman Sachs · Forage', start: '2026-05', end: '2026-05', description: 'Practiced trade lifecycle management, fund services workflows and reconciliation tasks in a financial services context.', tags: ['Operations','Financial Services'] },
  { title: 'Software Engineering Job Simulation', company: 'Commonwealth Bank · Forage', start: '2026-04', end: '2026-04', description: 'Extended a C#/.NET backend with MongoDB, tested APIs using Postman, updated a React/Redux TypeScript frontend, added xUnit tests and practiced Git/GitHub branching and pull requests.', tags: ['C#/.NET','MongoDB','React','TypeScript','Postman'] },
  { title: 'Quantitative Research Job Simulation', company: 'J.P. Morgan · Forage', start: '2026-02', end: '2026-02', description: 'Applied statistical and quantitative techniques to financial datasets, built predictive models and communicated data-driven insights.', tags: ['Quantitative Research','Statistics','Finance'] },
  { title: 'Program Specialist · Job Simulation', company: 'J.P. Morgan · Forage', start: '2025-11', end: '2025-12', description: 'Completed a structured program covering software engineering best practices and financial technology concepts; built and tested interfaces for internal data visualization tools in a simulated trading environment.', tags: ['Software Engineering','FinTech','Data Visualization'] },
  { title: 'Data Analyst · Job Simulation', company: 'Tata Group · Forage', start: '2025-09', end: '2025-10', description: 'Explored generative AI and large language models for business data analysis, analyzed datasets with Python and developed AI-assisted business insight reports using prompt engineering.', tags: ['Generative AI','LLMs','Python','Pandas'] },
  { title: 'Data Specialist · Job Simulation', company: 'Deloitte · Forage', start: '2025-08', end: '2025-09', description: 'Performed statistical analysis and data-driven decision-making on business datasets; built dashboards and visualizations with Tableau and Power BI and practiced data wrangling and feature engineering.', tags: ['Data Analytics','Tableau','Power BI','Statistics'] },
  { title: 'AI/ML Developer Intern', company: 'BroskiesHub', start: '2025-09', end: '2025-11', description: 'Designed and implemented AI/ML solutions for product development, collaborated with cross-functional teams to integrate models into software applications and contributed to workflow and risk-management improvements.', tags: ['AI/ML','Model Integration','Teamwork'] }
];
const certificates = [
  { id: 'zetheta-agentic-ai-compliance', name: 'Agentic AI Role — Compliance Monitoring System', issuer: 'Zetheta Algorithms Private Limited', date: 'Dec 2026', category: 'AGENTIC AI', credentialUrl: 'https://zetheta.com/verify/e9a09fa2' },
  { id: 'wells-fargo-forage', name: 'Software Engineering Job Simulation', issuer: 'Wells Fargo · Forage', date: 'Jun 2026', category: 'SOFTWARE ENGINEERING' },
  { id: 'y-combinator-forage', name: 'Software Engineer at a Startup · Job Simulation', issuer: 'Y Combinator · Forage', date: 'Jun 2026', category: 'SOFTWARE ENGINEERING' },
  { id: 'goldman-sachs-forage', name: 'Operations Job Simulation', issuer: 'Goldman Sachs · Forage', date: 'May 2026', category: 'OPERATIONS' },
  { id: 'commonwealth-bank-forage', name: 'Software Engineering Job Simulation', issuer: 'Commonwealth Bank · Forage', date: 'Apr 2026', category: 'SOFTWARE ENGINEERING' },
  { id: 'jpm-quant-forage', name: 'Quantitative Research Job Simulation', issuer: 'J.P. Morgan · Forage', date: 'Feb 2026', category: 'QUANTITATIVE RESEARCH' },
  { id: 'jpm-program-forage', name: 'Program Specialist · Job Simulation', issuer: 'J.P. Morgan · Forage', date: 'Dec 2025', category: 'SOFTWARE ENGINEERING' },
  { id: 'tata-forage', name: 'Data Analyst · Job Simulation', issuer: 'Tata Group · Forage', date: 'Oct 2025', category: 'DATA ANALYTICS' },
  { id: 'deloitte-forage', name: 'Data Specialist · Job Simulation', issuer: 'Deloitte · Forage', date: 'Sep 2025', category: 'DATA ANALYTICS' }
];
const formatMonth = value => new Date(value + '-01T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const roleIsCurrent = role => !role.end || new Date(role.end + '-01T00:00:00') > new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const roleDate = role => `${formatMonth(role.start)} — ${roleIsCurrent(role) ? 'Present' : formatMonth(role.end)}`;
const projects = [
  ['Convexity Sensitivity AI Agent','Zetheta-Internship-Project-1B','AI AGENT','Financial data, machine learning and agentic workflows.'],
  ['EcoFinds','EcoFinds---Sustainable-Second-Hand-Marketplace','FULL STACK','A sustainable second-hand marketplace concept.'],
  ['Credit Card Fraud Detection','Credit-Card-Fraud-Detection_Updated','ML SYSTEM','Fraud detection using financial transaction data.'],
  ['CIFAR-10 CNN','CIFAR10_Image_Classification_with_CNN','COMPUTER VISION','CNN image classification across CIFAR-10.'],
  ['Internship Recommender','Internship_recommender','RECOMMENDER','Matching users with relevant opportunities.'],
  ['Movie Recommendation System','movie-recommendation-system','RECOMMENDER','A personalized movie recommendation workflow.']
];
const filters = ['ALL','AI','ML','FULL STACK','RECOMMENDER'];
const categoryFor = repo => { if (filters.includes(repo.category)) return repo.category; const words = [repo.language, ...(repo.topics || []), repo.name].join(' ').toLowerCase(); if (/recommend/.test(words)) return 'RECOMMENDER'; if (/agent|llm|langchain|langgraph|artificial.?intelligence|\\bai\\b/.test(words)) return 'AI'; if (/machine|learning|model|cnn|classification|fraud|data science|opencv/.test(words)) return 'ML'; if (/react|javascript|typescript|html|css|web|marketplace|full.?stack/.test(words)) return 'FULL STACK'; return 'AI'; };
const inferCategory = (topics = [], language = '', name = '') => {
  const tags = topics.map(topic => topic.toLowerCase());
  const text = `${tags.join(' ')} ${name}`.toLowerCase();
  if (tags.some(tag => ['recommender', 'recommendation', 'recommendation-system'].includes(tag)) || /recommend/.test(text)) return 'RECOMMENDER';
  if (tags.some(tag => ['agentic-ai', 'llm', 'langchain', 'langgraph', 'ai'].includes(tag)) || /agent|llm|artificial.?intelligence/.test(text)) return 'AI';
  if (tags.some(tag => ['machine-learning', 'ml', 'deep-learning', 'opencv'].includes(tag)) || /machine.?learning|deep.?learning|cnn|classification|fraud/.test(text)) return 'ML';
  if (['TypeScript', 'JavaScript', 'HTML', 'CSS'].includes(language)) return 'FULL STACK';
  return 'AI';
};
const formatUpdated = value => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function Header({ light, setLight }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const links = ['Experience','Projects','GitHub','Stack','About','Certificates','Contact'];
  return <header className={scrolled ? "header site-header scrolled is-scrolled" : "header site-header"}>
    <a className="brand wordmark" href="#top" aria-label="Pranav Mahajan home">
      <b>PM</b><span>PRANAV MAHAJAN<small>AI/ML × DATA × SOFTWARE</small></span>
    </a>
    <button className="menu menu-toggle" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? 'CLOSE −' : 'MENU +'}</button>
    <nav className={open ? 'open navigation is-open' : 'navigation'} aria-label="Main navigation">
      {links.map(x => <a onClick={() => setOpen(false)} href={'#' + x.toLowerCase()} key={x}>{x}</a>)}
      <button onClick={() => setLight(!light)} className="theme nav-contact" aria-label="Toggle color theme">{light ? 'DARK' : 'LIGHT'} MODE <span>↗</span></button>
    </nav>
  </header>;
}

function useSafeReveal() {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(reduceMotion === true);

  useEffect(() => {
    if (reduceMotion) {
      setVisible(true);
      return;
    }
    const node = ref.current;
    if (!node || typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }

    let observer;
    let receivedObserverCallback = false;
    const fallback = window.setTimeout(() => {
      if (!receivedObserverCallback) setVisible(true);
    }, 4000);
    try {
      observer = new window.IntersectionObserver(entries => {
        receivedObserverCallback = true;
        window.clearTimeout(fallback);
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });
      observer.observe(node);
    } catch {
      window.clearTimeout(fallback);
      setVisible(true);
    }

    return () => {
      observer?.disconnect();
      window.clearTimeout(fallback);
    };
  }, [reduceMotion]);

  return { ref, visible, reduceMotion };
}

function Reveal({ children, className = '', id }) {
  const { ref, visible, reduceMotion } = useSafeReveal();
  return <motion.section ref={ref} id={id} className={className} initial={reduceMotion ? false : { opacity: 0, y: 26 }} animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }} transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.section>;
}

function RevealItem({ children, className = '', delay = 0 }) {
  const { ref, visible, reduceMotion } = useSafeReveal();
  return <motion.article ref={ref} className={className} initial={reduceMotion ? false : { opacity: 0, y: 15 }} animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }} transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : delay }}>{children}</motion.article>;
}

function LinkedInConnection() {
  return <div className="linkedin-card">
    <div><span className="eyebrow-mini">LINKEDIN / PUBLIC PROFILE</span><h3>Find me on LinkedIn.</h3>
      <p>Visit my LinkedIn profile to see my professional background, experience and updates.</p>
      <a className="linkedin-action" href="https://www.linkedin.com/in/pranav-mahajan-673283323/" target="_blank" rel="noopener noreferrer">VIEW LINKEDIN PROFILE ↗</a>
    </div>
  </div>;
}

function GitHubProfilePanel({ profile, repositories }) {
  const hasRepos = repositories.length > 0;
  const totalStars = hasRepos
    ? repositories.reduce((total, repository) => total + (Number(repository.stars) || 0), 0)
    : '—';
  const languageCounts = repositories.reduce((counts, repository) => {
    const language = repository.language;
    if (language) counts[language] = (counts[language] || 0) + 1;
    return counts;
  }, {});
  const topLanguages = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([language]) => language).join(' · ') || '—';
  const activeRepositories = repositories.filter(repository => {
    if (!repository.updatedAt) return false;
    const updated = new Date(repository.updatedAt).getTime();
    return Number.isFinite(updated) && Date.now() - updated <= 90 * 24 * 60 * 60 * 1000;
  }).length;
  const metrics = [
    { label: 'PUBLIC REPOS', value: profile?.publicRepos ?? (hasRepos ? repositories.length : '—') },
    { label: 'TOP LANGUAGES', value: topLanguages },
    { label: 'ACTIVE (90D)', value: hasRepos ? activeRepositories : '—' },
    { label: 'STARS ON PUBLIC REPOS', value: totalStars }
  ];

  return <div className="github-showcase">
    <div className="github-profile-card">
      <div className="github-profile-identity">
        <img
          className="github-avatar"
          src={profile?.avatarUrl || 'https://avatars.githubusercontent.com/u/179743264?v=4'}
          alt="Pranav Mahajan GitHub avatar"
          loading="lazy"
        />
        <div className="github-profile-copy">
          <span className="eyebrow-mini">GITHUB / PUBLIC PROFILE</span>
          <h3>{profile?.name || 'Pranav Mahajan'}</h3>
          <p><b>@pranav1237</b> · Currently pursuing B.Tech in Computer Science at Bennett University, specializing in AI/ML.</p>
          <small>BUILDING IN PUBLIC · INDIA</small>
        </div>
      </div>
      <a className="github-profile-button" href="https://github.com/pranav1237" target="_blank" rel="noopener noreferrer">
        VIEW GITHUB PROFILE <span>↗</span>
      </a>
    </div>
    <div className="github-metrics">
      {metrics.map(metric => <div className="github-metric" key={metric.label}>
        <b>{typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}</b>
        <span>{metric.label}</span>
      </div>)}
    </div>
    <div className="github-shortcuts">
      <a href="https://github.com/pranav1237?tab=repositories" target="_blank" rel="noopener noreferrer">EXPLORE REPOSITORIES <span>↗</span></a>
      <a href="https://github.com/pranav1237?tab=stars" target="_blank" rel="noopener noreferrer">STARRED PROJECTS <span>↗</span></a>
      <a href="https://github.com/pranav1237" target="_blank" rel="noopener noreferrer">CONTRIBUTION ACTIVITY <span>↗</span></a>
    </div>
  </div>;
}

export default function Portfolio() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const springScale = useSpring(scrollYProgress, { stiffness: shouldReduceMotion ? 10000 : 140, damping: shouldReduceMotion ? 1000 : 28 });
  const scale = shouldReduceMotion ? scrollYProgress : springScale;
  const [filter, setFilter] = useState('ALL');
  const [projectIndex, setProjectIndex] = useState(0);
  const [light, setLight] = useState(false);
  const [liveProjects, setLiveProjects] = useState([]);
  const [githubProfile, setGithubProfile] = useState(null);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [projectsUpdatedAt, setProjectsUpdatedAt] = useState(null);
  const syncProjects = async () => {
    setProjectsLoading(true);
    try {
      const headers = { Accept: 'application/vnd.github+json' };
      const [reposResponse, profileResponse] = await Promise.all([
        fetch('https://api.github.com/users/pranav1237/repos?per_page=100&sort=updated&type=owner', { headers }),
        fetch('https://api.github.com/users/pranav1237', { headers })
      ]);
      if (!reposResponse.ok) throw new Error('GitHub sync unavailable');
      const repositories = await reposResponse.json();
      const profileData = profileResponse.ok ? await profileResponse.json() : null;
      const items = repositories
        .filter(repo => !repo.fork && !repo.archived && repo.size > 0)
        .sort((a, b) => {
          const aFeatured = (a.topics || []).some(topic => ['featured', 'portfolio'].includes(topic.toLowerCase())) ? 1 : 0;
          const bFeatured = (b.topics || []).some(topic => ['featured', 'portfolio'].includes(topic.toLowerCase())) ? 1 : 0;
          if (aFeatured !== bFeatured) return bFeatured - aFeatured;
          return new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at);
        })
        .map(repo => ({
          id: repo.id,
          name: repo.name,
          title: repo.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase()),
          description: repo.description || 'Explore the source code and project details on GitHub.',
          url: repo.html_url,
          language: repo.language || 'SOFTWARE',
          topics: repo.topics || [],
          category: inferCategory(repo.topics || [], repo.language || '', repo.name),
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          updatedAt: repo.pushed_at || repo.updated_at,
          homepage: repo.homepage || null
        }));
      setLiveProjects(items);
      setGithubProfile(profileData ? {
        login: profileData.login,
        name: profileData.name,
        avatarUrl: profileData.avatar_url,
        htmlUrl: profileData.html_url,
        bio: profileData.bio,
        publicRepos: profileData.public_repos,
        followers: profileData.followers,
        following: profileData.following
      } : null);
      setProjectsUpdatedAt(new Date().toISOString());
      setProjectsError(false);
    } catch {
      setProjectsError(true);
    } finally {
      setProjectsLoading(false);
    }
  };
  useEffect(() => {
    syncProjects();
    const refresh = window.setInterval(syncProjects, 5 * 60 * 1000);
    return () => window.clearInterval(refresh);
  }, []);
  const projectItems = liveProjects.length ? liveProjects : projects.map(p => ({ id: p[1], title: p[0], name: p[1], language: p[2], topics: [p[2].toLowerCase()], description: p[3], url: 'https://github.com/pranav1237/' + p[1], stars: null, forks: null, updatedAt: null }));
  const featuredProjectItems = projectItems;
  const visibleProjects = featuredProjectItems.filter(p => filter === 'ALL' || categoryFor(p) === filter);
  useEffect(() => {
    if (shouldReduceMotion || visibleProjects.length < 2) return;
    const timer = window.setInterval(() => setProjectIndex(index => (index + 1) % visibleProjects.length), 6500);
    return () => window.clearInterval(timer);
  }, [visibleProjects.length, shouldReduceMotion]);

  return <div className={light ? 'portfolio-shell page light-theme' : 'portfolio-shell page'} id="top">
    <motion.div className="progress" style={{ scaleX: scale }} />
    <Header light={light} setLight={setLight} />
    <main>
      <section className="hero hero-section">
        <motion.div className="hero-copy hero-content" initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.8 }}>
          <span className="eyebrow"><i className="status-dot" /> PRANAV MAHAJAN <i>OPEN TO OPPORTUNITIES</i></span>
          <small className="kicker">AI / ML × DATA × SOFTWARE ENGINEERING</small>
          <h1>Curious mind.<br/><em>Clear intent.</em></h1>
          <p>Computer Science & Engineering student at Bennett University, exploring AI/ML, data analytics and software. I like building technically interesting work that people can actually use.</p>
          <div className="actions"><a className="primary" href="#projects">Explore my work <span>↘</span></a><a className="secondary" href="#github">GitHub profile <span>↗</span></a><a className="secondary" href="#contact">Get in touch <span>↗</span></a></div>
          <div className="meta">GREATER DELHI AREA · INDIA　 /　 PYTHON · SQL · AGENTIC AI</div>
          <div className="hero-proof" aria-label="Areas of focus"><span><b>01</b> INTELLIGENT SYSTEMS</span><span><b>02</b> DATA & INSIGHTS</span><span><b>03</b> PRODUCT ENGINEERING</span></div>
          <div className="hero-skill-slider" aria-label="Animated skills">
            <span className="hero-skill-label">CURRENT TOOLKIT <i>— SELECTED SKILLS</i></span>
            <div className="hero-skill-window"><div className="hero-skill-track">{[...skills, ...skills].map((skill, index) => <span key={skill + index}>{skill}<b>✳</b></span>)}</div></div>
          </div>
        </motion.div>
        <motion.div className="portrait hero-art" initial={shouldReduceMotion ? false : { opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: shouldReduceMotion ? 0 : 1, delay: shouldReduceMotion ? 0 : .15 }}>
          <img className="portrait-fallback" src={portrait} alt="Portrait of Pranav Mahajan" fetchPriority="high"/><Suspense fallback={<div className="scene-loading" aria-hidden="true" />}><ParticleFaceScene light={light} /></Suspense>
          <div className="portrait-orbit" aria-hidden="true"><span>AI / ML</span><span>DATA</span><span>BUILD • LEARN • SHIP</span></div>
          <span>PORTRAIT / 001</span><small>COMPUTER SCIENCE & ENGINEERING</small>
          <div className="portrait-mark">PM<span>— 01</span></div>
        </motion.div>
      </section>

      <div className="ticker" aria-label="Technology toolkit"><div className="ticker-track">{[...skills,...skills].map((s,i)=><span key={i}>{s}<i aria-hidden="true">✳</i></span>)}</div></div>

      <Reveal className="intro intro-strip"><span>01 / APPROACH</span><div><h2>Data in.<br/><em>Systems out.</em></h2><p>Analytics, AI and frontend engineering — with a bias toward useful work, clear thinking and thoughtful execution.</p></div></Reveal>

      <Reveal id="experience" className="section content-section">
        <header><span>02 / EXPERIENCE</span><h2>Putting skills<br/><em>to work.</em></h2><p>A snapshot of internships and applied experience.</p></header>
        <div className="roles">{roles.map((r,i)=><RevealItem className="role" key={`${r.company}-${r.title}-${r.start}`} delay={i * .07}><small>{String(i+1).padStart(2,'0')}</small><div><label>{roleDate(r)}　·　{r.company} <span className={roleIsCurrent(r) ? 'role-status current' : 'role-status'}>{roleIsCurrent(r) ? 'CURRENT' : 'COMPLETED'}</span></label><h3>{r.title}</h3><p>{r.description}</p><div className="tags">{r.tags.map(t=><span key={t}>{t}</span>)}</div></div><b aria-hidden="true">↗</b></RevealItem>)}</div>
      </Reveal>

      <Reveal id="projects" className="section">
        <header><span>03 / SELECTED WORK</span><h2>Proof over<br/><em>promises.</em></h2><p>A selection of machine learning, AI, recommendation and full-stack projects.</p></header>
        <div className="project-toolbar"><div className="filters" role="group" aria-label="Filter projects">{filters.map(x=><button aria-pressed={filter===x} className={filter===x?'active':''} onClick={()=>{setFilter(x);setProjectIndex(0);}} key={x}>{x}</button>)}</div><button className="sync-button" onClick={() => syncProjects()} disabled={projectsLoading}>{projectsLoading ? 'SYNCING…' : '↻ REFRESH'}</button></div>
        <div className="project-count">{String(visibleProjects.length).padStart(2,'0')} PROJECTS / {liveProjects.length ? 'LIVE FROM GITHUB' : 'FEATURED PROJECTS'}{projectsUpdatedAt && <span> · SYNCED {formatUpdated(projectsUpdatedAt)}</span>}</div>
        {projectsError && <p className="sync-note">Live GitHub sync is temporarily unavailable. Showing the featured project list instead.</p>}
        {projectsLoading && !liveProjects.length && !projectsError && <p className="sync-note">Connecting to GitHub and loading your latest repositories…</p>}
        <div className="work-carousel" aria-label="Featured project carousel">
          <div className="work-carousel-visual">
            <div className="carousel-index"><span>— SELECTED PROJECT</span><span className="carousel-counter-slot"><AnimatePresence mode="wait" initial={false}><motion.b key={String((projectIndex % Math.max(visibleProjects.length,1))+1).padStart(2,'0')} initial={shouldReduceMotion ? false : { y: '100%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={shouldReduceMotion ? undefined : { y: '-100%', opacity: 0 }} transition={{ duration: shouldReduceMotion ? 0 : .28, ease: [0.22,1,0.36,1] }}>{String((projectIndex % Math.max(visibleProjects.length,1))+1).padStart(2,'0')} <i>/ {String(visibleProjects.length).padStart(2,'0')}</i></motion.b></AnimatePresence></span></div>
            <AnimatePresence mode="wait">
              {visibleProjects.length ? <motion.div key={visibleProjects[projectIndex % visibleProjects.length].id} className="carousel-slide" initial={shouldReduceMotion ? false : { opacity: 0, y: '14%', clipPath: 'inset(100% 0 0 0)', scale: 1.025 }} animate={{ opacity: 1, y: '0%', clipPath: 'inset(0 0 0 0)', scale: 1 }} exit={shouldReduceMotion ? undefined : { opacity: 0, y: '-12%', clipPath: 'inset(0 0 100% 0)', scale: .985 }} transition={{ duration: shouldReduceMotion ? 0 : .72, ease: [0.76,0,0.24,1] }}>
                
                <span className="slide-orbit slide-orbit-one" /><span className="slide-orbit slide-orbit-two" />
                <div className="slide-spec-card"><span>TECHNICAL SPEC / {visibleProjects[projectIndex % visibleProjects.length].language || categoryFor(visibleProjects[projectIndex % visibleProjects.length])}</span><strong>{visibleProjects[projectIndex % visibleProjects.length].title}</strong><p>{visibleProjects[projectIndex % visibleProjects.length].description}</p><small>STACK · {(visibleProjects[projectIndex % visibleProjects.length].topics || []).slice(0, 4).join(' / ') || categoryFor(visibleProjects[projectIndex % visibleProjects.length])}</small></div>
                <div className="slide-caption-slot"><div className="slide-caption"><span>{categoryFor(visibleProjects[projectIndex % visibleProjects.length])} / {visibleProjects[projectIndex % visibleProjects.length].language || 'PROJECT'}</span><span>SOFTWARE / PRANAV MAHAJAN — WORKS</span></div></div>
                <div className="slide-center-mark">P<span>— / BUILD LOG</span></div>
              </motion.div> : <div className="carousel-empty">No projects in this category yet.</div>}
            </AnimatePresence>
            <a className="carousel-round-cta" href={visibleProjects.length ? visibleProjects[projectIndex % visibleProjects.length].url : 'https://github.com/pranav1237'} target="_blank" rel="noreferrer" aria-label="Open selected project">↗</a>
          </div>
          <div className="work-carousel-info">
            <div className="work-carousel-copy">
              <span className="carousel-kicker">0{(projectIndex % Math.max(visibleProjects.length,1))+1} / FEATURED WORK</span>
              <AnimatePresence mode="wait">
                {visibleProjects.length ? <motion.div key={visibleProjects[projectIndex % visibleProjects.length].id} initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }} transition={{ duration: shouldReduceMotion ? 0 : .35 }}>
                  <h3>{visibleProjects[projectIndex % visibleProjects.length].title}</h3>
                  <p>{visibleProjects[projectIndex % visibleProjects.length].description}</p>
                  <div className="carousel-meta"><span>{categoryFor(visibleProjects[projectIndex % visibleProjects.length])}</span><span>{visibleProjects[projectIndex % visibleProjects.length].stars != null ? '★ '+visibleProjects[projectIndex % visibleProjects.length].stars+' STARS' : 'SOURCE CODE AVAILABLE'}</span></div>
                </motion.div> : null}
              </AnimatePresence>
            </div>
            <div className="carousel-controls">
              <button type="button" aria-label="Previous project" disabled={visibleProjects.length<2} onClick={()=>setProjectIndex(i=>(i-1+visibleProjects.length)%visibleProjects.length)}>←</button>
              <button type="button" aria-label="Next project" disabled={visibleProjects.length<2} onClick={()=>setProjectIndex(i=>(i+1)%visibleProjects.length)}>→</button>
              <span>{visibleProjects.length ? String((projectIndex%visibleProjects.length)+1).padStart(2,'0') : '00'} <i> / {String(visibleProjects.length).padStart(2,'0')}</i></span>
            </div>
          </div>
        </div>
        <a className="all-link" href="https://github.com/pranav1237" target="_blank" rel="noreferrer">ALL REPOSITORIES ↗</a>
      </Reveal>

      <Reveal id="github" className="section github-section github-band content-section">
        <header><span>04 / GITHUB PROFILE</span><h2>My work lives<br/><em>on GitHub.</em></h2><p>Explore my public repositories, follow what I am building, and see the activity behind the projects.</p></header>
        <GitHubProfilePanel profile={githubProfile} repositories={liveProjects} />
      </Reveal>

      <Reveal id="stack" className="section"><header><span>05 / TOOLKIT</span><h2>Tools for<br/><em>the curious.</em></h2></header><div className="skills">{skills.map(s=><span key={s}>{s}</span>)}</div></Reveal>

      <Reveal id="about" className="section about about-section content-section"><header><span>06 / ABOUT</span><h2>A little context.</h2></header><div><h3>B.Tech · Computer Science & Engineering</h3><p>Bennett University · 2024 — Present · AI / ML</p><hr/><h3>Shiv Jyoti International School</h3><p>Class XII · Science (PCM) · 2023 — 2024</p><LinkedInConnection /></div></Reveal>

      <Reveal id="certificates" className="section"><header><span>07 / CERTIFICATIONS</span><h2>Proof of<br/><em>curiosity.</em></h2><p>Verified learning, credentials and milestones.</p></header>
        {certificates.length ? <div className="certificate-grid">{certificates.map((certificate,i)=><article className={`certificate${i === 2 ? " certificate-featured" : ""}`} key={certificate.id || certificate.name}><span>{String(i+1).padStart(2, "0")} / {certificate.category || 'CERTIFICATE'}</span><h3>{certificate.name}</h3><p>{certificate.issuer} · {certificate.date}</p>{certificate.credentialUrl && <a href={certificate.credentialUrl} target="_blank" rel="noreferrer">VERIFY CREDENTIAL ↗</a>}{certificate.image && <a href={certificate.image} target="_blank" rel="noreferrer">VIEW CERTIFICATE ↗</a>}</article>)}</div> : <div className="certificate-empty"><span>LEARNING & CREDENTIALS</span><h3>More certificates on the way.</h3></div>}
      </Reveal>

      <Reveal id="contact" className="contact contact-section"><div><span>08 / CONTACT</span><h2>Let’s make<br/><em>something matter.</em></h2><p>Open to internships and project opportunities across software engineering, AI/ML and data analytics.</p></div><div className="contact-links"><a href="mailto:pranavmahajam4122005@gmail.com">EMAIL ME <span>↗</span></a><a href="https://www.linkedin.com/in/pranav-mahajan-673283323/" target="_blank" rel="noreferrer">LINKEDIN <span>↗</span></a><a href="https://github.com/pranav1237" target="_blank" rel="noreferrer">GITHUB <span>↗</span></a><a href="/Pranav_Mahajan_Resume.docx">RESUME <span>↗</span></a></div></Reveal>
    </main>
    <footer className="site-footer"><div className="footer-inner"><span>© {new Date().getFullYear()} PRANAV MAHAJAN</span><a href="#top">BACK TO TOP ↑</a></div></footer>
  </div>;
}
