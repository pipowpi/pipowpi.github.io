import { CAREER } from '../../data/work.js';
import { rangeLabel } from '../../data/career.js';
import { enDash, useHref } from '../ui.jsx';

// Work page Career Graph: Career Option B — a horizontal SVG `git log --graph` metro map spanning
// 2017 to June 2027. Every commit node carries persistent dates, titles and branch labels directly
// on the graph (zero hidden info) and links to its section below, while the Pinned Commit Inspector
// bar below updates on hover/click (entry-client.jsx). All dates and roles come from career.js.

const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];
const NODES = [
  { id: 'c1', x: 74, y: 156, tone: 'pink', branch: 'main · Abzooba', hash: 'a17c09', year: '2017 - 2020', title: 'Chatbots & APIs', role: 'Associate → Software Engineer', detail: 'Node.js chatbot services integrated with Slack, Salesforce and Facebook.', href: '#era-1', labelPos: 'below' },
  { id: 'c2', x: 266, y: 156, tone: 'teal', branch: 'main · Abzooba', hash: 'b20f42', year: '2020 - 2022', title: 'DataOps versioning', role: 'Senior Software Engineer', detail: 'Built dataset and model versioning on Pachyderm + MinIO, migrated Flask to FastAPI.', href: '#era-2', labelPos: 'below' },
  { id: 'c3', x: 458, y: 156, tone: 'coral', branch: 'main · Abzooba', hash: 'c22e81', year: '2022 - 2024', title: 'Xpresso.ai architect', role: 'Lead Product Engineer', detail: 'Core architect and technical lead of Xpresso.ai MLOps platform; mentored four engineers.', href: '#xpresso', labelPos: 'below' },
  { id: 'c4', x: 642, y: 96, tone: 'lime', branch: 'nvidia/rtx-ci', hash: 'e25f90', year: '2025 - 2026', title: 'RTX CI · KubeVirt + VFIO', role: 'NVIDIA · Senior System Software Engineer', detail: 'Designed and built bare-metal Kubernetes CI with ephemeral Windows VMs, VFIO RTX GPU passthrough and outbound-only pull.', href: '#pytorch-ci', labelPos: 'above' },
  { id: 'c5', x: 786, y: 54, tone: 'accent', branch: 'ms/stony-brook', hash: 'g26d77', year: '2026 - 2027', title: 'Vision, VLMs & RISC-V', role: 'Stony Brook · MS in Computer Science', detail: 'Swapping FLAME for GNM in SMIRK, building a RISC-V CPU in SystemVerilog and an applied VLM project.', href: 'projects/', labelPos: 'above' },
  { id: 'c6', x: 916, y: 96, tone: 'accent', branch: 'PR #2027', hash: 'open', year: 'June 2027', title: 'Full-Time Role', role: 'Open for review', detail: 'Systems, infrastructure and applied AI roles starting June 2027.', href: 'mailto:pi.kanugula@gmail.com', labelPos: 'below', openPr: true },
];

export function CareerChart() {
  const href = useHref();
  const resolve = (h) => (h.startsWith('#') || h.startsWith('mailto:') ? h : href(h));
  const defaultNode = NODES[4];

  return (
    <figure className="glass-card overflow-hidden" data-git-career>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
        <span className="font-mono text-caption text-ink">git log --graph · 2017 to June 2027</span>
        <span className="font-mono text-caption text-lead">Select any commit to inspect or jump</span>
      </div>

      <div className="overflow-x-auto bg-well/75 px-4 pt-5 pb-3 md:px-6" tabIndex={0} role="region" aria-label="Career git branch graph (scrolls sideways on small screens)" data-scroll-end>
        <svg viewBox="0 0 980 250" className="mx-auto block h-auto w-full min-w-[780px] max-w-[980px] overflow-visible">
          {/* Year vertical guide lines + bottom axis */}
          {YEARS.map((y, i) => {
            const x = 44 + i * 88;
            return (
              <g key={y}>
                <line x1={x} y1="16" x2={x} y2="218" className="git-grid" />
                <text x={x} y="238" textAnchor="middle" className="git-year">{y}</text>
              </g>
            );
          })}
          <line x1="28" y1="218" x2="956" y2="218" className="git-axis" />

          {/* Branch pills */}
          <g transform="translate(46 116)">
            <rect width="106" height="20" rx="5" className="git-pill" style={{ '--gc': 'var(--coral)' }} />
            <text x="53" y="13.5" textAnchor="middle" className="git-pill-txt" style={{ '--gc': 'var(--coral)' }}>main · Abzooba</text>
          </g>
          <g transform="translate(590 120)">
            <rect width="104" height="20" rx="5" className="git-pill" style={{ '--gc': 'var(--lime)' }} />
            <text x="52" y="13.5" textAnchor="middle" className="git-pill-txt" style={{ '--gc': 'var(--lime)' }}>nvidia/rtx-ci</text>
          </g>
          <g transform="translate(730 82)">
            <rect width="112" height="20" rx="5" className="git-pill" style={{ '--gc': 'var(--accent)' }} />
            <text x="56" y="13.5" textAnchor="middle" className="git-pill-txt" style={{ '--gc': 'var(--accent)' }}>ms/stony-brook</text>
          </g>

          {/* Horizontal branch rails: main (Abzooba) -> switch to NVIDIA -> fork to MS & PR #2027 */}
          <path d="M74 156 H266" className="git-rail" style={{ '--gc': 'var(--pink)' }} />
          <path d="M266 156 H458" className="git-rail" style={{ '--gc': 'var(--coral)' }} />
          {/* Switch curve from Abzooba (458,156) up to NVIDIA (642,96) */}
          <path d="M458 156 C546 156 554 96 642 96" className="git-rail" style={{ '--gc': 'var(--lime)' }} />
          {/* Fork curve from NVIDIA (642,96) up to Stony Brook MS (786,54) */}
          <path d="M642 96 C708 96 716 54 786 54 H866" className="git-rail" style={{ '--gc': 'var(--accent)' }} />
          {/* Dashed PR #2027 rail */}
          <path d="M642 96 H916" className="git-rail git-rail-dash" style={{ '--gc': 'var(--accent)' }} />

          {/* Commit nodes with persistent labels */}
          {NODES.map((n) => {
            const ly = n.labelPos === 'above' ? n.y - 26 : n.y + 24;
            return (
              <a key={n.id} href={resolve(n.href)}
                data-git-node={n.id}
                data-branch={n.branch}
                data-hash={n.hash}
                data-year={n.year}
                data-title={n.title}
                data-role={n.role}
                data-detail={n.detail}
                data-tone={n.tone}
                className="git-node-link"
                style={{ '--gc': `var(--${n.tone})` }}>
                <circle cx={n.x} cy={n.y} r="18" className="git-hit" />
                <circle cx={n.x} cy={n.y} r={n.openPr ? 10 : 8} className={n.openPr ? 'git-dot-pr' : 'git-dot'} />
                <text x={n.x} y={ly} textAnchor="middle" className="git-lbl-yr">{n.year}</text>
                <text x={n.x} y={ly + 14} textAnchor="middle" className="git-lbl-t">{n.title}</text>
              </a>
            );
          })}
        </svg>
      </div>

      {/* Pinned Commit Inspector (starts populated with current MS stage, updates on hover/click) */}
      <div className="flex flex-col gap-2 border-t border-rule bg-sheet/85 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6" data-git-inspector>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2.5 font-mono text-caption">
            <span data-gi-branch className="font-semibold text-accent">{defaultNode.branch}</span>
            <span data-gi-hash className="text-lead">commit {defaultNode.hash}</span>
            <span data-gi-year className="text-lead">· {defaultNode.year}</span>
          </p>
          <p data-gi-title className="mt-1 text-body font-semibold text-ink">{defaultNode.title} — <span data-gi-role className="font-normal text-lead">{defaultNode.role}</span></p>
          <p data-gi-detail className="mt-0.5 text-small text-lead">{defaultNode.detail}</p>
        </div>
      </div>

      {/* Screen-reader accessible full role list from career.js */}
      <ol className="sr-only" aria-label="Career roles">
        {CAREER.map((r) => (
          <li key={r.title}>{r.title}, {r.org}, {enDash(r.when || rangeLabel(r))}. {r.focus}</li>
        ))}
      </ol>
    </figure>
  );
}
