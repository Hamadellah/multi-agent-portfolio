import { useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown, ArrowDownRight, ArrowLeftRight, ArrowRight, ArrowUp, ArrowUpRight, Asterisk, Braces,
  Clapperboard, CodeXml, Database, Github, Layers3, LayoutPanelTop, Mail, MapPin, Menu, Network,
  Phone, Plus, RotateCcw, Search, Send, Server, Terminal, X,
} from 'lucide-react';
import { journey, nav, process, projects, site, skills } from './data.js';
import { createScene } from './scene.js';

const icons = { layout: LayoutPanelTop, code: CodeXml, database: Database, network: Network, server: Server, terminal: Terminal };
const categories = ['All', ...new Set(projects.map(({ category }) => category))];
const serial = (value) => String(value).padStart(2, '0');

function SectionTitle({ number, label, children, note }) {
  return (
    <header className="section-heading" data-layer>
      <div><p className="eyebrow"><span>{number} /</span> {label}</p><h2 data-type>{children}</h2></div>
      {note && <p className="section-note">{note}</p>}
    </header>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  return (
    <header className="header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) { setOpen(false); menu.current.focus(); }
    }}>
      <a className="brand" href="#home" onClick={() => setOpen(false)} aria-label="Othmane Hamadellah home"><Asterisk aria-hidden="true" /> <span>OH<span className="accent">.</span></span></a>
      <button ref={menu} aria-expanded={open} aria-controls="primary-nav" className="menu-button" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav id="primary-nav" className={open ? 'navigation is-open' : 'navigation'} aria-label="Primary">
        {nav.map((name) => <a key={name} href={`#${name.toLowerCase()}`} onClick={() => setOpen(false)} aria-current={name === 'Home' ? 'location' : undefined}>{name}</a>)}
      </nav>
      <a className="header-contact" href="#contact"><span>LET'S TALK</span><ArrowUpRight size={15} aria-hidden="true" /></a>
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="hero" data-scene>
      <div className="hero-inner wrap">
        <div className="hero-index mono" data-layer><span className="live-dot" /> INDEPENDENT DEVELOPER <span className="hero-index-right">WORKSPACE / 001</span></div>
        <div className="hero-poster" aria-hidden="true">
          <div className="poster-word" data-layer>PORTFOLIO</div>
          <div className="poster-orbit" />
          <div className="portrait" data-layer><img src="/portrait.webp" width="480" height="480" alt="" fetchPriority="high" /></div>
          <span className="poster-plus">+</span>
          <span className="poster-signature">built in<br /> real time.</span>
          <span className="portrait-index mono"><i /> FIG. 01 / OTHMANE</span>
        </div>
        <div className="hero-copy" data-layer>
          <p className="hero-hello mono" data-type><span className="accent">↳</span> Hi, I’m</p>
          <h1 data-type>{site.name}</h1>
          <p className="hero-role">Full Stack Web Developer <span>&amp;</span> Digital Infrastructure Technician</p>
          <p className="intro">I build modern web apps and practical solutions, from the interface people use to the infrastructure behind it.</p>
          <div className="actions"><a className="button primary" href="#projects">Explore My Work <ArrowDownRight size={18} /></a><a className="button" href="#contact">Contact Me <ArrowUpRight size={17} /></a></div>
        </div>
        <div className="hero-foot" data-layer>
          <div className="hero-facts">
            <div><strong data-count={projects.length}>{serial(projects.length)}</strong><small>DOCUMENTED PROJECTS</small></div>
            <div><strong data-count={site.languages.length}>{serial(site.languages.length)}</strong><small>SPOKEN LANGUAGES</small></div>
            <div><strong>MA</strong><small>{site.location.toUpperCase()}</small></div>
          </div>
          <a href="#about" className="scroll-link mono"><ArrowDown size={15} /> SCROLL TO EXPLORE</a>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="section wrap" data-scene>
      <SectionTitle number="01" label="ABOUT" note="FULL STACK WEB / SYSTEMS & NETWORKS">From interface<br />to infrastructure<span className="accent">.</span></SectionTitle>
      <div className="about-grid">
        <div className="about-copy panel" data-layer>
          <p className="eyebrow"><span>↳</span> DEVELOPER PROFILE</p>
          <p className="lead">I’m Othmane, a full stack developer and digital infrastructure technician based in {site.location}.</p>
          <p>I build responsive React interfaces and PHP/Laravel backends, from database design and authentication to REST APIs. My background in networking, Linux, Windows Server, and virtualization helps me think about how applications run as well as how they’re built.</p>
          <div className="about-meta mono"><span><MapPin size={15} /> {site.location}</span><span>{site.languages.join(' / ')}</span></div>
        </div>
        <blockquote className="quote panel" data-layer><span className="quote-mark" aria-hidden="true">“</span><p>Good software should be easy to use and straightforward to maintain.</p><span className="eyebrow">A WORKING PRINCIPLE</span></blockquote>
      </div>
      <div className="process">
        <div className="subheading" data-layer><h3>How I build</h3><span className="eyebrow">05 STEPS / IDEA TO RELEASE</span></div>
        <ol className="process-list">{process.map(([title, description], index) => <li key={title} className="panel" data-layer><span className="step mono">{serial(index + 1)} /</span><h4>{title}</h4><p>{description}</p></li>)}</ol>
      </div>
    </section>
  );
}

function DraftLive() {
  const track = useRef(null);
  const show = (next) => track.current.style.setProperty('--compare', `${next}%`);
  return (
    <section className="comparison wrap" aria-labelledby="compare-title" data-scene>
      <div className="compare-header" data-layer><div><p className="eyebrow"><span>↳</span> COMPONENT STUDY</p><h3 id="compare-title" data-type>Draft to Live<span className="accent">.</span></h3></div><p>Drag to compare a wireframe and the finished design.</p></div>
      <div ref={track} className="compare-track panel" data-layer data-compare>
        <div className="compare-stage polished" aria-hidden="true"><CompareArtwork /></div>
        <div className="compare-stage draft" aria-hidden="true"><CompareArtwork /></div>
        <div className="compare-divider" aria-hidden="true"><span><ArrowLeftRight size={20} /></span></div>
        <input className="compare-range" type="range" min="0" max="100" defaultValue={50} aria-label="Draft to live split" aria-valuetext="50% draft, 50% live" onInput={(event) => {
          const next = Number(event.currentTarget.value);
          show(next);
          event.currentTarget.setAttribute('aria-valuetext', `${next}% draft, ${100 - next}% live`);
          track.current.dispatchEvent(new Event('compare-manual'));
        }} />
      </div>
      <div className="compare-labels mono" aria-hidden="true"><span>01 / WIREFRAME</span><span>02 / FINISHED COMPONENT</span></div>
    </section>
  );
}

function CompareArtwork() {
  return <div className="module">
    <div className="module-rail"><Asterisk size={24} /><i /><i /><i /></div>
    <div className="module-content"><div className="module-tag mono">WORKSPACE / COMPONENT 01</div><div className="module-title">Build a better<br />workspace<span>.</span></div><div className="module-action mono">OPEN WORKSPACE <ArrowUpRight size={13} /></div></div>
    <div className="module-graphic"><Layers3 size={96} strokeWidth={.8} /></div>
  </div>;
}

function Skills() {
  return (
    <section id="skills" className="section wrap" data-scene>
      <SectionTitle number="02" label="SKILLS" note="TOOLS FOR CODE, DATA AND INFRASTRUCTURE">Technical toolkit<span className="accent">.</span></SectionTitle>
      <div className="skills-grid">
        {skills.map(([name, icon, tags], index) => {
          const Icon = icons[icon];
          return <article key={name} className="skill panel" data-layer><div><Icon size={21} /><span className="eyebrow">/{serial(index + 1)}</span></div><h3>{name}</h3><ul className="tags">{tags.split(', ').map((tag) => <li key={tag}>{tag}</li>)}</ul></article>;
        })}
      </div>
    </section>
  );
}

function ProjectPreview({ project }) {
  if (project.screenshot) return <div className="project-media screenshot"><img src={project.screenshot} alt={`${project.name} public landing page`} width="960" height="540" loading="lazy" /><span className="media-label">LIVE SITE SCREENSHOT</span></div>;
  return <div className="project-media illustration" style={{ '--project-color': project.color }}>
    <div className="project-window" aria-hidden="true">
      <div className="window-top"><i /><i /><i /><span>{project.preview.label}</span></div>
      <div className="window-content"><span className="window-icon">{project.preview.glyph}</span><div><strong>{project.name}</strong>{project.preview.rows.map((row) => <small key={row}>{row}<span>↗</span></small>)}</div></div>
    </div>
    <span className="media-label">DESIGNED PREVIEW</span>
  </div>;
}

function ProjectLinks({ project, includeDetails }) {
  return <div className="project-actions">
    {includeDetails}
    {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" aria-label={`${project.name} on GitHub`}><Github size={16} /> GitHub <ArrowUpRight size={13} /></a>}
    {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" aria-label={`${project.name} live demo`}>Live Demo <ArrowUpRight size={13} /></a>}
  </div>;
}

function Projects() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  const search = query.trim().toLowerCase();
  const filtered = projects.filter((project) => (category === 'All' || category === project.category) &&
    [project.name, project.subtitle, project.description, project.category, ...project.stack].join(' ').toLowerCase().includes(search));
  function open(project, event) {
    opener.current = event.currentTarget;
    setSelected(project);
    dialog.current.showModal();
  }
  return (
    <section id="projects" className="section wrap" data-scene>
      <SectionTitle number="03" label="PROJECTS" note={`${serial(projects.length)} DOCUMENTED PROJECTS / SELECTED WORK`}>Selected work<span className="accent">.</span></SectionTitle>
      <div className="project-toolbar" data-layer>
        <div className="filters" role="group" aria-label="Filter projects">{categories.map((item) => <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <label className="project-search"><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects…" aria-label="Search projects" /></label>
      </div>
      <p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'} found</p>
      <div className="project-grid">
        {projects.map((project, index) => <article key={project.name} className="project panel" hidden={!filtered.includes(project)} data-layer>
          <ProjectPreview project={project} />
          <div className="project-body">
            <div className="project-index mono"><span>{serial(index + 1)} / {project.category}</span><span>{project.status}</span></div>
            <h3>{project.name}</h3><p className="project-subtitle">{project.subtitle}</p><p>{project.description}</p>
            <ul className="tags">{project.stack.map((tag) => <li key={tag}>{tag}</li>)}</ul>
            <ProjectLinks project={project} includeDetails={<button type="button" onClick={(event) => open(project, event)} aria-label={`${project.name} details`}>Details <ArrowRight size={15} /></button>} />
          </div>
        </article>)}
      </div>
      {!filtered.length && <div className="empty panel"><p>No projects match your search.</p><button className="button" type="button" onClick={() => { setCategory('All'); setQuery(''); }}>Clear filters <X size={16} /></button></div>}
      <dialog ref={dialog} aria-labelledby="project-dialog-title" onClose={() => opener.current?.focus()} onClick={(event) => {
        if (event.currentTarget === event.target) dialog.current.close();
      }}>
        {selected && <div className="dialog-content"><button className="icon-button" type="button" autoFocus onClick={() => dialog.current.close()} aria-label="Close details"><X size={21} /></button><p className="eyebrow">{selected.category} / {selected.status}</p><h3 id="project-dialog-title">{selected.name}</h3><p className="project-subtitle">{selected.subtitle}</p><p>{selected.details}</p><ul className="tags">{selected.stack.map((tag) => <li key={tag}>{tag}</li>)}</ul><ProjectLinks project={selected} /></div>}
      </dialog>
    </section>
  );
}

function Journey() {
  return (
    <section id="journey" className="section wrap" data-scene>
      <SectionTitle number="04" label="JOURNEY" note="EDUCATION / ACADEMY COURSEWORK">Learning by building<span className="accent">.</span></SectionTitle>
      <div className="journey-list">
        {journey.map(([date, kind, title, school, description]) => <details key={title} className="journey-item panel" data-layer>
          <summary><span className="journey-date mono">{date}<small>{kind}</small></span><span><strong>{title}</strong><small>{school}</small></span><Plus className="journey-plus" size={19} /></summary>
          <p>{description}</p>
        </details>)}
      </div>
    </section>
  );
}

function Contact() {
  const [mail, setMail] = useState('');
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(String(data.get('subject')));
    const lines = [data.get('message'), '', `From: ${data.get('name')}`, `Reply to: ${data.get('email')}`];
    const target = `mailto:${site.email}?subject=${subject}&body=${encodeURIComponent(lines.join('\r\n'))}`;
    setMail(target);
    window.location.href = target;
  }
  return (
    <section id="contact" className="section wrap" data-scene>
      <SectionTitle number="05" label="CONTACT" note="BASED IN MOROCCO / OPEN TO CONVERSATION">Let’s talk<span className="accent">.</span></SectionTitle>
      <div className="contact-grid">
        <div className="contact-copy panel" data-layer><p className="eyebrow"><span>↳</span> GET IN TOUCH</p><p className="lead">Have a web project or infrastructure problem in mind?</p>
          <div className="contact-links">
            <a href={`mailto:${site.email}`}><Mail size={18} /><span>{site.email}</span><ArrowUpRight size={16} /></a>
            <a href={`tel:${site.phone.replaceAll(' ', '')}`}><Phone size={18} /><span>{site.phone}</span><ArrowUpRight size={16} /></a>
            <a href={site.github} target="_blank" rel="noreferrer"><Github size={18} /><span>GitHub</span><ArrowUpRight size={16} /></a>
            <a href={site.linkedin} target="_blank" rel="noreferrer"><Network size={18} /><span>LinkedIn</span><ArrowUpRight size={16} /></a>
          </div>
        </div>
        <form className="contact-form panel" onSubmit={handleSubmit} onInput={() => { if (mail) setMail(''); }} data-layer>
          <div className="field-row"><label>Full name<input name="name" autoComplete="name" placeholder="Your name" required maxLength={100} /></label><label>Email<input name="email" autoComplete="email" type="email" placeholder="you@example.com" required maxLength={180} /></label></div>
          <label>Subject<input name="subject" placeholder="What’s on your mind?" required maxLength={150} /></label>
          <label>Message<textarea name="message" placeholder="Tell me a little about it." required maxLength={1400} rows={4} /></label>
          <button className="button primary" type="submit">Send Message <Send size={16} /></button>
          <p className="form-note" role="status">{mail ? <>Your draft is ready. Review and send it in your email app. <a href={mail}>Open draft again</a>.</> : 'Opens a draft in your email app. Nothing is sent automatically.'}</p>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer wrap" data-scene>
      <div className="replay-card panel" data-layer><div><p className="eyebrow"><span>↳</span> MULTI-AGENT PORTFOLIO</p><h2 data-type>Built live<span className="accent">.</span></h2><p>Watch the agents put the workspace together again.</p></div><button className="button" type="button" data-replay>Replay the Build <RotateCcw size={16} /></button></div>
      <div className="footer-end mono" data-layer><span>{site.name.toUpperCase()}</span><a href="#home">BACK TO TOP <ArrowUp size={14} /></a></div>
    </footer>
  );
}

function BuildBar() {
  return (
    <aside className="build-bar" aria-label="Construction controls">
      <div className="build-state mono"><span className="live-dot" /><strong data-build-state>BUILDING</strong><span className="build-caption">/ STUDIO</span></div>
      <div className="build-metrics mono"><span data-agent-count>20</span><span className="build-caption"> AGENTS</span><span className="build-separator">/</span><span data-layer-count>0 / 0</span><span className="build-caption"> LAYERS</span></div>
      <progress data-progress aria-label="Construction progress" value="0" max="100" />
      <button type="button" data-film aria-pressed="false" title="Film mode (F)"><Clapperboard size={16} /><span data-film-label>Film</span></button>
      <button type="button" data-replay><RotateCcw size={15} /><span>Replay</span></button>
      <span className="sr-only" data-mode-status role="status" />
    </aside>
  );
}

export function App() {
  const root = useRef(null);
  useLayoutEffect(() => createScene(root.current), []);
  return (
    <div ref={root} className="app">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}><Hero /><About /><DraftLive /><Skills /><Projects /><Journey /><Contact /></main>
      <Footer />
      <BuildBar />
      <div className="agent-layer" aria-hidden="true" />
      <div className="film-hint mono" aria-hidden="true"><Braces size={15} /> FILM MODE <span>F / ESC TO EXIT</span></div>
    </div>
  );
}
