import { ERAS } from '../../data/work.js';
import { Chip, Collapsible, enDash, tone } from '../ui.jsx';

// Continuous story arc: each era moves one layer deeper down the stack (L1 App -> L5 Models/Silicon),
// paired with its commit hash from CareerChart above, a cohesive first-person narrative and a
// bridge line that explains how one chapter led directly into the next.
const ERA_STORY = {
  'era-1': {
    tone: 'pink', idx: '01', hash: 'a17c09', depth: 1, layer: 'Application & APIs',
    narrative: 'I started at the top of the stack, building conversational chatbot services in Node.js on Microsoft Bot Framework. Wiring them into Slack, Salesforce and Facebook over REST APIs and webhooks taught me how concurrent client sessions behave in production, and got me hooked on the plumbing behind the product.',
    bridge: 'Once the APIs were steady, the harder bottlenecks moved down into data, containers and serving.',
  },
  'era-2': {
    tone: 'teal', idx: '02', hash: 'b20f42', depth: 2, layer: 'Data & Serving',
    narrative: 'Stepping up to Senior Software Engineer, I built a dataset and model versioning service on Pachyderm with MinIO and migrated the backend from Flask to FastAPI for 2x API throughput. Debugging memory leaks, socket timeouts and storage bottlenecks on live Kubernetes clusters also led to 75% less inference compute and 6x faster container builds with multi-stage caching.',
    bridge: 'Those services grew into the backbone of the platform, and I stepped in to own the architecture.',
  },
  'era-3': {
    tone: 'coral', idx: '03', hash: 'c22e81', depth: 3, layer: 'Platform Architecture',
    narrative: 'As core architect and technical lead of Xpresso.ai, I steered the platform through enterprise deliveries across time zones, a Databricks deployment and mentoring four engineers. Along the way, I added pluggable LLM support through API wrappers and evaluation tooling, and extended CI/CD to AWS CodeBuild and Bamboo.',
    bridge: 'Six years of running platforms on top of Linux made me want to build closer to the hardware.',
  },
  'era-4': {
    tone: 'lime', idx: '04', hash: 'e25f90', depth: 4, layer: 'Bare-Metal GPU Systems',
    narrative: 'Moving to NVIDIA meant starting from zero on bare metal. I designed and built RTX CI: ephemeral Windows VMs with VFIO physical RTX GPU passthrough inside Kubernetes, fed by an outbound-only job query service I wrote instead of ARC. I also brought the pipeline to NVIDIA’s unreleased Windows on ARM platform and led a STRIDE threat analysis.',
    bridge: 'After building the infrastructure that trains and tests models, I wanted to stop treating the models as a black box.',
  },
  'era-5': {
    tone: 'accent', idx: '05', hash: 'g26d77', depth: 5, layer: 'Models & Silicon',
    narrative: 'That brought me to Stony Brook for an MS in Computer Science. I built a 2-wide superscalar RISC-V processor in SystemVerilog, and I’m adapting the SMIRK 3D face reconstruction model to the GNM head model alongside an applied vision-language models project before returning to industry in June 2027.',
    bridge: null,
  },
};

// Borderless, animated visual metaphors for each stage — zero card frames or flowchart boxes.
function StageArt({ id }) {
  switch (id) {
    case 'era-1': // Converging webhook signal waves into a pulsing Node.js conversation hub
      return (
        <svg viewBox="0 0 340 190" className="stage-svg" aria-hidden="true">
          {[
            ['Slack', 'M24 38 C98 38 112 95 178 95', 30, ''],
            ['Salesforce', 'M24 95 C96 95 114 95 178 95', 87, 'st-g-pulse-2'],
            ['Facebook', 'M24 152 C98 152 112 95 178 95', 144, 'st-g-pulse-3'],
          ].map(([label, d, ly, delay]) => (
            <g key={label}>
              <path d={d} className="st-g-faint" />
              <path d={d} className={`st-g-pulse ${delay}`} />
              <circle cx="24" cy={ly + 8} r="3.5" className="st-g-dot" />
              <text x="20" y={ly - 2} className="st-g-txt">{label}</text>
            </g>
          ))}
          <circle cx="192" cy="95" r="36" className="st-g-ripple" />
          <circle cx="192" cy="95" r="30" className="st-g-fill" />
          <circle cx="192" cy="95" r="20" className="st-g-glow" />
          <text x="192" y="92" textAnchor="middle" className="st-g-txt">Node.js</text>
          <text x="192" y="106" textAnchor="middle" className="st-g-dim">sessions</text>
          <path d="M222 95 H310" className="st-g-faint" />
          <path d="M222 95 H310" className="st-g-pulse st-g-pulse-2" />
          <circle cx="312" cy="95" r="4" className="st-g-dot" />
          <text x="312" y="80" textAnchor="end" className="st-g-txt">200 OK</text>
          <text x="312" y="114" textAnchor="end" className="st-g-dim">REST · webhooks</text>
        </svg>
      );

    case 'era-2': // Braided versioned data strata + radial telemetry arcs
      return (
        <svg viewBox="0 0 340 190" className="stage-svg" aria-hidden="true">
          <path d="M16 42 C92 14 148 68 228 36 C268 20 296 34 324 28" className="st-g-faint" />
          <path d="M16 54 C96 28 152 78 232 48 C272 34 298 46 324 40" className="st-g-glow" />
          <path d="M16 54 C96 28 152 78 232 48 C272 34 298 46 324 40" className="st-g-pulse" />
          {[
            [42, 46, 'v1'],
            [126, 56, 'v2'],
            [218, 52, 'v3'],
            [302, 42, 'v4'],
          ].map(([cx, cy, lbl], k) => (
            <g key={lbl}>
              <circle cx={cx} cy={cy} r={k === 3 ? 6 : 4} className={k === 3 ? 'st-g-dot' : 'st-g-fill'} />
              <text x={cx} y={cy - 11} textAnchor="middle" className="st-g-dim">{lbl}</text>
            </g>
          ))}
          <text x="16" y="18" className="st-g-dim">Pachyderm · MinIO lineage</text>
          {[
            [62, 134, '2x', 'FastAPI', 'M32 146 A32 32 0 1 1 88 122'],
            [170, 134, '6x', 'Docker', 'M140 146 A32 32 0 1 1 200 140'],
            [278, 134, '-75%', 'Compute', 'M248 146 A32 32 0 1 1 306 132'],
          ].map(([cx, cy, val, sub, arc]) => (
            <g key={sub}>
              <circle cx={cx} cy={cy} r="32" className="st-g-faint" strokeDasharray="3 4" />
              <path d={arc} className="st-g-glow" />
              <text x={cx} y={cy + 3} textAnchor="middle" className="st-g-big">{val}</text>
              <text x={cx} y={cy + 48} textAnchor="middle" className="st-g-dim">{sub}</text>
            </g>
          ))}
        </svg>
      );

    case 'era-3': // Orbital Xpresso.ai platform constellation + 4 mentored engineer satellites
      return (
        <svg viewBox="0 0 340 190" className="stage-svg" aria-hidden="true">
          <circle cx="170" cy="95" r="78" className="st-g-orbit" />
          <circle cx="170" cy="95" r="48" className="st-g-faint" />
          {[
            [64, 42, 'DataOps'],
            [276, 42, 'Pluggable LLMs'],
            [56, 148, 'ONNX · Serve'],
            [284, 148, 'CodeBuild · CI'],
          ].map(([x, y, label], idx) => (
            <g key={label}>
              <line x1="170" y1="95" x2={x} y2={y} className="st-g-faint" />
              <line x1="170" y1="95" x2={x} y2={y} className={`st-g-pulse ${idx % 2 ? 'st-g-pulse-2' : ''}`} />
              <circle cx={x} cy={y} r="5" className="st-g-fill" />
              <text x={x} y={y < 95 ? y - 10 : y + 18} textAnchor="middle" className="st-g-txt">{label}</text>
            </g>
          ))}
          {[[170, 47], [218, 95], [170, 143], [122, 95]].map(([cx, cy], k) => (
            <circle key={k} cx={cx} cy={cy} r="3.5" className="st-g-dot" />
          ))}
          <circle cx="170" cy="95" r="28" className="st-g-fill" />
          <circle cx="170" cy="95" r="28" className="st-g-glow" />
          <text x="170" y="92" textAnchor="middle" className="st-g-txt">Xpresso</text>
          <text x="170" y="106" textAnchor="middle" className="st-g-dim">core lead</text>
        </svg>
      );

    case 'era-4': // Dual-fan RTX hardware silhouette with spinning blades + outbound firewall pull
      return (
        <svg viewBox="0 0 340 190" className="stage-svg" aria-hidden="true">
          <text x="18" y="42" className="st-g-txt">GitHub</text>
          <text x="18" y="56" className="st-g-dim">job queue</text>
          <circle cx="38" cy="92" r="5" className="st-g-fill" />
          <line x1="94" y1="20" x2="94" y2="170" className="st-g-faint" strokeDasharray="5 5" />
          <text x="94" y="182" textAnchor="middle" className="st-g-dim">STRIDE boundary</text>
          <path d="M138 92 H44" className="st-g-line" />
          <path d="M138 92 H44" className="st-g-pull" />
          <text x="94" y="82" textAnchor="middle" className="st-g-txt">← pull</text>
          <g transform="translate(138 42)">
            <path d="M12 0 H176 Q188 0 188 12 V88 Q188 100 176 100 H12 Q0 100 0 88 V12 Q0 0 12 0 Z" className="st-g-fill" />
            <path d="M12 0 H176 Q188 0 188 12 V88 Q188 100 176 100 H12 Q0 100 0 88 V12 Q0 0 12 0 Z" className="st-g-glow" />
            <path d="M36 100 V109 H104 V100 M116 100 V109 H148 V100" className="st-g-line" />
            {[54, 134].map((fx) => (
              <g key={fx}>
                <circle cx={fx} cy="50" r="29" className="st-g-faint" />
                <g className="st-g-fan">
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <path key={deg} d={`M${fx} 50 Q${fx + 10} 36 ${fx + 22} 38`} className="st-g-line" transform={`rotate(${deg} ${fx} 50)`} />
                  ))}
                </g>
                <circle cx={fx} cy="50" r="6" className="st-g-dot" />
              </g>
            ))}
            <text x="94" y="-12" textAnchor="middle" className="st-g-txt">KubeVirt Windows VM · VFIO</text>
            <text x="94" y="128" textAnchor="middle" className="st-g-dim">physical RTX passthrough</text>
          </g>
        </svg>
      );

    default: // Era 5 (Stony Brook MS): 3D wireframe head + attention constellation + RISC-V wave
      return (
        <svg viewBox="0 0 340 190" className="stage-svg" aria-hidden="true">
          <g transform="translate(18 18)">
            <ellipse cx="48" cy="64" rx="34" ry="44" className="st-g-fill" />
            <ellipse cx="48" cy="64" rx="34" ry="44" className="st-g-glow" />
            <ellipse cx="48" cy="64" rx="18" ry="44" className="st-g-faint" />
            <path d="M16 48 Q48 56 80 48 M14 66 Q48 74 82 66 M20 84 Q48 92 76 84" className="st-g-line" />
            <text x="48" y="126" textAnchor="middle" className="st-g-txt">SMIRK + GNM</text>
            <text x="48" y="140" textAnchor="middle" className="st-g-dim">17.8k verts</text>
          </g>
          <g transform="translate(148 24)">
            {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
              <circle key={`${r}${c}`} cx={c * 24 + 8} cy={r * 24 + 8} r={(r + c) % 2 === 0 ? 4.5 : 3} className={(r === 1 && c === 1) ? 'st-g-dot' : 'st-g-fill'} />
            )))}
            <path d="M8 8 L32 32 L56 8 M8 56 L32 32 L56 56 M8 32 H56" className="st-g-faint" />
            <path d="M8 8 L32 32 L56 56" className="st-g-pulse" />
            <text x="32" y="84" textAnchor="middle" className="st-g-txt">VLM patches</text>
          </g>
          <g transform="translate(232 32)">
            <path d="M0 32 V14 H16 V32 H32 V14 H48 V32 H64 V14 H80 V32 H96" className="st-g-glow" />
            <path d="M0 60 L12 50 H44 L56 60 L44 70 H12 Z" className="st-g-fill" />
            <path d="M56 60 L68 50 H96" className="st-g-line" />
            <text x="28" y="64" textAnchor="middle" className="st-g-txt">EX</text>
            <text x="48" y="96" textAnchor="middle" className="st-g-txt">RISC-V</text>
            <text x="48" y="110" textAnchor="middle" className="st-g-dim">SystemVerilog</text>
          </g>
        </svg>
      );
  }
}

export function Stages() {
  return (
    <ol className="stage-list" aria-label="Career story">
      {ERAS.map((e) => {
        const meta = ERA_STORY[e.id] || ERA_STORY['era-5'];
        return (
          <li key={e.id} id={e.id} style={tone(meta.tone)} className="stage-chapter">
            <div className="stage-row">
              {/* Unbroken vertical glowing signal spine */}
              <div className="stage-rail" aria-hidden="true">
                <span className={`stage-node ${e.now ? 'stage-node-now' : ''}`} />
                <span className="stage-idx">{meta.idx}</span>
              </div>

              {/* Flowing first-person narrative + stack-depth cue */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="font-mono text-caption font-semibold text-accent">{enDash(e.years)}</span>
                  <span className="text-caption text-lead">· {e.org}</span>
                  <span className="font-mono text-caption text-lead opacity-75">#{meta.hash}</span>
                  {e.switch && <Chip variant="ink" icon="convert"><span className="sr-only">Switch: </span>{e.switch}</Chip>}
                  {e.pivot && <Chip variant="accent" icon="book" className="bg-transparent">{e.pivot}</Chip>}
                </div>

                <div className="stage-depth mt-2">
                  <span className="stage-pips" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={`stage-pip ${n <= meta.depth ? 'stage-pip-on' : ''}`} />
                    ))}
                  </span>
                  <span>Layer {meta.depth}/5 · {meta.layer}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <div>
                    <h3 className="font-display text-h3 font-semibold leading-snug text-ink">{e.title}</h3>
                    <p className="mt-0.5 text-small text-lead">{e.role}</p>
                  </div>
                  {e.metric && (
                    <p className="flex items-baseline gap-2">
                      <span className="t-stat text-accent">{e.metric.value}</span>
                      <span className="text-caption text-lead">{e.metric.label}</span>
                    </p>
                  )}
                </div>

                <Collapsible label="story and skills" className="clps-contents">
                  <p className="mt-3.5 text-body leading-relaxed text-ink">{meta.narrative}</p>
                  <p className="mt-3.5 font-mono text-caption text-lead" aria-label={`Skills, ${e.title}`}>
                    {e.skills.join(' · ')}
                  </p>
                </Collapsible>
              </div>

              {/* Borderless animated visual metaphor floating cleanly on the right */}
              <div className="stage-art">
                <StageArt id={e.id} />
              </div>
            </div>

            {/* Narrative bridge anchored directly to the unbroken spine between chapters */}
            {meta.bridge && (
              <div className="stage-bridge">
                <span className="stage-bridge-rail" aria-hidden="true">
                  <span className="stage-bridge-dot" />
                </span>
                <p className="stage-bridge-text">
                  <span aria-hidden="true" className="mr-2 font-mono text-accent">↳</span>
                  {meta.bridge}
                </p>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
