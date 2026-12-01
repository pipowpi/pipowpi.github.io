import { PI_PATH, useHref } from '../ui.jsx';

// Home page hero art: a chip with π on it (the site's brand, from "pipowpi"), wired out to four
// edge connectors labelled with the site's section paths, each in its section color: Work lime (top),
// Projects pink (left), Writing teal (bottom), About coral (right). Small details for the curious:
// light pulses travel in along the traces, a status LED blinks, a pin-1 dot, silkscreen text, and the
// digits of pi scroll under the symbol. Hovering the chip "powers it up" (brighter traces, faster
// pulses), the section labels link to their pages, and clicking the LED overclocks it. Plain SVG and CSS (styles.css, .chip-*): no JavaScript, and every animation stops off
// screen, with the pause button, and under reduced motion.

const W = 520;
const H = 440;
const C = { x: 190, y: 150, s: 140 }; // the chip body
const N = 6; // pins per side
const PAD = { left: 60, right: 460, top: 52, bottom: 388 }; // where each side's traces end
const SIDES = [
  { side: 'top', tone: 'lime', label: '/work' },
  { side: 'left', tone: 'pink', label: '/projects' },
  { side: 'bottom', tone: 'teal', label: '/writing' },
  { side: 'right', tone: 'coral', label: '/about' },
];
const DIGITS = '3.14159 26535 89793 23846 26433 83279 50288 41971 69399 37510 ';

// Each trace leaves a pin straight, bends 45 degrees outward (more for the outer pins), then runs to
// its side's edge connector. Points go from the pin outward.
function trace(side, i) {
  const off = i - (N - 1) / 2;
  const p = 18 + i * 20.8;
  const lead = 14 + (2.5 - Math.abs(off)) * 6;
  const d = off * 30;
  if (side === 'left' || side === 'right') {
    const sgn = side === 'left' ? -1 : 1;
    const x0 = side === 'left' ? C.x : C.x + C.s;
    const y = C.y + p;
    const x1 = x0 + sgn * lead;
    return [[x0, y], [x1, y], [x1 + sgn * Math.abs(d), y + d], [PAD[side], y + d]];
  }
  const sgn = side === 'top' ? -1 : 1;
  const y0 = side === 'top' ? C.y : C.y + C.s;
  const x = C.x + p;
  const y1 = y0 + sgn * lead;
  return [[x, y0], [x, y1], [x + d, y1 + sgn * Math.abs(d)], [x + d, PAD[side]]];
}
const toPath = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;

const TRACES = SIDES.flatMap(({ side, tone }) => Array.from({ length: N }, (_, i) => ({ side, tone, i, pts: trace(side, i) })));

// Each label links to its section: a mouse shortcut (keyboard and screen reader users have the
// main navigation), so it stays out of the tab order like the rest of this drawing.
function Label({ side, tone, label }) {
  const href = useHref();
  const mid = C.x + C.s / 2;
  const pos = {
    top: { x: mid, y: 30, r: 0 },
    bottom: { x: mid, y: 420, r: 0 },
    left: { x: 30, y: C.y + C.s / 2, r: -90 },
    right: { x: 490, y: C.y + C.s / 2, r: 90 },
  }[side];
  return (
    <a href={href(`${label.slice(1)}/`)} tabIndex={-1} className="chip-link">
      <g transform={pos.r ? `rotate(${pos.r} ${pos.x} ${pos.y})` : undefined}>
        <rect x={pos.x - 50} y={pos.y - 14} width="100" height="28" rx="6" className="chip-hit" />
        <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle" className="chip-label" style={{ fill: `var(--${tone})` }}>{label}</text>
      </g>
    </a>
  );
}

export function HeroChip({ className = '' }) {
  const inner = { x: C.x + 16, y: C.y + 16, s: C.s - 32 };
  return (
    <div className={`hero-chip ${className}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible">
        <defs>
          <clipPath id="chip-ticker-clip"><rect x={inner.x + 6} y={inner.y + 70} width={inner.s - 12} height="20" /></clipPath>
        </defs>
        {SIDES.map((s) => <Label key={s.side} {...s} />)}
        {TRACES.map(({ side, tone, i, pts }) => {
          const [ex, ey] = pts[pts.length - 1];
          return (
            <g key={`${side}${i}`} style={{ '--c': `var(--${tone})` }}>
              <path d={toPath(pts)} className="chip-trace" />
              <rect x={ex - 4.5} y={ey - 4.5} width="9" height="9" rx="2" className="chip-pad" />
            </g>
          );
        })}
        {/* Light pulses travel inward, from the connectors to the chip. */}
        {TRACES.filter(({ side, i }) => i === 1 || i === 4 || (i === 2 && (side === 'top' || side === 'bottom'))).map(({ side, tone, i, pts }, k) => (
          <path key={`c${side}${i}`} d={toPath([...pts].reverse())} className="chip-comet"
            style={{ '--c': `var(--${tone})`, animationDelay: `-${((k * 0.73) % 3.2).toFixed(2)}s` }} />
        ))}
        {/* Pins */}
        {Array.from({ length: N }, (_, i) => {
          const p = C.y + 18 + i * 20.8;
          const q = C.x + 18 + i * 20.8;
          return <path key={i} d={`M${C.x} ${p} h-8 M${C.x + C.s} ${p} h8 M${q} ${C.y} v-8 M${q} ${C.y + C.s} v8`} className="chip-pin" />;
        })}
        {/* Body, pin-1 dot, LED and silkscreen */}
        <rect x={C.x} y={C.y} width={C.s} height={C.s} rx="18" className="chip-body" />
        <circle cx={C.x + 9} cy={C.y + 9} r="2.6" className="chip-dot" />
        <circle cx={C.x + C.s - 9} cy={C.y + 9} r="3" className="chip-led" />
        {/* Easter egg: clicking the LED overclocks the chip for a few seconds (entry-client.jsx). */}
        <circle cx={C.x + C.s - 9} cy={C.y + 9} r="12" className="chip-led-hit" data-overclock="">
          <title>Debug port</title>
        </circle>
        <text x={C.x + C.s / 2} y={C.y + 10.5} textAnchor="middle" dominantBaseline="middle" className="chip-silk">REV 26</text>
        <text x={C.x + C.s / 2} y={C.y + C.s - 8} textAnchor="middle" dominantBaseline="middle" className="chip-silk">PIPOWPI</text>
        {/* Die: π, with the digits of pi scrolling under it */}
        <rect x={inner.x} y={inner.y} width={inner.s} height={inner.s} rx="10" className="chip-die" />
        <g transform={`translate(${inner.x + inner.s / 2 - 27} ${inner.y + 12}) scale(2.25)`}>
          <path d={PI_PATH} className="chip-pi" />
        </g>
        <g clipPath="url(#chip-ticker-clip)">
          <g className="chip-ticker">
            {[0, 1].map((k) => (
              <text key={k} x={inner.x + 6 + k * 420} y={inner.y + 84} textLength="420" lengthAdjust="spacing" className="chip-digits">{DIGITS}</text>
            ))}
          </g>
        </g>
      </svg>
      <p className="chip-note">You found the debug port. Overclocking…</p>
    </div>
  );
}
