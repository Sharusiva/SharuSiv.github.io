import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, Navigate } from 'react-router-dom';
import * as THREE from 'three';

import CityScene from '../city/CityScene';
import RouteMap from '../components/journey/RouteMap';
import StopPanel from '../components/journey/StopPanel';
import { stops, stopS, STOP_COUNT, nearestStop } from '../constants/journey';
import { profile } from '../constants/profile';
import { hasWebGL, useCompact, useReducedMotion } from '../hooks/useMedia';

// Scroll distance per segment between stops, in viewport heights.
const SEGMENT_VH = 110;
const STORE_KEY = 'journey-s';

const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

function initialScroll() {
  const hash = window.location.hash.slice(1);
  const byHash = stops.findIndex((s) => s.id === hash);
  if (byHash >= 0) return stopS[byHash];
  const saved = Number(sessionStorage.getItem(STORE_KEY));
  return Number.isFinite(saved) ? Math.min(Math.max(saved, 0), 1) : 0;
}

const Home = () => {
  const [webgl] = useState(hasWebGL);
  const reduced = useReducedMotion();
  const compact = useCompact();
  const [parked, setParked] = useState(-1);
  const [current, setCurrent] = useState(0);
  const [ready, setReady] = useState(false);
  const [dpr, setDpr] = useState(1.75);
  const progressRef = useRef(null);
  const panelRef = useRef(null);
  const [start] = useState(initialScroll);
  const [heading, setHeading] = useState(() => nearestStop(start));

  const journey = useRef({ target: start, car: start, vel: 0, reduced, compact, progressEl: null });
  journey.current.reduced = reduced;
  journey.current.compact = compact;

  // Native scrolling drives the car: no scroll hijacking.
  useLayoutEffect(() => {
    if (!webgl) return undefined;
    window.scrollTo(0, start * maxScroll());
    const onScroll = () => {
      journey.current.target = Math.min(Math.max(window.scrollY / maxScroll(), 0), 1);
      setHeading(nearestStop(journey.current.target));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      sessionStorage.setItem(STORE_KEY, String(journey.current.target));
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [webgl, start]);

  useEffect(() => {
    journey.current.progressEl = progressRef.current;
  });

  const goTo = useCallback(
    (i) => {
      const index = Math.min(Math.max(i, 0), STOP_COUNT - 1);
      window.scrollTo({ top: stopS[index] * maxScroll(), behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced]
  );

  // Left/right arrows step between stops; up/down and page keys scroll natively.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const here = nearestStop(journey.current.target);
      goTo(here + (e.key === 'ArrowRight' ? 1 : -1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  const onStopChange = useCallback((p, nearest) => {
    setParked(p);
    setCurrent(nearest);
  }, []);

  // Keep the address bar pointing at the current stop, for sharing.
  useEffect(() => {
    if (parked < 0) return;
    const hash = parked === 0 ? '' : `#${stops[parked].id}`;
    if (window.location.hash !== hash) window.history.replaceState(null, '', `/${hash}`);
    sessionStorage.setItem(STORE_KEY, String(stopS[parked]));
  }, [parked]);

  // A new panel starts at its top.
  useEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [parked]);

  if (!webgl) return <Navigate to="/portfolio" replace />;

  const stop = parked >= 0 ? stops[parked] : null;
  const motionProps = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: compact ? 24 : 0, x: compact ? 0 : -16 },
        animate: { opacity: 1, y: 0, x: 0 },
        exit: { opacity: 0, y: compact ? 12 : 0, x: compact ? 0 : -8 },
      };

  return (
    <div style={{ height: `${(STOP_COUNT - 1) * SEGMENT_VH + 100}vh` }} className="relative bg-ivory">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <Canvas
          shadows
          dpr={[1, dpr]}
          camera={{ fov: compact ? 52 : 36, near: 0.5, far: 800, position: [0, 20, 60] }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
          onCreated={() => setReady(true)}
          style={{ touchAction: 'pan-y' }}
          aria-hidden="true"
        >
          <PerformanceMonitor onDecline={() => setDpr(1)} />
          <Suspense fallback={null}>
            <CityScene journey={journey} onStopChange={onStopChange} quality={compact ? 'low' : 'high'} />
          </Suspense>
        </Canvas>

        {/* Loading veil */}
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-ivory transition-opacity duration-700 ${
            ready ? 'opacity-0' : 'opacity-100'
          }`}
          aria-hidden={ready}
        >
          <p className="meta">Loading the city</p>
        </div>
      </div>

      {/* Fixed interface */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <header className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-6">
          <button
            type="button"
            onClick={() => goTo(0)}
            className="pointer-events-auto flex items-center gap-3 border border-charcoal/10 bg-ivory py-2.5 pl-2.5 pr-4 text-left shadow-panel"
            aria-label="Back to the start"
          >
            <img src="/favicon.svg" alt="" width="32" height="32" className="h-8 w-8" />
            <span>
            <span className="block font-display text-[15px] font-medium tracking-[-0.01em] text-charcoal">
              {profile.name}
            </span>
            <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-label text-charcoal-600">
              <span className="text-terracotta-deep">{String(current + 1).padStart(2, '0')}</span>
              <span className="mx-1.5 text-charcoal-500">/</span>
              {stops[current].label}
            </span>
            </span>
          </button>
          <nav className="pointer-events-auto flex items-center gap-2" aria-label="Site">
            <Link to="/portfolio" className="btn-line bg-ivory px-3.5 py-2.5 text-[13px] shadow-panel">
              List view
            </Link>
            {profile.resume && (
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn-solid px-3.5 py-2 text-[13px]">
                Resume
              </a>
            )}
          </nav>
        </header>

        {compact ? (
          <div className="absolute inset-x-0 top-[96px] px-6">
            <RouteMap compact current={current} parked={parked} onSelect={goTo} progressRef={progressRef} />
          </div>
        ) : (
          <div className="absolute right-8 top-1/2 w-[188px] -translate-y-1/2 border border-charcoal/10 bg-ivory px-4 py-4 shadow-panel">
            <p className="meta mb-3 border-b border-charcoal/10 pb-3">The route</p>
            <RouteMap current={current} parked={parked} onSelect={goTo} progressRef={progressRef} />
          </div>
        )}

        <div
          className={
            compact
              ? 'absolute inset-x-0 bottom-0'
              : 'absolute left-8 top-[104px] w-[480px]'
          }
        >
          <AnimatePresence mode="wait">
            {stop && (
              <motion.div key={stop.id} {...motionProps} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}>
                <StopPanel
                  ref={panelRef}
                  stop={stop}
                  compact={compact}
                  onGo={goTo}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* While driving: say where the car is headed. */}
        <AnimatePresence>
          {!stop && (
            <motion.p
              key="transit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`absolute left-1/2 -translate-x-1/2 border border-charcoal/10 bg-ivory px-4 py-2.5 font-mono text-[11px] uppercase tracking-label text-charcoal-700 shadow-panel ${
                compact ? 'bottom-6' : 'bottom-8'
              }`}
              role="status"
            >
              Arriving at <span className="text-charcoal">{stops[heading].district}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Home;
