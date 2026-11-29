import React, { useState, useEffect, useRef, useContext, createContext, useCallback, useId, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence, MotionConfig, animate, useScroll, useTransform, useSpring, useReducedMotion, useMotionValue, useMotionTemplate, useMotionValueEvent, useAnimationFrame, useInView } from 'framer-motion';
import { ArrowUpRight, ArrowDown, ArrowRight, Play, X, Menu, Mail, Phone, MapPin, Instagram, Youtube, Download, Pause, Search, Plus, Minus, ChevronLeft, ChevronRight, ExternalLink, Sun, Moon } from 'lucide-react';
import archive from './data/projects.json';
import brands from './data/brands.json';
import './styles.css';

const MotionContext = createContext(true);
const EASE = [0.22, 1, 0.36, 1];
const categories = ['All', 'Web', 'Mobile App'];
const featured = [
  'CCS PulseConnect Web',
  'CCS PulseConnect Mobile App',
  'iAttendance Web',
  'iAttendance Mobile App',
].map(key => archive.find(p => p.media === key || p.title === key)).filter(Boolean);
const experiences = [
  { date: 'MAR 20, 2026', title: 'New Trends and Technologies', place: 'LU College of Computing Studies Summit 2026 · Rizal, Laguna', text: 'Seminar covering emerging software trends, modern tooling, and industry direction at Rizal Re-Creation Center, Brgy. Arban, Rizal, Laguna.' },
  { date: 'MAR 19, 2026', title: 'New Platforms Used in the Industry', place: 'LU College of Computing Studies Summit 2026 · Rizal, Laguna', text: 'Industry briefing on modern development platforms and production workflows held at Rizal Re-Creation Center, Brgy. Arban, Rizal, Laguna.' },
  { date: 'OCT 04, 2025', title: 'Rethink Robotics: Hands-on Bootcamp', place: 'LU CCS Summit · Oreta Library, Santa Cruz, Laguna', text: 'Hands-on bootcamp for new-age tech leaders exploring robotics concepts and practical problem solving.' },
  { date: 'APR 08, 2025', title: 'Transforming Industries Through Technology', place: 'LU CCS Summit 2025 · World of Life Philippines, Calauan, Laguna', text: 'Conference on closing the digital divide and applying technology to create meaningful, accessible impact across industries.' },
  { date: 'APR 07, 2025', title: 'The Road to IT Consulting', place: 'LU CCS Summit 2025 · World of Life Philippines, Calauan, Laguna', text: 'Session on creating opportunities from nothing, understanding client needs, and navigating IT consulting paths.' },
  { date: 'MAR 15, 2024', title: 'Basics of PowerBI: Pros and Cons', place: 'LU College of Computing Studies Summit · Rizal, Laguna', text: 'Workshop examining data visualization fundamentals, reporting workflows, and practical trade-offs in Power BI.' },
  { date: 'MAR 14, 2024', title: 'Chatbot Using NLP with Regex', place: 'LU College of Computing Studies Summit · Rizal, Laguna', text: 'Technical session on building rule-based natural language processing chatbots using regular expressions.' },
  { date: 'FEB 28, 2024', title: 'Mastering the Fundamentals: HTML & CSS', place: 'LU CCS Summit · Brgy. Bubukal, Santa Cruz, Laguna', text: 'Foundational web workshop focused on clean HTML structure and responsive CSS styling.' },
];
const certificates = [
  { title: 'Communication & Teamwork', year: 'Soft Skill', description: 'Clear collaboration with teammates, peers, and stakeholders from planning through delivery.' },
  { title: 'Critical Thinking & Problem-Solving', year: 'Soft Skill', description: 'Breaking down system requirements and debugging technical issues with practical structure.' },
  { title: 'Adaptability & Continuous Learning', year: 'Soft Skill', description: 'Eager to learn new tools, frameworks, and industry workflows quickly in real projects.' },
  { title: 'Time Management', year: 'Soft Skill', description: 'Organizing academic coursework, app builds, and team deliverables to meet deadlines reliably.' },
];
const awards = [
  { year: '2026', title: 'Dean’s List (1st Sem.)', event: 'Laguna University · Academic Year 2025–2026' },
  { year: '2025', title: 'Best in App Development', event: 'Applications Development & Emerging Technologies · Laguna University' },
  { year: '2023', title: 'Honor Student', event: 'Sta. Catalina Integrated National High School (2022–2023)' },
];

function Reveal({ children, className = '', delay = 0, as = 'div' }) {
  const enabled = useContext(MotionContext);
  const Component = motion[as];
  return <Component className={className} initial={enabled ? { opacity: 0, y: 32 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.12 }} transition={{ duration: enabled ? 0.75 : 0, delay, ease: EASE }}>{children}</Component>;
}

function MediaImage({ src, alt, className = '', priority = false, ...props }) {
  const [state, setState] = useState('loading');
  const imgRef = useRef(null);
  useEffect(() => {
    const img = imgRef.current;
    // Cached images can finish before React attaches onLoad.
    setState(img?.complete ? (img.naturalWidth ? 'loaded' : 'error') : 'loading');
  }, [src]);
  return <span className={`media-image ${state} ${className}`}>
    {state === 'error' && <span className="image-fallback"><span className="display">S.</span><span>Preview unavailable</span></span>}
    <img ref={imgRef} src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} width="960" height="600" onLoad={() => setState('loaded')} onError={e => {
      if (e.currentTarget.src.includes('maxresdefault.jpg')) e.currentTarget.src = e.currentTarget.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
      else setState('error');
    }} {...props} />
  </span>;
}

function Magnetic({ children, className = '', ...props }) {
  const enabled = useContext(MotionContext);
  const x = useSpring(0, { stiffness: 220, damping: 20 });
  const y = useSpring(0, { stiffness: 220, damping: 20 });
  return <motion.a className={className} style={{ x, y }} onPointerMove={e => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.12); y.set((e.clientY - r.top - r.height / 2) * 0.2);
  }} onPointerLeave={() => { x.set(0); y.set(0); }} {...props}>{children}</motion.a>;
}

function Header({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-15% 0px -65% 0px' });
    document.querySelectorAll('main > section[id]').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  return <header className="site-header">
    <a className="wordmark" href="#home" aria-label="Mark Stephen Espinosa, home">STEPHEN<span>®</span></a>
    <nav className="desktop-nav" aria-label="Primary navigation">{[['portfolio', 'Work'], ['awards', 'Awards'], ['about', 'About'], ['experience', 'Journey'], ['contact', 'Contact']].map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''}>{label}</a>)}</nav>
    <div className="header-actions"><button type="button" className="theme-toggle icon-button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'light'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button><a className="header-contact" href="#contact">Let’s talk <ArrowUpRight size={16} /></a><button className="menu-toggle icon-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button></div>
    <AnimatePresence>{open && <motion.nav id="mobile-menu" className="mobile-menu" aria-label="Mobile navigation" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{[['home', 'Home'], ['portfolio', 'Work'], ['awards', 'Awards'], ['about', 'About'], ['experience', 'Journey'], ['contact', 'Contact']].map(([id, label], i) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}><span>0{i + 1}</span>{label}<ArrowUpRight size={18} /></a>)}</motion.nav>}</AnimatePresence>
  </header>;
}

function Hero({ onProject, started }) {
  const stageRef = useRef(null);
  const heroRef = useRef(null);
  const portraitRef = useRef(null);
  const portraitImgRef = useRef(null);
  const enabled = useContext(MotionContext);
  const [shaded, setShaded] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [eyeOrigin, setEyeOrigin] = useState('41% 33%');
  const [vignetteY, setVignetteY] = useState('50%');
  const eyeXDelta = useMotionValue(0);
  const eyeYDelta = useMotionValue(0);

  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 180, damping: 32, restDelta: 0.0005 });
  const progress = enabled ? smoothScroll : scrollYProgress;

  const updateEyeTarget = useCallback(() => {
    const hero = heroRef.current;
    const portrait = portraitRef.current;
    const img = portraitImgRef.current;
    if (!hero || !portrait || !img) return;
    const heroW = hero.clientWidth;
    const heroH = hero.clientHeight;
    const iW = img.offsetWidth;
    const iH = img.offsetHeight;
    if (!heroW || !iW || !iH) return;
    const natRatio = (img.naturalWidth || 1024) / (img.naturalHeight || 1536);
    const boxRatio = iW / iH;
    const rh = boxRatio > natRatio ? iH : iW / natRatio;
    const rw = boxRatio > natRatio ? rh * natRatio : iW;
    const objPos = getComputedStyle(img).objectPosition || '';
    const isBottom = objPos.includes('100%') || objPos.includes('bottom');
    const imgLeftInPortrait = img.offsetLeft + (iW - rw) / 2;
    const imgTopInPortrait = isBottom ? img.offsetTop + (iH - rh) : img.offsetTop;
    // Target left-side dark pupil in stephen-portrait.png (41.26% x, 33.46% y)
    const ox = imgLeftInPortrait + rw * 0.4126;
    const oy = imgTopInPortrait + rh * 0.3346;
    const stickyTop = parseFloat(getComputedStyle(hero).top) || 66;
    const targetY = Math.min(heroH / 2, Math.max(120, (window.innerHeight - stickyTop) / 2));
    setEyeOrigin(`${ox.toFixed(1)}px ${oy.toFixed(1)}px`);
    setVignetteY(`${targetY.toFixed(1)}px`);
    eyeXDelta.set(heroW / 2 - (portrait.offsetLeft + ox));
    eyeYDelta.set(targetY - (portrait.offsetTop + oy));
  }, [eyeXDelta, eyeYDelta]);

  useEffect(() => {
    updateEyeTarget();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateEyeTarget) : null;
    if (ro && heroRef.current) ro.observe(heroRef.current);
    window.addEventListener('resize', updateEyeTarget);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateEyeTarget);
    };
  }, [updateEyeTarget]);

  useMotionValueEvent(progress, 'change', v => {
    const next = v > 0.03;
    setZooming(prev => (prev === next ? prev : next));
  });

  const uiOpacity = useTransform(progress, [0, 0.24], [1, 0]);
  const titleY = useTransform(progress, [0, 0.32], [0, 75]);
  const copyY = useTransform(progress, [0, 0.32], [0, -45]);
  const portraitScale = useTransform(progress, [0, 0.2, 0.48, 0.74, 0.92], [1, 1.5, 4.2, 13, 34]);
  const panRatio = useTransform(progress, [0, 0.08, 0.36], [0, 0.22, 1]);
  const portraitX = useTransform([panRatio, eyeXDelta], ([p, d]) => p * d);
  const portraitY = useTransform([panRatio, eyeYDelta], ([p, d]) => p * d);
  const vignetteOpacity = useTransform(progress, [0, 0.32, 0.72, 0.9], [0, 0.25, 0.92, 1]);
  const blackoutOpacity = useTransform(progress, [0.76, 0.94], [0, 1]);

  return <section id="home" className="hero-stage" ref={stageRef}>
    <div className="hero" ref={heroRef} style={{ '--eye-cy': vignetteY }}>
      <motion.div className="hero-top" style={enabled ? { opacity: uiOpacity } : undefined}><span>BSIT · SYSTEM DEVELOPMENT<br/><span className="muted">MOBILE · WEB · UI/UX</span></span><span className="availability"><i />OPEN FOR INTERNSHIP &amp; COLLABORATION</span></motion.div>
      <motion.div className="hero-title display" aria-hidden="true" style={enabled ? { y: titleY, opacity: uiOpacity } : {}} initial={enabled ? { clipPath: 'inset(0 0 100% 0)' } : false} animate={started ? { clipPath: 'inset(0 0 0% 0)' } : undefined} transition={{ duration: 1.4, ease: EASE }}>PORTFOLIO</motion.div>
      <motion.div ref={portraitRef} className={`hero-portrait ${shaded ? 'is-shaded' : ''} ${zooming ? 'is-eye-zoom' : ''}`} style={enabled ? { x: portraitX, y: portraitY, scale: portraitScale, transformOrigin: eyeOrigin } : {}} initial={enabled ? { opacity: 0 } : false} animate={started ? { opacity: 1 } : undefined} transition={{ duration: 1.2, delay: 0.2 }} onClick={() => setShaded(v => !v)}><img ref={portraitImgRef} className="portrait-base" src="./Asset/img/stephen-portrait.png" alt="Mark Stephen C. Espinosa in a black suit with red studio rim lighting" width="1024" height="1536" fetchPriority="high" onLoad={updateEyeTarget} /><img className="portrait-shades" src="./Asset/img/stephen-portrait-shades.png" alt="" aria-hidden="true" width="1024" height="1536" /></motion.div>
      <motion.div className="hero-intro" style={enabled ? { y: copyY, opacity: uiOpacity } : {}} initial={enabled ? { opacity: 0, x: -35 } : false} animate={started ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 0.9, delay: 0.35, ease: EASE }}>
        <p className="handwriting">Hello, I’m</p><h1 className="display">STEPHEN<span>.</span></h1><p className="hero-role">SYSTEM &amp; APP <br />DEVELOPER</p><p className="hero-description">Mark Stephen C. Espinosa — BSIT System Development student building mobile apps, web systems, and clean user interfaces.</p>
        <Magnetic href="#portfolio" className="primary-link">Explore my work <ArrowDown size={17}/></Magnetic>
        <span className="hero-location"><MapPin size={12} /> MAJAYJAY, LAGUNA, PH</span>
      </motion.div>
      <motion.div className="hero-side" style={enabled ? { opacity: uiOpacity } : undefined} initial={enabled ? { opacity: 0, x: 30 } : false} animate={started ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 1, delay: 0.55, ease: EASE }}>
        <div className="hero-manifesto"><span className="crosshair" aria-hidden="true">✳</span><p>Every build.<br />A better experience.</p></div>
        <div className="hero-stats"><div><span className="display">08</span><p>CONFERENCES &amp;<br/>SEMINARS</p></div><div><span className="display">08</span><p>CORE TECH<br/>SKILLS</p></div><div className="hero-award-stat"><span className="display">03</span><a href="#awards" aria-label="View Stephen's awards and honors">AWARDS WON<ArrowUpRight size={12}/></a></div><a href="#contact"><ArrowUpRight size={16}/><span>INTERNSHIP READY</span></a></div>
      </motion.div>
      <motion.div className="hero-bottom" style={enabled ? { opacity: uiOpacity } : undefined}><button className="reel-button" onClick={() => onProject(featured[0])}><span className="play-circle"><Play size={12} fill="currentColor" /></span>VIEW FEATURED<span className="muted">CCS PULSECONNECT WEB</span></button><span className="hero-scroll">SCROLL TO DISCOVER <ArrowDown size={13}/></span><span className="edition">LAGUNA UNIVERSITY / 2023–2026</span></motion.div>
      {enabled && <motion.div className="hero-eye-vignette" aria-hidden="true" style={{ opacity: vignetteOpacity }} />}
      {enabled && <motion.div className="hero-eye-blackout" aria-hidden="true" style={{ opacity: blackoutOpacity }} />}
    </div>
  </section>;
}

function ProjectCard({ project, index, onOpen }) {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const videoRef = useRef(null);
  const [previewIdx, setPreviewIdx] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const video = ['youtube', 'drive', 'video-list'].includes(project.type);
  const hasPreviewClips = project.type === 'video-list' && Array.isArray(project.captures) && project.captures.length > 0;
  const hasPhotoGallery = project.type === 'image-list' && Array.isArray(project.captures) && project.captures.length > 0;
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !hasPreviewClips) return;
    if (enabled) el.play().catch(() => {});
    else el.pause();
  }, [enabled, previewIdx, hasPreviewClips]);
  return <article ref={ref} className="project-card">
    <button className="project-open" onClick={() => onOpen(project)} aria-label={`View ${project.title}`}><motion.div className="project-picture" style={enabled ? { y } : {}}>{hasPreviewClips ? <video ref={videoRef} key={project.captures[previewIdx].file} src={project.captures[previewIdx].file} poster={project.image} autoPlay={enabled} muted loop={project.captures.length === 1} playsInline preload="metadata" style={project.fit === 'contain' ? { objectFit: 'contain', background: '#0d0b0b' } : undefined} onEnded={() => setPreviewIdx(i => (i + 1) % project.captures.length)}/> : <MediaImage src={project.image} alt={project.title} style={project.fit === 'contain' ? { objectFit: 'contain' } : undefined}/>}</motion.div><span className="project-type">{project.badge || (project.type === 'render' ? '3D BREAKDOWN' : hasPreviewClips ? `DEMO PREVIEW · ${project.captures.length} CLIPS` : hasPhotoGallery ? `PHOTO GALLERY · ${project.captures.length} SHOTS` : video ? 'FILM / VIDEO' : project.type === 'website' ? 'WEBSITE' : 'CASE STUDY')}</span><span className="project-hover">{video ? <Play fill="currentColor" size={18}/> : <ArrowUpRight size={22}/>}</span><span className="project-frame" aria-hidden="true" /></button>
    <button className="project-caption" onClick={() => onOpen(project)}><span className="project-number display">{String(index + 1).padStart(2, '0')}</span><span><h3>{project.title}</h3><span className="project-category">{project.category}{project.year ? ` / ${project.year}` : ''}</span></span><ArrowUpRight size={20}/></button>
  </article>;
}

function BrandStrip() {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const loopWidth = useRef(0);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    if (!ref.current || showAll) return;
    const update = () => { loopWidth.current = ref.current?.querySelector('.brand-set')?.getBoundingClientRect().width || 0; };
    const observer = new ResizeObserver(update);
    observer.observe(ref.current); update();
    return () => observer.disconnect();
  }, [showAll]);
  useAnimationFrame((time, delta) => {
    if (!enabled || paused || interacting || !inView || showAll || !ref.current || !loopWidth.current) return;
    const el = ref.current;
    el.scrollLeft += Math.min(delta, 40) * 0.038;
    if (el.scrollLeft >= loopWidth.current) el.scrollLeft -= loopWidth.current;
  });
  const move = direction => { setPaused(true); ref.current?.scrollBy({ left: direction * ref.current.clientWidth * .7, behavior: enabled ? 'smooth' : 'instant' }); };
  if (!brands.length) return null;
  return <Reveal className="brand-section"><div className="brand-heading"><p>BEEN PART OF<br/><strong>THE BIGGER PICTURE.</strong></p><div><button className="brand-all" onClick={() => setShowAll(v => !v)} aria-expanded={showAll} aria-controls="brand-collection">{showAll ? 'SHOW STRIP' : `VIEW ALL (${brands.length})`}{showAll ? <Minus size={14}/> : <Plus size={14}/>}</button>{!showAll && <><button className="icon-button brand-pause" aria-label={paused ? 'Play logo rail' : 'Pause logo rail'} aria-pressed={paused} onClick={() => setPaused(v => !v)}>{paused ? <Play size={13}/> : <Pause size={13}/>}</button><button className="icon-button" onClick={() => move(-1)} aria-label="Previous logos"><ChevronLeft size={17}/></button><button className="icon-button" onClick={() => move(1)} aria-label="Next logos"><ChevronRight size={17}/></button></>}</div></div><div id="brand-collection" className={showAll ? 'brand-full-grid' : 'brand-viewport'} ref={ref} onPointerEnter={e => { if(e.pointerType==='mouse') setInteracting(true); }} onPointerLeave={() => setInteracting(false)} onPointerDown={() => setPaused(true)} onFocusCapture={() => setInteracting(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }} tabIndex={showAll ? undefined : 0} role={showAll ? 'list' : 'region'} aria-label="Partner and client logos">{showAll ? brands.map(b => <div className="brand-logo" key={b.file} role="listitem"><img src={`./Asset/svg/brand/${b.file}`} alt={b.name} title={b.name} width="150" height="60" loading="lazy"/><span>{b.name}</span></div>) : <div className="brand-rail">{[0,1].map(copy => <div className="brand-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>{brands.map(b => <div className="brand-logo" key={b.file}><img src={`./Asset/svg/brand/${b.file}`} alt={copy ? '' : b.name} title={b.name} width="150" height="60" loading="lazy" draggable="false"/></div>)}</div>)}</div>}</div></Reveal>;
}

function Portfolio({ onProject }) {
  const enabled = useContext(MotionContext);
  const gridRef = useRef(null);
  const scrollAnimRef = useRef(null);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState(9);
  const results = archive.filter(p => (category === 'All' || p.category === category) && `${p.title} ${p.category} ${p.role}`.toLowerCase().includes(query.toLowerCase()));
  const projects = expanded || category !== 'All' || query ? results.slice(0, limit) : featured;
  const scrollRow = dir => {
    const el = gridRef.current;
    if (!el) return;
    scrollAnimRef.current?.stop();
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const step = el.querySelector('.project-card')?.getBoundingClientRect().width || el.clientWidth * 0.5;
    const target = Math.max(0, Math.min(max, el.scrollLeft + dir * (step + 22)));
    if (!enabled) { el.scrollLeft = target; return; }
    scrollAnimRef.current = animate(el.scrollLeft, target, {
      duration: 0.55,
      ease: EASE,
      onUpdate: v => { el.scrollLeft = v; },
    });
  };
  return <section id="portfolio" className="portfolio section-wrap">
    <Reveal className="section-heading"><div><span className="eyebrow">01 / SELECTED WORK &amp; STACK</span><h2>PROJECT<span className="accent">.</span></h2></div>{projects.length > 2 && <div className="project-nav"><button type="button" className="icon-button" onClick={() => scrollRow(-1)} aria-label="Previous projects"><ChevronLeft size={17}/></button><button type="button" className="icon-button" onClick={() => scrollRow(1)} aria-label="Next projects"><ChevronRight size={17}/></button></div>}</Reveal>
    <Reveal className="portfolio-toolbar">
      <div className="filters" role="group" aria-label="Work categories">
        {categories.map(c => <button key={c} className={category === c ? 'selected' : ''} aria-pressed={category === c} onClick={() => { setCategory(c); setExpanded(true); setLimit(9); }}>{c}{c === category && <motion.span className="filter-line" layoutId="filter-line" transition={{ duration: 0.35, ease: EASE }}/>}</button>)}
      </div>
      <label className="search-box"><Search size={15}/><span>Search</span><input aria-label="Search work" type="search" placeholder="Stack or discipline…" value={query} onChange={e => { setQuery(e.target.value); setExpanded(true); setLimit(9); }}/></label>
    </Reveal>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div ref={gridRef} key={`${category}|${query}`} className="project-grid" initial={enabled ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} exit={enabled ? { opacity: 0, y: -8 } : undefined} transition={{ duration: enabled ? 0.24 : 0, ease: EASE }}>
        {projects.map((p, i) => <ProjectCard key={p.category + p.title + p.media} project={p} index={i} onOpen={onProject}/>)}
      </motion.div>
    </AnimatePresence>
    {projects.length === 0 && <div className="empty-state"><p>No matching work for “{query}”.</p><button className="text-link" onClick={() => { setQuery(''); setCategory('All'); }}>Reset search <X size={15}/></button></div>}
    {expanded && results.length > limit && <div className="load-more"><button className="outline-button" onClick={() => setLimit(v => v + 9)}>Show more work <Plus size={16}/></button><span>{projects.length} of {results.length} items</span></div>}
    <BrandStrip/>
  </section>;
}

const processSteps = [
  ['01', 'UNDERSTAND', 'Start with the people, goals, and real problem behind the brief.'],
  ['02', 'ARCHITECT', 'Design clean database schemas, auth flows, and system architecture using Firebase or Supabase.'],
  ['03', 'BUILD', 'Develop cross-platform mobile apps with Flutter and dynamic web systems with PHP, HTML, and CSS.'],
  ['04', 'REFINE', 'Apply critical thinking to test edge cases, remove friction, and polish UI/UX responsiveness.'],
  ['05', 'DELIVER', 'Ship dependable software with clean documentation and a focus on continuous improvement.'],
];

function Awards({ onProject }) {
  const [expanded, setExpanded] = useState(false);
  const laurelPath = 'M48 94C8 68 9 30 35 5M22 61C8 60 3 49 3 44c12 0 19 6 19 17zm-5-19C5 35 6 23 8 19c11 5 13 14 9 23zm7-20C15 12 20 3 24 0c7 8 6 16 0 22zM31 79C17 79 8 70 7 64c13-2 22 4 24 15zm-3-18c-5-10-2-19 7-25 5 11 1 20-7 25zm10 24c-6-11-4-20 5-27 6 9 5 20-5 27z';
  return <section id="awards" className={`recognition section-wrap ${expanded ? 'awards-expanded' : ''}`}>
    <Reveal className="recognition-intro">
      <span className="eyebrow">AWARDS &amp; COMMENDATIONS</span>
      <h2 className="display">THE WORK.<br/><span className="accent">THE RECOGNITION.</span></h2>
      <div className="award-total">
        <svg viewBox="0 0 60 100" aria-hidden="true"><path d={laurelPath} fill="currentColor"/></svg>
        <span className="display">03</span>
        <svg viewBox="0 0 60 100" aria-hidden="true"><g transform="translate(60 0) scale(-1 1)"><path d={laurelPath} fill="currentColor"/></g></svg>
        <span className="award-total-label">HONORS &amp; AWARDS</span>
      </div>
      <p>Consistent academic achievement and recognition in application development at Laguna University and Sta. Catalina INHS.</p>
      <button className="text-link award-proof" onClick={() => onProject(featured[0])}>VIEW PROJECT DEMOS<ArrowUpRight size={18}/></button>
    </Reveal>
    <div className="recognition-list">
      <div className="recognition-list-head"><span>ACADEMIC &amp; DEVELOPMENT HONORS</span><span>2022 – 2026</span></div>
      <ol id="recognition-list">{awards.map((award, i) => <Reveal as="li" className={`recognition-row ${i > 2 ? 'additional-award' : ''}`} key={award.year + award.title} delay={i * .045}>
        <span className="award-index">0{i + 1}</span>
        <div><h3>{award.title}</h3><p>{award.event}</p></div>
        <span className="award-year display">{award.year}</span>
      </Reveal>)}</ol>
      {awards.length > 3 && <button className="award-expand" aria-expanded={expanded} aria-controls="recognition-list" onClick={() => setExpanded(v => !v)}>{expanded ? 'Show fewer awards' : 'Show more awards'}{expanded ? <Minus size={16}/> : <Plus size={16}/>}</button>}
    </div>
  </section>;
}

function Breakdown() {
  const scene = featured.find(p => p.type === 'render');
  const ref = useRef(null);
  const enabled = useContext(MotionContext);
  const [manual, setManual] = useState(false);
  const [cut, setCut] = useState(65);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', v => { if (!manual && enabled) setCut(Math.round(90 - v * 80)); });
  const titleX = useTransform(scrollYProgress, [0, 1], [30, -30]);
  if (!scene) return null;
  const resize = url => url.replace('/upload/', '/upload/c_scale,w_1200,q_auto,f_auto/');
  return <section className="breakdown section-wrap" ref={ref} aria-labelledby="breakdown-title"><Reveal className="breakdown-copy"><span className="eyebrow">A LOOK UNDER THE SURFACE</span><motion.h2 id="breakdown-title" className="display" style={enabled ? { x: titleX } : {}}>FROM RAW.<br/><span className="accent">TO REAL.</span></motion.h2><p>Layered process breakdown.</p></Reveal><Reveal className="comparison"><div className="comparison-stage" style={{ '--cut': `${enabled || manual ? cut : 50}%` }}><MediaImage src={resize(scene.renders[0].solid)} alt="Raw render stage"/><div className="comparison-final"><MediaImage src={resize(scene.renders[0].final)} alt="Final render stage"/></div><span className="comparison-label raw-label">SOLID VIEW</span><span className="comparison-label final-label">FINAL RENDER</span><div className="comparison-divider"><span><ChevronLeft size={14}/><ChevronRight size={14}/></span></div><input aria-label="Comparison before and after" aria-valuetext={`${cut}% raw, ${100 - cut}% final`} type="range" min="0" max="100" value={cut} onChange={e => { setManual(true); setCut(Number(e.target.value)); }}/></div></Reveal></section>;
}

function About() {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 75%'] });
  return <section id="about" className="about section-wrap" ref={ref}>
    <Reveal className="about-lead"><div><span className="eyebrow">02 / ABOUT ME</span><h2 className="display">GOOD CODE<br/>HAS A <span className="accent">POINT.</span></h2></div><p>I’m Mark Stephen C. Espinosa, a Bachelor of Science in Information Technology (System Development) student at Laguna University. I enjoy turning real-world requirements into clean mobile apps, web systems, and intuitive UI/UX.</p></Reveal>
    <div className="studio-grid">
      <Reveal className="education-panel"><h3 className="panel-heading">EDUCATION &amp; SKILLS</h3><p className="eyebrow accent">EDUCATION</p><div className="education-row"><strong>Laguna University</strong><span>2023 – Present</span><p>BS Information Technology — Specialization in System Development · Brgy. Bubukal, Santa Cruz, Laguna.</p></div><div className="education-row"><strong>Sta. Catalina Integrated National High School</strong><span>2016 – 2023</span><p>Senior High (2021–2023, Honor Student) &amp; Junior High (2016–2021) · Majayjay, Laguna.</p></div><div className="education-row"><strong>Majayjay Elementary School</strong><span>2011 – 2016</span><p>Elementary Education · Majayjay, Laguna.</p></div><p className="eyebrow accent skills-heading">TECHNICAL TOOLKIT</p><div className="skill-tags">{['Flutter', 'PHP', 'HTML', 'CSS', 'Firebase', 'Supabase', 'Mobile Development', 'Web Development', 'UI/UX Design'].map(s => <span key={s}>{s}</span>)}</div><div className="software-row">{[['flutter', 'Flutter'], ['php', 'PHP'], ['html', 'HTML'], ['css', 'CSS'], ['firebase', 'Firebase'], ['supabase', 'Supabase']].map(([file, name]) => <img key={file} src={`./Asset/svg/${file}.svg`} alt={name} title={name} loading="lazy" width="28" height="28"/>)}</div></Reveal>
      <div className="process-panel"><Reveal><h3 className="panel-heading">HOW I WORK</h3></Reveal><div className="process-list"><div className="process-track"><motion.div style={{ scaleY: enabled ? scrollYProgress : 1 }}/></div>{processSteps.map(([num, title, text], i) => <Reveal key={num} className="process-row" delay={i * 0.035}><span className="process-num display">{num}</span><span className="process-node"/><div><h4>{title}</h4><p>{text}</p></div></Reveal>)}</div></div>
      <Reveal className="quote-panel"><span className="quote-mark display">“</span><blockquote>A clear flow,<br/>a fast interface,<br/><em>and technology<br/>that holds up.</em></blockquote><span className="handwriting">Mark Stephen</span><div className="quote-bottom">EAGER TO LEARN.<br/>READY TO CONTRIBUTE.<span className="quote-symbol" aria-hidden="true">✳</span></div></Reveal>
    </div>
  </section>;
}

function Journey({ onProject }) {
  const [open, setOpen] = useState(0);
  return <section id="experience" className="journey section-wrap">
    <Reveal className="section-heading"><div><span className="eyebrow">03 / SEMINARS &amp; TRAINING</span><h2>ALWAYS LEARNING. ALWAYS BUILDING<span className="accent">.</span></h2></div><a className="text-link" href="#contact">INTERNSHIP INQUIRY<ArrowUpRight size={16}/></a></Reveal>
    <div className="journey-grid"><div className="experience-list">{experiences.map((job, i) => <Reveal className={`experience-row ${open === i ? 'is-open' : ''}`} key={job.date + job.title}><button aria-expanded={open === i} aria-controls={`job-${i}`} onClick={() => setOpen(open === i ? null : i)}><span className="experience-date">{job.date}</span><span><h3>{job.title}</h3><span className="experience-place">{job.place}</span></span>{open === i ? <Minus size={18}/> : <Plus size={18}/>}</button><AnimatePresence initial={false}>{open === i && <motion.div id={`job-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}><p>{job.text}</p></motion.div>}</AnimatePresence></Reveal>)}</div>
    <Reveal className="awards-panel"><p className="eyebrow">STRENGTHS &amp; SOFT SKILLS</p><h3 className="display">PEOPLE.<br/><span className="accent">PROCESS.</span></h3><div className="award-list">{certificates.map((cert, i) => <button key={cert.title} onClick={() => onProject({ ...cert, type: 'image', image: `./Asset/img/project-0${(i % 3) + 1}.svg`, media: `./Asset/img/project-0${(i % 3) + 1}.svg`, category: 'Soft Skill', description: cert.description })}><span>{String(i + 1).padStart(2, '0')}</span><span>{cert.title}<small>{cert.year}</small></span><ArrowUpRight size={19}/></button>)}</div></Reveal></div>
  </section>;
}

function Contact({ onProject }) {
  const [sent, setSent] = useState(false);
  const send = e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = `Hi Mark Stephen, I'm ${data.get('name')}.\n\nInquiry type: ${data.get('type')}\n${data.get('message')}`;
    window.open(`https://wa.me/639555294182?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setSent(true);
  };
  return <section id="contact" className="contact section-wrap">
    <div className="contact-grid"><Reveal className="contact-intro"><span className="eyebrow">04 / INTERNSHIP &amp; PROJECTS</span><h2 className="display">LET’S MAKE<br/>SOMETHING <span className="accent">USEFUL.</span></h2><p>BSIT System Development student intern available for opportunities and collaborations.<br/>Have a team, system, or app in mind? Let’s talk.</p><Magnetic href="mailto:markstephenespinosa@gmail.com" className="contact-cta"><span className="round-arrow"><ArrowUpRight size={21}/></span>SEND AN EMAIL</Magnetic></Reveal>
    <Reveal className="contact-links" delay={0.1}><a href="mailto:markstephenespinosa@gmail.com"><Mail/><span><small>EMAIL</small>markstephenespinosa@gmail.com</span><ArrowUpRight size={16}/></a><a href="tel:+639555294182"><Phone/><span><small>PHONE / WHATSAPP</small>+63 955 529 4182</span><ArrowUpRight size={16}/></a><div><MapPin/><span><small>BASED IN</small>Brgy. Pangil, Majayjay, Laguna</span></div></Reveal>
    <Reveal className="contact-reel" delay={0.2}><button onClick={() => onProject(featured[0])} aria-label="Open Mark Stephen's featured work preview"><div className="reel-screen"><span className="reel-screen-top">STEPHEN®<span>BSIT · SYSTEM DEV</span></span><MediaImage src={featured[0]?.image} alt="Featured work preview"/><span className="reel-screen-title display">BUILT TO<br/><span>MATTER.</span></span><span className="play-circle"><Play size={18} fill="currentColor"/></span></div><span className="reel-caption">EVERY BUILD. A BETTER EXPERIENCE.</span></button></Reveal></div>
    <Reveal><details className="project-brief"><summary>Send an internship or project brief <Plus size={19}/></summary><form onSubmit={send}><label>Your name<input name="name" required placeholder="Name, team, or company" autoComplete="name" maxLength="100"/></label><label>Inquiry type<select name="type"><option>Student Internship</option><option>Mobile App (Flutter / Firebase)</option><option>Web System (PHP / Supabase)</option><option>UI/UX Design</option><option>Other Collaboration</option></select></label><label className="brief-message">Details<textarea name="message" required rows="3" placeholder="Share role details, project scope, or schedule…" maxLength="3000"/></label><button className="solid-button" type="submit">Continue to WhatsApp <ArrowUpRight size={18}/></button><p className="form-note" role="status">{sent ? 'Your draft message is ready in WhatsApp. Press Send there to start the conversation.' : 'Your message opens as a pre-filled draft in WhatsApp.'}</p></form></details></Reveal>
  </section>;
}

function ProjectDialog({ project, onClose }) {
  const ref = useRef(null);
  const [renderMode, setRenderMode] = useState('final');
  const [shot, setShot] = useState(0);
  const [captureIndex, setCaptureIndex] = useState(0);
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [retried, setRetried] = useState(0);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const enabled = useContext(MotionContext);
  const isVideoList = project.type === 'video-list' && Array.isArray(project.captures) && project.captures.length > 0;
  const isImageList = project.type === 'image-list' && Array.isArray(project.captures) && project.captures.length > 0;
  const hasCaptures = isVideoList || isImageList;
  const activeCapture = hasCaptures ? project.captures[captureIndex] : null;
  const activeShot = project.type === 'render' ? project.renders[shot] : null;
  const embedType = activeShot?.video ? 'youtube' : activeShot?.drive ? 'drive' : project.type;
  const embedMedia = activeShot?.video || activeShot?.drive?.match(/\/d\/([^/]+)/)?.[1] || project.media;
  const isVideo = ['youtube', 'drive'].includes(embedType);
  const availableModes = [['layout', 'Layout'], ['solid', 'Solid'], ['material', 'Material'], ['lighting', 'Lighting'], ['final', 'Final render']].filter(([mode]) => activeShot?.[mode] && !(mode === 'solid' && activeShot.hideSolidMode));
  const effectiveMode = activeShot?.[renderMode] ? renderMode : availableModes[0]?.[0];
  const rendered = activeShot?.[effectiveMode] || activeShot?.image || project.image;
  const sourceUrl = embedType === 'youtube' ? `https://www.youtube.com/watch?v=${embedMedia}` : embedType === 'drive' ? `https://drive.google.com/file/d/${embedMedia}/view` : project.type === 'render' ? rendered : project.type === 'website' ? project.media : '';
  const changeShot = next => { setMediaLoaded(false); setMediaFailed(false); setShot(next); };
  useEffect(() => {
    const previous = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const listener = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const nodes = [...ref.current.querySelectorAll('button, a[href], input, select, textarea, iframe, video')].filter(n => !n.disabled && n.getClientRects().length);
        const first = nodes[0]; const last = nodes.at(-1);
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', listener);
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', listener); previous?.focus(); };
  }, [onClose]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const syncScrollHint = () => {
      const hasMoreBelow = el.scrollHeight - el.clientHeight > 32;
      setShowScrollHint(hasMoreBelow && el.scrollTop < 36);
    };
    syncScrollHint();
    const ro = new ResizeObserver(syncScrollHint);
    ro.observe(el);
    el.addEventListener('scroll', syncScrollHint, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener('scroll', syncScrollHint); };
  }, [project, captureIndex]);
  useEffect(() => {
    if (!isVideo) return;
    const timer = setTimeout(() => { if (!mediaLoaded) setMediaFailed(true); }, 14000);
    return () => clearTimeout(timer);
  }, [mediaLoaded, retried, isVideo, embedMedia]);
  return <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <motion.div ref={ref} className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex="-1" initial={enabled ? { y: 45, scale: 0.97 } : false} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
      <div className="dialog-heading"><span className="eyebrow">{project.category} {project.year && ` / ${project.year}`}{activeCapture ? ` · ${activeCapture.title}` : ''}</span><button onClick={onClose} className="icon-button" aria-label="Close details"><X/></button></div>
      <div className={`dialog-media ${!isVideo && !isVideoList ? 'still' : ''}`}>
        {isVideoList ? <video key={activeCapture.file} src={activeCapture.file} controls autoPlay playsInline preload="metadata" onEnded={() => setCaptureIndex(i => (i + 1 < project.captures.length ? i + 1 : i))}/> : isImageList ? <MediaImage key={activeCapture.file} src={activeCapture.file} alt={`${project.title} — ${activeCapture.title}`} priority/> : isVideo ? <>{!mediaLoaded && <div className="media-loading" role="status">{mediaFailed ? <><p>Preview could not be loaded. Open the original source instead.</p><button className="outline-button" onClick={() => { setMediaFailed(false); setMediaLoaded(false); setRetried(v => v + 1); }}>Try again</button></> : <><span className={enabled ? 'loading-ring' : 'loading-ring paused'}/><p>Loading video…</p></>}</div>}<iframe key={`${embedMedia}-${retried}`} src={embedType === 'youtube' ? `https://www.youtube-nocookie.com/embed/${embedMedia}?autoplay=1&rel=0` : `https://drive.google.com/file/d/${embedMedia}/preview`} title={project.title} width="1280" height="720" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen onLoad={() => { setMediaLoaded(true); setMediaFailed(false); }} onError={() => setMediaFailed(true)}/></> : <MediaImage src={rendered} alt={project.title} priority/>}
      </div>
      {hasCaptures && project.captures.length > 1 && <div className="capture-list" role="region" aria-label={isImageList ? 'Sample photos' : 'Recorded web captures'}>
        <div className="capture-list-head"><span className="eyebrow">{isImageList ? `SAMPLE PHOTOS (${project.captures.length})` : `DEMO CAPTURES (${project.captures.length})`}</span><span>{isImageList ? 'CLICK TO VIEW' : 'CLICK TO PLAY'}</span></div>
        <div className="capture-items">{project.captures.map((cap, i) => <button key={cap.file} type="button" className={captureIndex === i ? 'selected' : ''} onClick={() => setCaptureIndex(i)} aria-pressed={captureIndex === i}>
          <span className="capture-index display">{String(i + 1).padStart(2, '0')}</span>
          <span className="capture-meta"><strong>{cap.title}</strong><small>{cap.tag}</small></span>
          <span className="capture-status">{isImageList ? (captureIndex === i ? 'VIEWING' : 'VIEW') : (captureIndex === i ? 'PLAYING' : 'WATCH')}{isImageList ? <ArrowUpRight size={13}/> : <Play size={13} fill={captureIndex === i ? 'currentColor' : 'none'}/>}</span>
        </button>)}</div>
      </div>}
      {project.type === 'render' && (availableModes.length > 0 || project.renders.length > 1) && <div className="render-controls"><div role="group" aria-label="Render stages">{availableModes.map(([mode, label]) => <button key={mode} className={effectiveMode === mode ? 'selected' : ''} onClick={() => setRenderMode(mode)} aria-pressed={effectiveMode === mode}>{label}</button>)}</div>{project.renders.length > 1 && <div className="shot-controls"><button className="icon-button" aria-label="Previous shot" onClick={() => changeShot((shot - 1 + project.renders.length) % project.renders.length)}><ChevronLeft/></button><span>SHOT {shot + 1} / {project.renders.length}</span><button className="icon-button" aria-label="Next shot" onClick={() => changeShot((shot + 1) % project.renders.length)}><ChevronRight/></button></div>}</div>}
      <div className="dialog-description"><div><h2 id="dialog-title">{project.title}</h2>{project.role && <span className="accent">{project.role}</span>}<p>{project.description}</p></div>{sourceUrl && <a className="outline-button" href={sourceUrl} target="_blank" rel="noopener noreferrer">{project.type === 'website' ? 'Visit website' : 'Open original source'}<ExternalLink size={15}/></a>}</div>
      {isVideo && <p className="embed-note">If playback is restricted by the host, use “Open original source”.</p>}
      <AnimatePresence>{showScrollHint && <motion.button type="button" className="dialog-scroll-hint" initial={enabled ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25, ease: EASE }} onClick={() => ref.current?.scrollBy({ top: 320, behavior: enabled ? 'smooth' : 'instant' })} aria-label="Scroll down to view captures and details">
        <span>{hasCaptures && project.captures.length > 1 ? `Scroll down · ${project.captures.length} ${isImageList ? 'photos' : 'captures'}` : 'Scroll down for details'}</span>
        <ArrowDown size={14}/>
      </motion.button>}</AnimatePresence>
    </motion.div>
  </motion.div>;
}

const SPLASH_EASE = [0.16, 1, 0.3, 1];
const SWEEP_EASE = [0.76, 0, 0.24, 1];

function InkSplash({ onOpen }) {
  const [tracing, setTracing] = useState(false);
  const [done, setDone] = useState(false);
  const openedRef = useRef(false);
  const clipId = useId();
  const wipeId = useId();
  const filterId = useId();
  const hole = useMotionValue(0);
  const holeEdge = useTransform(hole, v => v - 1);
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`;

  const open = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    onOpen();
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24;
    animate(hole, radius, { duration: 0.85, ease: SWEEP_EASE }).then(() => setDone(true));
  }, [hole, onOpen]);

  useEffect(() => {
    let active = true;
    const timeout = new Promise(resolve => window.setTimeout(resolve, 1200));
    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!tracing) return;
    const timer = window.setTimeout(open, 1400);
    return () => window.clearTimeout(timer);
  }, [tracing, open]);

  useEffect(() => {
    if (done) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', open);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener('keydown', open);
    };
  }, [done, open]);

  if (done) return null;

  return <motion.div aria-hidden="true" className="ink-splash" style={{ maskImage, WebkitMaskImage: maskImage }} onPointerDown={open}>
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <filter id={filterId}>
        <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside"/>
        <feComposite in="SourceGraphic" in2="inside" operator="out"/>
      </filter>
    </svg>
    <div className="ink-splash-top">
      <motion.span initial={{ opacity: 0 }} animate={tracing ? { opacity: 1 } : undefined} transition={{ delay: 0.2, duration: 0.8 }}>
        {['SYSTEM DEV', 'MOBILE & WEB', 'UI/UX'].map((role, i) => <Fragment key={role}>{i > 0 && <span className="slash"> / </span>}<span>{role}</span></Fragment>)}
      </motion.span>
    </div>
    <div className="ink-splash-center">
      <svg viewBox="0 0 1000 440" className="ink-splash-name">
        <defs>
          <clipPath id={wipeId}>
            <motion.rect x={0} y={0} width={1000} height={440} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={tracing ? { scaleX: 1 } : undefined} transition={{ delay: 0.1, duration: 0.75, ease: SPLASH_EASE }}/>
          </clipPath>
          <clipPath id={clipId}>
            <motion.circle cx={0} cy={220} r={80} initial={{ x: -260, scale: 1 }} animate={tracing ? { x: 500, scale: 760 / 80 } : undefined} transition={{ delay: 0.7, duration: 0.65, ease: SWEEP_EASE }}/>
          </clipPath>
        </defs>
        <g clipPath={`url(#${wipeId})`} filter={`url(#${filterId})`} textAnchor="middle">
          <text x={500} y={225} fontSize={245} letterSpacing="0.02em" fill="#ef4151">STEPHEN</text>
          <text x={500} y={400} fontSize={165} letterSpacing="0.02em" fill="#f2efeb">ESPINOSA</text>
        </g>
        <g clipPath={`url(#${clipId})`} textAnchor="middle">
          <text x={500} y={225} fontSize={245} letterSpacing="0.02em" fill="#ef4151">STEPHEN</text>
          <text x={500} y={400} fontSize={165} letterSpacing="0.02em" fill="#f2efeb">ESPINOSA</text>
        </g>
      </svg>
    </div>
  </motion.div>;
}

function App() {
  const reduced = useReducedMotion();
  const enabled = !reduced;
  const [opened, setOpened] = useState(false);
  const [project, setProject] = useState(null);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('stephen-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, restDelta: 0.001 });
  useEffect(() => { document.documentElement.dataset.motion = enabled ? 'on' : 'off'; }, [enabled]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('stephen-theme', theme); } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f3ee' : '#090909');
  }, [theme]);
  const toggleTheme = useCallback(() => setTheme(t => (t === 'dark' ? 'light' : 'dark')), []);
  const close = React.useCallback(() => setProject(null), []);
  const handleSplashOpen = useCallback(() => setOpened(true), []);
  const started = opened || !enabled;
  return <MotionContext.Provider value={enabled}>
    <MotionConfig reducedMotion={enabled ? 'user' : 'always'} transition={{ ease: EASE }}>
      {enabled && <InkSplash onOpen={handleSplashOpen}/>}
      <a className="skip-link" href="#portfolio">Skip to work</a>
      <motion.div className="reading-progress" style={{ scaleX: enabled ? progress : scrollYProgress }}/>
      <Header theme={theme} onToggleTheme={toggleTheme}/>
      <main>
        <Hero onProject={setProject} started={started}/>
        <Portfolio onProject={setProject}/>
        <Awards onProject={setProject}/>
        <About/>
        <Journey onProject={setProject}/>
        <Contact onProject={setProject}/>
      </main>
      <footer className="footer">
        <a className="wordmark" href="#home">STEPHEN<span>®</span></a>
        <span>© {new Date().getFullYear()} MARK STEPHEN C. ESPINOSA. BUILT WITH INTENTION.</span>
        <div>
          <a href="mailto:markstephenespinosa@gmail.com" aria-label="Email Mark Stephen Espinosa"><Mail size={17}/></a>
          <a href="#home" aria-label="Back to top"><ArrowUpRight size={18}/></a>
        </div>
      </footer>
      <AnimatePresence>{project && <ProjectDialog key={project.title} project={project} onClose={close}/>}</AnimatePresence>
    </MotionConfig>
  </MotionContext.Provider>;
}

createRoot(document.getElementById('root')).render(<App/>);
