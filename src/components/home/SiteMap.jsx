import { SECTION_TONE } from '../../data/site.js';
import { RESUME } from '../../data/assets.js';
import { POSTS, UPCOMING } from '../../data/posts.js';
import { Icon, cn, tone, useHref } from '../ui.jsx';

const n = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;

// Where everything is, right under the hero: one tile per section, in that section's color.
export function SiteMap() {
  const href = useHref();
  const tiles = [
    { key: 'work', label: 'Experience', title: '8+ years at Abzooba and NVIDIA', sub: 'Roles, a timeline and two case studies', to: href('work/') },
    { key: 'projects', label: 'Projects', title: '3 course projects in progress', sub: '3D faces, a RISC-V CPU and a VLM project', to: href('projects/') },
    { key: 'writing', label: 'Writing', title: POSTS.length ? n(POSTS.length, 'post') : `${n(UPCOMING.length, 'post')} in review`, sub: 'CI/CD, GPUs, security and VLMs', to: href('writing/') },
    RESUME && { key: 'resume', label: 'Resume', title: 'Download my resume', sub: 'One page, PDF', to: href(RESUME), download: true, icon: 'download' },
  ].filter(Boolean);
  return (
    <nav aria-label="Site sections">
      <ul className={cn('grid grid-cols-2 gap-3 md:gap-4', tiles.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
        {tiles.map((t, i) => (
          // An odd tile out on the two-column phone grid spans both columns.
          <li key={t.key} style={tone(SECTION_TONE[t.key])} className={cn(tiles.length % 2 && i === tiles.length - 1 && 'col-span-2 lg:col-span-1')}>
            <a href={t.to} download={t.download || undefined} data-track={`tile-${t.key}`}
              className="tint group flex h-full flex-col rounded-md border p-4 transition-colors duration-(--duration-fast) md:p-5">
              <span className="flex items-center justify-between gap-2">
                <span className="t-label font-semibold text-accent">{t.label}</span>
                <Icon name={t.icon || 'arrow'} className="size-4 text-accent transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" />
              </span>
              <span className="mt-2 font-display text-large font-semibold leading-snug text-ink md:text-title">{t.title}</span>
              <span className="mt-1 text-small leading-snug text-lead">{t.sub}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
