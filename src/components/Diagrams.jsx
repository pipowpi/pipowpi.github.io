// Diagrams: small labelled drawings of the systems this site is about, drawn literally so each one
// reads as the real thing. Every one shows work Gopi did or exactly what its section covers:
// an API service, a CI pipeline with a Windows RTX lane, a VM with a passed-through GPU on Kubernetes,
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

// CI/CD: a push triggers build, two test jobs (one on a Windows RTX runner) and ship. Below, the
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
      <rect x="2" y="44" width="70" height="30" rx="15" /><T x="37" y="63" anchor="middle" sm>push</T>
      <Job x={88} y={42} w={104} name="build" stage={0} />
      <Job x={212} y={6} w={146} name="linux tests" stage={1} />
      <Job x={212} y={78} w={146} name="windows rtx" stage={1} />
      <Job x={374} y={42} w={56} name="ship" stage={2} />
      <path d="M72 59 H88 M192 59 H202 V23 H212 M202 59 V95 H212 M358 23 H366 V59 H374 M358 95 H366 V59" />
      <path d="M285 112 V124 H77 V132" className="mt-faint mt-dash" />
      <T x="92" y="118" sm dim>metrics</T>
      <Box x={2} y={132} w={150} h={50} title="Prometheus" sub="scrapes metrics" />
      <path d="M152 157 H180" /><Head x={180} y={157} />
      <Box x={180} y={132} w={248} h={50} title="Grafana" sub="dashboards, alerts" />
      <path d="M330 170 L346 162 L360 166 L374 152 L390 158 L404 146 L418 150" className="mt-line-hi" />
    </svg>
  );
}

// GPU passthrough on Kubernetes (KubeVirt + VFIO): the GPU is taken from the host driver and bound
// to vfio-pci, with the IOMMU keeping its memory access in bounds; the device plugin advertises it;
// the VM's pod asks for it; and the Windows VM gets the real GPU.
function GpuVm({ s }) { // 0 host driver owns it, 1 bound to vfio-pci, 2 pod asks for gpu1, 3 passed into the VM
  return (
    <svg viewBox="0 0 440 220">
      <rect x="2" y="2" width="436" height="216" rx="10" className="mt-faint" strokeDasharray="5 5" />
      <T x="14" y="22" sm dim>Kubernetes node</T>
      <rect x="14" y="32" width="252" height="124" rx="8" className={s === 2 ? 'mt-box-hi' : 'mt-box'} />
      <T x="26" y="52" sm dim>VM pod (KubeVirt)</T>
      <rect x="26" y="62" width="228" height="82" rx="6" className={s === 3 ? 'mt-box-hi' : undefined} />
      <T x="38" y="84" hi={s === 3}>Windows VM</T>
      <T x="38" y="102" sm dim>{s === 3 ? 'its own driver sees the GPU' : 'asks for gpus: gpu1'}</T>
      <g className={s === 3 ? '' : 'mt-gone'}><rect x="38" y="114" width="44" height="20" rx="4" className="mt-chip" /><T x="60" y="128" anchor="middle" sm hi>GPU</T></g>
      <Box x={290} y={32} w={136} h={46} title="device plugin" sub="advertises gpu1" hi={s === 2} />
      <path d="M290 55 H266" className={s === 2 ? 'mt-line-hi' : 'mt-faint'} />
      <rect x="290" y="96" width="136" height="60" rx="7" className={s === 3 ? 'mt-box-hi' : undefined} />
      <T x="302" y="118">physical GPU</T>
      <T x="302" y="138" sm hi={s >= 1} dim={s < 1}>{s === 0 ? 'driver: nvidia' : 'driver: vfio-pci'}</T>
      <path d="M290 126 H254" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} /><Head x={254} y={126} dir="l" hi={s === 3} />
      <g className={s === 3 ? '' : 'mt-gone'}><T x="272" y="118" anchor="middle" sm hi>VFIO</T></g>
      <path d="M358 156 V172" className="mt-faint" />
      <rect x="14" y="172" width="412" height="36" rx="6" className="mt-box" />
      <T x="26" y="195">host kernel</T>
      <rect x="290" y="180" width="128" height="20" rx="4" className={s >= 1 ? 'mt-chip' : 'mt-faint'} />
      <T x="354" y="194" anchor="middle" sm hi={s >= 1} dim={s < 1}>IOMMU group</T>
    </svg>
  );
}

// Xpresso.ai: the MLOps lifecycle as a loop, with the DataOps layer (the part Gopi built) marked.
// The highlight moves round the loop.
const LIFE = [['data', 'sources', 2, 14], ['DataOps', 'versioning', 158, 14], ['experiments', 'MLflow, DVC', 314, 14], ['serving', 'ONNX, FastAPI', 314, 132], ['deploy', 'Kubernetes', 158, 132]];
function Mlops({ s }) {
  return (
    <svg viewBox="0 0 440 190">
      {LIFE.map(([t, sub, x, y], i) => <Box key={t} x={x} y={y} w={124} h={46} title={t} sub={sub} hi={i === s} box={i === 1} />)}
      <rect x="176" y="68" width="88" height="20" rx="10" className="mt-chip" /><T x="220" y="82" anchor="middle" sm hi>my layer</T>
      <path d="M126 37 H158 M282 37 H314 M376 60 V132 M314 155 H282 M158 155 H64 V60" />
      <Head x={158} y={37} /><Head x={314} y={37} /><Head x={376} y={132} dir="d" /><Head x={282} y={155} dir="l" /><Head x={64} y={60} dir="u" />
      <T x="72" y="100" sm dim>new data,</T><T x="72" y="116" sm dim>new version</T>
    </svg>
  );
}

// The DataOps layer: connectors pull from SQL, NoSQL and cloud storage into a Git-style versioned
// dataset DAG on Pachyderm and MinIO, feeding downstream Airflow pipelines.
const COMMITS = [
  ['v1', '7a2f'],
  ['v2', 'c91e'],
  ['v3', 'e4b0'],
  ['v4', 'f83d'],
];
function DataOps({ s }) {
  const SRC = ['SQL', 'NoSQL', 'Cloud'];
  return (
    <svg viewBox="0 0 440 200">
      {SRC.map((t, i) => {
        const hi = i === s % 3;
        return (
          <g key={t}>
            <rect x="2" y={12 + i * 44} width="94" height="32" rx="6" className={hi ? 'mt-card-hi' : 'mt-card'} />
            <circle cx="15" cy={28 + i * 44} r="3" className={hi ? 'mt-dot' : 'mt-faint'} />
            <T x="26" y={32 + i * 44} sm hi={hi}>{t}</T>
            <path d={`M96 ${28 + i * 44} C116 ${28 + i * 44} 112 74 128 74`} className={hi ? 'mt-line-hi' : 'mt-faint'} />
          </g>
        );
      })}
      <rect x="128" y="48" width="84" height="52" rx="7" className="mt-card" />
      <rect x="129" y="49" width="82" height="16" rx="5" className="mt-head" />
      <T x="170" y="61" anchor="middle" sm dim>ingest</T>
      <T x="170" y="86" anchor="middle" sm>connectors</T>
      <path d="M212 74 H238" className="mt-line-hi" /><Head x={238} y={74} hi />
      <rect x="238" y="6" width="200" height="138" rx="8" className="mt-card" />
      <rect x="239" y="7" width="198" height="24" rx="7" className="mt-head-hi" />
      <T x="250" y="23" sm hi>Pachyderm · MinIO</T>
      <g transform="translate(406 11)">
        <ellipse cx="10" cy="4" rx="9" ry="3" className="mt-chip" />
        <path d="M1 4 v10 a9 3 0 0 0 18 0 v-10" className="mt-faint" />
        <path d="M1 9 a9 3 0 0 0 18 0" className="mt-faint" />
      </g>
      <path d="M262 66 H414" className="mt-faint" />
      <path d="M308 66 C322 66 322 106 338 106 H396" className={s >= 2 ? 'mt-line-hi' : 'mt-faint mt-dash'} />
      <T x="250" y="50" sm dim>main</T>
      <T x="342" y="124" sm dim>exp-1</T>
      {COMMITS.map(([v, hash], k) => {
        const cx = 262 + k * 46;
        const active = k === s;
        return (
          <g key={v} className={k <= s ? '' : 'mt-gone'}>
            <circle cx={cx} cy="66" r={active ? 8 : 6} className={active ? 'mt-dot' : 'mt-card'} />
            <T x={cx} y="90" anchor="middle" sm dim={!active} hi={active}>{v}</T>
            <T x={cx} y="103" anchor="middle" sm dim>{hash}</T>
          </g>
        );
      })}
      <circle cx="388" cy="106" r="5" className={s >= 2 ? 'mt-card-hi' : 'mt-gone'} />
      <path d="M338 144 V160" /><Head x={338} y={160} dir="d" />
      <rect x="238" y="160" width="200" height="34" rx="7" className={s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <T x="338" y="181" anchor="middle" sm hi={s === 3}>Airflow training pipelines</T>
      <T x="2" y="166" sm dim>immutable dataset</T><T x="2" y="182" sm dim>hashes per run</T>
    </svg>
  );
}

// RISC-V: GTKWave-style digital timing waveform showing CLK, PC, INST and the five pipeline stages.
const RV = [
  ['IF', 'fetch instruction at 0x0040'],
  ['ID', 'decode lw; read x2, imm = 8'],
  ['EX', 'ALU computes address x2 + 8'],
  ['MEM', 'load word from data memory'],
  ['WB', 'write loaded word into x5'],
];
function Riscv({ s }) {
  const x0 = 66;
  const cw = 72;
  const curX = x0 + s * cw + cw / 2;
  const clk = Array.from({ length: 5 }, (_, i) => {
    const x = x0 + i * cw;
    return `M${x} 46 V30 H${x + cw / 2} V46 H${x + cw}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 440 200">
      <rect x="2" y="2" width="436" height="172" rx="8" className="mt-card" />
      <rect x="3" y="3" width="434" height="20" rx="7" className="mt-head" />
      <T x="12" y="16" sm dim>SIGNAL</T>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={`M${x0 + i * cw} 23 V174`} className="mt-faint" strokeDasharray="2 3" />
          <T x={x0 + i * cw + cw / 2} y="16" anchor="middle" sm hi={i === s} dim={i !== s}>{`C${i + 1}`}</T>
        </g>
      ))}
      <path d="M2 54 H438 M2 86 H438 M2 118 H438 M2 150 H438" className="mt-faint" />
      <path d="M62 23 V174" className="mt-faint" />
      <T x="12" y="42" sm dim>CLK</T>
      <T x="12" y="74" sm dim>PC</T>
      <T x="12" y="106" sm dim>INST</T>
      <T x="12" y="138" sm dim>PIPE</T>
      <T x="12" y="166" sm dim>x5</T>
      <path d={clk} className="mt-wave" />
      <path d={`M${x0} 70 L${x0 + 6} 61 H${x0 + cw - 6} L${x0 + cw} 70 L${x0 + cw - 6} 79 H${x0 + 6} Z`} className={s === 0 ? 'mt-bus-hi' : 'mt-bus'} />
      <T x={x0 + cw / 2} y="74" anchor="middle" sm hi={s === 0}>0x0040</T>
      <path d={`M${x0 + cw} 70 L${x0 + cw + 6} 61 H428 L434 70 L428 79 H${x0 + cw + 6} Z`} className="mt-bus" />
      <T x={x0 + cw + 146} y="74" anchor="middle" sm dim>0x0044 · next</T>
      <path d={`M${x0} 102 L${x0 + 6} 93 H428 L434 102 L428 111 H${x0 + 6} Z`} className={s === 1 ? 'mt-bus-hi' : 'mt-bus'} />
      <T x={x0 + 180} y="106" anchor="middle" sm hi={s === 1}>lw x5, 8(x2)</T>
      {RV.map(([stage], i) => {
        const bx = x0 + i * cw + 4;
        const active = i === s;
        return (
          <g key={stage}>
            <rect x={bx} y="124" width={cw - 8} height="20" rx="4" className={active ? 'mt-bus-hi' : i < s ? 'mt-box' : 'mt-bus'} />
            <T x={bx + (cw - 8) / 2} y="138" anchor="middle" sm hi={active} dim={!active}>{stage}</T>
          </g>
        );
      })}
      <path d={`M${x0} 162 H${x0 + 4 * cw}`} className="mt-wave" />
      <path d={`M${x0 + 4 * cw} 162 L${x0 + 4 * cw + 6} 154 H432 V170 H${x0 + 4 * cw + 6} Z`} className={s === 4 ? 'mt-bus-hi' : 'mt-bus'} />
      <T x={x0 + 4 * cw + 38} y="166" anchor="middle" sm hi={s === 4} dim={s !== 4}>0x7F10</T>
      <path d={`M${curX} 23 V174`} className="mt-cursor" />
      <circle cx={curX} cy="23" r="3" className="mt-dot" />
      <T x="6" y="194" sm hi>{`${s + 1}. ${RV[s][0]}:`}</T>
      <T x="64" y="194" sm dim>{RV[s][1]}</T>
    </svg>
  );
}

// A vision-language model: shaded sample scene cut into a 4x4 patch grid, encoded into colored tokens.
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
      <T x="2" y="144" sm hi={s === 0} dim={s !== 0}>4×4 image patches</T>
      <path d="M114 70 H136" className={s === 1 ? 'mt-line-hi' : undefined} /><Head x={136} y={70} hi={s === 1} />
      <rect x="136" y="34" width="90" height="72" rx="7" className={s === 1 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="137" y="35" width="88" height="18" rx="6" className={s === 1 ? 'mt-head-hi' : 'mt-head'} />
      <T x="181" y="47" anchor="middle" sm hi={s === 1} dim={s !== 1}>ViT</T>
      <T x="181" y="72" anchor="middle" sm hi={s === 1}>vision</T>
      <T x="181" y="88" anchor="middle" sm dim>encoder</T>
      <path d="M226 70 H248" className={s === 2 ? 'mt-line-hi' : undefined} /><Head x={248} y={70} hi={s === 2} />
      <rect x="248" y="46" width="72" height="48" rx="7" className={s === 2 ? 'mt-card-hi' : 'mt-card'} />
      <T x="284" y="68" anchor="middle" sm hi={s === 2}>adapter</T>
      <T x="284" y="84" anchor="middle" sm dim>MLP</T>
      <path d="M320 70 H342" className={s === 3 ? 'mt-line-hi' : undefined} /><Head x={342} y={70} hi={s === 3} />
      <rect x="342" y="22" width="96" height="96" rx="8" className={s === 3 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="343" y="23" width="94" height="20" rx="7" className={s === 3 ? 'mt-head-hi' : 'mt-head'} />
      <T x="390" y="37" anchor="middle" sm hi={s === 3} dim={s !== 3}>LLM</T>
      <T x="390" y="66" anchor="middle" sm hi={s === 3}>language</T>
      <T x="390" y="82" anchor="middle" sm dim>model</T>
      {[0, 1, 2].map((r) => (
        <rect key={r} x="358" y={92 + r * 7} width={64 - r * 10} height="4" rx="2" className={s === 3 ? 'mt-chip' : 'mt-faint'} />
      ))}
      <T x="136" y="144" sm dim>unified token sequence</T>
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={136 + k * 26} y="154" width="22" height="24" rx="4" className={s >= 2 ? `mt-tok-${k}` : 'mt-faint mt-dash'} />
      ))}
      {[['what', 244, 46], ['is', 294, 28], ['this?', 326, 52]].map(([t, x, w]) => (
        <g key={t}><rect x={x} y="154" width={w} height="24" rx="4" className={s === 3 ? 'mt-card-hi' : 'mt-card'} /><T x={x + w / 2} y="170" anchor="middle" sm hi={s === 3}>{t}</T></g>
      ))}
      <T x="136" y="194" sm dim>colored image patch tokens + text prompt</T>
    </svg>
  );
}

// The pull loop of the RTX CI design: ask, hand out, run in a fresh VM, report and destroy.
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

// Push versus pull.
function PushPull({ s }) {
  return (
    <svg viewBox="0 0 440 220">
      <T x="6" y="16" sm dim>push</T>
      <Box x={30} y={28} w={150} h={40} title="controller" center />
      <path d="M6 112 H95 M115 112 H204" className="mt-wall" />
      <T x="122" y="106" sm hi>open port</T>
      <path d="M105 68 V150" /><Head x={105} y={150} dir="d" />
      <Box x={30} y={150} w={150} h={40} title="worker" center hi={s === 1} />
      <T x="105" y="212" anchor="middle" sm dim>needs a way in</T>
      <g className={`mt-move ${s <= 1 ? '' : 'mt-gone'}`} style={{ transform: `translate(105px, ${s === 1 ? 140 : 78}px)` }}><circle r="5" className="mt-dot" /></g>

      <T x="236" y="16" sm dim>pull</T>
      <Box x={260} y={28} w={150} h={40} title="job service" center hi={s === 2} />
      <path d="M236 112 H434" className="mt-wall" />
      <path d="M335 150 V68" /><Head x={335} y={68} dir="u" />
      <T x="342" y="100" sm hi>outbound</T>
      <Box x={260} y={150} w={150} h={40} title="worker" center hi={s === 3} />
      <T x="335" y="212" anchor="middle" sm dim>nothing reaches in</T>
      <g className={`mt-move ${s >= 2 ? '' : 'mt-gone'}`} style={{ transform: `translate(327px, ${s === 2 ? 78 : 140}px)` }}><circle r="5" className="mt-dot" /></g>
    </svg>
  );
}

// STRIDE on a CI cluster.
const STRIDE = [
  ['S', 'spoofing', 'forged webhook', 124, 50],
  ['T', 'tampering', 'altered images', 284, 132],
  ['R', 'repudiation', 'who ran this?', 268, 96],
  ['I', 'info disclosure', 'leaked secrets', 428, 150],
  ['D', 'denial of service', 'GPU hogged', 300, 28],
  ['E', 'elevation', 'VM escape', 428, 28],
];
function Stride({ s }) {
  const cur = STRIDE[s];
  return (
    <svg viewBox="0 0 440 210">
      <rect x="130" y="4" width="308" height="202" rx="10" className="mt-faint" strokeDasharray="5 5" />
      <T x="142" y="20" sm dim>CI cluster</T>
      <Box x={2} y={28} w={100} h={44} title="source host" center />
      <path d="M102 50 H146" /><Head x={146} y={50} />
      <Box x={146} y={28} w={122} h={44} title="job service" center />
      <Box x={146} y={96} w={122} h={34} title="audit log" center />
      <Box x={146} y={156} w={122} h={34} title="base images" center />
      <rect x="300" y="28" width="128" height="82" rx="7" className="mt-box" />
      <T x="312" y="54">runner VM</T>
      <T x="312" y="74" sm dim>untrusted code</T>
      <Box x={300} y={150} w={128} h={40} title="secrets, logs" center />
      <path d="M268 50 H300 M207 72 V96 M268 173 H284 V90 H300 M364 110 V150" />
      <Head x={300} y={50} /><Head x={207} y={96} dir="d" /><Head x={300} y={90} />
      {STRIDE.map(([l, , , x, y], i) => (
        <g key={l}>
          <circle cx={x} cy={y} r="10" className={i === s ? 'mt-box-hi' : 'mt-chipsolid'} />
          <T x={x} y={y + 4} anchor="middle" sm hi={i === s}>{l}</T>
        </g>
      ))}
      {cur ? (
        <g>
          <T x="2" y="124" hi>{cur[0]}</T>
          <T x="2" y="144" sm>{cur[1]}</T>
          <T x="2" y="162" sm dim>{cur[2]}</T>
        </g>
      ) : (
        <g><T x="2" y="144" sm>six questions,</T><T x="2" y="162" sm dim>every part</T></g>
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
      <g transform="translate(-26 0)">
        <T x="110" y="13" anchor="middle" sm dim>FLAME · 5,023 verts</T>
        <path d={head} className="mt-box" />
        <g clipPath="url(#headclip-l)">
          <path d={FLAME_TRI} className="mt-wire" />
        </g>
        <path d={head} className="mt-faint" />
      </g>
      <path d="M150 98 H214" className="mt-line-hi" /><Head x={214} y={98} hi />
      <rect x="150" y="72" width="60" height="20" rx="10" className="mt-chip" />
      <T x="180" y="86" anchor="middle" sm hi>3.5× denser</T>
      <g transform="translate(186 0)">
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

// RTX CI at NVIDIA: layered architecture with firewall barrier and dual-fan RTX GPU card.
function JobQuery({ s }) {
  return (
    <svg viewBox="0 0 470 240">
      <rect x="2" y="24" width="108" height="68" rx="8" className={s === 0 || s === 4 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="3" y="25" width="106" height="20" rx="7" className={s === 0 || s === 4 ? 'mt-head-hi' : 'mt-head'} />
      <T x="14" y="39" sm hi={s === 0 || s === 4} dim={s !== 0 && s !== 4}>GitHub</T>
      <T x="14" y="64" sm>PyTorch CI</T>
      <T x="14" y="80" sm dim>win-rtx job</T>
      <g className={s === 4 ? '' : 'mt-gone'}>
        <rect x="12" y="102" width="88" height="24" rx="12" className="mt-chip" />
        <Check x={26} y={114} />
        <T x="62" y="118" anchor="middle" sm hi>passed</T>
      </g>
      <path d="M110 58 H138" className={s === 0 ? 'mt-line-hi' : undefined} /><Head x={138} y={58} hi={s === 0} />
      <rect x="138" y="14" width="132" height="136" rx="8" className={s <= 1 ? 'mt-card-hi' : 'mt-card'} />
      <rect x="139" y="15" width="130" height="22" rx="7" className={s <= 1 ? 'mt-head-hi' : 'mt-head'} />
      <T x="150" y="30" sm hi={s <= 1}>job query service</T>
      {[0, 1, 2].map((k) => (
        <rect key={k} x="150" y={48 + k * 28} width="108" height="20" rx="5"
          className={k === 0 && s <= 1 ? 'mt-box-hi' : k === 0 ? 'mt-faint mt-dash' : 'mt-box'} />
      ))}
      <T x="158" y="62" sm hi={s <= 1}>{s <= 1 ? 'job: win-rtx' : 'dispatched'}</T>
      <T x="158" y="90" sm dim>job: queued</T>
      <T x="158" y="118" sm dim>job: queued</T>
      <rect x="138" y="162" width="132" height="36" rx="7" className="mt-card" />
      <T x="204" y="184" anchor="middle" sm>pre-run gateway</T>
      <path d="M292 10 V230" className="mt-wall" strokeDasharray="6 4" />
      <rect x="275" y="112" width="34" height="20" rx="4" className="mt-chipsolid" />
      <T x="292" y="126" anchor="middle" sm dim>FW</T>
      <rect x="312" y="6" width="156" height="228" rx="10" className="mt-card" />
      <rect x="313" y="7" width="154" height="24" rx="9" className="mt-head" />
      <T x="324" y="23" sm dim>RTX K8s · no inbound</T>
      <rect x="324" y="42" width="132" height="44" rx="7" className={s === 1 || s === 2 ? 'mt-card-hi' : 'mt-box'} />
      <T x="336" y="61" sm hi={s === 1 || s === 2}>runner pod</T>
      <T x="336" y="77" sm dim>outbound pull</T>
      <path d="M324 64 H270" className="mt-line-hi" /><Head x={270} y={64} dir="l" hi />
      <circle cx={s === 1 ? 286 : 306} cy="64" r="4.5" className={`mt-dot ${s === 1 || s === 2 ? '' : 'mt-gone'}`} />
      <path d="M390 86 V108" className={s >= 2 ? 'mt-line-hi' : undefined} /><Head x={390} y={108} dir="d" hi={s >= 2} />
      <rect x="324" y="108" width="132" height="114" rx="7" className={s === 3 ? 'mt-card-hi' : 'mt-box'} />
      <T x="336" y="127" sm hi={s === 3}>Windows VM</T>
      <T x="336" y="142" sm dim>fresh per job</T>
      {s === 3 ? <Spin x={436} y={128} /> : s === 4 ? <Check x={436} y={128} /> : <Wait x={436} y={128} />}
      <g transform="translate(336 154)">
        <rect x="0" y="0" width="108" height="44" rx="5" className={s === 3 ? 'mt-gpu-hi' : 'mt-gpu'} />
        <circle cx="24" cy="22" r="13" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} />
        <circle cx="24" cy="22" r="4" className={s === 3 ? 'mt-dot' : 'mt-faint'} />
        <circle cx="62" cy="22" r="13" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} />
        <circle cx="62" cy="22" r="4" className={s === 3 ? 'mt-dot' : 'mt-faint'} />
        <T x="93" y="19" anchor="middle" sm hi={s === 3}>RTX</T>
        <T x="93" y="33" anchor="middle" sm dim>VFIO</T>
        <path d="M12 44 v5 M18 44 v5 M24 44 v5 M30 44 v5 M42 44 v5 M48 44 v5 M54 44 v5 M60 44 v5" className={s === 3 ? 'mt-line-hi' : 'mt-faint'} />
      </g>
    </svg>
  );
}

const MOTIFS = { api: Api, pipeline: Pipeline, gpuvm: GpuVm, mlops: Mlops, dataops: DataOps, jobquery: JobQuery, mesh: Mesh, riscv: Riscv, vlm: Vlm, pullloop: PullLoop, pushpull: PushPull, stride: Stride };
const STEPS = { api: [4, 900, 3], pipeline: [5, 1100, 4], gpuvm: [4, 1500, 3], mlops: [5, 1100, 1], dataops: [4, 1300, 3], jobquery: [5, 1300, 4], riscv: [5, 1300, 4], vlm: [4, 1300, 3], pullloop: [4, 1200, 1], pushpull: [4, 1200, 3], stride: [7, 1400, 6] };
const STEP_LABELS = {
  jobquery: ['Queued', 'Pull', 'Assigned', 'VM + RTX', 'Passed'],
  dataops: ['SQL', 'NoSQL', 'Cloud', 'Versioned'],
  riscv: ['Fetch', 'Decode', 'Execute', 'Memory', 'Write back'],
  vlm: ['Patches', 'Encoder', 'Adapter', 'LLM'],
  pullloop: ['Ask', 'Hand out', 'Run VM', 'Destroy'],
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

export function MotifSteps({ name, tone = 'accent', className = '' }) {
  const labels = STEP_LABELS[name];
  if (!labels) return null;
  const [, , rest] = STEPS[name] || [1, 0, 0];
  return (
    <div className={`mt-steps ${className}`} style={{ '--hi': `var(--${tone})` }} role="group" aria-label="Step through diagram">
      {labels.map((label, k) => (
        <button key={label} type="button" data-step-btn={k} aria-pressed={k === rest ? 'true' : 'false'} className="mt-step-btn">
          <span className="mt-step-num" aria-hidden="true">{k + 1}</span>{label}
        </button>
      ))}
    </div>
  );
}
