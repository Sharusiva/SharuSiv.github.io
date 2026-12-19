import { stops } from '../../constants/journey';

/**
 * Transit-map style route. The line fills to the car's position through the
 * `--progress` CSS variable, which the 3D scene updates every frame without
 * re-rendering React.
 */
const RouteMap = ({ current, parked, onSelect, progressRef, compact }) => {
  if (compact) {
    return (
      <nav aria-label="Stops" className="pointer-events-auto">
        <div ref={progressRef} className="relative mx-auto flex max-w-sm items-center justify-between px-1" style={{ '--progress': 0 }}>
          <span className="absolute left-2 right-2 top-1/2 h-[2px] -translate-y-1/2 bg-charcoal/15" aria-hidden="true" />
          <span
            className="absolute left-2 top-1/2 h-[2px] -translate-y-1/2 bg-terracotta"
            style={{ width: 'calc((100% - 1rem) * var(--progress))' }}
            aria-hidden="true"
          />
          {stops.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s.index)}
              aria-label={`${s.label}, ${s.district}`}
              aria-current={current === s.index ? 'step' : undefined}
              className="relative z-10 flex h-7 w-7 items-center justify-center"
            >
              <span
                className={`block h-2.5 w-2.5 border-2 transition ${
                  current === s.index ? 'border-terracotta bg-terracotta' : 'border-charcoal/50 bg-ivory'
                }`}
              />
            </button>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label="Stops" className="pointer-events-auto">
      <ol ref={progressRef} className="relative" style={{ '--progress': 0 }}>
        {/* The line between the first and last stop */}
        <span className="absolute left-[7px] top-[9px] bottom-[9px] w-[2px] bg-charcoal/15" aria-hidden="true" />
        <span
          className="absolute left-[7px] top-[9px] w-[2px] bg-terracotta"
          style={{ height: 'calc((100% - 18px) * var(--progress))' }}
          aria-hidden="true"
        />
        {stops.map((s) => {
          const active = current === s.index;
          return (
            <li key={s.id} className="relative">
              <button
                type="button"
                onClick={() => onSelect(s.index)}
                aria-current={active ? 'step' : undefined}
                className="group flex w-full items-start gap-3 py-[9px] text-left"
              >
                <span
                  className={`relative z-10 mt-[3px] block h-[12px] w-[12px] shrink-0 translate-x-[2px] border-2 transition ${
                    active ? 'border-terracotta bg-terracotta' : 'border-charcoal/45 bg-ivory group-hover:border-charcoal'
                  }`}
                  aria-hidden="true"
                />
                <span className="leading-tight">
                  <span
                    className={`block text-[13px] transition ${
                      active ? 'font-medium text-charcoal' : 'text-charcoal-700 group-hover:text-charcoal'
                    }`}
                  >
                    {s.label}
                  </span>
                  {active && (
                    <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-label text-terracotta-deep">
                      {s.district}
                    </span>
                  )}
                </span>
                {parked === s.index && <span className="sr-only">(you are here)</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default RouteMap;
