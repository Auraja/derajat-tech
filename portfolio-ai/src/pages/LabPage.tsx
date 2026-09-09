import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet, toArray } from '../api';
import { fallbackDemos } from '../content';
import type { Demo } from '../types';
import { BackLink, EmptyBlock, Icon, LoadingBlock, PublicLayout } from '../components/Site';
import { Seo } from '../seo';

export function LabPage() {
  const [demos, setDemos] = useState<Demo[] | null>(null);
  const [fallback, setFallback] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setDemos(null);
    setFallback(false);
    apiGet<unknown>('/demos')
      .then((payload) => { if (active) setDemos(toArray<Demo>(payload)); })
      .catch(() => { if (active) { setDemos(fallbackDemos); setFallback(true); } });
    return () => { active = false; };
  }, [attempt]);

  return (
    <PublicLayout>
      <Seo title="AI Lab" description="Interactive AI demonstrations and applied machine learning experiments by Derajat Salim Wibowo." />
      <section className="lab-hero">
        <div className="section-container">
          <BackLink />
          <span className="eyebrow">AI Lab</span>
          <h1>Explore applied AI systems</h1>
          <p>Interactive demonstrations designed to make model inputs, outputs, confidence, and limitations visible.</p>
          <div className="demo-safety"><strong>DEMONSTRATION ENVIRONMENT</strong><span>Outputs are for technical exploration and must not be treated as professional advice.</span></div>
        </div>
      </section>
      <section className="light-section">
        <div className="section-container">
          <div className="lab-heading">
            <div><span className="eyebrow">Available experiments</span><h2>AI demonstrations</h2></div>
            {fallback && <p className="fallback-inline">Showing the curated demo catalog. <button type="button" onClick={() => setAttempt((value) => value + 1)}>Retry</button></p>}
          </div>
          {!demos ? <LoadingBlock label="Loading AI demos…" /> : demos.length ? (
            <div className="demo-grid">
              {demos.map((demo) => {
                const title = demo.title || demo.name || 'AI Demo';
                return (
                  <article key={String(demo.id ?? demo.slug)}>
                    <div className="demo-card-icon"><Icon name="brain" /></div>
                    <div className="demo-card-top"><span className="eyebrow">{demo.status || 'Interactive demo'}</span>{(demo.demo_mode || demo.is_mock) && <span className="mode-chip">DEMO MODE</span>}</div>
                    <h3>{title}</h3>
                    <p>{demo.description || 'Details for this AI demonstration will be published soon.'}</p>
                    <Link className="card-link" to={`/lab/${demo.slug}`}>Open demo <Icon name="arrow" /></Link>
                  </article>
                );
              })}
            </div>
          ) : <EmptyBlock label="No AI demos are currently published." />}
        </div>
      </section>
    </PublicLayout>
  );
}
