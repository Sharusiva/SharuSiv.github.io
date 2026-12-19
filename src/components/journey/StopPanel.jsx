import { forwardRef } from 'react';

import { stops, STOP_COUNT } from '../../constants/journey';
import { SECTIONS } from '../sections/Sections';

const pad = (n) => String(n).padStart(2, '0');

/**
 * The content panel shown while the car is parked at a stop.
 * Three groups, top to bottom: where you are, the section, where to go next.
 */
const StopPanel = forwardRef(function StopPanel({ stop, compact, onGo }, ref) {
  const Section = SECTIONS[stop.id];
  const isFirst = stop.index === 0;
  const prev = stops[stop.index - 1];
  const next = stops[stop.index + 1];
  const pad8 = compact ? 'px-5 py-3' : 'px-8 py-4';

  return (
    <section
      aria-labelledby={`stop-${stop.id}`}
      className={`pointer-events-auto flex flex-col border border-charcoal/10 bg-ivory shadow-panel ${
        compact ? 'max-h-[56svh]' : 'max-h-[calc(100svh-128px)]'
      }`}
    >
      {/* Where you are */}
      <header className={`flex items-center gap-3 border-b border-charcoal/10 ${pad8}`}>
        <span className="font-mono text-[11px] text-terracotta-deep">{pad(stop.index + 1)}</span>
        <span className="h-3 w-px bg-charcoal/15" aria-hidden="true" />
        <span className="meta">{stop.district}</span>
        <span className="ml-auto font-mono text-[11px] text-charcoal-500">
          {pad(stop.index + 1)} of {pad(STOP_COUNT)}
        </span>
      </header>

      {/* The section */}
      <div ref={ref} className={`panel-scroll min-h-0 flex-1 overflow-y-auto ${compact ? 'px-5 py-6' : 'px-8 py-8'}`}>
        {isFirst ? (
          <>
            <h2 id={`stop-${stop.id}`} className="sr-only">
              About
            </h2>
            <Section />
          </>
        ) : (
          <>
            <h2 id={`stop-${stop.id}`} className="h-section mb-8">
              {stop.label}
            </h2>
            <Section />
          </>
        )}
      </div>

      {/* Where to go next */}
      <nav aria-label="Previous and next stop" className="grid grid-cols-2 border-t border-charcoal/10 text-[13px]">
        {prev ? (
          <button type="button" onClick={() => onGo(prev.index)} className={`group text-left hover:bg-ivory-deep ${pad8}`}>
            <span className="meta block">Previous</span>
            <span className="mt-0.5 block text-charcoal-700 group-hover:text-charcoal">← {prev.label}</span>
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => onGo(next ? next.index : 0)}
          className={`group border-l border-charcoal/10 text-right hover:bg-ivory-deep ${pad8}`}
        >
          <span className="meta block">{next ? 'Next stop' : 'End of the route'}</span>
          <span className="mt-0.5 block font-medium text-charcoal group-hover:text-terracotta-deep">
            {next ? `${next.label} →` : 'Back to the start ↑'}
          </span>
        </button>
      </nav>
    </section>
  );
});

export default StopPanel;
