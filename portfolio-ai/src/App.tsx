import { useEffect, useRef, useState, useCallback, type FormEvent } from 'react';
import * as THREE from 'three';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
];

const CORE_FOCUS = [
  {
    icon: 'developer_board',
    title: 'Build',
    description: 'AI applications, machine learning systems, computer vision solutions, LLM applications, RAG systems, AI agents, and automation workflows.',
  },
  {
    icon: 'architecture',
    title: 'Architect',
    description: 'AI solution architecture, technical workflows, proof-of-concept design, implementation strategy, and system integration.',
  },
  {
    icon: 'strategy',
    title: 'Consult',
    description: 'AI opportunity assessment, requirement gathering, adoption strategy, technology recommendations, and business-to-technical translation.',
  },
  {
    icon: 'school',
    title: 'Enable',
    description: 'Corporate training, technical mentoring, curriculum development, workshops, and practical AI education.',
  },
];

const CASE_STUDY_FRAMEWORK = [
  ['Problem', 'The business, research, or technical challenge being addressed.'],
  ['Context', 'The operational setting, dataset, constraints, and relevant assumptions.'],
  ['Role', 'The scope of technical ownership and contribution.'],
  ['Approach', 'The selected methods, models, architectures, and design decisions.'],
  ['Architecture', 'How data, models, APIs, services, infrastructure, and interfaces interact.'],
  ['Evaluation', 'The relevant quantitative and qualitative measures.'],
  ['Results', 'The observed technical performance and outcomes.'],
  ['Impact', 'The research relevance, operational value, business implications, or learning outcomes.'],
];

const WORK_AREAS = [
  'Generative AI & LLM Systems',
  'AI Agents & RAG',
  'Machine Learning',
  'Computer Vision',
  'Natural Language Processing',
  'Data Science',
  'AI Automation',
  'AI Solution Architecture',
];

const RESEARCH_AREAS = [
  {
    icon: 'model_training',
    title: 'Machine Learning & Deep Learning',
    description: 'Model evaluation, optimization, generalization, class imbalance, and deployment considerations.',
  },
  {
    icon: 'visibility',
    title: 'Computer Vision',
    description: 'Image classification, object detection, preprocessing, medical imaging, and visual intelligence systems.',
  },
  {
    icon: 'auto_awesome',
    title: 'Generative AI & LLMs',
    description: 'Language model behavior, prompting, structured generation, tool use, and application design.',
  },
  {
    icon: 'database',
    title: 'Retrieval-Augmented Generation',
    description: 'Embeddings, retrieval strategies, vector search, chunking, context construction, and evaluation.',
  },
  {
    icon: 'account_tree',
    title: 'AI Agents',
    description: 'Tool-using agents, workflow orchestration, memory, autonomous execution, and multi-step reasoning systems.',
  },
  {
    icon: 'hub',
    title: 'AI Systems & Architecture',
    description: 'Integration across models, data, APIs, infrastructure, and operational workflows.',
  },
];

const COLLABORATION_AREAS = [
  ['AI Engineering', 'Development of intelligent applications and AI-powered systems.'],
  ['Solution Architecture', 'Design of AI workflows, system architecture, and proof-of-concept solutions.'],
  ['AI Consulting', 'AI adoption, opportunity assessment, technical recommendations, and implementation planning.'],
  ['Research Collaboration', 'Applied AI research, experimentation, architecture studies, and technical exploration.'],
  ['Corporate Training', 'Professional programs in Artificial Intelligence, Generative AI, Machine Learning, Data Science, and related technologies.'],
];

const ICON_PATHS: Record<string, string> = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  arrow_forward: 'M5 12h14m-5-5 5 5-5 5',
  developer_board: 'M4 5h16v12H4zM8 21h8M12 17v4M8 9l-2 2 2 2M16 9l2 2-2 2',
  architecture: 'M4 20h16M6 20V10l6-6 6 6v10M9 20v-6h6v6',
  strategy: 'M5 18l5-5 3 3 6-8M5 6h4v4H5zM17 5h4v4h-4zM10 14h4v4h-4z',
  school: 'M3 10l9-5 9 5-9 5-9-5zM7 12.5V17c3 2 7 2 10 0v-4.5M21 10v6',
  model_training: 'M12 3a7 7 0 1 0 7 7M16 3h5v5M21 3l-5 5M9 10h6M9 14h4',
  visibility: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  auto_awesome: 'M12 3l1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3L12 3zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14zM6 13l.8 2.2L9 16l-2.2.8L6 19l-.8-2.2L3 16l2.2-.8L6 13z',
  database: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6',
  account_tree: 'M4 4h6v5H4zM14 15h6v5h-6zM4 15h6v5H4zM10 6.5h3a3 3 0 0 1 3 3V15M7 9v6',
  hub: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5',
};

function Icon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('about');

  // ─── Scroll spy: detect which section is in view ───
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // ─── Smooth scroll handler ───
  const scrollTo = useCallback((id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleContactSubmit = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const subject = String(formData.get('subject') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();
    const emailSubject = encodeURIComponent(subject || `Portfolio inquiry from ${name}`);
    const emailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:derajat03@gmail.com?subject=${emailSubject}&body=${emailBody}`;
  }, []);

  // Three.js neural network animation
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.15 : 1.5));
    renderer.domElement.style.pointerEvents = 'none';

    while (container.firstChild) container.removeChild(container.firstChild);
    container.appendChild(renderer.domElement);

    const pointCount = isMobile ? 90 : 150;
    const positions = new Float32Array(pointCount * 3);
    const basePositions = new Float32Array(pointCount * 3);
    const phases = new Float32Array(pointCount);

    for (let i = 0; i < pointCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 14;
      positions[i3 + 2] = (Math.random() - 0.5) * 10;
      basePositions[i3] = positions[i3];
      basePositions[i3 + 1] = positions[i3 + 1];
      basePositions[i3 + 2] = positions[i3 + 2];
      phases[i] = Math.random() * Math.PI * 2;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMaterial = new THREE.PointsMaterial({
      color: 0x3f6783,
      size: isMobile ? 0.12 : 0.1,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });
    const particleSystem = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(particleSystem);

    const connectionIndices: number[] = [];
    const tempVec = new THREE.Vector3();
    const tempVec2 = new THREE.Vector3();
    for (let i = 0; i < pointCount; i++) {
      for (let j = i + 1; j < pointCount; j++) {
        tempVec.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
        tempVec2.set(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
        if (tempVec.distanceTo(tempVec2) < (isMobile ? 2.8 : 2.5)) connectionIndices.push(i, j);
      }
    }

    const linePositions = new Float32Array(connectionIndices.length * 3);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x90b4c6, transparent: true, opacity: 0.2 });
    const lineSystem = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lineSystem);
    camera.position.z = 7;

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) {
        pointerTarget.x = 0;
        pointerTarget.y = 0;
        return;
      }
      pointerTarget.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frameId: number;
    let heroVisible = true;
    let previousTime = 0;
    const mouseWorld = new THREE.Vector3();
    const direction = new THREE.Vector3();
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
    }, { threshold: 0.01 });
    visibilityObserver.observe(container);

    const animate = (time: number) => {
      frameId = requestAnimationFrame(animate);
      if (!heroVisible || document.hidden) return;

      const frameScale = previousTime ? Math.min((time - previousTime) / 16.67, 2) : 1;
      previousTime = time;
      const elapsed = time * 0.001;
      const pointerEase = 1 - Math.pow(0.78, frameScale);
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * pointerEase;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * pointerEase;

      const rotationYTarget = pointerCurrent.x * 0.12 + elapsed * (prefersReducedMotion ? 0.002 : 0.012);
      const rotationXTarget = -pointerCurrent.y * 0.08;
      particleSystem.rotation.y += (rotationYTarget - particleSystem.rotation.y) * 0.04 * frameScale;
      particleSystem.rotation.x += (rotationXTarget - particleSystem.rotation.x) * 0.04 * frameScale;
      lineSystem.rotation.y = particleSystem.rotation.y;
      lineSystem.rotation.x = particleSystem.rotation.x;

      const pos = pointsGeometry.attributes.position.array as Float32Array;
      mouseWorld.set(pointerCurrent.x, pointerCurrent.y, 0.5).unproject(camera);
      direction.copy(mouseWorld).sub(camera.position).normalize();
      const distanceToPlane = -camera.position.z / direction.z;
      mouseWorld.copy(camera.position).add(direction.multiplyScalar(distanceToPlane));

      for (let i = 0; i < pointCount; i++) {
        const i3 = i * 3;
        const phase = phases[i];
        const driftAmount = prefersReducedMotion ? 0 : 0.12;
        const baseX = basePositions[i3] + Math.sin(elapsed * 0.42 + phase) * driftAmount;
        const baseY = basePositions[i3 + 1] + Math.cos(elapsed * 0.36 + phase) * driftAmount;
        const baseZ = basePositions[i3 + 2] + Math.sin(elapsed * 0.28 + phase) * driftAmount * 0.7;
        const dx = mouseWorld.x - baseX;
        const dy = mouseWorld.y - baseY;
        const pointerDistance = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - pointerDistance / 3.8);
        pos[i3] = baseX + dx * influence * 0.22;
        pos[i3 + 1] = baseY + dy * influence * 0.22;
        pos[i3 + 2] = baseZ + influence * 0.18;
      }
      pointsGeometry.attributes.position.needsUpdate = true;

      const lp = lineGeometry.attributes.position.array as Float32Array;
      for (let k = 0; k < connectionIndices.length; k++) {
        const idx = connectionIndices[k];
        lp[k * 3] = pos[idx * 3];
        lp[k * 3 + 1] = pos[idx * 3 + 1];
        lp[k * 3 + 2] = pos[idx * 3 + 2];
      }
      lineGeometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const onResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      renderer.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const navLinkClass = (id: string) =>
    activeSection === id
      ? 'font-label-caps text-label-caps text-primary font-bold underline underline-offset-8 decoration-2 transition-colors uppercase cursor-pointer'
      : 'font-label-caps text-label-caps text-on-surface-variant hover:text-on-surface transition-colors uppercase cursor-pointer';

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen scroll-smooth">
      {/* ─── HEADER ─── */}
      <header className="fixed top-0 w-full z-50 bg-[#e9eff2]/90 backdrop-blur-xl border-b border-primary/15 shadow-[0_8px_30px_rgba(23,51,79,0.08)] transition-all duration-300">
        <div className="h-16 md:h-20 max-w-container-max mx-auto px-margin-base safe-inline flex items-center justify-between">
          <div className="flex items-center">
            <span className="font-headline-md text-body-md tracking-tight text-on-surface">Derajat Salim Wibowo</span>
          </div>
          <nav className="hidden lg:flex items-center gap-gutter">
            {NAV_ITEMS.map(({ id, label }) => (
              <a key={id} className={navLinkClass(id)} onClick={() => scrollTo(id)}>{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors lg:hidden" aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Icon name={mobileMenuOpen ? 'close' : 'menu'} className="w-6 h-6" />
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="lg:hidden bg-surface-white/95 backdrop-blur-xl border-t border-border-subtle px-margin-base py-6 flex flex-col gap-5 animate-[fadeSlideDown_0.2s_ease-out]">
            {NAV_ITEMS.map(({ id, label }) => (
              <a key={id} className={navLinkClass(id)} onClick={() => scrollTo(id)}>{label}</a>
            ))}
          </div>
        )}
      </header>

      <main className="w-full pt-16 md:pt-20 bg-surface">
        <div className="flex flex-col w-full">

          {/* ═══════════ ABOUT ═══════════ */}
          <section id="about" className="relative min-h-[calc(100svh-4rem)] md:min-h-[calc(100svh-5rem)] flex items-start bg-gradient-to-br from-[#90b4c6] via-[#e9eff2] to-[#90b4c6] overflow-hidden">
            <div ref={mountRef} className="absolute inset-0 w-full h-full mix-blend-multiply opacity-80 z-0"></div>
            <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
              <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary-fixed rounded-full blur-[120px] mix-blend-multiply opacity-50 translate-x-1/3 -translate-y-1/3"></div>
              <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-tertiary-fixed rounded-full blur-[100px] mix-blend-multiply opacity-30 -translate-x-1/4 translate-y-1/4"></div>
            </div>
            <div className="relative max-w-container-max mx-auto px-margin-base safe-inline w-full z-10 grid grid-cols-12 gap-gutter items-start pointer-events-none pt-10 pb-14 sm:pt-14 md:pt-16 md:pb-20">
              <div className="col-span-12 md:col-span-9 lg:col-span-7 flex flex-col gap-5 md:gap-6 pointer-events-auto bg-surface/60 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none p-5 md:p-0 rounded-2xl">
                <div className="inline-flex items-center gap-2">
                  <div className="w-12 h-[1px] bg-primary"></div>
                  <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase">Derajat Salim Wibowo</span>
                </div>
                <h1 className="font-headline-xl text-[42px] leading-[1.08] sm:text-[54px] lg:text-headline-xl text-text-main">AI Engineer &amp;<br />Solutions Consultant</h1>
                <p className="font-body-lg text-[18px] leading-7 md:text-body-lg text-on-surface-variant max-w-2xl mt-2 md:mt-4">Building intelligent systems, architecting practical AI solutions, and advancing applied AI across business, research, and education.</p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 md:gap-4 mt-5 md:mt-8">
                  <a className="w-full sm:w-auto justify-center px-8 py-4 bg-primary text-on-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-on-primary-fixed-variant transition-colors inline-flex items-center gap-2 shadow-md cursor-pointer" onClick={() => scrollTo('work')}>
                    View Selected Work <Icon name="arrow_forward" className="w-[18px] h-[18px]" />
                  </a>
                  <a className="w-full sm:w-auto text-center px-8 py-4 bg-surface-white/80 backdrop-blur-sm border border-primary text-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-primary-fixed hover:border-primary-fixed transition-colors cursor-pointer" onClick={() => scrollTo('contact')}>
                    Get in Touch
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* About */}
          <section className="py-20 md:py-section-gap bg-gradient-to-br from-[#e9eff2] via-[#e9eff2] to-[#90b4c6]">
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="grid grid-cols-12 gap-gutter">
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                  <div className="flex flex-col gap-2">
                    <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">[01] About</span>
                    <h2 className="font-headline-lg text-[36px] leading-tight md:text-headline-lg text-text-main">Engineering AI for practical impact</h2>
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-7 lg:col-start-6 flex flex-col gap-5">
                  <p className="font-body-lg text-body-lg text-on-surface-variant">I work across AI engineering, solution architecture, consulting, and applied AI education.</p>
                  <p className="font-body-md text-on-surface-variant">My technical focus spans Generative AI, Large Language Models, AI agents, Retrieval-Augmented Generation, Machine Learning, Deep Learning, Computer Vision, Natural Language Processing, Data Science, and AI automation.</p>
                  <p className="font-body-md text-on-surface-variant">My professional experience includes identifying AI adoption opportunities, gathering business and technical requirements, recommending suitable technologies, developing proof-of-concept solutions, and translating organizational needs into practical implementation roadmaps.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                    <div className="bg-[#17334f] rounded-2xl p-6 border border-white/10 shadow-[0_18px_50px_rgba(23,51,79,0.22)]">
                      <span className="font-headline-lg text-[42px] text-primary-fixed-dim block">35+</span>
                      <p className="font-body-md text-[#e9eff2] mt-2">Professional AI training programs delivered or developed.</p>
                    </div>
                    <div className="bg-primary-fixed/60 rounded-2xl p-6 border border-primary/15 shadow-[0_18px_50px_rgba(0,101,145,0.10)]">
                      <span className="font-headline-lg text-[42px] text-primary block">20+</span>
                      <p className="font-body-md text-on-surface-variant mt-2">AI learning modules for public institutions, BUMN, enterprises, multinational companies, and universities.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </section>

          {/* Core Focus */}
          <section className="py-20 md:py-section-gap bg-[#e9eff2] relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-primary-fixed/50 rounded-full blur-3xl pointer-events-none"></div>
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="mb-gutter">
                <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest block mb-4">[02] Core Focus</span>
                <h2 className="font-headline-lg text-[36px] leading-tight md:text-headline-lg text-text-main">From opportunity to implementation</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CORE_FOCUS.map(({ icon, title, description }, index) => (
                  <article key={title} className={`rounded-2xl p-6 md:p-8 relative overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(23,51,79,0.16)] ${index === 1 ? 'bg-gradient-to-br from-primary to-[#17334f] text-on-primary border-primary' : index === 3 ? 'bg-[#90b4c6] border-primary/10' : 'bg-surface-white border-primary/10'}`}>
                    <Icon name={icon} className={`w-9 h-9 mb-6 ${index === 1 ? 'text-primary-fixed-dim' : 'text-primary'}`} />
                    <h3 className="font-headline-md text-[28px] mb-3">{title}</h3>
                    <p className={`font-body-md ${index === 1 ? 'text-primary-fixed-dim' : 'text-on-surface-variant'}`}>{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Work */}
          <section id="work" className="py-20 md:py-section-gap bg-[#17334f] relative overflow-hidden">
            <div className="absolute -top-40 -right-32 w-[520px] h-[520px] bg-primary/30 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute -bottom-56 -left-32 w-[520px] h-[520px] bg-[#90b4c6]/25 rounded-full blur-[140px] pointer-events-none"></div>
            <div className="max-w-container-max mx-auto px-margin-base relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-gutter items-center mb-12 md:mb-16">
                <div className="lg:col-span-5">
                  <span className="font-label-caps text-label-caps text-primary-fixed-dim uppercase tracking-widest block mb-4">[03] Work</span>
                  <h2 className="font-headline-lg text-[36px] leading-tight md:text-headline-lg text-white mb-5">Selected Work</h2>
                  <p className="font-body-lg text-body-lg text-[#e9eff2]">A curated collection of AI systems, machine learning projects, technical prototypes, and applied solution studies.</p>
                  <p className="font-body-md text-[#90b4c6] mt-4">Each case study emphasizes technical reasoning and measurable outcomes—not technology stacks alone.</p>
                </div>
                <figure className="lg:col-span-7 relative isolate rounded-[2rem] p-3 sm:p-5 bg-gradient-to-br from-white/15 to-primary/5 border border-white/15 shadow-[0_35px_90px_rgba(0,0,0,0.30)]">
                  <div className="absolute inset-[12%] -z-10 rounded-full bg-primary/50 blur-3xl"></div>
                  <img className="block w-full h-auto rounded-[1.25rem]" src="/images/selected-work-v2.png" alt="Abstract visualization of an applied AI system connecting data pipelines, analytics, and model architecture" loading="lazy" decoding="async" />
                </figure>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
                <div className="lg:col-span-8 bg-white/[0.07] backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.20)]">
                  <h3 className="font-headline-md text-[28px] text-white mb-7">Case Study Framework</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    {CASE_STUDY_FRAMEWORK.map(([title, description], index) => (
                      <div key={title} className="flex gap-4">
                        <span className="font-code-sm text-code-sm text-primary-fixed-dim mt-1">{String(index + 1).padStart(2, '0')}</span>
                        <div>
                          <h4 className="font-headline-md text-[18px] font-semibold text-white mb-1">{title}</h4>
                          <p className="font-body-md text-[#90b4c6]">{description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <aside className="lg:col-span-4 bg-gradient-to-br from-[#3f6783] via-[#3f6783] to-[#17334f] text-on-primary rounded-2xl p-6 md:p-8 shadow-[0_24px_70px_rgba(23,51,79,0.32)] border border-primary-fixed-dim/20">
                  <h3 className="font-headline-md text-[28px] mb-6">Areas of Work</h3>
                  <div className="flex flex-wrap gap-2">
                    {WORK_AREAS.map((area) => (
                      <span key={area} className="px-3 py-2 bg-on-primary/10 border border-on-primary/20 font-code-sm text-code-sm rounded-md">{area}</span>
                    ))}
                  </div>
                  <a className="inline-flex items-center gap-2 mt-8 text-primary-fixed-dim font-label-caps text-label-caps hover:text-on-primary transition-colors group" href="https://github.com/Auraja?tab=repositories" target="_blank" rel="noreferrer">
                    Explore Case Studies <Icon name="arrow_forward" className="w-[18px] h-[18px] group-hover:translate-x-1 transition-transform" />
                  </a>
                </aside>
              </div>
            </div>
          </section>

          {/* Research */}
          <section id="research" className="py-20 md:py-section-gap bg-gradient-to-b from-[#90b4c6] via-[#e9eff2] to-[#90b4c6] relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs><pattern id="gridPattern" height="40" patternUnits="userSpaceOnUse" width="40"><path className="text-primary-fixed" d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" /></pattern></defs>
                <rect fill="url(#gridPattern)" height="100%" width="100%" />
              </svg>
            </div>
            <div className="max-w-container-max mx-auto px-margin-base relative z-10 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-gutter items-center mb-12 md:mb-16">
                <figure className="lg:col-span-7 relative isolate order-2 lg:order-1 rounded-[2rem] p-3 sm:p-5 bg-white/45 border border-white/70 shadow-[0_30px_80px_rgba(0,83,119,0.16)] backdrop-blur-sm">
                  <div className="absolute inset-[12%] -z-10 rounded-full bg-primary-fixed/50 blur-3xl"></div>
                  <img className="block w-full h-auto rounded-[1.25rem] mix-blend-multiply" src="/images/research-experiments-v2.png" alt="Abstract scientific visualization of neural networks, retrieval paths, AI agents, and model evaluation" loading="lazy" decoding="async" />
                </figure>
                <div className="lg:col-span-5 order-1 lg:order-2">
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest block mb-4">[04] Research</span>
                  <h2 className="font-headline-lg text-[36px] leading-tight md:text-headline-lg text-on-background mb-5">Research &amp; Experiments</h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant">A technical space for documenting experiments, research projects, architectural explorations, and emerging AI technologies.</p>
                  <p className="font-body-md text-on-surface-variant mt-4">The focus is on understanding model behavior, system trade-offs, architectural choices, and practical implementation considerations.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {RESEARCH_AREAS.map(({ icon, title, description }, index) => (
                  <article key={title} className={`rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(23,51,79,0.18)] ${index === 0 || index === 4 ? 'bg-[#17334f] border-white/10' : 'bg-[#e9eff2]/80 backdrop-blur-sm border-white'}`}>
                    <Icon name={icon} className={`w-8 h-8 mb-5 ${index === 0 || index === 4 ? 'text-primary-fixed-dim' : 'text-primary'}`} />
                    <h3 className={`font-headline-md text-[23px] mb-3 ${index === 0 || index === 4 ? 'text-white' : 'text-on-surface'}`}>{title}</h3>
                    <p className={`font-body-md ${index === 0 || index === 4 ? 'text-[#90b4c6]' : 'text-on-surface-variant'}`}>{description}</p>
                  </article>
                ))}
              </div>
              <a className="inline-flex items-center gap-2 mt-10 text-primary font-label-caps text-label-caps hover:text-on-primary-fixed-variant transition-colors group" href="https://github.com/Auraja?tab=repositories" target="_blank" rel="noreferrer">
                Explore Research <Icon name="arrow_forward" className="w-[18px] h-[18px] group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </section>

          {/* Contact */}
          <section id="contact" className="py-20 md:py-section-gap bg-gradient-to-br from-[#e9eff2] via-[#e9eff2] to-[#90b4c6]">
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="grid grid-cols-12 gap-gutter">
                <div className="col-span-12 lg:col-span-5 flex flex-col gap-5">
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">[05] Contact</span>
                  <h2 className="font-headline-lg text-[36px] leading-tight md:text-headline-lg text-text-main">Open to selected collaborations</h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant">Available for selected collaborations in AI engineering, solution architecture, applied research, consulting, professional training, and technical workshops.</p>
                  <div className="flex flex-wrap gap-3 mt-5">
                    <a className="px-6 py-3 bg-primary text-on-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-on-primary-fixed-variant transition-colors inline-flex items-center gap-2" href="mailto:derajat03@gmail.com">
                      Get in Touch <Icon name="arrow_forward" className="w-[18px] h-[18px]" />
                    </a>
                    <a className="px-5 py-3 border border-border-subtle text-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-primary-fixed transition-colors" href="https://www.linkedin.com/in/derajat-salim-wibowo/" target="_blank" rel="noreferrer">LinkedIn</a>
                    <a className="px-5 py-3 border border-border-subtle text-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-primary-fixed transition-colors" href="https://github.com/Auraja" target="_blank" rel="noreferrer">GitHub</a>
                    <a className="px-5 py-3 border border-border-subtle text-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-primary-fixed transition-colors" href="mailto:derajat03@gmail.com">Email</a>
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-6 lg:col-start-7">
                  <div className="bg-[#17334f] rounded-2xl shadow-[0_30px_80px_rgba(23,51,79,0.30)] p-6 md:p-8 border border-white/10">
                    <h3 className="font-headline-md text-[28px] text-white mb-6">Areas of Collaboration</h3>
                    <div className="flex flex-col gap-5">
                      {COLLABORATION_AREAS.map(([title, description]) => (
                        <div key={title} className="border-b border-white/10 pb-5 last:border-0 last:pb-0">
                          <h4 className="font-headline-md text-[18px] font-semibold text-white mb-1">{title}</h4>
                          <p className="font-body-md text-[#90b4c6]">{description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 md:mt-16 bg-[#17334f] rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_35px_90px_rgba(23,51,79,0.28)]">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-10 bg-gradient-to-br from-[#17334f] to-[#3f6783]">
                    <div>
                      <span className="font-label-caps text-label-caps text-[#90b4c6] uppercase tracking-widest block mb-4">Direct Inquiry</span>
                      <h3 className="font-headline-lg text-[34px] leading-tight md:text-[42px] text-[#e9eff2] mb-5">Send a message</h3>
                      <p className="font-body-md text-[#e9eff2]/80 max-w-md">Share a brief overview of your project, research idea, consulting need, or training requirement.</p>
                    </div>
                    <div className="flex items-center gap-3 text-[#90b4c6]">
                      <span className="w-10 h-[1px] bg-[#90b4c6]"></span>
                      <a className="font-body-md hover:text-[#e9eff2] transition-colors" href="mailto:derajat03@gmail.com">derajat03@gmail.com</a>
                    </div>
                  </div>

                  <form className="lg:col-span-7 bg-[#e9eff2] p-7 sm:p-10 lg:p-12" onSubmit={handleContactSubmit}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <label className="flex flex-col gap-2 text-[#17334f]">
                        <span className="font-label-caps text-label-caps uppercase tracking-wider">Name</span>
                        <input className="w-full min-h-12 rounded-xl border border-[#90b4c6] bg-white/45 px-4 py-3 text-[#17334f] placeholder:text-[#3f6783]/60 outline-none transition focus:border-[#3f6783] focus:ring-2 focus:ring-[#90b4c6]/40" name="name" type="text" autoComplete="name" placeholder="Your name" required />
                      </label>
                      <label className="flex flex-col gap-2 text-[#17334f]">
                        <span className="font-label-caps text-label-caps uppercase tracking-wider">Email</span>
                        <input className="w-full min-h-12 rounded-xl border border-[#90b4c6] bg-white/45 px-4 py-3 text-[#17334f] placeholder:text-[#3f6783]/60 outline-none transition focus:border-[#3f6783] focus:ring-2 focus:ring-[#90b4c6]/40" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                      </label>
                      <label className="sm:col-span-2 flex flex-col gap-2 text-[#17334f]">
                        <span className="font-label-caps text-label-caps uppercase tracking-wider">Subject</span>
                        <input className="w-full min-h-12 rounded-xl border border-[#90b4c6] bg-white/45 px-4 py-3 text-[#17334f] placeholder:text-[#3f6783]/60 outline-none transition focus:border-[#3f6783] focus:ring-2 focus:ring-[#90b4c6]/40" name="subject" type="text" placeholder="What would you like to discuss?" required />
                      </label>
                      <label className="sm:col-span-2 flex flex-col gap-2 text-[#17334f]">
                        <span className="font-label-caps text-label-caps uppercase tracking-wider">Message</span>
                        <textarea className="w-full min-h-40 resize-y rounded-xl border border-[#90b4c6] bg-white/45 px-4 py-3 text-[#17334f] placeholder:text-[#3f6783]/60 outline-none transition focus:border-[#3f6783] focus:ring-2 focus:ring-[#90b4c6]/40" name="message" placeholder="Tell me about the context, goals, and expected outcomes." required></textarea>
                      </label>
                    </div>
                    <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
                      <button className="w-full sm:w-auto min-h-12 px-7 py-3 bg-[#17334f] text-[#e9eff2] rounded-xl inline-flex items-center justify-center gap-2 font-label-caps text-label-caps uppercase tracking-wider hover:bg-[#3f6783] transition-colors shadow-md" type="submit">
                        Send Email <Icon name="arrow_forward" className="w-[18px] h-[18px]" />
                      </button>
                      <p className="font-body-md text-[14px] text-[#3f6783]">Opens your email app with the message prepared.</p>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-on-surface text-on-primary">
        <div className="max-w-container-max mx-auto px-margin-base py-16">
          <div className="grid grid-cols-12 gap-gutter">
            {/* Brand */}
            <div className="col-span-12 md:col-span-4 flex flex-col gap-4">
              <span className="font-headline-md text-headline-md">D.S.W.</span>
              <p className="font-body-md text-inverse-on-surface/70 max-w-xs">AI engineering, solution architecture, applied research, and practical AI education.</p>
            </div>
            {/* Quick Links */}
            <div className="col-span-6 md:col-span-2 flex flex-col gap-4">
              <span className="font-label-caps text-label-caps text-inverse-on-surface/50 uppercase">Navigate</span>
              <div className="flex flex-col gap-3">
                {NAV_ITEMS.map(({ id, label }) => (
                  <a key={id} className="font-body-md text-inverse-on-surface/70 hover:text-on-primary transition-colors cursor-pointer" onClick={() => scrollTo(id)}>{label}</a>
                ))}
              </div>
            </div>
            {/* Connect */}
            <div className="col-span-6 md:col-span-2 flex flex-col gap-4">
              <span className="font-label-caps text-label-caps text-inverse-on-surface/50 uppercase">Connect</span>
              <div className="flex flex-col gap-3">
                <a className="font-body-md text-inverse-on-surface/70 hover:text-on-primary transition-colors" href="https://www.linkedin.com/in/derajat-salim-wibowo/" target="_blank" rel="noreferrer">LinkedIn</a>
                <a className="font-body-md text-inverse-on-surface/70 hover:text-on-primary transition-colors" href="https://github.com/Auraja" target="_blank" rel="noreferrer">GitHub</a>
              </div>
            </div>
            {/* Status */}
            <div className="col-span-12 md:col-span-4 flex flex-col gap-4 md:items-end">
              <span className="font-label-caps text-label-caps text-inverse-on-surface/50 uppercase">Status</span>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span></span>
                <span className="font-code-sm text-code-sm text-inverse-on-surface/70">Open to selected collaborations</span>
              </div>
              <a className="font-body-md text-inverse-primary hover:text-primary-fixed transition-colors" href="mailto:derajat03@gmail.com">derajat03@gmail.com</a>
            </div>
          </div>
          {/* Divider + Copyright */}
          <div className="mt-12 pt-8 border-t border-inverse-on-surface/10 flex flex-col md:flex-row justify-between gap-4">
            <span className="font-label-caps text-label-caps text-inverse-on-surface/40">© 2026 Derajat Salim Wibowo. All Rights Reserved.</span>
            <span className="font-label-caps text-label-caps text-inverse-on-surface/40">AI Engineer &amp; Solutions Consultant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
