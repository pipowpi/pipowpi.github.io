// Career stage metadata and architecture SVGs used by CareerRun.

// Continuous story arc: each era moves one layer deeper down the stack (L1 App -> L5 Models/Silicon),
// paired with a cohesive first-person narrative and a bridge line to the next chapter.
export const ERA_STORY = {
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
    tone: 'lime', idx: '04', hash: 'e25f90', depth: 4, layer: 'GPU Infrastructure & Virtualization',
    narrative: 'Moving to Nvidia meant starting from zero on bare-metal Kubernetes. I designed and built RTX CI: ephemeral Windows VMs with VFIO physical RTX GPU passthrough, fed by an outbound-only job query service I wrote instead of ARC. I also brought the pipeline to Nvidia’s unreleased Windows on ARM platform and led a STRIDE threat analysis.',
    bridge: 'After building the infrastructure that trains and tests models, I wanted to stop treating the models as a black box.',
  },
  'era-5': {
    tone: 'accent', idx: '05', hash: 'g26d77', depth: 5, layer: 'Models & Silicon',
    narrative: 'That brought me to Stony Brook for an MS in Computer Science. I built a 2-wide superscalar RISC-V processor in SystemVerilog, and I’m adapting the SMIRK 3D face reconstruction model to the GNM head model alongside an applied vision-language models project before returning to industry in June 2027.',
    bridge: null,
  },
};

// Technical architecture diagrams for each career stage, grounded in real systems built.
export function StageArt({ id }) {
  switch (id) {
    case 'era-1': // Multi-channel Webhook Gateway -> Node.js Bot Framework (Sessions + Router) -> APIs
      return (
        <svg viewBox="0 0 360 206" className="stage-svg" aria-hidden="true">
          {[
            ['Slack', 'POST /events', 20, ''],
            ['Salesforce', 'CRM hook', 80, 'st-g-pulse-2'],
            ['Facebook', 'Messenger', 140, 'st-g-pulse-3'],
          ].map(([name, sub, y, delay]) => (
            <g key={name}>
              <rect x="6" y={y} width="96" height="42" rx="6" className="st-g-fill" />
              <text x="16" y={y + 18} className="st-g-txt">{name}</text>
              <text x="16" y={y + 33} className="st-g-dim">{sub}</text>
              <path d={`M102 ${y + 21} C122 ${y + 21} 122 101 140 101`} className="st-g-faint" />
              <path d={`M102 ${y + 21} C122 ${y + 21} 122 101 140 101`} className={`st-g-pulse ${delay}`} />
            </g>
          ))}
          <rect x="140" y="24" width="124" height="154" rx="8" className="st-g-fill" />
          <rect x="140" y="24" width="124" height="154" rx="8" className="st-g-glow" />
          <text x="202" y="44" textAnchor="middle" className="st-g-txt">Node.js Service</text>
          <text x="202" y="58" textAnchor="middle" className="st-g-dim">Bot Framework</text>
          <rect x="152" y="70" width="100" height="28" rx="5" className="st-g-fill" />
          <text x="202" y="88" textAnchor="middle" className="st-g-txt">REST · Webhooks</text>
          <rect x="152" y="106" width="100" height="28" rx="5" className="st-g-fill" />
          <text x="202" y="124" textAnchor="middle" className="st-g-txt">Session State</text>
          <rect x="152" y="142" width="100" height="24" rx="5" className="st-g-faint" />
          <text x="202" y="158" textAnchor="middle" className="st-g-dim">SQL · Python</text>
          <path d="M264 101 H292" className="st-g-line" />
          <path d="M264 101 H292" className="st-g-pulse st-g-pulse-2" />
          <rect x="292" y="66" width="62" height="70" rx="6" className="st-g-fill" />
          <text x="323" y="92" textAnchor="middle" className="st-g-txt">200 OK</text>
          <text x="323" y="108" textAnchor="middle" className="st-g-dim">concurrent</text>
          <text x="323" y="121" textAnchor="middle" className="st-g-dim">clients</text>
        </svg>
      );

    case 'era-2': // Pachyderm + MinIO Versioned Data DAG -> FastAPI (2x) + Docker (6x) + ONNX K8s (-75%)
      return (
        <svg viewBox="0 0 360 206" className="stage-svg" aria-hidden="true">
          <rect x="8" y="10" width="344" height="84" rx="8" className="st-g-fill" />
          <text x="20" y="29" className="st-g-txt">Pachyderm + MinIO · Data Versioning DAG</text>
          <path d="M26 62 H334" className="st-g-line" />
          <path d="M26 62 H334" className="st-g-pulse" />
          {[
            [42, 'v1', '7a2f'],
            [132, 'v2', 'c91e'],
            [222, 'v3', 'e4b0'],
            [312, 'v4', 'f83d'],
          ].map(([cx, v, hash], k) => (
            <g key={v}>
              <circle cx={cx} cy="62" r={k === 3 ? 7 : 5} className={k === 3 ? 'st-g-dot' : 'st-g-fill'} />
              <text x={cx} y="48" textAnchor="middle" className="st-g-txt">{v}</text>
              <text x={cx} y="82" textAnchor="middle" className="st-g-dim">{hash}</text>
            </g>
          ))}
          <path d="M64 94 V116 M180 94 V116 M296 94 V116" className="st-g-faint" />
          {[
            [8, 'FastAPI', '2×', 'API throughput'],
            [126, 'Multi-stage', '6×', 'Docker builds'],
            [244, 'ONNX · K8s', '-75%', 'serving compute'],
          ].map(([x, head, val, sub]) => (
            <g key={head} transform={`translate(${x} 116)`}>
              <rect x="0" y="0" width="108" height="80" rx="7" className="st-g-fill" />
              <rect x="0" y="0" width="108" height="80" rx="7" className="st-g-glow" />
              <text x="54" y="20" textAnchor="middle" className="st-g-dim">{head}</text>
              <text x="54" y="49" textAnchor="middle" className="st-g-big">{val}</text>
              <text x="54" y="68" textAnchor="middle" className="st-g-dim">{sub}</text>
            </g>
          ))}
        </svg>
      );

    case 'era-3': // Xpresso.ai Layered MLOps Control Plane over Databricks + K8s
      return (
        <svg viewBox="0 0 360 206" className="stage-svg" aria-hidden="true">
          <rect x="8" y="8" width="344" height="34" rx="7" className="st-g-fill" />
          <rect x="8" y="8" width="344" height="34" rx="7" className="st-g-glow" />
          <text x="20" y="29" className="st-g-txt">Xpresso.ai · Core Architecture &amp; Lead</text>
          <text x="340" y="29" textAnchor="end" className="st-g-dim">4 mentored</text>

          {[
            [8, 54, 'DataOps', 'Pachyderm · MinIO'],
            [184, 54, 'Pluggable LLMs', 'API wrappers · eval'],
            [8, 108, 'Model Serving', 'ONNX · FastAPI · WS'],
            [184, 108, 'Multi-CI/CD', 'CodeBuild · Bamboo'],
          ].map(([x, y, title, sub], idx) => (
            <g key={title} transform={`translate(${x} ${y})`}>
              <rect x="0" y="0" width="168" height="44" rx="6" className="st-g-fill" />
              <circle cx="14" cy="17" r="3" className="st-g-dot" />
              <text x="24" y="20" className="st-g-txt">{title}</text>
              <text x="14" y="36" className="st-g-dim">{sub}</text>
              <path d="M84 44 V54" className="st-g-faint" />
              {idx < 2 && <path d="M84 0 V-12" className="st-g-faint" />}
            </g>
          ))}

          <rect x="8" y="164" width="344" height="34" rx="7" className="st-g-fill" />
          <text x="20" y="185" className="st-g-txt">Enterprise Runtime</text>
          <text x="340" y="185" textAnchor="end" className="st-g-dim">Databricks · Kubernetes · RBAC</text>
        </svg>
      );

    case 'era-4': // Nvidia RTX CI: GitHub -> Pre-run Gateway -> Job Query <- pull across NetPol <- KubeVirt Win VM + VFIO RTX
      return (
        <svg viewBox="0 0 360 206" className="stage-svg" aria-hidden="true">
          <rect x="6" y="18" width="112" height="44" rx="6" className="st-g-fill" />
          <text x="16" y="37" className="st-g-txt">GitHub Actions</text>
          <text x="16" y="52" className="st-g-dim">PyTorch · WoA</text>
          <path d="M62 62 V78" className="st-g-line" />
          <rect x="6" y="78" width="112" height="44" rx="6" className="st-g-fill" />
          <text x="16" y="97" className="st-g-txt">Pre-run Gateway</text>
          <text x="16" y="112" className="st-g-dim">STRIDE screen</text>
          <path d="M62 122 V138" className="st-g-line" />
          <rect x="6" y="138" width="112" height="50" rx="6" className="st-g-fill" />
          <text x="16" y="159" className="st-g-txt">Job Query Svc</text>
          <text x="16" y="175" className="st-g-dim">ARC alternative</text>

          <line x1="146" y1="12" x2="146" y2="194" className="st-g-faint" strokeDasharray="5 5" />
          <text x="146" y="203" textAnchor="middle" className="st-g-dim">NetPol</text>

          <path d="M174 162 H118" className="st-g-line" />
          <path d="M174 162 H118" className="st-g-pull" />
          <text x="146" y="152" textAnchor="middle" className="st-g-txt">← pull</text>

          <rect x="174" y="14" width="180" height="174" rx="8" className="st-g-fill" />
          <rect x="174" y="14" width="180" height="174" rx="8" className="st-g-glow" />
          <text x="264" y="34" textAnchor="middle" className="st-g-txt">Bare-Metal K8s · 0 Inbound</text>

          <rect x="186" y="46" width="156" height="50" rx="6" className="st-g-fill" />
          <text x="196" y="66" className="st-g-txt">KubeVirt Windows VM</text>
          <text x="196" y="83" className="st-g-dim">1 VM / job · QEMU/KVM</text>

          <path d="M264 96 V112" className="st-g-line" />
          <text x="298" y="108" className="st-g-dim">VFIO</text>

          <g transform="translate(186 112)">
            <rect x="0" y="0" width="156" height="62" rx="6" className="st-g-fill" />
            {[42, 100].map((fx) => (
              <g key={fx}>
                <circle cx={fx} cy="31" r="20" className="st-g-faint" />
                <g className="st-g-fan">
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <path key={deg} d={`M${fx} 31 Q${fx + 7} 21 ${fx + 15} 23`} className="st-g-line" transform={`rotate(${deg} ${fx} 31)`} />
                  ))}
                </g>
                <circle cx={fx} cy="31" r="4" className="st-g-dot" />
              </g>
            ))}
            <text x="138" y="28" textAnchor="middle" className="st-g-txt">RTX</text>
            <text x="138" y="42" textAnchor="middle" className="st-g-dim">GPU</text>
          </g>
        </svg>
      );

    default: // Era 5 (Stony Brook MS): 3 technical tiles — SMIRK+GNM, VLM, and RV64IMA 2-Wide CPU
      return (
        <svg viewBox="0 0 360 206" className="stage-svg" aria-hidden="true">
          <g transform="translate(6 14)">
            <rect x="0" y="0" width="110" height="178" rx="7" className="st-g-fill" />
            <rect x="0" y="0" width="110" height="178" rx="7" className="st-g-glow" />
            <text x="55" y="20" textAnchor="middle" className="st-g-txt">SMIRK → GNM</text>
            <ellipse cx="55" cy="76" rx="28" ry="38" className="st-g-fill" />
            <ellipse cx="55" cy="76" rx="14" ry="38" className="st-g-faint" />
            <path d="M29 64 Q55 72 81 64 M27 80 Q55 88 83 80 M33 96 Q55 104 77 96" className="st-g-line" />
            <text x="55" y="136" textAnchor="middle" className="st-g-txt">17.8k verts</text>
            <text x="55" y="152" textAnchor="middle" className="st-g-dim">383 expr · FEED</text>
            <text x="55" y="166" textAnchor="middle" className="st-g-dim">3D Vision</text>
          </g>

          <g transform="translate(125 14)">
            <rect x="0" y="0" width="110" height="178" rx="7" className="st-g-fill" />
            <text x="55" y="20" textAnchor="middle" className="st-g-txt">VLM Stack</text>
            {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
              <rect key={`${r}${c}`} x={22 + c * 22} y={36 + r * 22} width="18" height="18" rx="3"
                className={(r + c) % 2 === 0 ? 'st-g-fill' : 'st-g-faint'} />
            )))}
            <path d="M55 104 V118" className="st-g-line" />
            <rect x="14" y="118" width="82" height="22" rx="4" className="st-g-fill" />
            <text x="55" y="133" textAnchor="middle" className="st-g-dim">ViT → MLP</text>
            <text x="55" y="156" textAnchor="middle" className="st-g-txt">LLM Attn</text>
            <text x="55" y="169" textAnchor="middle" className="st-g-dim">Multimodal</text>
          </g>

          <g transform="translate(244 14)">
            <rect x="0" y="0" width="110" height="178" rx="7" className="st-g-fill" />
            <text x="55" y="20" textAnchor="middle" className="st-g-txt">RV64IMA</text>
            <path d="M12 58 V40 H28 V58 H44 V40 H60 V58 H76 V40 H92 V58 H98" className="st-g-glow" />
            <rect x="12" y="70" width="86" height="22" rx="4" className="st-g-fill" />
            <text x="55" y="85" textAnchor="middle" className="st-g-txt">2-wide Core</text>
            <rect x="12" y="100" width="86" height="20" rx="4" className="st-g-faint" />
            <text x="55" y="114" textAnchor="middle" className="st-g-dim">Sv48 PTW</text>
            <rect x="12" y="126" width="86" height="20" rx="4" className="st-g-faint" />
            <text x="55" y="140" textAnchor="middle" className="st-g-dim">2-way $ · AXI4</text>
            <text x="55" y="166" textAnchor="middle" className="st-g-dim">SystemVerilog</text>
          </g>
        </svg>
      );
  }
}


