import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
];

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

  // ─── Three.js neural network animation ───
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    while (container.firstChild) container.removeChild(container.firstChild);
    container.appendChild(renderer.domElement);

    // Use fewer points for smoother performance
    const pointCount = 200;
    const positions = new Float32Array(pointCount * 3);
    const originalPositions = new Float32Array(pointCount * 3);
    const velocities = new Float32Array(pointCount * 3);

    for (let i = 0; i < pointCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 14;
      positions[i3 + 2] = (Math.random() - 0.5) * 10;
      originalPositions[i3] = positions[i3];
      originalPositions[i3 + 1] = positions[i3 + 1];
      originalPositions[i3 + 2] = positions[i3 + 2];
      velocities[i3] = (Math.random() - 0.5) * 0.003;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.003;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.003;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const pointsMaterial = new THREE.PointsMaterial({
      color: 0x0ea5e9,
      size: 0.1,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });
    const particleSystem = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(particleSystem);

    // Pre-compute connections once
    const connectionIndices: number[] = [];
    const tempVec = new THREE.Vector3();
    const tempVec2 = new THREE.Vector3();
    for (let i = 0; i < pointCount; i++) {
      for (let j = i + 1; j < pointCount; j++) {
        tempVec.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
        tempVec2.set(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
        if (tempVec.distanceTo(tempVec2) < 2.5) {
          connectionIndices.push(i, j);
        }
      }
    }

    const linePositions = new Float32Array(connectionIndices.length * 3);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.15 });
    const lineSystem = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lineSystem);

    camera.position.z = 7;

    // Track mouse in normalized device coords, interpolate smoothly
    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseTarget.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const rect = container.getBoundingClientRect();
      mouseTarget.x = ((e.touches[0].clientX - rect.left) / rect.width) * 2 - 1;
      mouseTarget.y = -((e.touches[0].clientY - rect.top) / rect.height) * 2 + 1;
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    let frameId: number;

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      // Smooth mouse interpolation
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.08;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.08;

      particleSystem.rotation.y += 0.0002;
      particleSystem.rotation.x += 0.00008;
      lineSystem.rotation.y = particleSystem.rotation.y;
      lineSystem.rotation.x = particleSystem.rotation.x;

      const pos = pointsGeometry.attributes.position.array as Float32Array;

      // Unproject mouse to 3D at z=0
      const mouseWorld = new THREE.Vector3(mouseCurrent.x, mouseCurrent.y, 0.5).unproject(camera);
      const dir = mouseWorld.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      const mouse3D = camera.position.clone().add(dir.multiplyScalar(dist));

      for (let i = 0; i < pointCount; i++) {
        const i3 = i * 3;

        // Drift
        pos[i3] += velocities[i3];
        pos[i3 + 1] += velocities[i3 + 1];
        pos[i3 + 2] += velocities[i3 + 2];

        // Return toward original
        const dx = pos[i3] - originalPositions[i3];
        const dy = pos[i3 + 1] - originalPositions[i3 + 1];
        const dz = pos[i3 + 2] - originalPositions[i3 + 2];
        const driftDist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (driftDist > 1.2) {
          pos[i3] += (originalPositions[i3] - pos[i3]) * 0.01;
          pos[i3 + 1] += (originalPositions[i3 + 1] - pos[i3 + 1]) * 0.01;
          pos[i3 + 2] += (originalPositions[i3 + 2] - pos[i3 + 2]) * 0.01;
        }

        // Mouse attraction — simple distance in XY
        const mx = mouse3D.x - pos[i3];
        const my = mouse3D.y - pos[i3 + 1];
        const mouseDist = Math.sqrt(mx * mx + my * my);
        if (mouseDist < 3) {
          const strength = (1 - mouseDist / 3) * 0.04;
          pos[i3] += mx * strength;
          pos[i3 + 1] += my * strength;
        }
      }

      pointsGeometry.attributes.position.needsUpdate = true;

      // Update line positions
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
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
    };
  }, []);

  const navLinkClass = (id: string) =>
    activeSection === id
      ? 'font-label-caps text-label-caps text-primary font-bold underline underline-offset-8 decoration-2 transition-colors uppercase cursor-pointer'
      : 'font-label-caps text-label-caps text-on-surface-variant hover:text-on-surface transition-colors uppercase cursor-pointer';

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen scroll-smooth">
      {/* ─── HEADER ─── */}
      <header className="fixed top-0 w-full z-50 bg-surface-white/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-all duration-300">
        <div className="h-20 max-w-container-max mx-auto px-margin-base flex items-center justify-between">
          <div className="flex items-center">
            <span className="font-headline-md text-body-md tracking-tight text-on-surface">Derajat Salim Wibowo</span>
          </div>
          <nav className="hidden lg:flex items-center gap-gutter">
            {NAV_ITEMS.map(({ id, label }) => (
              <a key={id} className={navLinkClass(id)} onClick={() => scrollTo(id)}>{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button className="p-2 text-on-surface-variant hover:text-primary transition-colors lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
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

      <main className="w-full pt-20 bg-surface">
        <div className="flex flex-col w-full">

          {/* ═══════════ ABOUT ═══════════ */}
          <section id="about" className="relative min-h-[870px] flex items-center bg-surface overflow-hidden">
            <div ref={mountRef} className="absolute inset-0 w-full h-full mix-blend-multiply opacity-80 z-0"></div>
            <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
              <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary-fixed rounded-full blur-[120px] mix-blend-multiply opacity-50 translate-x-1/3 -translate-y-1/3"></div>
              <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-tertiary-fixed rounded-full blur-[100px] mix-blend-multiply opacity-30 -translate-x-1/4 translate-y-1/4"></div>
            </div>
            <div className="relative max-w-container-max mx-auto px-margin-base w-full z-10 grid grid-cols-12 gap-gutter items-center pointer-events-none py-20">
              <div className="col-span-12 md:col-span-8 lg:col-span-7 flex flex-col gap-6 pointer-events-auto bg-surface/40 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none p-6 md:p-0 rounded-2xl">
                <div className="inline-flex items-center gap-2">
                  <div className="w-12 h-[1px] bg-primary"></div>
                  <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase">Derajat Salim Wibowo</span>
                </div>
                <h1 className="font-headline-xl text-headline-xl text-text-main">AI Engineer &amp;<br />Solutions Consultant</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mt-4">I build intelligent systems, design practical AI solutions, explore emerging technologies, and teach AI through real-world projects and professional training.</p>
                <div className="flex flex-wrap gap-4 mt-8">
                  <a className="px-8 py-4 bg-primary text-on-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-on-primary-fixed-variant transition-colors inline-flex items-center gap-2 shadow-md cursor-pointer" onClick={() => scrollTo('work')}>
                    View Selected Work <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </a>
                  <a className="px-8 py-4 bg-surface-white/80 backdrop-blur-sm border border-primary text-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-primary-fixed hover:border-primary-fixed transition-colors cursor-pointer" onClick={() => scrollTo('contact')}>
                    Get in Touch
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Intro & Philosophy */}
          <section className="py-section-gap bg-surface-container-lowest">
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="grid grid-cols-12 gap-gutter">
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                  <div className="flex flex-col gap-2">
                    <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">[01] The Approach</span>
                    <h2 className="font-headline-lg text-headline-lg text-text-main">Bridging Theory &amp; Production</h2>
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-7 lg:col-start-6 flex flex-col gap-6">
                  <p className="font-body-lg text-body-lg text-on-surface-variant">Artificial Intelligence is only as valuable as its practical application. My focus is on architecting AI solutions that are robust, scalable, and deeply aligned with business objectives. From conceptualizing Generative AI pipelines to deploying resilient machine learning models, I prioritize elegant engineering over complexity.</p>
                  <div className="w-full h-[1px] bg-border-subtle my-4"></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="flex flex-col gap-2">
                      <span className="material-symbols-outlined text-primary text-[32px]">architecture</span>
                      <h3 className="font-headline-md text-body-md font-bold text-text-main mt-2">Scalable Architecture</h3>
                      <p className="font-body-md text-on-surface-variant">Designing systems that grow seamlessly with data volume and user demand.</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="material-symbols-outlined text-primary text-[32px]">model_training</span>
                      <h3 className="font-headline-md text-body-md font-bold text-text-main mt-2">Applied Research</h3>
                      <p className="font-body-md text-on-surface-variant">Translating cutting-edge papers into production-ready software solutions.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Expertise Bento */}
          <section className="py-section-gap bg-surface">
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="mb-gutter">
                <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest block mb-4">[02] Expertise</span>
                <h2 className="font-headline-lg text-headline-lg text-text-main">Technical Capabilities</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[300px]">
                <div className="md:col-span-8 bg-surface-container rounded-xl p-8 relative overflow-hidden group shadow-sm hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity"><span className="material-symbols-outlined text-[120px] text-primary">neurology</span></div>
                  <div className="relative z-10 h-full flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-fixed mb-6 text-on-primary-fixed-variant"><span className="material-symbols-outlined">auto_awesome</span></div>
                      <h3 className="font-headline-md text-[28px] text-on-surface mb-3">Generative AI &amp; LLMs</h3>
                      <p className="font-body-md text-on-surface-variant max-w-md">Fine-tuning, prompt engineering, and deploying Large Language Models for bespoke enterprise applications.</p>
                    </div>
                    <div className="flex gap-2 flex-wrap mt-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">LangChain</span>
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">OpenAI</span>
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">HuggingFace</span>
                    </div>
                  </div>
                </div>
                <div className="md:col-span-4 bg-primary text-on-primary rounded-xl p-8 relative overflow-hidden shadow-md">
                  <div className="relative z-10 h-full flex flex-col justify-between">
                    <div>
                      <span className="material-symbols-outlined text-[32px] mb-4 opacity-80">database</span>
                      <h3 className="font-headline-md text-[24px] mb-2">RAG Systems</h3>
                      <p className="font-body-md text-primary-fixed-dim">Retrieval-Augmented Generation architectures connecting LLMs to proprietary data sources for hallucination-free outputs.</p>
                    </div>
                    <div className="flex gap-2 flex-wrap mt-4">
                      <span className="px-3 py-1 bg-on-primary/20 text-on-primary font-code-sm text-code-sm rounded-DEFAULT">Vector DBs</span>
                      <span className="px-3 py-1 bg-on-primary/20 text-on-primary font-code-sm text-code-sm rounded-DEFAULT">Semantic Search</span>
                    </div>
                  </div>
                </div>
                <div className="md:col-span-5 bg-surface-container rounded-xl p-8 relative overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative z-10 h-full flex flex-col justify-between">
                    <div>
                      <span className="material-symbols-outlined text-[32px] text-primary mb-4">settings_suggest</span>
                      <h3 className="font-headline-md text-[24px] text-on-surface mb-2">MLOps</h3>
                      <p className="font-body-md text-on-surface-variant">End-to-end lifecycle management: monitoring, CI/CD for models, and infrastructure as code.</p>
                    </div>
                    <div className="flex gap-2 flex-wrap mt-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">Docker</span>
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">Kubernetes</span>
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">MLflow</span>
                    </div>
                  </div>
                </div>
                <div className="md:col-span-7 bg-surface-container-highest rounded-xl p-8 relative overflow-hidden shadow-sm hover:shadow-md transition-shadow flex">
                  <div className="w-1/2 flex flex-col justify-between z-10">
                    <div>
                      <span className="material-symbols-outlined text-[32px] text-primary mb-4">code_blocks</span>
                      <h3 className="font-headline-md text-[24px] text-on-surface mb-2">Software Engineering</h3>
                      <p className="font-body-md text-on-surface-variant">Building robust APIs, microservices, and user interfaces to wrap AI capabilities into polished products.</p>
                    </div>
                    <div className="flex gap-2 flex-wrap mt-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">Python</span>
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">TypeScript</span>
                      <span className="px-3 py-1 bg-primary/10 text-primary font-code-sm text-code-sm rounded-DEFAULT">FastAPI</span>
                    </div>
                  </div>
                  <div className="absolute right-0 bottom-0 top-0 w-1/2">
                    <img alt="Code editor" className="w-full h-full object-cover mix-blend-overlay opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6r_RF-hZ-4f1zwLvPbuyv1eXQ15yp9dqIDfzFWjJMXnDJ0oxj-P0Z-DRyLjwhJwRBpn3ni3yD7Rd32eNbv6ra3ORqKEHb-fZabZkZF5LT3ZG51MXEhjysK5ZP-Lk5dg_WFPXH3gSgUCPM1UvbAxUkUUd2CBmn-YWXOokxDyxhnFP-9DPysy6yebdDR9VM82OtAN_cxZ4UZT2OkNniB5Euf3PjVINEXvu1gQECUvZNqS6Qx1bGtKCJ6w" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════ WORK ═══════════ */}
          <section id="work" className="py-section-gap bg-surface-container-lowest">
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-gutter gap-4">
                <div>
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest block mb-4">[03] Portfolio</span>
                  <h2 className="font-headline-lg text-headline-lg text-text-main">Selected Works</h2>
                </div>
                <a className="inline-flex items-center gap-2 text-primary font-label-caps text-label-caps hover:text-on-primary-fixed-variant transition-colors group cursor-pointer">
                  View All Projects <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </a>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-element-gap">
                <article className="group cursor-pointer">
                  <div className="w-full h-[400px] overflow-hidden rounded-xl bg-surface-container mb-6 relative shadow-md">
                    <img alt="Dashboard interface" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_BY8DqKEz0k3z67jS3s7Vi1vKi4c4M37nnXuj1f5GayJfIV1c4O2qTtdJ8mE6tt2cnKBtJu9C3t-fAFcKOu6BAaCBo5wF8lpn5Ieo-ghZK1e3msNh3ugQeKsG5vSlGkPHSwzq13pX6iyOwHNxFzuTCcQI_0TsIqlXeEP8SrH7bg9aVGmpTV36MHaPaqW1YkqNyml_J9Joc06IwMmtTtWEtimfxqe8p2D70lFKiH2u6NobrYdBU5R0nA" />
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300"></div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 mb-2">
                      <span className="font-code-sm text-code-sm text-outline">RAG</span>
                      <span className="font-code-sm text-code-sm text-outline">•</span>
                      <span className="font-code-sm text-code-sm text-outline">Enterprise AI</span>
                    </div>
                    <h3 className="font-headline-md text-[28px] text-text-main group-hover:text-primary transition-colors">Cognitive Search Portal</h3>
                    <p className="font-body-md text-on-surface-variant">An internal knowledge discovery engine indexing 50,000+ technical documents using advanced chunking and semantic search.</p>
                  </div>
                </article>
                <article className="group cursor-pointer lg:mt-16">
                  <div className="w-full h-[400px] overflow-hidden rounded-xl bg-surface-container mb-6 relative shadow-md">
                    <img alt="Data network" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8oAsGdcOlbKIJPALNeoUpli73XhFpNzdr25cNpZ4lPDFHcLMEa1_ATMRWCiiaLoFiL2Fn7Ee8yShi_A8ZoMuSB_062_CndgPtOa334a2zbylf5GT_5LVCTY9dKF7UlJZ7zh73sPkMhTfWlO8cD94Q8fcBCiWAhpLwdVCpGn4GThP8Mqw5YvdtE_HpQRX98wzU3xwtsL0UWIgpSiKwIH40PKo_L4M64AWifuEhy8W9P_M-M-i8IFx6fQ" />
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300"></div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 mb-2">
                      <span className="font-code-sm text-code-sm text-outline">MLOps</span>
                      <span className="font-code-sm text-code-sm text-outline">•</span>
                      <span className="font-code-sm text-code-sm text-outline">Architecture</span>
                    </div>
                    <h3 className="font-headline-md text-[28px] text-text-main group-hover:text-primary transition-colors">Model Deployment Pipeline</h3>
                    <p className="font-body-md text-on-surface-variant">Automated CI/CD infrastructure reducing model time-to-production from weeks to hours with comprehensive drift monitoring.</p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* ═══════════ RESEARCH ═══════════ */}
          <section id="research" className="py-section-gap bg-background relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs><pattern id="gridPattern" height="40" patternUnits="userSpaceOnUse" width="40"><path className="text-primary-fixed" d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" /></pattern></defs>
                <rect fill="url(#gridPattern)" height="100%" width="100%" />
              </svg>
            </div>
            <div className="max-w-container-max mx-auto px-margin-base relative z-10 w-full">
              <div className="flex flex-col md:flex-row gap-element-gap justify-between items-start mb-gutter">
                <div className="flex flex-col gap-4 max-w-2xl">
                  <div className="flex items-center gap-3 bg-secondary-fixed/50 w-fit px-4 py-2 rounded-full backdrop-blur-sm shadow-sm">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                    </span>
                    <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Lab Status: Active</span>
                  </div>
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">[04] Research</span>
                  <h2 className="font-headline-xl text-headline-xl text-on-background">Emerging Intelligence</h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">Experimental environment for advanced computational models. Investigating autonomous systems, retrieval architectures, and framework governance.</p>
                </div>
                <div className="bg-surface-white rounded-xl shadow-md p-6 min-w-[280px] flex flex-col gap-4 relative overflow-hidden group">
                  <div className="absolute -right-12 -top-12 w-32 h-32 bg-primary/5 rounded-full blur-xl group-hover:bg-primary/10 transition-colors duration-500"></div>
                  <h3 className="font-label-caps text-label-caps text-on-surface-variant uppercase border-b border-border-subtle pb-2">Active Protocols</h3>
                  <div className="flex flex-col gap-3">
                    {[{ code: 'SYS.01', pct: '75%', w: 'w-3/4', color: 'primary' }, { code: 'RAG.04', pct: '100%', w: 'w-full', color: 'primary' }, { code: 'GOV.02', pct: '33%', w: 'w-1/3', color: 'tertiary' }].map(({ code, pct, w, color }) => (
                      <div key={code} className="flex justify-between items-center">
                        <span className="font-code-sm text-code-sm text-on-surface">{code}</span>
                        <div className="flex items-center gap-2">
                          <div className="h-1 w-16 bg-surface-container-high rounded-full overflow-hidden"><div className={`h-full bg-${color} ${w}`}></div></div>
                          <span className={`font-code-sm text-code-sm text-${color}`}>{pct}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
                <article className="md:col-span-8 bg-surface-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 p-gutter flex flex-col gap-6 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-primary-fixed/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                  <header className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <span className="font-code-sm text-code-sm text-primary bg-primary/10 px-3 py-1 rounded-md w-fit">EXP.01</span>
                      <h3 className="font-headline-lg text-headline-lg text-on-surface">Autonomous AI Agents</h3>
                    </div>
                    <button className="w-12 h-12 rounded-full border border-border-subtle flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-primary transition-all"><span className="material-symbols-outlined group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">arrow_outward</span></button>
                  </header>
                  <div className="flex-1 min-h-[200px] w-full rounded-lg bg-surface-container-low p-4 flex flex-col justify-end relative">
                    <svg className="absolute inset-0 w-full h-full opacity-60" preserveAspectRatio="none" viewBox="0 0 100 100">
                      <path className="text-primary/40" d="M0,80 Q25,20 50,60 T100,30" fill="none" stroke="currentColor" strokeDasharray="4 2" strokeWidth="2" />
                      <path className="text-tertiary/50" d="M0,90 Q30,40 60,70 T100,50" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <circle className="fill-primary" cx="25" cy="40" r="3" /><circle className="fill-tertiary" cx="50" cy="60" r="2" /><circle className="fill-primary" cx="75" cy="45" r="4" />
                    </svg>
                    <div className="relative z-10 flex gap-4 mt-auto">
                      <div className="bg-surface-white/80 backdrop-blur-md px-3 py-2 rounded-md border border-border-subtle shadow-sm flex flex-col">
                        <span className="font-label-caps text-[10px] text-on-surface-variant">Task Success Rate</span>
                        <span className="font-code-sm text-code-sm text-on-surface">94.2%</span>
                      </div>
                      <div className="bg-surface-white/80 backdrop-blur-md px-3 py-2 rounded-md border border-border-subtle shadow-sm flex flex-col">
                        <span className="font-label-caps text-[10px] text-on-surface-variant">Avg Iterations</span>
                        <span className="font-code-sm text-code-sm text-on-surface">3.4</span>
                      </div>
                    </div>
                  </div>
                  <p className="font-body-md text-on-surface-variant">Multi-agent collaboration frameworks focusing on complex task decomposition and self-reflection loops. Evaluating the efficiency of hierarchical agent structures in software engineering tasks.</p>
                </article>
                <article className="md:col-span-4 bg-surface-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 p-gutter flex flex-col gap-6 group">
                  <header className="flex flex-col gap-2">
                    <span className="font-code-sm text-code-sm text-tertiary bg-tertiary/10 px-3 py-1 rounded-md w-fit">EXP.02</span>
                    <h3 className="font-headline-md text-headline-md text-on-surface">RAG Optimization</h3>
                  </header>
                  <p className="font-body-md text-on-surface-variant flex-1">Enhancing context retrieval through hybrid search, semantic reranking, and dynamic chunking strategies to minimize hallucination in domain-specific QA systems.</p>
                  <div className="w-full h-48 bg-surface-container-low rounded-lg p-4 flex items-center justify-center relative">
                    <div className="w-32 h-32 relative">
                      <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-[spin_4s_linear_infinite]"></div>
                      <div className="absolute inset-2 border border-tertiary/30 rounded-full animate-[spin_3s_linear_infinite_reverse]"></div>
                      <div className="absolute inset-6 border border-primary/40 rounded-full animate-[spin_2s_linear_infinite]"></div>
                      <div className="absolute inset-0 flex items-center justify-center"><span className="material-symbols-outlined text-primary text-3xl">database</span></div>
                    </div>
                  </div>
                  <a className="font-label-caps text-label-caps text-primary flex items-center gap-2 group-hover:text-on-primary-fixed-variant transition-colors w-fit cursor-pointer">VIEW METHODOLOGY <span className="material-symbols-outlined text-[16px]">arrow_forward</span></a>
                </article>
                <article className="md:col-span-12 bg-surface-container rounded-xl shadow-sm p-gutter flex flex-col md:flex-row gap-gutter group relative overflow-hidden">
                  <div className="absolute left-0 top-0 w-2 h-full bg-secondary-fixed"></div>
                  <div className="flex-1 flex flex-col justify-center gap-4 pl-4">
                    <span className="font-code-sm text-code-sm text-on-secondary-fixed-variant bg-secondary-fixed/50 px-3 py-1 rounded-md w-fit">EXP.03</span>
                    <h3 className="font-headline-md text-headline-md text-on-surface">AI Governance &amp; Safety Alignment</h3>
                    <p className="font-body-md text-on-surface-variant max-w-lg">Implementing constitutional AI frameworks and automated red-teaming pipelines to ensure outputs align with predefined ethical and operational boundaries before production deployment.</p>
                  </div>
                  <div className="flex-1 flex items-center justify-center p-4">
                    <div className="w-full max-w-sm flex flex-col gap-3">
                      <div className="flex justify-between font-label-caps text-label-caps text-on-surface"><span>Safety Checks Passed</span><span>99.9%</span></div>
                      <div className="h-2 w-full bg-surface-white rounded-full overflow-hidden shadow-inner"><div className="h-full bg-secondary-fixed-dim" style={{ width: '99.9%' }}></div></div>
                      <div className="flex justify-between font-label-caps text-label-caps text-on-surface mt-4"><span>Alignment Score</span><span>0.92</span></div>
                      <div className="h-2 w-full bg-surface-white rounded-full overflow-hidden shadow-inner"><div className="h-full bg-secondary-fixed-dim" style={{ width: '92%' }}></div></div>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* ═══════════ CONTACT ═══════════ */}
          <section id="contact" className="py-section-gap bg-surface-container-lowest">
            <div className="max-w-container-max mx-auto px-margin-base">
              <div className="grid grid-cols-12 gap-gutter">
                <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">[05] Contact</span>
                  <h2 className="font-headline-lg text-headline-lg text-text-main">Let's Build Something Intelligent</h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant">Whether you're exploring Generative AI integration, need a scalable ML pipeline, or want to discuss AI training — I'd love to hear from you.</p>
                  <div className="flex flex-col gap-6 mt-4">
                    {[
                      { icon: 'mail', title: 'Email', value: 'derajat03@gmail.com', href: 'mailto:derajat03@gmail.com' },
                      { icon: 'link', title: 'LinkedIn', value: 'Derajat Salim Wibowo', href: 'https://www.linkedin.com/in/derajat-salim-wibowo/' },
                      { icon: 'code', title: 'GitHub', value: 'Auraja (DerajatSW)', href: 'https://github.com/Auraja' },
                    ].map(({ icon, title, value, href }) => (
                      <div key={title} className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant shrink-0"><span className="material-symbols-outlined">{icon}</span></div>
                        <div>
                          <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1">{title}</span>
                          <a className="font-body-md text-primary hover:text-on-primary-fixed-variant transition-colors" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noreferrer' : undefined}>{value}</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-6 lg:col-start-7">
                  <form className="bg-surface-white rounded-xl shadow-md p-8 flex flex-col gap-6" onSubmit={(e) => e.preventDefault()}>
                    <div className="flex flex-col gap-2">
                      <label className="font-label-caps text-label-caps text-on-surface-variant uppercase" htmlFor="name">Name</label>
                      <input className="w-full px-4 py-3 bg-surface-container-low rounded-lg border border-border-subtle text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" id="name" placeholder="Your name" type="text" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="font-label-caps text-label-caps text-on-surface-variant uppercase" htmlFor="email">Email</label>
                      <input className="w-full px-4 py-3 bg-surface-container-low rounded-lg border border-border-subtle text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" id="email" placeholder="your@email.com" type="email" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="font-label-caps text-label-caps text-on-surface-variant uppercase" htmlFor="subject">Subject</label>
                      <select className="w-full px-4 py-3 bg-surface-container-low rounded-lg border border-border-subtle text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" id="subject">
                        <option>AI Consulting</option>
                        <option>Training &amp; Workshop</option>
                        <option>Research Collaboration</option>
                        <option>General Inquiry</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="font-label-caps text-label-caps text-on-surface-variant uppercase" htmlFor="message">Message</label>
                      <textarea className="w-full px-4 py-3 bg-surface-container-low rounded-lg border border-border-subtle text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none" id="message" placeholder="Tell me about your project..." rows={5}></textarea>
                    </div>
                    <button className="w-full px-8 py-4 bg-primary text-on-primary font-label-caps text-label-caps rounded-DEFAULT hover:bg-on-primary-fixed-variant transition-colors inline-flex items-center justify-center gap-2 shadow-md" type="submit">
                      Send Message <span className="material-symbols-outlined text-[18px]">send</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* ─── FOOTER ─── */}
      <footer className="w-full bg-on-surface text-on-primary">
        <div className="max-w-container-max mx-auto px-margin-base py-16">
          <div className="grid grid-cols-12 gap-gutter">
            {/* Brand */}
            <div className="col-span-12 md:col-span-4 flex flex-col gap-4">
              <span className="font-headline-md text-headline-md">D.S.W.</span>
              <p className="font-body-md text-inverse-on-surface/70 max-w-xs">Engineering refined digital experiences through technical precision and minimalist design.</p>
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
                <span className="font-code-sm text-code-sm text-inverse-on-surface/70">Available for projects</span>
              </div>
              <a className="font-body-md text-inverse-primary hover:text-primary-fixed transition-colors" href="mailto:derajat03@gmail.com">derajat03@gmail.com</a>
            </div>
          </div>
          {/* Divider + Copyright */}
          <div className="mt-12 pt-8 border-t border-inverse-on-surface/10 flex flex-col md:flex-row justify-between gap-4">
            <span className="font-label-caps text-label-caps text-inverse-on-surface/40">© 2026 Derajat Salim Wibowo. All Rights Reserved.</span>
            <span className="font-label-caps text-label-caps text-inverse-on-surface/40">Built with Precision</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
