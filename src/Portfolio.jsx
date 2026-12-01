import { lazy, Suspense, useEffect, useState } from 'react';
import './styles.css';
const ParticleFaceScene = lazy(() => import('./components/ParticleFaceScene.jsx'));

const skills = ['Python', 'SQL', 'Java', 'C++', 'JavaScript', 'React', 'Node.js', 'Pandas', 'NumPy', 'Scikit-learn', 'Machine Learning', 'Agentic AI', 'LangChain', 'LangGraph', 'CrewAI', 'Power BI', 'Tableau', 'Excel', 'Git'];
const roles = [
  { title: 'AI Developer Intern', company: 'NEXVORA', period: 'Nov 2026 — Present', detail: 'Working on applied AI development and practical product engineering.' },
  { title: 'Agentic AI', company: 'Zetheta Algorithms Private Limited', period: 'Nov 2026 — Present', detail: 'Building autonomous and multi-agent AI systems for financial services use cases.' },
  { title: 'Data Analyst', company: 'Bee Skilled', period: 'Sep 2026 — Nov 2026', detail: 'Applied Python, SQL and Excel to real-world data analysis projects.' },
  { title: 'Machine Learning & AI Intern', company: 'Skill Nexis', period: 'Sep 2026 — Nov 2026', detail: 'Worked on practical machine learning and AI development.' },
  { title: 'AI/ML Developer Intern', company: 'BroskiesHub', period: 'Sep 2025 — Nov 2025', detail: 'Contributed AI/ML solutions and model integration for product development.' }
];
const filters = ['ALL', 'AI', 'ML', 'FULL STACK', 'RECOMMENDER'];
const featured = [
  { name: 'Convexity Sensitivity AI Agent', repo: 'Zetheta-Internship-Project-1B', category: 'AI', description: 'An applied AI project exploring financial data and agent-assisted analysis.' },
  { name: 'EcoFinds', repo: 'EcoFinds---Sustainable-Second-Hand-Marketplace', category: 'FULL STACK', description: 'A sustainable second-hand marketplace concept built around reuse.' },
  { name: 'Credit Card Fraud Detection', repo: 'Credit-Card-Fraud-Detection_Updated', category: 'ML', description: 'Machine learning workflows for identifying suspicious transaction patterns.' },
  { name: 'CIFAR-10 Image Classification', repo: 'CIFAR10_Image_Classification_with_CNN', category: 'ML', description: 'A convolutional neural network trained for image classification.' },
  { name: 'Internship Recommender', repo: 'Internship_recommender', category: 'RECOMMENDER', description: 'A recommendation workflow for matching people with relevant opportunities.' },
  { name: 'Movie Recommendation System', repo: 'movie-recommendation-system', category: 'RECOMMENDER', description: 'A personalized recommendation system for discovering movies.' }
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const links = [['Work', '#work'], ['About', '#about'], ['Experience', '#experience'], ['Stack', '#stack'], ['Contact', '#contact']];
  return <header className={scrolled ? 'site-header is-scrolled' : 'site-header'}>
    <a className="wordmark" href="#top" aria-label="Pranav Mahajan home"><span className="wordmark-icon">P<span>.</span></span><span>PRANAV MAHAJAN<small>PORTFOLIO / 2026</small></span></a>
    <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-label="Toggle navigation">{menuOpen ? 'CLOSE −' : 'MENU +'}</button>
    <nav className={menuOpen ? 'navigation is-open' : 'navigation'} aria-label="Main navigation">
      {links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
      <a className="nav-contact" href="mailto:pranavmahajan.4122005@gmail.com">LET’S TALK <span>↗</span></a>
    </nav>
  </header>;
}

function useReveal() {
  useEffect(() => {
    const nodes = document.querySelectorAll('[data-reveal]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
}

function ProjectCard({ project, index }) {
  return <article className="project-card" data-reveal style={{ '--card-index': index }}>
    <a className="project-visual" href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} on GitHub`}>
      <span className="project-number">0{String(index + 1).padStart(2, '0')}</span>
      <span className="project-glyph" aria-hidden="true">{index % 3 === 0 ? '◉' : index % 3 === 1 ? '⌘' : '✳'}</span>
      <span className="project-open">↗</span>
      <span className="project-gridline" />
    </a>
    <div className="project-meta"><span>{project.category || project.language || 'SOFTWARE'}</span><span>{project.stars != null ? `★ ${project.stars}` : 'SOURCE CODE'}</span></div>
    <h3><a href={project.url} target="_blank" rel="noreferrer">{project.title}</a></h3>
    <p>{project.description}</p>
    <a className="text-link" href={project.url} target="_blank" rel="noreferrer">EXPLORE PROJECT <span>↗</span></a>
  </article>;
}

export default function Portfolio() {
  const [filter, setFilter] = useState('ALL');
  const [projects, setProjects] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useReveal();

  const syncProjects = async () => {
    try {
      const response = await fetch('/api/github/repos', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('GitHub sync failed');
      const data = await response.json();
      setProjects(Array.isArray(data.items) ? data.items : []);
      setProfile(data.profile || null);
      setSyncError(false);
    } catch {
      setSyncError(true);
      setProjects(current => current.length ? current : featured.map(item => ({
        id: item.repo, title: item.name, name: item.repo, category: item.category,
        description: item.description, url: `https://github.com/pranav1237/${item.repo}`, stars: null
      })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncProjects();
    const refresh = window.setInterval(syncProjects, 5 * 60 * 1000);
    return () => window.clearInterval(refresh);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const visibleProjects = projects.filter(project => {
    const category = project.category || (() => {
      const value = [project.name, project.language, ...(project.topics || [])].join(' ').toLowerCase();
      if (/agent|llm|langchain|\bai\b/.test(value)) return 'AI';
      if (/recommend/.test(value)) return 'RECOMMENDER';
      if (/react|javascript|typescript|web|marketplace/.test(value)) return 'FULL STACK';
      if (/machine|learning|model|cnn|classification|fraud|data science/.test(value)) return 'ML';
      return 'OTHER';
    })();
    return filter === 'ALL' || category === filter;
  });

  return <div className="portfolio-shell" id="top">
    <div className="scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} />
    <Header />
    <main>
      <section className="hero-section">
        <div className="hero-content">
          <div className="availability"><span className="availability-dot" /> AVAILABLE FOR SELECT OPPORTUNITIES <span className="availability-line" /></div>
          <p className="hero-index">AI / ML ENGINEER IN THE MAKING <span>—</span> INDIA</p>
          <h1>Building ideas<br />into <em>intelligence.</em></h1>
          <p className="hero-description">I’m Pranav — a computer science student exploring the space between artificial intelligence, data and thoughtful software. I build to understand, and I keep building to make things useful.</p>
          <div className="hero-actions">
            <a className="button-primary" href="#work">EXPLORE MY WORK <span>↘</span></a>
            <a className="button-quiet" href="mailto:pranavmahajan.4122005@gmail.com">GET IN TOUCH <span>↗</span></a>
          </div>
          <div className="hero-footnote"><span>BASED IN GREATER DELHI, INDIA</span><span>PYTHON · AGENTIC AI · DATA</span></div>
        </div>
        <div className="hero-art">
          <Suspense fallback={<div className="scene-loading" aria-hidden="true" />}><ParticleFaceScene /></Suspense>
          <div className="art-caption"><span>PRANAV / 001</span><span>IDENTITY IN MOTION</span></div>
        </div>
        <div className="hero-side-note">SCROLL TO EXPLORE <span>↓</span></div>
      </section>

      <section className="intro-strip" data-reveal>
        <span className="section-index">01 / THE APPROACH</span>
        <p>Curiosity is the starting point.<br /><em>Useful things are the destination.</em></p>
        <span className="intro-aside">LEARN / BUILD / ITERATE</span>
      </section>

      <section className="content-section" id="work">
        <div className="section-heading" data-reveal>
          <div><span className="section-index">02 / SELECTED WORK</span><h2>Things I’ve<br /><em>been building.</em></h2></div>
          <p>Experiments, systems and products shaped by a curiosity for how technology can solve real problems.</p>
        </div>
        <div className="project-toolbar">
          <div className="filter-list" role="group" aria-label="Filter projects">{filters.map(item => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'filter-active' : ''} aria-pressed={filter === item}>{item}</button>)}</div>
          <button className="refresh-button" onClick={syncProjects} disabled={loading}>{loading ? 'SYNCING…' : '↻ SYNC GITHUB'}</button>
        </div>
        {syncError && <p className="sync-message">GitHub is temporarily unavailable. Showing the featured projects instead.</p>}
        <div className="project-grid">
          {visibleProjects.length ? visibleProjects.slice(0, 9).map((project, index) => <ProjectCard project={project} index={index} key={project.id || project.name} />) : <p className="empty-projects">No projects in this category yet.</p>}
        </div>
        <div className="section-bottom-link"><a href="https://github.com/pranav1237?tab=repositories" target="_blank" rel="noreferrer">VIEW ALL REPOSITORIES <span>↗</span></a><span>{projects.length} PUBLIC PROJECTS / LIVE GITHUB DATA</span></div>
      </section>

      <section className="about-section" id="about">
        <div className="section-heading" data-reveal><div><span className="section-index">03 / A LITTLE ABOUT ME</span><h2>Part logic.<br /><em>Part curiosity.</em></h2></div><p>I’m currently pursuing a B.Tech in Computer Science & Engineering with a specialization in AI/ML at Bennett University.</p></div>
        <div className="about-grid">
          <div className="about-copy" data-reveal><p className="large-copy">I enjoy taking complex ideas apart, understanding how they work, and putting them back together as something practical.</p><p>My interests span machine learning, agentic AI, data analytics and software engineering. I’m drawn to work that rewards both analytical thinking and creative problem-solving.</p><a className="text-link" href="https://www.linkedin.com/in/pranav-mahajan-673283323/" target="_blank" rel="noreferrer">MORE ABOUT MY JOURNEY <span>↗</span></a></div>
          <div className="about-facts" data-reveal>
            <div><span>01 / EDUCATION</span><h3>Bennett University</h3><p>B.Tech · Computer Science & Engineering (AI/ML)<br />2024 — Present</p></div>
            <div><span>02 / FOCUS</span><h3>Intelligent systems</h3><p>Applied AI · Machine Learning · Data Analytics · Software</p></div>
            <div><span>03 / LOCATION</span><h3>Greater Delhi, India</h3><p>Open to remote collaboration and opportunities.</p></div>
          </div>
        </div>
      </section>

      <section className="content-section experience-section" id="experience">
        <div className="section-heading" data-reveal><div><span className="section-index">04 / EXPERIENCE</span><h2>Learning by<br /><em>doing.</em></h2></div><p>Some of the teams and environments where I’ve been learning, contributing and growing.</p></div>
        <div className="experience-list">{roles.map((role, index) => <article className="experience-row" data-reveal key={role.company}><span className="experience-number">0{index + 1}</span><div><span className="experience-period">{role.period} · {role.company}</span><h3>{role.title}</h3><p>{role.detail}</p></div><span className="experience-arrow">↗</span></article>)}</div>
      </section>

      <section className="stack-section" id="stack">
        <div className="section-heading" data-reveal><div><span className="section-index">05 / TOOLKIT</span><h2>My working<br /><em>vocabulary.</em></h2></div><p>A growing set of tools and technologies I use to explore ideas and bring projects to life.</p></div>
        <div className="skill-cloud" data-reveal>{skills.map((skill, index) => <span key={skill}><i>{String(index + 1).padStart(2, '0')}</i>{skill}</span>)}</div>
      </section>

      <section className="github-band" data-reveal>
        <div><span className="section-index">06 / OPEN SOURCE & EXPERIMENTS</span><h2>More code.<br /><em>More questions.</em></h2><p>Explore my public work, repositories and the experiments behind them.</p></div>
        <div className="github-card">
          <div className="github-avatar">{profile?.avatarUrl ? <img src={profile.avatarUrl} alt="GitHub profile avatar" loading="lazy" /> : <span>PM</span>}</div>
          <span className="github-label">GITHUB / @{profile?.login || 'PRANAV1237'}</span>
          <h3>{profile?.name || 'Pranav Mahajan'}</h3>
          <p>{profile?.bio || 'AI/ML · Data · Software Engineering'}</p>
          <div className="github-stats"><span><b>{profile?.publicRepos ?? projects.length}</b> REPOSITORIES</span><span><b>{profile?.followers ?? '—'}</b> FOLLOWERS</span></div>
          <a className="button-primary" href="https://github.com/pranav1237" target="_blank" rel="noreferrer">VISIT GITHUB <span>↗</span></a>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="section-index" data-reveal>07 / START A CONVERSATION</div>
        <div className="contact-layout" data-reveal><div><h2>Have a good<br /><em>problem?</em></h2><p>I’d love to hear about it. Open to internships, collaborations and interesting projects across AI/ML, data and software.</p></div><div className="contact-links"><a href="mailto:pranavmahajan.4122005@gmail.com"><span>EMAIL</span><b>LET’S TALK</b><i>↗</i></a><a href="https://www.linkedin.com/in/pranav-mahajan-673283323/" target="_blank" rel="noreferrer"><span>LINKEDIN</span><b>CONNECT</b><i>↗</i></a><a href="https://github.com/pranav1237" target="_blank" rel="noreferrer"><span>GITHUB</span><b>EXPLORE CODE</b><i>↗</i></a><a href="/Pranav_Mahajan_Resume.docx" target="_blank" rel="noreferrer"><span>RESUME</span><b>VIEW PROFILE</b><i>↗</i></a></div></div>
      </section>
    </main>
    <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-icon">P<span>.</span></span><span>PRANAV MAHAJAN<small>PORTFOLIO / 2026</small></span></a><span>DESIGNED TO KEEP EXPLORING.</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>;
}
