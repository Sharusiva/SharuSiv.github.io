import { roadUAt } from '../city/layout';

// The seven stops of the drive. `road` is the [x, z] point on the road where
// the car parks; `cam` and `look` are offsets from that point (world axes)
// for the stop's camera framing. Headings stay plain: the landmark does the
// scene-setting.
export const stops = [
  {
    id: 'about',
    label: 'About',
    district: 'Harbourfront',
    road: [-30, 28],
    cam: [9, 4.2, 15],
    look: [2, 4.4, -14],
  },
  {
    id: 'education',
    label: 'Education',
    district: 'University district',
    road: [16, 10],
    cam: [9, 4.6, 11],
    look: [-3, 2.6, -9],
  },
  {
    id: 'experience',
    label: 'Experience',
    district: "Queen's Park",
    road: [-16, 10],
    cam: [1.5, 3.4, 13],
    look: [0, 3.2, -10],
  },
  {
    id: 'projects',
    label: 'Projects',
    district: 'Innovation district',
    road: [-4, -8],
    cam: [-20, 15.2, 13],
    look: [1, 2.2, -6],
  },
  {
    id: 'skills',
    label: 'Skills',
    district: 'Financial district',
    road: [18, -8],
    cam: [-16, 16.3, 16],
    look: [12, 3.3, -10],
  },
  {
    id: 'leadership',
    label: 'Leadership',
    district: 'Nathan Phillips Square',
    road: [13, -26],
    cam: [2, 5, 12],
    look: [0, 4, -12],
  },
  {
    id: 'contact',
    label: 'Contact',
    district: 'CN Tower overlook',
    road: [-29.5, -36],
    cam: [27.5, 18, 22],
    look: [-10.5, 15, -8],
  },
].map((s, i) => ({ ...s, index: i, u: roadUAt(s.road[0], s.road[1]) }));

export const STOP_COUNT = stops.length;

// Scroll position (0..1) of each stop: evenly spaced.
export const stopS = stops.map((_, i) => i / (STOP_COUNT - 1));

// Fraction of each segment, at both ends, where the car stays parked at the
// stop while the visitor scrolls. This is what makes it slow into stops.
export const DWELL = 0.16;

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Map scroll position to a position along the road.
export function scrollToRoad(s) {
  const n = STOP_COUNT - 1;
  const k = Math.min(Math.max(s, 0), 1) * n;
  const i = Math.min(Math.floor(k), n - 1);
  const t = k - i;
  const m = Math.min(Math.max((t - DWELL) / (1 - 2 * DWELL), 0), 1);
  return stops[i].u + (stops[i + 1].u - stops[i].u) * easeInOut(m);
}

export const nearestStop = (s) => Math.round(Math.min(Math.max(s, 0), 1) * (STOP_COUNT - 1));

// Inverse of the stop spacing: a road position as overall progress (0..1),
// linear between stops. Drives lighting, the route line and camera blending.
export function roadToProgress(u) {
  const n = STOP_COUNT - 1;
  if (u <= stops[0].u) return 0;
  for (let i = 0; i < n; i++) {
    const a = stops[i].u;
    const b = stops[i + 1].u;
    if (u <= b) return (i + (u - a) / (b - a)) / n;
  }
  return 1;
}
