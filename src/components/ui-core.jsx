import { createContext, useContext } from 'react';
import { clsx } from 'clsx';

// Lightweight client-safe UI primitives (no tailwind-merge): shared by hydrated islands and ui.jsx.
export const RootContext = createContext('');
export function useHref() {
  const root = useContext(RootContext);
  return (href = '') => (root + href) || './';
}

export function tone(t) {
  if (!t || t === 'accent') return undefined;
  const c = `var(--${t})`;
  return { '--accent': c, '--wash': `color-mix(in srgb, ${c} var(--tint-mix), var(--sheet))` };
}

export function enDash(s) {
  return String(s);
}

const ICON_PATHS = {
  gpu: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="9" cy="12" r="3" /><path d="M15 10h4M15 14h4M6 18v2M10 18v2M14 18v2" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  gauge: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="M12 18l4-6" /><circle cx="12" cy="18" r="1.2" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  convert: <path d="M4 8h14l-3-3M20 16H6l3 3" />,
  cpu: <><rect x="6" y="6" width="12" height="12" rx="1.5" /><rect x="9.5" y="9.5" width="5" height="5" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  face: <><path d="M12 3c-4 0-7 3-7 7.5 0 3 1.3 5.6 3.5 7.2V21h7v-3.3c2.2-1.6 3.5-4.2 3.5-7.2C19 6 16 3 12 3z" /><path d="M9.5 10.5h.01M14.5 10.5h.01" /><path d="M9.5 14.5c1.4 1 3.6 1 5 0" /></>,
  eye: <><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.6" /></>,
  branch: <><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="7" r="2" /><path d="M6 7v10" /><path d="M18 9c0 4-4 5-10 8" /></>,
  server: <><rect x="3" y="4" width="18" height="7" rx="1.5" /><rect x="3" y="13" width="18" height="7" rx="1.5" /><path d="M7 7.5h.01M7 16.5h.01" /></>,
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  book: <><path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z" /><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z" /></>,
  wrench: <path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-3-1-1-3z" />,
  sparkle: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" /></>,
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><path d="M12 12h.01" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  pen: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  external: <path d="M7 17L17 7M9 7h8v8" />,
  pause: <><path d="M9 5v14M15 5v14" /></>,
  play: <><path d="M8 5.5v13l10.5-6.5z" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  chat: <path d="M5 6h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-9l-4 3v-3H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
};

export const ICON_NAMES = Object.keys(ICON_PATHS);

export function Icon({ name, className = 'size-5', strokeWidth = 1.8 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICON_PATHS[name]}
    </svg>
  );
}

const CHIP = {
  tag: 'border-rule font-normal text-lead',
  accent: 'border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-wash text-accent',
  outline: 'border-[color-mix(in_srgb,var(--accent)_45%,transparent)] text-accent',
  ink: 'border-ink text-ink',
  dashed: 'rounded-md border-dashed border-accent text-accent',
};

export function Chip({ variant = 'tag', icon, className = '', children, ...rest }) {
  return (
    <span className={clsx('t-chip inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5', CHIP[variant], className)} {...rest}>
      {icon && <Icon name={icon} className="size-3.5" />}
      {children}
    </span>
  );
}

const STATUS = {
  passed: { label: 'Passed', dot: 'bg-pass', text: 'text-pass' },
  running: { label: 'In progress', dot: 'bg-run animate-[blink_1.4s_ease-in-out_infinite]', text: 'text-run' },
  planned: { label: 'Planned', dot: 'border-[1.5px] border-dashed border-queue', text: 'text-lead' },
};

export function StatusPill({ status, children }) {
  const s = STATUS[status];
  return (
    <span className={clsx('t-chip inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-rule px-2.5 py-0.5 font-medium', s.text)}>
      <span aria-hidden="true" className={clsx('inline-block size-2 rounded-full', s.dot)} />
      {children || s.label}
    </span>
  );
}
