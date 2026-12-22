// Diagrams: small labelled drawings of the systems this site is about, drawn literally so each one
// reads as the real thing. Every one shows work Gopi did or exactly what its section covers:
// an API service, a CI pipeline with a Windows GPU lane, a VM with a passed-through GPU on Kubernetes,
// the Xpresso MLOps lifecycle and its DataOps layer, the job query service, a photo turned into a 3D
// head mesh, a RISC-V instruction moving through a core, a VLM reading an image, the pull loop, push
// versus pull, and STRIDE on a CI cluster. Each has one slow animation that shows how it works.
// Decorative: aria-hidden, with the meaning in a caption next to it.
//
// No React in the browser: each drawing is a function of its step `s`, and Motif prerenders one SVG
// per step, stacked. entry-client.jsx shows them in turn (data-step) while the drawing is on screen
// and motion is allowed; otherwise the resting step stays up. Each STEPS entry is
// [number of steps, ms per step, resting step].

const T = ({ x, y, children, sm, anchor, hi, dim }) => (
  <text x={x} y={y} textAnchor={anchor} className={`mt-text${sm ? ' mt-sm' : ''}${hi ? ' mt-hi' : ''}${dim ? ' mt-dim' : ''}`}>{children}</text>
);
const Check = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}><circle r="7" className="mt-pass" /><path d="M-3.2 0.2 L-0.8 2.6 L3.4 -2.2" className="mt-on" /></g>
);
const Spin = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}><circle r="6.5" className="mt-track" /><path d="M0 -6.5 A6.5 6.5 0 0 1 6.5 0" className="mt-spin" /></g>
);
const Wait = ({ x, y }) => <circle cx={x} cy={y} r="6.5" className="mt-wait" />;

// Arrowheads: r, l, u, d point right, left, up and down, with the tip at (x, y).
const Head = ({ x, y, dir = 'r', hi }) => {
  const d = { r: `M${x - 6} ${y - 5} L${x} ${y} L${x - 6} ${y + 5}`, l: `M${x + 6} ${y - 5} L${x} ${y} L${x + 6} ${y + 5}`,
    u: `M${x - 5} ${y + 6} L${x} ${y} L${x + 5} ${y + 6}`, d: `M${x - 5} ${y - 6} L${x} ${y} L${x + 5} ${y - 6}` }[dir];
  return <path d={d} className={hi ? 'mt-line-hi' : undefined} />;
};
// A box with a title and an optional second line. `hi` highlights it.
const Box = ({ x, y, w, h, title, sub, hi, center, box }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="7" className={hi ? 'mt-box-hi' : box ? 'mt-box' : undefined} />
    {title && <T x={center ? x + w / 2 : x + 12} y={sub ? y + h / 2 - 3 : y + h / 2 + 5} anchor={center ? 'middle' : undefined} hi={hi}>{title}</T>}
    {sub && <T x={center ? x + w / 2 : x + 12} y={y + h / 2 + 14} anchor={center ? 'middle' : undefined} sm dim>{sub}</T>}
  </g>
);

// Backend: a client calls an API service, which writes to a database and to file storage.
function Api({ s }) {
  return (
    <svg viewBox="0 0 420 190">
      <rect x="2" y="70" width="78" height="44" rx="6" /><T x="41" y="97" anchor="middle">client</T>
      <rect x="130" y="40" width="140" height="104" rx="8" className="mt-box" />
      <T x="144" y="62">API service</T>
      <T x="144" y="86" sm dim>POST /files</T>
      <T x="144" y="104" sm dim>GET  /jobs/:id</T>
      <T x="144" y="122" sm dim>auth, rate limits</T>
      <g transform="translate(318 18)">
        <path d="M0 9 a48 9 0 0 0 96 0 a48 9 0 0 0 -96 0 V52 a48 9 0 0 0 96 0 V9" />
        <T x="48" y="42" anchor="middle">database</T>
      </g>
      <rect x="318" y="120" width="96" height="50" rx="6" /><path d="M330 136 h44 M330 146 h60 M330 156 h34" className="mt-faint" />
      <T x="366" y="186" anchor="middle" sm dim>file storage</T>
      <path d="M80 92 H130 M270 70 H318 M270 130 H318" />
      <circle cx={s === 0 ? 90 : 120} cy="92" r="5" className={`mt-dot ${s === 0 ? '' : 'mt-gone'}`} />
      <circle cx="294" cy="70" r="5" className={`mt-dot ${s === 1 ? '' : 'mt-gone'}`} />
      <circle cx="294" cy="130" r="5" className={`mt-dot ${s === 2 ? '' : 'mt-gone'}`} />
      <g className={s === 3 ? '' : 'mt-gone'}><rect x="4" y="128" width="96" height="22" rx="11" className="mt-chip" /><T x="52" y="143" anchor="middle" sm hi>201 Created</T></g>
    </svg>
  );
}

// CI/CD: a push triggers build, two test jobs (one on a Windows GPU runner) and ship. Below, the
// monitoring side: Prometheus scrapes metrics from the runners and Grafana shows them.
function Pipeline({ s }) { // 0 build running, 1 tests running, 2 ship running, 3-4 all passed
  const st = (stage) => (s > stage ? 'pass' : s === stage ? 'run' : 'wait');
  const Job = ({ x, y, w = 112, name, stage }) => {
    const k = st(stage);
    return (
      <g>
        <rect x={x} y={y} width={w} height="34" rx="6" className={k === 'run' ? 'mt-box-hi' : undefined} />
        {k === 'pass' ? <Check x={x + 16} y={y + 17} /> : k === 'run' ? <Spin x={x + 16} y={y + 17} /> : <Wait x={x + 16} y={y + 17} />}
        <T x={x + 30} y={y + 21} sm>{name}</T>
      </g>
    );
  };
  return (
    <svg viewBox="0 0 430 190">
      <rect x="2" y="44" width="68" height="30" rx="15" /><T x="36" y="63" anchor="middle" sm>push</T>
      <Job x={84} y={42} w={98} name="build" stage={0} />
      <Job x={200} y={6} w={142} name="linux tests" stage={1} />
      <Job x={200} y={78} w={142} name="windows gpu" stage={1} />
      <Job x={360} y={42} w={68} name="ship" stage={2} />
      <path d="M70 59 H84 M182 59 H191 V23 H200 M191 59 V95 H200 M342 23 H351 V59 H360 M342 95 H351 V59" />
      <path d="M285 112 V124 H77 V132" className="mt-faint mt-dash" />
      <T x="92" y="118" sm dim>metrics</T>
      <Box x={2} y={132} w={150} h={50} title="Prometheus" sub="scrapes metrics" />
      <path d="M152 157 H180" /><Head x={180} y={157} />
      <Box x={180} y={132} w={248} h={50} title="Grafana" sub="dashboards, alerts" />
      <path d="M330 170 L346 162 L360 166 L374 152 L390 158 L404 146 L418 150" className="mt-line-hi" />
    </svg>
  );
}

// GPU passthrough on Kubernetes (KubeVirt + VFIO): 0 = Host Driver owns PCIe device,
// 1 = VFIO Passthrough into ephemeral KubeVirt Windows VM with IOMMU DMA isolation.
function GpuVm({ s }) {
  const vfio = s >= 1;
  return (
    <svg viewBox="0 0 460 240">
      <rect x="2" y="2" width="456" height="236" rx="10" className="mt-faint" strokeDasharray="5 4" />
      <Glyph kind="k8s" x={12} y={10} hi={vfio} />
      <T x="29" y="20" sm dim>Kubernetes Node · Bare-Metal Linux</T>
      <rect x="362" y="7" width="86" height="18" rx="9" className={vfio ? 'mt-chip' : 'mt-card'} />
      <T x="405" y="19" anchor="middle" sm hi={vfio} dim={!vfio}>{vfio ? 'vfio-pci' : 'nvidia.ko'}</T>

      {/* KubeVirt VM Pod */}
      <rect x="14" y="32" width="210" height="142" rx="8" className="mt-card" />
      <rect x="15" y="33" width="208" height="22" rx="7" className="mt-head" />
      <T x="24" y="48" sm dim>KubeVirt VM Pod · 1/job</T>

      <rect x="22" y="64" width="194" height="100" rx="7" className={vfio ? 'mt-card-hi' : 'mt-box'} />
      <Glyph kind="win" x={31} y={74} hi={vfio} />
      <T x="48" y="84" hi={vfio}>Windows VM</T>
      <T x="32" y="104" sm dim>{vfio ? 'nvlddmkm.sys (native)' : 'no direct PCIe device'}</T>
      <T x="32" y="120" sm dim>{vfio ? 'direct RTX BAR + CUDA' : 'host owns GPU driver'}</T>
      <rect x="32" y="132" width={vfio ? 140 : 120} height="22" rx="11" className={vfio ? 'mt-chip' : 'mt-faint'} />
      <T x={vfio ? 102 : 92} y="147" anchor="middle" sm hi={vfio} dim={!vfio}>{vfio ? 'RTX passed through' : 'GPU unavailable'}</T>

      {/* Device Plugin */}
      <rect x="284" y="32" width="162" height="46" rx="7" className={vfio ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="layers" x={293} y={42} hi={vfio} />
      <T x="310" y="52" hi={vfio}>Device Plugin</T>
      <T x="294" y="68" sm dim>{vfio ? 'advertises gpu1' : 'waiting for vfio-pci'}</T>
      <path d="M284 55 H224" className={vfio ? 'mt-line-hi' : 'mt-faint mt-dash'} />
      <Head x={224} y={55} dir="l" hi={vfio} />

      {/* Physical RTX GPU hardware schematic */}
      <rect x="284" y="90" width="162" height="84" rx="8" className={vfio ? 'mt-gpu-hi' : 'mt-gpu'} />
      <T x="295" y="108" hi={vfio}>Physical RTX GPU</T>
      <g transform="translate(294 118)">
        <circle cx="14" cy="16" r="11" className={vfio ? 'mt-line-hi' : 'mt-faint'} />
        <circle cx="14" cy="16" r="3.5" className={vfio ? 'mt-dot' : 'mt-faint'} />
        <circle cx="42" cy="16" r="11" className={vfio ? 'mt-line-hi' : 'mt-faint'} />
        <circle cx="42" cy="16" r="3.5" className={vfio ? 'mt-dot' : 'mt-faint'} />
        <T x="60" y="13" sm hi={vfio} dim={!vfio}>PCIe 01:00.0</T>
        <T x="60" y="28" sm hi={vfio} dim={!vfio}>{vfio ? 'vfio-pci' : 'nvidia.ko'}</T>
      </g>
      <path d="M300 174 v6 M308 174 v6 M316 174 v6 M324 174 v6 M336 174 v6 M344 174 v6 M352 174 v6" className={vfio ? 'mt-line-hi' : 'mt-faint'} />

      {/* VFIO passthrough wire */}
      <path d="M284 134 H216" className={vfio ? 'mt-line-hi' : 'mt-faint mt-dash'} />
      <Head x={216} y={134} dir="l" hi={vfio} />
      <rect x="224" y="108" width="56" height="18" rx="4" className={vfio ? 'mt-chip' : 'mt-chipsolid'} />
      <T x="252" y="120" anchor="middle" sm hi={vfio} dim={!vfio}>{vfio ? 'VFIO' : 'blocked'}</T>

      {/* Host Kernel + IOMMU bar */}
      <path d="M365 174 V188" className={vfio ? 'mt-line-hi' : 'mt-faint'} />
      <rect x="14" y="188" width="432" height="38" rx="7" className="mt-card" />
      <Glyph kind="cpu" x={24} y={201} hi={!vfio} />
      <T x="42" y="211" hi={!vfio}>Linux Kernel</T>
      <T x="134" y="211" sm dim>{vfio ? 'host driver unbound' : 'nvidia.ko on host'}</T>
      <rect x="292" y="196" width="146" height="22" rx="11" className={vfio ? 'mt-chip' : 'mt-faint'} />
      <T x="365" y="210" anchor="middle" sm hi={vfio} dim={!vfio}>IOMMU · DMA isolated</T>
    </svg>
  );
}

// Xpresso.ai DevOps & Kubernetes platform: 0 = Multi-tool CI/CD & Docker cache, 1 = Dynamic K8s runtime.
function Mlops({ s }) {
  const k8s = s >= 1;
  return (
    <svg viewBox="0 0 460 236">
      {/* Top Band: Multi-Tool CI/CD & Multi-Stage Docker */}
      <rect x="2" y="4" width="456" height="88" rx="10" className={!k8s ? 'mt-card-hi' : 'mt-faint'} strokeDasharray={k8s ? '5 4' : undefined} />
      <Glyph kind="git" x={12} y={11} hi={!k8s} />
      <T x="28" y="21" sm hi={!k8s} dim={k8s}>DevOps CI/CD · Multi-Tool Build Pipeline</T>

      <rect x="12" y="30" width="138" height="52" rx="7" className={!k8s ? 'mt-card-hi' : 'mt-card'} />
      <T x="22" y="48" hi={!k8s}>CI/CD Runners</T>
      <T x="22" y="63" sm dim>Azure DevOps</T>
      <T x="22" y="76" sm dim>CodeBuild · Bamboo</T>

      <path d="M150 56 H168" className={!k8s ? 'mt-line-hi' : undefined} /><Head x={168} y={56} hi={!k8s} />

      <rect x="168" y="30" width="146" height="52" rx="7" className={!k8s ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="layers" x={177} y={38} hi={!k8s} />
      <T x="194" y="48" hi={!k8s}>Docker Build</T>
      <T x="178" y="63" sm dim>multi-stage caching</T>
      <T x="178" y="76" sm hi={!k8s} dim={k8s}>6× faster images</T>

      <path d="M314 56 H332" className={!k8s ? 'mt-line-hi' : undefined} /><Head x={332} y={56} hi={!k8s} />

      <rect x="332" y="30" width="116" height="52" rx="7" className={!k8s ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="db" x={341} y={38} hi={!k8s} />
      <T x="358" y="48" hi={!k8s}>Registry</T>
      <T x="342" y="63" sm dim>pinned digests</T>
      <T x="342" y="76" sm dim>signed rollout</T>

      {/* Deploy Arrow */}
      <path d="M390 82 V120" className="mt-line-hi" /><Head x={390} y={120} dir="d" hi />
      <rect x="316" y="97" width="66" height="16" rx="4" className="mt-chipsolid" />
      <T x="349" y="109" anchor="middle" sm hi>deploy</T>

      {/* Bottom Band: Production Kubernetes Cluster */}
      <rect x="2" y="120" width="456" height="114" rx="10" className={k8s ? 'mt-card-hi' : 'mt-faint'} strokeDasharray={!k8s ? '5 4' : undefined} />
      <Glyph kind="k8s" x={12} y={127} hi={k8s} />
      <T x="29" y="137" sm hi={k8s} dim={!k8s}>Production Kubernetes · Multi-Tenant Isolation</T>

      <rect x="12" y="148" width="140" height="74" rx="7" className={k8s ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="shield" x={21} y={157} hi={k8s} />
      <T x="38" y="167" hi={k8s}>Dynamic Ingress</T>
      <T x="22" y="185" sm dim>path-based routing</T>
      <T x="22" y="199" sm dim>RBAC · JWT · auth</T>
      <T x="22" y="214" sm hi={k8s} dim={!k8s}>−75% LB overhead</T>

      <path d="M152 185 H170" className={k8s ? 'mt-line-hi' : undefined} /><Head x={170} y={185} hi={k8s} />

      <rect x="170" y="148" width="144" height="74" rx="7" className={k8s ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="bolt" x={179} y={157} hi={k8s} />
      <T x="196" y="167" hi={k8s}>Service Pods</T>
      <T x="180" y="185" sm dim>FastAPI custom APIs</T>
      <T x="180" y="199" sm dim>ONNX Runtime pods</T>
      <T x="180" y="214" sm dim>pluggable LLM wrap</T>

      <path d="M314 185 H332" className={k8s ? 'mt-line-hi' : undefined} /><Head x={332} y={185} hi={k8s} />

      <rect x="332" y="148" width="116" height="74" rx="7" className={k8s ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="db" x={341} y={157} hi={k8s} />
      <T x="358" y="167" hi={k8s}>Data Layer</T>
      <T x="342" y="185" sm dim>Pachyderm</T>
      <T x="342" y="199" sm dim>MinIO S3</T>
      <T x="342" y="214" sm dim>MLflow · DVC</T>
    </svg>
  );
}

// Xpresso.ai Custom FastAPI + ONNX Inference: 0 = Legacy Flask + framework runtimes, 1 = FastAPI + ONNX.
function FastApiOnnx({ s }) {
  const modern = s >= 1;
  return (
    <svg viewBox="0 0 460 236">
      {/* Top status badge */}
      <rect x="4" y="4" width="180" height="20" rx="10" className={modern ? 'mt-chip' : 'mt-card'} />
      <T x="94" y="18" anchor="middle" sm hi={modern} dim={!modern}>{modern ? 'SHIPPED · FASTAPI + ONNX' : 'LEGACY · FLASK SERVING'}</T>
      <rect x="298" y="4" width="158" height="20" rx="10" className={modern ? 'mt-chip' : 'mt-card'} />
      <T x="377" y="18" anchor="middle" sm hi={modern} dim={!modern}>{modern ? '2× RPS · −75% compute' : 'sync WSGI bottleneck'}</T>

      {/* 1. Auth & Gateway */}
      <rect x="4" y="36" width="114" height="124" rx="8" className="mt-card" />
      <rect x="5" y="37" width="112" height="22" rx="7" className="mt-head" />
      <Glyph kind="shield" x={12} y={42} hi={modern} />
      <T x="28" y="52" sm hi={modern} dim={!modern}>API Edge</T>
      <T x="14" y="78" sm>RBAC · JWT</T>
      <T x="14" y="96" sm dim>rate limiting</T>
      <T x="14" y="114" sm dim>custom routes</T>
      <rect x="14" y="128" width="94" height="20" rx="10" className="mt-box" />
      <T x="61" y="142" anchor="middle" sm dim>REST + WS</T>

      <path d="M118 98 H142" className={modern ? 'mt-line-hi' : undefined} /><Head x={142} y={98} hi={modern} />

      {/* 2. Custom API Microservices */}
      <rect x="142" y="36" width="146" height="124" rx="8" className={modern ? 'mt-card-hi' : 'mt-card'} />
      <rect x="143" y="37" width="144" height="22" rx="7" className={modern ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="bolt" x={150} y={42} hi={modern} />
      <T x="166" y="52" sm hi={modern} dim={!modern}>{modern ? 'FastAPI (ASGI)' : 'Flask (WSGI)'}</T>
      <T x="154" y="78" hi={modern}>{modern ? 'Async Workers' : 'Sync Threads'}</T>
      <T x="154" y="96" sm dim>{modern ? 'non-blocking I/O' : 'blocks on large I/O'}</T>
      <T x="154" y="113" sm dim>{modern ? 'Pydantic schemas' : 'manual validation'}</T>
      <rect x="152" y="128" width="126" height="20" rx="10" className={modern ? 'mt-chip' : 'mt-box'} />
      <T x="215" y="142" anchor="middle" sm hi={modern} dim={!modern}>{modern ? '2× API throughput' : '1× baseline RPS'}</T>

      <path d="M288 98 H312" className={modern ? 'mt-line-hi' : undefined} /><Head x={312} y={98} hi={modern} />

      {/* 3. Model Inference Engine */}
      <rect x="312" y="36" width="144" height="124" rx="8" className={modern ? 'mt-card-hi' : 'mt-card'} />
      <rect x="313" y="37" width="142" height="22" rx="7" className={modern ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="cpu" x={320} y={42} hi={modern} />
      <T x="336" y="52" sm hi={modern} dim={!modern}>{modern ? 'ONNX Runtime' : 'Mixed Runtimes'}</T>
      <T x="324" y="78" hi={modern}>{modern ? 'Unified Graph' : 'TF / Torch / SKL'}</T>
      <T x="324" y="96" sm dim>{modern ? 'auto converter' : 'per-model images'}</T>
      <T x="324" y="113" sm dim>{modern ? '95% standardized' : 'high RAM footprint'}</T>
      <rect x="318" y="128" width="132" height="20" rx="10" className={modern ? 'mt-chip' : 'mt-box'} />
      <T x="384" y="142" anchor="middle" sm hi={modern} dim={!modern}>{modern ? 'up to −50% latency' : 'heavy cold starts'}</T>

      {/* Bottom Summary Strip: Pluggable LLMs + Automated Conversion */}
      <rect x="4" y="176" width="452" height="52" rx="8" className={modern ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="layers" x={16} y={196} hi={modern} />
      <T x="36" y="197" hi={modern}>{modern ? 'Automated ONNX Conversion + Pluggable LLM Wrappers' : 'Fragmented Serving Stack Before Rewrite'}</T>
      <T x="36" y="215" sm dim>{modern ? 'Auto-converts on publish; swaps LLMs behind one eval API.' : 'Separate Flask containers per framework cost 4× compute.'}</T>
    </svg>
  );
}

// Compact technical glyphs (12x12 local coords) used inside architecture diagrams.
const Glyph = ({ kind, x, y, hi }) => {
  const cls = hi ? 'mt-line-hi' : 'mt-faint';
  const paths = {
    git: <><circle cx="3" cy="2.5" r="1.4" /><circle cx="3" cy="9.5" r="1.4" /><circle cx="9" cy="4" r="1.4" /><path d="M3 3.9V8.1M9 5.4C9 7.8 5.2 7.5 3 8.1" /></>,
    shield: <><path d="M6 1L10.5 2.8V6C10.5 8.5 8.5 10.3 6 11C3.5 10.3 1.5 8.5 1.5 6V2.8Z" /><path d="M4.2 6L5.5 7.3L8 4.6" /></>,
    k8s: <><polygon points="6,1 10.5,3.5 10.5,8.5 6,11 1.5,8.5 1.5,3.5" /><circle cx="6" cy="6" r="1.5" /></>,
    win: <><rect x="1.5" y="1.5" width="3.8" height="3.8" rx="0.6" /><rect x="6.7" y="1.5" width="3.8" height="3.8" rx="0.6" /><rect x="1.5" y="6.7" width="3.8" height="3.8" rx="0.6" /><rect x="6.7" y="6.7" width="3.8" height="3.8" rx="0.6" /></>,
    db: <><ellipse cx="6" cy="2.8" rx="4.5" ry="1.6" /><path d="M1.5 2.8V9.2C1.5 10.1 3.5 10.8 6 10.8S10.5 10.1 10.5 9.2V2.8M1.5 6C1.5 6.9 3.5 7.6 6 7.6S10.5 6.9 10.5 6" /></>,
    doc: <><path d="M3 1.5H7.5L10 4V10.5H3Z" /><path d="M4.8 6H8.2M4.8 8H7.2" /></>,
    cloud: <path d="M3.5 9.5H9A2.2 2.2 0 0 0 9.3 5.1A3 3 0 0 0 3.5 4.6A2.3 2.3 0 0 0 3.5 9.5Z" />,
    cpu: <><rect x="3" y="3" width="6" height="6" rx="1" /><path d="M4.5 1V3M7.5 1V3M4.5 9V11M7.5 9V11M1 4.5H3M1 7.5H3M9 4.5H11M9 7.5H11" /></>,
    eye: <><path d="M1 6S3 2.8 6 2.8S11 6 11 6S9 9.2 6 9.2S1 6 1 6Z" /><circle cx="6" cy="6" r="1.5" /></>,
    layers: <><path d="M6 1.5L10.8 4L6 6.5L1.2 4Z" /><path d="M1.2 6.5L6 9L10.8 6.5M1.2 8.8L6 11.2L10.8 8.8" /></>,
    bolt: <path d="M6.8 1L2.2 6.5H5.8L5.2 11L9.8 5.5H6.2Z" />,
  };
  return <g transform={`translate(${x} ${y})`} className={cls} strokeWidth="1.2">{paths[kind]}</g>;
};

// The DataOps layer: SQL/NoSQL/Cloud connectors & WebSocket chunked file upload/download stream
// into content-addressed Pachyderm commits backed by MinIO S3 storage.
const COMMITS = [
  ['v1', '7a2f'],
  ['v2', 'c91e'],
  ['v3', 'e4b0'],
  ['v4', 'f83d'],
];
function DataOps({ s }) {
  const SRC = [['SQL', 'db'], ['NoSQL', 'doc'], ['Cloud', 'cloud']];
  return (
    <svg viewBox="0 0 460 220">
      {/* Left: 3x Data Connectors */}
      {SRC.map(([t, glyph], i) => {
        const hi = s === 0;
        return (
          <g key={t}>
            <rect x="2" y={8 + i * 42} width="88" height="32" rx="6" className={hi ? 'mt-card-hi' : 'mt-card'} />
            <Glyph kind={glyph} x={10} y={18 + i * 42} hi={hi} />
            <T x="28" y={28 + i * 42} sm hi={hi}>{t}</T>
            <path d={`M90 ${24 + i * 42} C106 ${24 + i * 42} 104 66 118 66`} className={hi ? 'mt-line-hi' : 'mt-faint'} />
          </g>
        );
      })}

      {/* Middle: WebSocket File Chunking Engine (Upload / Download) */}
      <rect x="118" y="16" width="104" height="118" rx="8" className={s === 1 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="119" y="17" width="102" height="20" rx="7" className={s === 1 ? 'mt-head-hi' : 'mt-head'} />
      <T x="170" y="31" anchor="middle" sm hi={s === 1} dim={s !== 1}>WS Chunks</T>
      <T x="170" y="53" anchor="middle" sm hi={s === 1}>upload / dl</T>
      {/* Chunk packets */}
      {[0, 1, 2, 3].map((c) => (
        <rect key={c} x={128 + c * 22} y="64" width="18" height="16" rx="3" className={s === 1 ? 'mt-chip' : 'mt-box'} />
      ))}
      <T x="170" y="96" anchor="middle" sm dim>resumable ACK</T>
      <T x="170" y="112" anchor="middle" sm dim>0 timeouts</T>
      <T x="170" y="126" anchor="middle" sm dim>3× connectors</T>

      {/* Bidirectional wire between WS Chunks and Pachyderm/MinIO */}
      <path d="M222 66 H248" className={s >= 1 ? 'mt-line-hi' : undefined} /><Head x={248} y={66} hi={s >= 1} />
      <path d="M248 82 H222" className={s === 1 ? 'mt-line-hi' : 'mt-faint mt-dash'} /><Head x={222} y={82} dir="l" hi={s === 1} />

      {/* Right: Pachyderm + MinIO Content-Addressed DAG */}
      <rect x="248" y="6" width="210" height="140" rx="8" className={s === 2 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="249" y="7" width="208" height="24" rx="7" className="mt-head-hi" />
      <Glyph kind="db" x={256} y={13} hi />
      <T x="273" y="23" sm hi>Pachyderm · MinIO S3</T>
      <path d="M272 60 H434" className="mt-faint" />
      <path d="M322 60 C336 60 336 118 352 118 H418" className={s >= 2 ? 'mt-line-hi' : 'mt-faint mt-dash'} />
      <T x="260" y="46" sm dim>main</T>
      <T x="354" y="135" sm dim>exp-1</T>
      {COMMITS.map(([v, hash], k) => {
        const cx = 274 + k * 48;
        const active = k === s;
        return (
          <g key={v} className={k <= s ? '' : 'mt-gone'}>
            <circle cx={cx} cy="60" r={active ? 8 : 6} className={active ? 'mt-dot' : 'mt-card'} />
            <T x={cx} y="82" anchor="middle" sm dim={!active} hi={active}>{v}</T>
            <T x={cx} y="95" anchor="middle" sm dim>{hash}</T>
          </g>
        );
      })}
      <circle cx="416" cy="118" r="5" className={s >= 2 ? 'mt-card-hi' : 'mt-gone'} />

      {/* Bottom consumers (no Airflow): Data Lineage + FastAPI/ONNX */}
      <path d="M302 146 V168 M404 146 V168" className={s === 3 ? 'mt-line-hi' : undefined} />
      <Head x={302} y={168} dir="d" hi={s === 3} /><Head x={404} y={168} dir="d" hi={s === 3} />

      <rect x="248" y="168" width="102" height="44" rx="7" className={s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <T x="299" y="187" anchor="middle" sm hi={s === 3}>MLflow · DVC</T>
      <T x="299" y="202" anchor="middle" sm dim>pinned SHA</T>

      <rect x="356" y="168" width="102" height="44" rx="7" className={s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <T x="407" y="187" anchor="middle" sm hi={s === 3}>FastAPI · ONNX</T>
      <T x="407" y="202" anchor="middle" sm dim>2× RPS serve</T>

      <rect x="2" y="168" width="220" height="44" rx="7" className="mt-card" />
      <Glyph kind="layers" x={12} y={184} hi />
      <T x="30" y="187" sm hi>Chunked WS + SHA Lineage</T>
      <T x="30" y="203" sm dim>large files · SHA lineage</T>
    </svg>
  );
}

// RISC-V: RV64IMA 2-wide superscalar timing waveform with Sv48 PTW, 2-way caches, and AXI4 bridge.
const RV = [
  ['IF', '2-wide fetch @ 0x0040 via 2-way I$ + BP'],
  ['ID', 'decode + pair independent Slot A & B'],
  ['EX', 'Slot A addr x2+8 · Slot B ALU x3+x1'],
  ['MEM', 'Sv48 PTW → 2-way D$ → AXI4 (Slot A)'],
  ['WB', 'retire 2 insts: write x5 & x6'],
];
function Riscv({ s }) {
  const x0 = 64;
  const cw = 72;
  const curX = x0 + s * cw + cw / 2;
  const clk = Array.from({ length: 5 }, (_, i) => {
    const x = x0 + i * cw;
    return `M${x} 44 V30 H${x + cw / 2} V44 H${x + cw}`;
  }).join(' ');
  const slotBActive = s !== 3;
  return (
    <svg viewBox="0 0 440 200">
      <rect x="2" y="2" width="436" height="148" rx="8" className="mt-card" />
      <rect x="3" y="3" width="434" height="20" rx="7" className="mt-head" />
      <Glyph kind="cpu" x={8} y={7} hi />
      <T x="24" y="16" sm hi>RV64IMA</T>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={`M${x0 + i * cw} 23 V150`} className="mt-faint" strokeDasharray="2 3" />
          <T x={x0 + i * cw + cw / 2} y="16" anchor="middle" sm hi={i === s} dim={i !== s}>{`C${i + 1}`}</T>
        </g>
      ))}
      <path d="M2 52 H438 M2 82 H438 M2 114 H438" className="mt-faint" />
      <path d="M60 23 V150" className="mt-faint" />
      <T x="10" y="41" sm dim>CLK</T>
      <T x="10" y="71" sm dim>SLOTA</T>
      <T x="10" y="102" sm dim>SLOTB</T>
      <T x="10" y="136" sm dim>PIPE</T>
      <path d={clk} className="mt-wave" />
      <path d={`M${x0} 67 L${x0 + 6} 58 H428 L434 67 L428 76 H${x0 + 6} Z`} className="mt-bus-hi" />
      <T x={x0 + 180} y="71" anchor="middle" sm hi>ld x5, 8(x2)  @ 0x0040</T>
      <path d={`M${x0} 98 L${x0 + 6} 89 H428 L434 98 L428 107 H${x0 + 6} Z`} className={slotBActive ? 'mt-bus-hi' : 'mt-bus'} />
      <T x={x0 + 180} y="102" anchor="middle" sm hi={slotBActive} dim={!slotBActive}>add x6, x3, x1 @ 0x0044 (2-wide)</T>
      {RV.map(([stage], i) => {
        const bx = x0 + i * cw + 4;
        const active = i === s;
        return (
          <g key={stage}>
            <rect x={bx} y="122" width={cw - 8} height="20" rx="4" className={active ? 'mt-bus-hi' : i < s ? 'mt-box' : 'mt-bus'} />
            <T x={bx + (cw - 8) / 2} y="136" anchor="middle" sm hi={active} dim={!active}>{stage}</T>
          </g>
        );
      })}
      <path d={`M${curX} 23 V150`} className="mt-cursor" />
      <circle cx={curX} cy="23" r="3" className="mt-dot" />
      <rect x="2" y="156" width="138" height="22" rx="5" className={s === 0 || s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <T x="71" y="171" anchor="middle" sm hi={s === 0 || s === 3} dim={s !== 0 && s !== 3}>Sv48 PTW · TLB</T>
      <rect x="150" y="156" width="140" height="22" rx="5" className={s === 0 || s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <T x="220" y="171" anchor="middle" sm hi={s === 0 || s === 3} dim={s !== 0 && s !== 3}>2-way I$ / D$</T>
      <rect x="300" y="156" width="138" height="22" rx="5" className={s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <T x="369" y="171" anchor="middle" sm hi={s === 3} dim={s !== 3}>AXI4 Bridge</T>
      <T x="4" y="195" sm hi>{`${s + 1}. ${RV[s][0]}:`}</T>
      <T x="62" y="195" sm dim>{RV[s][1]}</T>
    </svg>
  );
}

// A vision-language model: sample scene cut into 4x4 patches, encoded by ViT, projected by MLP adapter into LLM tokens.
function Vlm({ s }) {
  const grid = 'M30 14 V126 M58 14 V126 M86 14 V126 M2 42 H114 M2 70 H114 M2 98 H114';
  return (
    <svg viewBox="0 0 440 200">
      <rect x="2" y="14" width="112" height="112" rx="6" className="mt-scene-sky" />
      <circle cx="84" cy="40" r="14" className="mt-scene-sun" />
      <path d="M2 126 L38 72 L72 104 L96 82 L114 102 V126 Z" className="mt-scene-mtn" />
      <path d="M2 126 L28 96 L58 118 L86 92 L114 126 Z" className="mt-scene-mtn2" />
      <rect x="2" y="14" width="112" height="112" rx="6" className={s === 0 ? 'mt-line-hi' : undefined} />
      <path d={grid} className={s === 0 ? 'mt-line-hi' : 'mt-faint'} />
      <T x="2" y="144" sm hi={s === 0} dim={s !== 0}>16 image patches</T>
      <path d="M114 70 H136" className={s === 1 ? 'mt-line-hi' : undefined} /><Head x={136} y={70} hi={s === 1} />
      <rect x="136" y="34" width="90" height="72" rx="7" className={s === 1 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="137" y="35" width="88" height="20" rx="6" className={s === 1 ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="eye" x={144} y={39} hi={s === 1} />
      <T x="188" y="49" anchor="middle" sm hi={s === 1} dim={s !== 1}>ViT</T>
      <T x="181" y="74" anchor="middle" sm hi={s === 1}>vision</T>
      <T x="181" y="90" anchor="middle" sm dim>patch embed</T>
      <path d="M226 70 H248" className={s === 2 ? 'mt-line-hi' : undefined} /><Head x={248} y={70} hi={s === 2} />
      <rect x="248" y="44" width="72" height="52" rx="7" className={s === 2 ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="bolt" x={278} y={50} hi={s === 2} />
      <T x="284" y="74" anchor="middle" sm hi={s === 2}>adapter</T>
      <T x="284" y="88" anchor="middle" sm dim>MLP proj</T>
      <path d="M320 70 H342" className={s === 3 ? 'mt-line-hi' : undefined} /><Head x={342} y={70} hi={s === 3} />
      <rect x="342" y="22" width="96" height="96" rx="8" className={s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="343" y="23" width="94" height="20" rx="7" className={s === 3 ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="layers" x={350} y={27} hi={s === 3} />
      <T x="396" y="37" anchor="middle" sm hi={s === 3} dim={s !== 3}>LLM</T>
      <T x="390" y="66" anchor="middle" sm hi={s === 3}>decoder</T>
      <T x="390" y="82" anchor="middle" sm dim>self-attn</T>
      {[0, 1, 2].map((r) => (
        <rect key={r} x="358" y={92 + r * 7} width={64 - r * 10} height="4" rx="2" className={s === 3 ? 'mt-chip' : 'mt-faint'} />
      ))}
      <T x="136" y="144" sm dim>unified multimodal token stream</T>
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <rect x={136 + k * 26} y="154" width="22" height="24" rx="4" className={s >= 2 ? `mt-tok-${k}` : 'mt-faint mt-dash'} />
          <T x={147 + k * 26} y="170" anchor="middle" sm dim>{`v${k + 1}`}</T>
        </g>
      ))}
      {[['what', 244, 46], ['is', 294, 28], ['this?', 326, 52]].map(([t, x, w]) => (
        <g key={t}><rect x={x} y="154" width={w} height="24" rx="4" className={s === 3 ? 'mt-card-hi' : 'mt-card'} /><T x={x + w / 2} y="170" anchor="middle" sm hi={s === 3}>{t}</T></g>
      ))}
      <T x="136" y="194" sm dim>projected visual embeddings + text prompt</T>
    </svg>
  );
}

// A generic pull loop: ask, hand out, run in a fresh VM, report and destroy.
const LOOP = [['runner', 'asks for a job', 2, 8], ['job service', 'hands one out', 262, 8], ['fresh VM', 'runs the job', 262, 136], ['result reported', 'VM destroyed', 2, 136]];
function PullLoop({ s }) {
  return (
    <svg viewBox="0 0 440 190">
      {LOOP.map(([t, sub, x, y], i) => <Box key={t} x={x} y={y} w={176} h={46} title={t} sub={sub} hi={i === s} />)}
      <path d="M178 31 H262 M350 54 V136 M262 159 H178 M90 136 V54" />
      <Head x={262} y={31} /><Head x={350} y={136} dir="d" /><Head x={178} y={159} dir="l" /><Head x={90} y={54} dir="u" />
      <T x="220" y="92" anchor="middle" sm dim>once per job;</T>
      <T x="220" y="108" anchor="middle" sm dim>no VM is reused</T>
    </svg>
  );
}

// Push versus pull: 0 = Legacy Push (pierced firewall), 1 = Shipped Pull (0 inbound).
function PushPull({ s }) {
  const pull = s >= 1;
  return (
    <svg viewBox="0 0 460 236">
      {/* Left: Legacy Push (rejected) */}
      <rect x="8" y="4" width="104" height="20" rx="10" className={!pull ? 'mt-chip' : 'mt-card'} />
      <T x="60" y="18" anchor="middle" sm hi={!pull} dim={pull}>LEGACY · PUSH</T>

      <rect x="14" y="34" width="196" height="52" rx="8" className={!pull ? 'mt-card-hi' : 'mt-card'} />
      <rect x="15" y="35" width="194" height="20" rx="7" className={!pull ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="git" x={22} y={39} hi={!pull} />
      <T x="38" y="49" sm hi={!pull} dim={pull}>CI Controller</T>
      <T x="24" y="73" sm dim>ARC / inbound webhook</T>

      {/* Pierced firewall */}
      <path d="M8 118 H94 M130 118 H216" className="mt-wall" />
      <path d="M112 86 V152" className={!pull ? 'mt-line-hi' : 'mt-faint'} />
      <Head x={112} y={152} dir="d" hi={!pull} />
      <rect x="118" y="100" width="100" height="18" rx="4" className={!pull ? 'mt-chip' : 'mt-chipsolid'} />
      <T x="168" y="113" anchor="middle" sm hi={!pull} dim={pull}>open port 443</T>

      <rect x="14" y="152" width="196" height="52" rx="8" className={!pull ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="k8s" x={23} y={163} hi={!pull} />
      <T x="40" y="173" hi={!pull}>Runner cluster</T>
      <T x="24" y="192" sm dim>exposed ingress surface</T>
      <T x="112" y="224" anchor="middle" sm hi={!pull} dim={pull}>firewall pierced for control</T>

      {/* Center divider */}
      <path d="M230 8 V228" className="mt-faint" strokeDasharray="3 4" />

      {/* Right: Shipped Pull (selected) */}
      <rect x="244" y="4" width="108" height="20" rx="10" className={pull ? 'mt-chip' : 'mt-card'} />
      <T x="298" y="18" anchor="middle" sm hi={pull} dim={!pull}>SHIPPED · PULL</T>

      <rect x="250" y="34" width="196" height="52" rx="8" className={pull ? 'mt-card-hi' : 'mt-card'} />
      <rect x="251" y="35" width="194" height="20" rx="7" className={pull ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="shield" x={258} y={39} hi={pull} />
      <T x="274" y="49" sm hi={pull} dim={!pull}>Job Query Service</T>
      <T x="260" y="73" sm dim>no inbound access</T>

      {/* Solid unbroken firewall */}
      <path d="M244 118 H452" className="mt-wall" />
      <rect x="248" y="108" width="74" height="18" rx="4" className="mt-chipsolid" />
      <T x="285" y="121" anchor="middle" sm hi={pull} dim={!pull}>0 INBOUND</T>

      <path d="M348 152 V86" className={pull ? 'mt-line-hi' : 'mt-faint'} />
      <Head x={348} y={86} dir="u" hi={pull} />
      <rect x="354" y="96" width="104" height="18" rx="4" className={pull ? 'mt-chip' : 'mt-chipsolid'} />
      <T x="406" y="109" anchor="middle" sm hi={pull} dim={!pull}>outbound pull</T>

      <rect x="250" y="152" width="196" height="52" rx="8" className={pull ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="k8s" x={259} y={163} hi={pull} />
      <T x="276" y="173" hi={pull}>Runner cluster</T>
      <T x="260" y="192" sm dim>outbound poll</T>
      <T x="348" y="224" anchor="middle" sm hi={pull} dim={!pull}>closed firewall · zero inbound</T>
    </svg>
  );
}

// STRIDE threat boundaries on a bare-metal CI cluster: 0..5 inspect S/T/R/I/D/E, 6 = overview.
const STRIDE = [
  ['S', 'Spoofing', 'Forged webhook or runner identity', 'Authenticated webhooks + short-lived tokens', 119, 55, 'source'],
  ['T', 'Tampering', 'Altered VM base images or artifacts', 'Immutable signed Windows images per job', 288, 159, 'images'],
  ['R', 'Repudiation', 'Untraced job execution or changes', 'Append-only audit log + Prometheus metrics', 205, 85, 'audit'],
  ['I', 'Info Disclosure', 'Leaked CI secrets or build logs', 'Scoped per-job tokens + restricted egress', 442, 154, 'secrets'],
  ['D', 'Denial of Service', 'Runaway job hogging a GPU', 'Hard job timeouts + VM teardown on exit', 306, 108, 'vm'],
  ['E', 'Elevation', 'Untrusted PR escaping to host', 'A fresh, isolated VM per job', 442, 28, 'vm'],
];
function Stride({ s }) {
  const cur = STRIDE[s];
  const hit = cur ? cur[6] : null;
  return (
    <svg viewBox="0 0 460 246">
      <rect x="124" y="4" width="332" height="180" rx="10" className="mt-faint" strokeDasharray="5 4" />
      <Glyph kind="k8s" x={134} y={10} hi={s === 6} />
      <T x="150" y="20" sm dim>A CI cluster that runs other people’s code</T>

      {/* External Source Host */}
      <rect x="4" y="28" width="96" height="56" rx="8" className={hit === 'source' ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="git" x={13} y={38} hi={hit === 'source'} />
      <T x="30" y="48" hi={hit === 'source'}>GitHub</T>
      <T x="14" y="67" sm dim>PR webhooks</T>

      <path d="M100 55 H138" className={hit === 'source' ? 'mt-line-hi' : undefined} />
      <Head x={138} y={55} hi={hit === 'source'} />

      {/* Control Plane */}
      <rect x="138" y="28" width="134" height="46" rx="7" className={hit === 'source' || hit === 'audit' ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="shield" x={147} y={38} hi={hit === 'source' || hit === 'audit'} />
      <T x="164" y="48" hi={hit === 'source' || hit === 'audit'}>Job Service</T>
      <T x="148" y="64" sm dim>authenticated</T>

      <path d="M205 74 V96" className={hit === 'audit' ? 'mt-line-hi' : undefined} />
      <Head x={205} y={96} dir="d" hi={hit === 'audit'} />
      <rect x="138" y="96" width="134" height="34" rx="7" className={hit === 'audit' ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="doc" x={147} y={107} hi={hit === 'audit'} />
      <T x="164" y="117" hi={hit === 'audit'}>Audit Log</T>

      <rect x="138" y="142" width="134" height="34" rx="7" className={hit === 'images' ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="db" x={147} y={153} hi={hit === 'images'} />
      <T x="164" y="163" hi={hit === 'images'}>Base Images</T>

      {/* Execution Zone */}
      <path d="M272 51 H306" className={hit === 'vm' ? 'mt-line-hi' : undefined} />
      <Head x={306} y={51} hi={hit === 'vm'} />
      <path d="M272 159 H288 V86 H306" className={hit === 'images' ? 'mt-line-hi' : undefined} />
      <Head x={306} y={86} hi={hit === 'images'} />

      <rect x="306" y="28" width="136" height="80" rx="8" className={hit === 'vm' ? 'mt-card-hi' : 'mt-card'} />
      <rect x="307" y="29" width="134" height="20" rx="7" className={hit === 'vm' ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="win" x={315} y={33} hi={hit === 'vm'} />
      <T x="331" y="43" sm hi={hit === 'vm'} dim={hit !== 'vm'}>Runner VM</T>
      <T x="316" y="68" sm>untrusted PR code</T>
      <T x="316" y="85" sm dim>VM per job</T>
      <T x="320" y="100" sm dim>destroyed per job</T>

      <path d="M374 108 V132" className={hit === 'secrets' ? 'mt-line-hi' : undefined} />
      <Head x={374} y={132} dir="d" hi={hit === 'secrets'} />

      <rect x="306" y="132" width="136" height="44" rx="7" className={hit === 'secrets' ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="layers" x={315} y={142} hi={hit === 'secrets'} />
      <T x="332" y="152" hi={hit === 'secrets'}>Secrets &amp; Logs</T>
      <T x="316" y="168" sm dim>scoped tokens</T>

      {/* STRIDE Boundary Badges */}
      {STRIDE.map(([l, , , , x, y], i) => {
        const active = i === s;
        return (
          <g key={l}>
            <circle cx={x} cy={y} r="10.5" className={active ? 'mt-box-hi' : 'mt-chipsolid'} />
            <T x={x} y={y + 4} anchor="middle" sm hi={active}>{l}</T>
          </g>
        );
      })}

      {/* Threat & Mitigation Inspector Bar */}
      <rect x="4" y="194" width="452" height="48" rx="8" className={cur ? 'mt-card-hi' : 'mt-card'} />
      {cur ? (
        <g>
          <circle cx="26" cy="218" r="11" className="mt-chip" />
          <T x="26" y="222" anchor="middle" sm hi>{cur[0]}</T>
          <T x="46" y="213" hi>{`${cur[1]} — ${cur[2]}`}</T>
          <T x="46" y="231" sm dim>{`Mitigation: ${cur[3]}`}</T>
        </g>
      ) : (
        <g>
          <Glyph kind="shield" x={16} y={212} hi />
          <T x="36" y="213" hi>STRIDE Threat Model — 6 boundary controls</T>
          <T x="36" y="231" sm dim>Click S, T, R, I, D, or E below to inspect threats.</T>
        </g>
      )}
    </svg>
  );
}

// Head reconstruction: side-by-side FLAME (5,023) vs GNM (17,821) topology density comparison.
function makeTri(step, rows, cols, seed) {
  const rr = (i) => { const x = Math.sin(i * 78.233 + seed) * 43758.5453; return x - Math.floor(x); };
  const pts = [];
  for (let r = 0; r <= rows; r++) {
    const row = [];
    for (let c = 0; c <= cols; c++) row.push([38 + c * step + (rr(r * 31 + c) - 0.5) * (step * 0.36) + (r % 2) * (step * 0.5), 14 + r * step + (rr(r * 17 + c * 3) - 0.5) * (step * 0.36)]);
    pts.push(row);
  }
  const tri = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const [a1, b1, c1, d1] = [pts[r][c], pts[r][c + 1], pts[r + 1][c], pts[r + 1][c + 1]];
    tri.push(`M${a1[0].toFixed(1)} ${a1[1].toFixed(1)} L${b1[0].toFixed(1)} ${b1[1].toFixed(1)} L${d1[0].toFixed(1)} ${d1[1].toFixed(1)} Z M${a1[0].toFixed(1)} ${a1[1].toFixed(1)} L${c1[0].toFixed(1)} ${c1[1].toFixed(1)} L${d1[0].toFixed(1)} ${d1[1].toFixed(1)}`);
  }
  return tri.join(' ');
}
const FLAME_TRI = makeTri(24, 7, 6, 1);
const GNM_TRI = makeTri(11, 16, 13, 3);
const LANDMARKS = [[76, 84], [88, 81], [98, 84], [122, 84], [132, 81], [144, 84], [110, 92], [104, 112], [116, 112], [94, 132], [110, 136], [126, 132], [110, 168]];

function Mesh() {
  const head = 'M110 22 C146 22 166 50 166 86 C166 112 160 132 148 148 C136 164 124 174 110 174 C96 174 84 164 72 148 C60 132 54 112 54 86 C54 50 74 22 110 22 Z';
  return (
    <svg viewBox="0 0 400 200">
      <defs>
        <clipPath id="headclip-l"><path d={head} /></clipPath>
        <clipPath id="headclip-r"><path d={head} /></clipPath>
      </defs>
      <g transform="translate(-34 0)">
        <T x="110" y="13" anchor="middle" sm dim>FLAME · 5,023 verts</T>
        <path d={head} className="mt-box" />
        <g clipPath="url(#headclip-l)">
          <path d={FLAME_TRI} className="mt-wire" />
        </g>
        <path d={head} className="mt-faint" />
      </g>
      <path d="M144 96 H238" className="mt-line-hi" /><Head x={238} y={96} hi />
      <rect x="146" y="64" width="90" height="22" rx="11" className="mt-chip" />
      <T x="191" y="79" anchor="middle" sm hi>3.5× denser</T>
      <T x="191" y="114" anchor="middle" sm dim>253 id · 383 expr</T>
      <T x="191" y="128" anchor="middle" sm dim>FEED · photo loss</T>
      <g transform="translate(196 0)">
        <T x="110" y="13" anchor="middle" sm hi>GNM · 17,821 verts</T>
        <path d="M96 168 V192 M124 168 V192" className="mt-outline" />
        <path d={head} className="mt-head-shade" />
        <g clipPath="url(#headclip-r)">
          <path d={GNM_TRI} className="mt-wire-dense" />
          <path d="M76 84 q11 -6 22 0 q-11 5 -22 0 Z M122 84 q11 -6 22 0 q-11 5 -22 0 Z M110 88 L104 112 h12 M94 132 q16 8 32 0" className="mt-feature" />
          {LANDMARKS.map(([lx, ly], i) => <circle key={i} cx={lx} cy={ly} r="2.2" className="mt-lm" />)}
          <path d="M40 0 H180" className="mt-scan" />
        </g>
        <path d={head} className="mt-outline" />
      </g>
    </svg>
  );
}

// Generic pull-based CI: GitHub workflow -> job service <- outbound pull
// from a VM with a GPU (conceptual; no internal details).
function JobQuery({ s }) {
  return (
    <svg viewBox="0 0 470 240">
      <rect x="2" y="20" width="108" height="72" rx="8" className={s === 0 || s === 4 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="3" y="21" width="106" height="22" rx="7" className={s === 0 || s === 4 ? 'mt-head-hi' : 'mt-head'} />
      <Glyph kind="git" x={10} y={26} hi={s === 0 || s === 4} />
      <T x="26" y="36" sm hi={s === 0 || s === 4} dim={s !== 0 && s !== 4}>GitHub</T>
      <T x="12" y="61" sm>PyTorch CI</T>
      <T x="12" y="78" sm dim>workflow</T>
      <g className={s === 4 ? '' : 'mt-gone'}>
        <rect x="10" y="104" width="92" height="24" rx="12" className="mt-chip" />
        <Check x={24} y={116} />
        <T x="62" y="120" anchor="middle" sm hi>passed</T>
      </g>
      <path d="M110 56 H138" className={s === 0 ? 'mt-line-hi' : undefined} /><Head x={138} y={56} hi={s === 0} />

      {/* Workflow run enters the queue */}
      <rect x="138" y="18" width="132" height="44" rx="7" className={s === 0 ? 'mt-card-hi' : 'mt-card'} />
      <Glyph kind="shield" x={146} y={28} hi={s === 0} />
      <T x="163" y="37" sm hi={s === 0}>workflow run</T>
      <T x="163" y="52" sm dim>triggered</T>
      <path d="M204 62 V80" className={s <= 1 ? 'mt-line-hi' : undefined} /><Head x={204} y={80} dir="d" hi={s <= 1} />

      {/* Pull-based job service */}
      <rect x="138" y="80" width="132" height="122" rx="8" className={s <= 1 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="139" y="81" width="130" height="22" rx="7" className={s <= 1 ? 'mt-head-hi' : 'mt-head'} />
      <T x="148" y="96" sm hi={s <= 1}>job query service</T>
      {[0, 1, 2].map((k) => (
        <rect key={k} x="148" y={112 + k * 27} width="112" height="20" rx="5"
          className={k === 0 && s <= 1 ? 'mt-box-hi' : k === 0 ? 'mt-faint mt-dash' : 'mt-box'} />
      ))}
      <T x="156" y="126" sm hi={s <= 1}>{s <= 1 ? 'job: test' : 'dispatched'}</T>
      <T x="156" y="153" sm dim>job: queued</T>
      <T x="156" y="180" sm dim>job: queued</T>
      <T x="204" y="220" anchor="middle" sm dim>pull-based</T>

      {/* Firewall / K8s NetworkPolicy barrier */}
      <path d="M292 10 V230" className="mt-wall" strokeDasharray="6 4" />
      <rect x="267" y="150" width="50" height="20" rx="4" className="mt-chipsolid" />
      

      {/* GPU hosts */}
      <rect x="312" y="6" width="156" height="228" rx="10" className="mt-card" />
      <rect x="313" y="7" width="154" height="24" rx="9" className="mt-head" />
      <Glyph kind="k8s" x={319} y={13} hi={s >= 1} />
      <T x="335" y="23" sm dim>GPU hosts</T>

      <rect x="324" y="42" width="132" height="44" rx="7" className={s === 1 || s === 2 ? 'mt-card-hi' : 'mt-box'} />
      <T x="334" y="60" sm hi={s === 1 || s === 2}>runner pod</T>
      <T x="334" y="76" sm dim>outbound pull</T>
      <path d="M324 64 H298 V122 H270" className="mt-line-hi" /><Head x={270} y={122} dir="l" hi />
      <circle cx={s === 1 ? 284 : 308} cy={s === 1 ? 122 : 64} r="4.5" className={`mt-dot ${s === 1 || s === 2 ? '' : 'mt-gone'}`} />

      <path d="M390 86 V108" className={s >= 2 ? 'mt-line-hi' : undefined} /><Head x={390} y={108} dir="d" hi={s >= 2} />
      <rect x="324" y="108" width="132" height="114" rx="7" className={s === 3 ? 'mt-card-hi' : 'mt-box'} />
      <Glyph kind="win" x={332} y={117} hi={s === 3} />
      <T x="348" y="127" sm hi={s === 3}>Windows VM</T>
      <T x="334" y="142" sm dim>KubeVirt · 1/job</T>
      {s === 3 ? <Spin x={442} y={126} /> : s === 4 ? <Check x={442} y={126} /> : <Wait x={442} y={126} />}
      <g transform="translate(334 154)">
        <rect x="0" y="0" width="112" height="44" rx="5" className={s === 3 ? 'mt-gpu-hi' : 'mt-gpu'} />
        <circle cx="24" cy="22" r="13" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} />
        <circle cx="24" cy="22" r="4" className={s === 3 ? 'mt-dot' : 'mt-faint'} />
        <circle cx="62" cy="22" r="13" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} />
        <circle cx="62" cy="22" r="4" className={s === 3 ? 'mt-dot' : 'mt-faint'} />
        <T x="95" y="19" anchor="middle" sm hi={s === 3}>GPU</T>
        <T x="95" y="33" anchor="middle" sm dim>dedicated</T>
        <path d="M12 44 v5 M18 44 v5 M24 44 v5 M30 44 v5 M42 44 v5 M48 44 v5 M54 44 v5 M60 44 v5" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} />
      </g>
    </svg>
  );
}

// Simplified 3-node Home page overviews (detailed ADRs live on /work/rtx-ci/ and /work/xpresso/).
function RtxOverview() {
  return (
    <svg viewBox="0 0 460 154">
      <rect x="4" y="18" width="122" height="88" rx="8" className="mt-card" />
      <rect x="5" y="19" width="120" height="22" rx="7" className="mt-head" />
      <Glyph kind="git" x={12} y={24} hi />
      <T x="29" y="34" sm hi>GitHub</T>
      <T x="14" y="63">PyTorch CI</T>
      <T x="14" y="83" sm dim>PyTorch CI</T>

      <path d="M126 62 H154" className="mt-line-hi" /><Head x={154} y={62} hi />

      <rect x="154" y="18" width="132" height="88" rx="8" className="mt-card-hi" />
      <rect x="155" y="19" width="130" height="22" rx="7" className="mt-head-hi" />
      <Glyph kind="shield" x={162} y={24} hi />
      <T x="179" y="34" sm hi>Job Service</T>
      <T x="164" y="63" hi>Pull Queue</T>
      <T x="164" y="83" sm dim>outbound only</T>

      <path d="M306 12 V114" className="mt-wall" strokeDasharray="5 4" />
      <path d="M326 62 H286" className="mt-line-hi" /><Head x={286} y={62} dir="l" hi />

      <rect x="326" y="18" width="130" height="88" rx="8" className="mt-card-hi" />
      <rect x="327" y="19" width="128" height="22" rx="7" className="mt-head-hi" />
      <Glyph kind="win" x={334} y={24} hi />
      <T x="351" y="34" sm hi>Windows VM</T>
      <T x="336" y="63" hi>Dedicated GPU</T>
      <T x="336" y="83" sm dim>KubeVirt · 1/job</T>

      <T x="4" y="139" sm dim>pull dispatch · ephemeral bare-metal VMs</T>
      <rect x="374" y="125" width="82" height="20" rx="10" className="mt-chipsolid" />
      <T x="415" y="139" anchor="middle" sm hi>0 inbound</T>
    </svg>
  );
}

function XpressoOverview() {
  return (
    <svg viewBox="0 0 460 154">
      <rect x="4" y="18" width="138" height="88" rx="8" className="mt-card-hi" />
      <rect x="5" y="19" width="136" height="22" rx="7" className="mt-head-hi" />
      <Glyph kind="db" x={12} y={24} hi />
      <T x="29" y="34" sm hi>DataOps</T>
      <T x="14" y="63" hi>Pachyderm</T>
      <T x="14" y="83" sm dim>MinIO · WS chunks</T>

      <path d="M142 62 H161" className="mt-line-hi" /><Head x={161} y={62} hi />

      <rect x="161" y="18" width="138" height="88" rx="8" className="mt-card-hi" />
      <rect x="162" y="19" width="136" height="22" rx="7" className="mt-head-hi" />
      <Glyph kind="bolt" x={169} y={24} hi />
      <T x="186" y="34" sm hi>Serving</T>
      <T x="171" y="63" hi>FastAPI · ONNX</T>
      <T x="171" y="83" sm dim>2× RPS · −75% cost</T>

      <path d="M299 62 H318" className="mt-line-hi" /><Head x={318} y={62} hi />

      <rect x="318" y="18" width="138" height="88" rx="8" className="mt-card" />
      <rect x="319" y="19" width="136" height="22" rx="7" className="mt-head" />
      <Glyph kind="k8s" x={326} y={24} hi />
      <T x="343" y="34" sm hi>DevOps · K8s</T>
      <T x="328" y="63">Dynamic Ingress</T>
      <T x="328" y="83" sm dim>6× faster builds</T>

      <T x="230" y="139" anchor="middle" sm dim>3× connectors · 95% ONNX · multi-tenant Kubernetes</T>
    </svg>
  );
}

const MOTIFS = { api: Api, pipeline: Pipeline, gpuvm: GpuVm, mlops: Mlops, fastapionnx: FastApiOnnx, dataops: DataOps, jobquery: JobQuery, rtxoverview: RtxOverview, xpressooverview: XpressoOverview, mesh: Mesh, riscv: Riscv, vlm: Vlm, pullloop: PullLoop, pushpull: PushPull, stride: Stride };
const STEPS = { api: [4, 900, 3], pipeline: [5, 1100, 4], gpuvm: [2, 2200, 1], mlops: [2, 2200, 1], fastapionnx: [2, 2200, 1], dataops: [4, 1300, 3], jobquery: [5, 1300, 4], riscv: [5, 1300, 4], vlm: [4, 1300, 3], pullloop: [4, 1200, 1], pushpull: [2, 2200, 1], stride: [7, 1600, 6] };
const STEP_LABELS = {
  jobquery: ['Queued', 'Pull', 'Assigned', 'VM + GPU', 'Passed'],
  dataops: ['Connectors', 'WS Chunks', 'Pachyderm', 'Serving'],
  fastapionnx: ['Legacy Flask', 'FastAPI + ONNX'],
  mlops: ['CI/CD Builds', 'K8s Runtime'],
  riscv: ['Fetch', 'Decode', 'Execute', 'Memory', 'Write back'],
  vlm: ['Patches', 'Encoder', 'Adapter', 'LLM'],
  pullloop: ['Ask', 'Hand out', 'Run VM', 'Destroy'],
  pushpull: ['Legacy Push', 'Shipped Pull'],
  gpuvm: ['Host Driver', 'VFIO Passthrough'],
  stride: ['S', 'T', 'R', 'I', 'D', 'E', 'All'],
};

export const DIAGRAM_NAMES = Object.keys(MOTIFS);

export function Motif({ name, tone = 'accent', className = '' }) {
  const M = MOTIFS[name];
  const [n, ms, rest] = STEPS[name] || [1, 0, 0];
  return (
    <div className={`motif ${className}`} style={{ '--hi': `var(--${tone})` }} aria-hidden="true"
      data-steps={n > 1 ? n : undefined} data-ms={n > 1 ? ms : undefined} data-rest={n > 1 ? rest : undefined} data-step={n > 1 ? rest : undefined}>
      {Array.from({ length: n }, (_, k) => <div key={k} className="mt-f" data-k={k}><M s={k} /></div>)}
    </div>
  );
}

// Resting architectural blueprint (zero idle motion). Pass interactive={true} to enable click-to-inspect states.
export function StaticMotif({ name, tone = 'accent', step, interactive = false, className = '' }) {
  const M = MOTIFS[name];
  const [n, , rest] = STEPS[name] || [1, 0, 0];
  const s = step !== undefined ? step : rest;
  if (interactive && n > 1) {
    return (
      <div className={`motif ${className}`} style={{ '--hi': `var(--${tone})` }} aria-hidden="true"
        data-steps={n} data-no-auto="1" data-rest={rest} data-step={s}>
        {Array.from({ length: n }, (_, k) => <div key={k} className="mt-f" data-k={k}><M s={k} /></div>)}
      </div>
    );
  }
  return (
    <div className={`motif ${className}`} style={{ '--hi': `var(--${tone})` }} aria-hidden="true">
      <div className="mt-f"><M s={s} /></div>
    </div>
  );
}

export function MotifSteps({ name, tone = 'accent', compact = false, className = '' }) {
  const labels = STEP_LABELS[name];
  if (!labels) return null;
  const [, , rest] = STEPS[name] || [1, 0, 0];
  return (
    <div className={`mt-steps ${className}`} style={{ '--hi': `var(--${tone})` }} role="group" aria-label="Inspect diagram state">
      {labels.map((label, k) => (
        <button key={label} type="button" data-step-btn={k} aria-pressed={k === rest ? 'true' : 'false'} className="mt-step-btn">
          {!compact && <span className="mt-step-num" aria-hidden="true">{k + 1}</span>}{label}
        </button>
      ))}
    </div>
  );
}
