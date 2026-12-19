import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { stops } from '../constants/journey';
import { profile } from '../constants/profile';
import { SECTIONS } from '../components/sections/Sections';

const pad = (n) => String(n).padStart(2, '0');

/**
 * The conventional portfolio: every section on one page, no 3D. Used as the
 * list view, as the fallback when WebGL is unavailable, and by old links.
 */
const Portfolio = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-20 border-b border-charcoal/10 bg-ivory/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10">
          <a href="#about" className="flex items-center gap-2.5 font-display text-[15px] font-medium tracking-[-0.01em] text-charcoal">
            <img src="/favicon.svg" alt="" width="24" height="24" className="h-6 w-6" />
            {profile.name}
          </a>
          <nav className="hidden items-center gap-5 text-[13px] text-charcoal-700 lg:flex" aria-label="Sections">
            {stops.slice(1).map((s) => (
              <a key={s.id} href={`#${s.id}`} className="hover:text-charcoal">
                {s.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link to="/" className="btn-line px-3 py-2 text-[13px]">
              3D tour
            </Link>
            {profile.resume && (
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn-solid px-3 py-2 text-[13px]">
                Resume
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 sm:px-10">
        {stops.map((s) => {
          const Section = SECTIONS[s.id];
          return (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`h-${s.id}`}
              className="grid scroll-mt-20 grid-cols-1 gap-6 border-t border-charcoal/10 py-14 first:border-t-0 md:grid-cols-[220px_1fr] md:gap-12 md:py-20"
            >
              <div>
                <p className="meta">
                  {pad(s.index + 1)} · {s.district}
                </p>
                <h2 id={`h-${s.id}`} className={s.index === 0 ? 'sr-only' : 'h-section mt-3'}>
                  {s.label}
                </h2>
              </div>
              <div className="max-w-2xl">
                <Section expandAll />
              </div>
            </section>
          );
        })}
      </main>

      <footer className="mx-auto max-w-6xl border-t border-charcoal/10 px-6 py-8 text-[13px] text-charcoal-600 sm:px-10">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </div>
  );
};

export default Portfolio;
