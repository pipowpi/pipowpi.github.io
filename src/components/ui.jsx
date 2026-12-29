import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { Chip, ICON_NAMES, Icon, RootContext, StatusPill, enDash, tone, useHref } from './ui-core.jsx';

export { Chip, ICON_NAMES, Icon, RootContext, StatusPill, enDash, tone, useHref };

// tailwind-merge must know the custom type scale (text-caption ... text-display) is a font size,
// or it would treat it as a color and drop text-lead or text-ink next to it.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['caption', 'small', 'body', 'large', 'title', 'h4', 'h3', 'h2', 'h1', 'display'] } },
});
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// A line icon inside a small square frame, drawn like a symbol on a schematic.
const MARK_SIZES = { sm: 'size-8 [&_svg]:size-[18px]', md: 'size-10 [&_svg]:size-[22px]', lg: 'size-12 [&_svg]:size-[26px]' };
// The site's brand mark: π (from "pipowpi"), drawn as a path in a 24 x 24 box so it looks the same
// everywhere and needs no font glyph.
export const PI_PATH = 'M4.6 8.4C5.9 7.2 7.3 6.8 9 6.8H19.6M9.7 7.1C9.7 11.2 9.1 15.6 7.4 18.7M15.3 7.1V16.3C15.3 18 16.1 18.8 17.3 18.8C18.1 18.8 18.7 18.4 19.2 17.7';
export function PiMark({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={PI_PATH} />
    </svg>
  );
}

export function Mark({ name, size = 'md', className = '' }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-md border border-rule-strong bg-sheet text-accent', MARK_SIZES[size], className)}>
      <Icon name={name} />
    </span>
  );
}

// A sheet is the one card surface: for things that are objects (case studies, projects, posts).
export function Sheet({ as: Tag = 'div', interactive = false, className = '', children, ...rest }) {
  return (
    <Tag className={cn('relative rounded-md border border-rule bg-sheet',
      interactive && 'block text-ink transition-[border-color,transform] duration-(--duration-fast) ease-[var(--ease-out)] hover:border-accent focus-visible:border-accent active:translate-y-px', className)} {...rest}>
      {children}
    </Tag>
  );
}

export function Tag({ children, className = '' }) {
  return <Chip translate="no" className={className}>{children}</Chip>;
}

// A number with its label: a plain column with a thin rule on its left, and a small dot in its color
// (About numbers). No box, no wash: the numeral carries it.
export function Stat({ value, label, tone: t, size = 'metric' }) {
  return (
    <div style={tone(t)} className="flex flex-col border-l border-rule pl-4">
      <dd className={cn('order-1 text-ink', size === 'stat' ? 't-stat' : 't-metric')}>{value}</dd>
      <dt className="order-2 mt-1.5 inline-flex items-center gap-1.5 text-caption leading-snug text-lead">
        <span aria-hidden="true" className="inline-block size-1.5 shrink-0 rounded-full bg-accent" />{label}
      </dt>
    </div>
  );
}

// Details that are always open on tablets and desktops, and folded behind a button on phones.
// The button is wired up in entry-client.jsx; without JavaScript everything stays open.
export function Collapsible({ label = 'details', className = '', children }) {
  return (
    <div className={cn('clps', className)}>
      <button type="button" data-clps data-label={label} aria-expanded="false"
        className="clps-btn t-label inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-accent md:hidden">
        <span aria-hidden="true" className="clps-sign">+</span><span className="clps-text">{`Show ${label}`}</span>
      </button>
      <div className="clps-body">{children}</div>
    </div>
  );
}

// An island: a part of the page that becomes interactive in the browser. The server renders the
// component as usual; entry-client.jsx loads its code only on pages that have one, and hydrates just
// this element. Props must be plain data (they travel as JSON in data-props).
export function Island({ name, component: C, props = {} }) {
  return <div data-island={name} data-props={JSON.stringify(props)} className="contents"><C {...props} /></div>;
}

export function TextLink({ href, className = '', children, ...rest }) {
  return (
    <a href={href} className={cn('font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] decoration-1 underline-offset-4 hover:decoration-accent', className)} {...rest}>
      {children}
    </a>
  );
}

export function Button({ href, primary = false, className = '', children, ...rest }) {
  return (
    <a href={href} className={cn('inline-flex min-h-11 items-center gap-2 rounded-md border px-5 py-2.5 text-body font-medium transition-colors duration-150',
      'active:translate-y-px',
      primary
        ? 'border-accent bg-accent text-on-accent hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--ink))]'
        : 'border-rule-strong bg-sheet text-ink hover:border-accent hover:text-accent', className)} {...rest}>
      {children}
    </a>
  );
}

export function Wrap({ className = '', children }) {
  return <div className={cn('mx-auto max-w-[1120px] px-5 md:px-8', className)}>{children}</div>;
}

// A document section: its name sits in the left margin on wide screens and above the content on phones.
// `wide` puts the name above the content at every size, for content that needs the full width.
export function Section({ id, label, note, aside, wide = false, tight = false, className = '', children }) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={titleId} className={cn('grid grid-cols-1 gap-x-10 gap-y-5 border-t border-rule', tight ? 'py-6 md:py-8' : 'py-10 md:py-14', !wide && 'lg:grid-cols-[180px_minmax(0,1fr)]', className)}>
      <div className={cn(aside && 'flex flex-wrap items-center justify-between gap-4')}>
        <div>
          <h2 id={titleId} className="font-display text-h4 font-semibold leading-tight tracking-[-0.02em] text-ink">{label}</h2>
          {note && <p className="mt-1.5 text-caption leading-snug text-lead">{note}</p>}
        </div>
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

// Shared editorial masthead across top-level pages: mono index eyebrow above H1, Baumans H1 with Script accent,
// and consistent top/bottom spacing so every page shares the same frame while varying its content centerpiece.
// titleAs lets a page with two layouts (phone and desktop) keep exactly one <h1> in the document.
export function PageHead({ eyebrow, title, children, aside, art, titleAs = 'h1' }) {
  const T = titleAs;
  const headingProps = titleAs === 'h1' ? {} : { role: 'heading', 'aria-level': 1 };
  return (
    <header className={cn('grid grid-cols-1 gap-6 pt-8 pb-7 md:pt-10 md:pb-8', art ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:items-center lg:gap-12' : 'lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end')}>
      <div>
        {eyebrow && <p className="t-kicker text-lead">{eyebrow}</p>}
        <T {...headingProps} className={cn('font-display text-h2 font-semibold leading-[1.1] tracking-[-0.028em] text-ink md:text-h1', eyebrow && 'mt-2')}>{title}</T>
        {children && <div className="mt-2.5 max-w-[64ch] text-body leading-relaxed text-lead">{children}</div>}
        {art && aside && <div className="mt-4">{aside}</div>}
      </div>
      {art ? <div className="order-first lg:order-none">{art}</div> : aside}
    </header>
  );
}

// Key facts as a ruled definition table, like the header block of a spec sheet.
export function Glance({ items, className = '' }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-x-4 sm:gap-x-6 lg:grid-cols-4', className)}>
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0 border-t border-rule py-2.5 sm:py-3">
          <dt className="t-label font-normal text-lead">{k}</dt>
          <dd className="mt-0.5 text-small font-medium leading-snug tabular-nums lining-nums text-ink sm:text-body">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// Pause or play every animation on the site. Plain markup: the click handler lives in
// entry-client.jsx, and the saved choice is applied before first paint by the boot script.
export function MotionToggle({ className = '' }) {
  return (
    <button type="button" data-motion-toggle aria-pressed="false"
      className={cn('t-label inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-rule-strong px-3 text-ink transition-colors duration-(--duration-fast) hover:border-accent hover:text-accent', className)}>
      <span className="motion-on inline-flex"><Icon name="pause" className="size-4" /></span>
      <span className="motion-off inline-flex"><Icon name="play" className="size-4" /></span>
      <span className="motion-label">Pause animations</span>
    </button>
  );
}

// Light and dark switch. Plain markup; the handler lives in entry-client.jsx.
export function ThemeToggle() {
  return (
    <button type="button" data-theme-toggle aria-label="Switch to light mode" title="Switch to light mode"
      className="inline-flex size-10 cursor-pointer items-center justify-center rounded-md border border-rule-strong text-ink transition-colors duration-(--duration-fast) hover:border-accent hover:text-accent active:translate-y-px">
      <span className="hidden dark:block"><Icon name="sun" className="size-[18px]" /></span>
      <span className="hidden light:block"><Icon name="moon" className="size-[18px]" /></span>
    </button>
  );
}
