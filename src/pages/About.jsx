import { BIO, TOOLBOX, FACTS } from '../data/about.js';
import { Layout } from '../components/Layout.jsx';
import { BrandIcon } from '../components/BrandIcons.jsx';
import { Icon, PiMark, Section, Stat, Wrap, cn, tone, useHref } from '../components/ui.jsx';

function DomainSimulation({ kind }) {
  if (kind === 'cicd') {
    const stages = [
      { s: 0, n: '01', name: 'Commit', sub: 'git push · PR', status: 'trigger', icon: 'git' },
      { s: 1, n: '02', name: 'Build', sub: 'compile · image', status: 'built ✓', icon: 'docker' },
      { s: 2, n: '03', name: 'Test', sub: 'unit · GPU suite', status: 'pass ✓', icon: 'nvidia' },
      { s: 3, n: '04', name: 'Deploy', sub: 'rollout · verify', status: 'live ✓', icon: 'kubernetes' },
    ];
    const matrix = [
      { s: 0, target: 'linux-x86', job: 'unit & lint', time: '0m 42s', icon: 'linux' },
      { s: 1, target: 'rtx-gpu-04', job: 'cuda & perf suite', time: '2m 18s', icon: 'nvidia' },
      { s: 2, target: 'win-vm-02', job: 'driver smoke test', time: '1m 54s', icon: 'win' },
    ];
    return (
      <div className="flex h-full flex-col justify-between gap-3.5 rounded-md border border-rule bg-paper/85 p-4">
        <div className="flex items-center justify-between font-mono text-caption text-lead">
          <span className="inline-flex items-center gap-2 text-ink">
            <span className="st-pulse-dot" aria-hidden="true" />
            pipeline: build-and-deploy
          </span>
          <span className="text-accent">automated release</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {stages.map((st) => (
            <div key={st.n} style={{ '--s': st.s }} className="st-step-4 rounded-md border border-rule bg-sheet/85 p-3 font-mono text-caption">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-accent">
                  <BrandIcon name={st.icon} className="size-3.5 shrink-0" />
                  <span>{st.n}</span>
                </span>
                <span className="text-pass">{st.status}</span>
              </div>
              <p className="mt-1.5 font-semibold text-ink">{st.name}</p>
              <p className="text-lead">{st.sub}</p>
            </div>
          ))}
        </div>
        <div className="st-conduit" aria-hidden="true"><span className="st-beam" /></div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-md border border-rule bg-sheet/75 p-3 font-mono text-caption">
            <div className="mb-2 flex items-center justify-between text-lead">
              <span className="text-ink">parallel runner matrix</span>
              <span className="text-accent">3 / 3 active</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {matrix.map((m) => (
                <div key={m.target} style={{ '--s': m.s }} className="st-step-3 flex items-center justify-between gap-2 rounded border border-rule bg-paper/80 px-2.5 py-1.5">
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-ink">
                    <BrandIcon name={m.icon} className="size-3.5 shrink-0 text-accent" />
                    <span className="text-accent">{m.target}</span> · {m.job}
                  </span>
                  <span className="shrink-0 text-pass">{m.time} ✓</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between gap-2 rounded-md border border-rule bg-sheet/75 p-3 font-mono text-caption">
            <div className="flex items-center justify-between text-lead">
              <span className="text-ink">release &amp; artifact gate</span>
              <span className="text-pass">signed ✓</span>
            </div>
            <div className="rounded border border-rule bg-paper/80 px-2.5 py-1.5 text-lead">
              image: <span className="text-ink">sha256:9f4a...c2</span> · verified
            </div>
            <div className="rounded border border-rule bg-paper/80 px-2.5 py-2">
              <div className="mb-1.5 flex items-center justify-between text-lead">
                <span>canary rollout</span>
                <span className="text-accent">10% → 50% → 100%</span>
              </div>
              <svg viewBox="0 0 240 8" className="block h-2 w-full" aria-hidden="true">
                <rect x="0" y="0" width="240" height="8" rx="4" className="sim-box" />
                <rect x="0" y="0" width="240" height="8" rx="4" className="cue-solid cue-scan-bar" />
              </svg>
            </div>
            <div className="flex items-center justify-between text-lead">
              <span>guard: auto-rollback on p99 / 5xx</span>
              <span className="text-pass">armed ✓</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 border-t border-rule/70 pt-3 font-mono text-caption sm:grid-cols-3">
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Trigger:</span> <span className="text-lead">PR · main push</span>
          </div>
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Runners:</span> <span className="text-lead">pull-based · GPU</span>
          </div>
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Rollout:</span> <span className="text-pass">zero-downtime ✓</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'sandbox') {
    const events = [
      { s: 0, ts: '00s', msg: 'bind VFIO PCI 01:00.0 (RTX GPU)', state: 'claim', icon: 'vfio' },
      { s: 1, ts: '04s', msg: 'boot KubeVirt Win / Linux VM', state: 'boot', icon: 'kubevirt' },
      { s: 2, ts: '48s', msg: 'job exit 0 · detach GPU device', state: 'done ✓', icon: 'nvidia' },
      { s: 3, ts: '50s', msg: 'pod deleted · 0 residual state', state: 'clean ✓', icon: 'kubernetes' },
    ];
    return (
      <div className="flex h-full flex-col justify-between gap-3 rounded-md border border-rule bg-paper/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-caption text-lead">
          <span>host: bare-metal-k8s-node · $ kubectl get pods -w<span aria-hidden="true" className="st-blink" /></span>
          <span className="text-accent">lifecycle: spawn → run job → destroy</span>
        </div>
        <div className="grid flex-1 grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          {/* Left: Live K8s + VFIO Pod Event Stream */}
          <div className="flex flex-col justify-between gap-1.5 rounded-md border border-rule bg-sheet/75 p-3 font-mono text-caption">
            <div className="flex items-center justify-between text-lead">
              <span className="text-ink">kubevirt · vfio event log</span>
              <span className="text-pass">isolated</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {events.map((ev) => (
                <div key={ev.ts} style={{ '--s': ev.s }} className="st-step-4 flex items-center justify-between gap-2 rounded border border-rule bg-paper/80 px-2.5 py-1.5">
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-ink">
                    <BrandIcon name={ev.icon} className="size-3.5 shrink-0 text-accent" />
                    <span className="text-accent">{ev.ts}</span> · {ev.msg}
                  </span>
                  <span className="shrink-0 text-pass">{ev.state}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Ephemeral Sandbox Lifecycle Diagram */}
          <div className="flex flex-col justify-between rounded-md border border-rule bg-sheet/75 p-3">
            <div className="mb-1 flex items-center justify-between font-mono text-caption text-lead">
              <span className="text-ink">bare-metal host · kvm + vfio</span>
              <span className="text-accent">per-job sandbox</span>
            </div>
            <svg viewBox="0 0 360 162" className="sim-canvas my-auto" aria-hidden="true">
              <rect x="4" y="6" width="352" height="150" rx="7" className="sim-zone" />
              <text x="16" y="24" className="sim-sub">HOST · KUBERNETES + KVM + VFIO</text>

              <rect x="14" y="52" width="72" height="56" rx="5" className="sim-box" />
              <text x="50" y="76" textAnchor="middle" className="sim-lbl">Job</text>
              <text x="50" y="92" textAnchor="middle" className="sim-sub">queued</text>
              <path d="M86 80 H112" className="cue-dim" strokeWidth="1.4" />
              <path d="M86 80 H112" className="sim-pkt" style={{ '--s': 0 }} />

              <g className="sim-sbx">
                <rect x="112" y="34" width="142" height="104" rx="6" className="sim-box-hi" />
                <text x="183" y="52" textAnchor="middle" className="sim-lbl-hi">Sandbox Pod</text>
                <rect x="122" y="62" width="122" height="22" rx="4" className="sim-box" />
                <text x="183" y="76" textAnchor="middle" className="sim-lbl">Container / VM</text>
                <rect x="122" y="90" width="122" height="22" rx="4" className="sim-box" />
                <text x="183" y="104" textAnchor="middle" className="sim-lbl">VFIO RTX GPU</text>
                <rect x="122" y="120" width="122" height="7" rx="3.5" className="sim-box" />
                <rect x="122" y="120" width="122" height="7" rx="3.5" className="cue-solid sim-sbx-bar" />
              </g>

              <path d="M254 80 H278" className="cue-dim" strokeWidth="1.4" />
              <path d="M254 80 H278" className="sim-pkt" style={{ '--s': 1 }} />
              <rect x="278" y="52" width="68" height="56" rx="5" className="sim-box" />
              <text x="312" y="76" textAnchor="middle" className="sim-lbl">Destroy</text>
              <text x="312" y="92" textAnchor="middle" className="sim-pass">0 state</text>
            </svg>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 border-t border-rule/70 pt-3 font-mono text-caption sm:grid-cols-3">
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Isolation:</span> <span className="text-lead">KVM · VFIO GPU</span>
          </div>
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Lifecycle:</span> <span className="text-lead">per-job ephemeral</span>
          </div>
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Cleanup:</span> <span className="text-pass">0 residual state ✓</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'iac') {
    const diffs = [
      { s: 0, op: '+', res: 'module.vpc_cluster', detail: 'subnet · nat · netpol', icon: 'terraform' },
      { s: 1, op: '+', res: 'resource.gpu_pool[3]', detail: 'rtx · vfio · k8s-node', icon: 'kubernetes' },
      { s: 2, op: '~', res: 'ansible.role.drivers', detail: 'cuda 12.x · sysctl', icon: 'ansible' },
    ];
    return (
      <div className="flex h-full flex-col justify-between gap-3 rounded-md border border-rule bg-paper/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-caption text-lead">
          <span>$ terraform apply &amp;&amp; ansible-playbook fleet.yml<span aria-hidden="true" className="st-blink" /></span>
          <span className="text-accent">remote dynamic provisioning</span>
        </div>
        <div className="grid flex-1 grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          {/* Left: Declarative Plan & Ansible Diff */}
          <div className="flex flex-col justify-between gap-2 rounded-md border border-rule bg-sheet/75 p-3 font-mono text-caption">
            <div className="flex items-center justify-between text-lead">
              <span className="text-ink">terraform plan · state diff</span>
              <span className="text-accent">HCL + YAML</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {diffs.map((d) => (
                <div key={d.res} style={{ '--s': d.s }} className="st-step-3 flex items-start gap-2 rounded border border-rule bg-paper/80 px-2.5 py-1.5">
                  <BrandIcon name={d.icon} className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-ink">
                      <span className={d.op === '+' ? 'text-pass' : 'text-accent'}>{d.op}</span> {d.res}
                    </p>
                    <p className="text-lead">{d.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-rule/70 pt-2 text-pass">
              Plan: 6 to add, 1 to change, 0 to destroy ✓
            </div>
          </div>

          {/* Right: Multi-Cloud & Bare-Metal Fleet Materializing */}
          <div className="flex flex-col justify-between rounded-md border border-rule bg-sheet/75 p-3">
            <div className="mb-1 flex items-center justify-between font-mono text-caption text-lead">
              <span className="text-ink">fleet: multi-cloud &amp; bare-metal</span>
              <span className="text-pass">4 / 4 READY</span>
            </div>
            <svg viewBox="0 0 340 164" className="sim-canvas my-auto" aria-hidden="true">
              <rect x="4" y="48" width="82" height="68" rx="6" className="sim-box" />
              <text x="45" y="76" textAnchor="middle" className="sim-lbl-hi">Control</text>
              <text x="45" y="90" textAnchor="middle" className="sim-sub">SSH · API</text>
              <text x="45" y="104" textAnchor="middle" className="sim-pass">apply ✓</text>

              <path d="M86 64 C118 64, 122 22, 152 22" className="cue-dim" strokeWidth="1.3" />
              <path d="M86 76 C116 76, 122 62, 152 62" className="cue-dim" strokeWidth="1.3" />
              <path d="M86 88 C116 88, 122 102, 152 102" className="cue-dim" strokeWidth="1.3" />
              <path d="M86 100 C118 100, 122 142, 152 142" className="cue-dim" strokeWidth="1.3" />
              <path d="M86 64 C118 64, 122 22, 152 22" className="sim-pkt" style={{ '--s': 0 }} />
              <path d="M86 76 C116 76, 122 62, 152 62" className="sim-pkt" style={{ '--s': 1 }} />
              <path d="M86 88 C116 88, 122 102, 152 102" className="sim-pkt" style={{ '--s': 2 }} />
              <path d="M86 100 C118 100, 122 142, 152 142" className="sim-pkt" style={{ '--s': 3 }} />

              <g className="sim-vm" style={{ '--s': 0 }}>
                <rect x="152" y="6" width="184" height="32" rx="5" className="sim-box-hi" />
                <text x="162" y="25" className="sim-lbl">AWS · us-east-1</text>
                <text x="328" y="25" textAnchor="end" className="sim-pass">READY ✓</text>
              </g>
              <g className="sim-vm" style={{ '--s': 1 }}>
                <rect x="152" y="46" width="184" height="32" rx="5" className="sim-box-hi" />
                <text x="162" y="65" className="sim-lbl">Azure · eastus</text>
                <text x="328" y="65" textAnchor="end" className="sim-pass">READY ✓</text>
              </g>
              <g className="sim-vm" style={{ '--s': 2 }}>
                <rect x="152" y="86" width="184" height="32" rx="5" className="sim-box-hi" />
                <text x="162" y="105" className="sim-lbl">GCP · us-central1</text>
                <text x="328" y="105" textAnchor="end" className="sim-pass">READY ✓</text>
              </g>
              <g className="sim-vm" style={{ '--s': 3 }}>
                <rect x="152" y="126" width="184" height="32" rx="5" className="sim-box-hi" />
                <text x="162" y="145" className="sim-lbl">Bare-Metal · RTX</text>
                <text x="328" y="145" textAnchor="end" className="sim-pass">READY ✓</text>
              </g>
            </svg>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 border-t border-rule/70 pt-3 font-mono text-caption sm:grid-cols-3">
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Provision:</span> <span className="text-lead">declarative HCL</span>
          </div>
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Config:</span> <span className="text-lead">Ansible playbooks</span>
          </div>
          <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
            <span className="text-accent">Drift:</span> <span className="text-pass">GitOps synced ✓</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'agents') {
    const models = [
      { s: 0, name: 'Claude', icon: 'claude', col: 'var(--coral)', role: 'plan' },
      { s: 1, name: 'Gemini', icon: 'gemini', col: 'var(--teal)', role: 'vision' },
      { s: 2, name: 'Ollama', icon: 'ollama', col: 'var(--pink)', role: 'local' },
      { s: 3, name: 'Llama', icon: 'meta', col: 'var(--run)', role: 'fast' },
      { s: 4, name: 'Qwen', icon: 'qwen', col: 'var(--lime)', role: 'code' },
    ];
    const trace = [
      { s: 0, role: 'PLANNER', icon: 'claude', col: 'var(--run)', cmd: 'route(task) → [mcp.shell, rag.search]', tag: 'reason' },
      { s: 1, role: 'HARNESS GATE', icon: 'stride', col: 'var(--coral)', cmd: 'validate_schema(tool_call) → ALLOW ✓', tag: 'policy' },
      { s: 2, role: 'MCP SANDBOX', icon: 'mcp', col: 'var(--teal)', cmd: 'exec("pytest -q") → 24 passed (0.8s)', tag: 'tool' },
      { s: 3, role: 'EVAL & STATE', icon: 'eval', col: 'var(--pass)', cmd: 'grounded(0.96) → commit_memory ✓', tag: 'verify' },
    ];
    return (
      <div className="flex flex-col gap-3">
        {/* Top Bar: Live Multi-Model Router with Official AI Brand Icons */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-rule bg-paper/85 px-3.5 py-2.5 font-mono text-caption">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lead">router:</span>
            {models.map((m) => (
              <span
                key={m.name}
                style={{ '--s': m.s, '--c': m.col }}
                className="ag-chip inline-flex items-center gap-1.5 rounded border border-rule bg-sheet px-2 py-0.5 text-ink"
              >
                <BrandIcon name={m.icon} className="size-3.5 shrink-0" />
                <span>{m.name}</span>
                <span className="text-lead">· {m.role}</span>
              </span>
            ))}
          </div>
          <div className="inline-flex items-center gap-2 text-lead">
            <span className="st-bars" aria-hidden="true"><i className="st-bar" /><i className="st-bar" /><i className="st-bar" /><i className="st-bar" /></span>
            <span className="text-pass">48 tok/s</span>
            <span>· ctx 12.4k/32k</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          {/* Left: Typed Agentic Execution Trace (Agent = Model + Harness) */}
          <div className="flex flex-col justify-between overflow-hidden rounded-md border border-rule bg-paper/85">
            <div className="flex items-center justify-between border-b border-rule/70 px-3.5 py-2 font-mono text-caption text-lead">
              <span className="inline-flex items-center gap-2 text-ink">
                <span className="st-pulse-dot" aria-hidden="true" />
                agent = model + harness
              </span>
              <span className="text-accent">JSON-RPC · MCP<span aria-hidden="true" className="st-blink" /></span>
            </div>
            <div className="flex flex-1 flex-col justify-center gap-1.5 p-3 font-mono text-caption">
              {trace.map((t) => (
                <div
                  key={t.role}
                  style={{ '--s': t.s, '--c': t.col }}
                  className="ag-step flex items-center gap-2.5 rounded-md border border-rule bg-sheet/80 px-2.5 py-1.5"
                >
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded border border-rule bg-paper" style={{ color: t.col }}>
                    <BrandIcon name={t.icon} className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold" style={{ color: t.col }}>{t.role}</span>
                      <span className="text-lead">· {t.tag}</span>
                    </div>
                    <p className="truncate text-ink">{t.cmd}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Multi-Color State-Graph (Router -> Policy Gate -> Parallel MCP & RAG -> State) */}
          <div className="flex flex-col justify-between rounded-md border border-rule bg-paper/85 p-3.5">
            <div className="mb-1 flex items-center justify-between font-mono text-caption text-lead">
              <span>state-graph: parallel fan-out</span>
              <span className="text-pass">sandboxed · audited</span>
            </div>
            <svg viewBox="0 0 320 198" className="sim-canvas my-auto" aria-hidden="true">
              {/* Subtle orbital ring behind Policy Gate */}
              <circle cx="160" cy="96" r="56" className="ag-orbit" />

              {/* Edges: Router -> Policy Gate -> Parallel Tools -> Eval -> Loop back */}
              <path d="M160 44 V72" className="cue-dim" strokeWidth="1.4" />
              <path d="M160 44 V72" className="ag-pkt" style={{ '--c': 'var(--run)', '--s': 0 }} />

              <path d="M134 114 L74 146" className="cue-dim" strokeWidth="1.4" />
              <path d="M134 114 L74 146" className="ag-pkt" style={{ '--c': 'var(--teal)', '--s': 1 }} />

              <path d="M186 114 L246 146" className="cue-dim" strokeWidth="1.4" />
              <path d="M186 114 L246 146" className="ag-pkt" style={{ '--c': 'var(--lime)', '--s': 1 }} />

              <path d="M126 168 H194" className="cue-dim" strokeWidth="1.3" strokeDasharray="3 3" />
              <path d="M126 168 H194" className="ag-pkt" style={{ '--c': 'var(--pass)', '--s': 2 }} />

              {/* Outer observation feedback arc back to Context/Router */}
              <path d="M294 148 C312 108, 296 34, 232 26" className="cue-dim" strokeWidth="1.2" strokeDasharray="3 3" />
              <path d="M294 148 C312 108, 296 34, 232 26" className="ag-pkt" style={{ '--c': 'var(--pass)', '--s': 3 }} />

              {/* Top: Model Router + Context Window */}
              <rect x="88" y="8" width="144" height="36" rx="6" className="sim-box" style={{ stroke: 'var(--run)' }} />
              <text x="160" y="23" textAnchor="middle" className="sim-lbl" style={{ fill: 'var(--run)' }}>LLM Router</text>
              <text x="160" y="36" textAnchor="middle" className="sim-sub">context window + plan</text>

              {/* Center: Harness Policy Gate (Coral) */}
              <rect x="98" y="72" width="124" height="42" rx="7" className="sim-box-hi cue-pulse" style={{ stroke: 'var(--coral)' }} />
              <text x="160" y="90" textAnchor="middle" className="sim-lbl" style={{ fill: 'var(--coral)' }}>Policy Gate</text>
              <text x="160" y="104" textAnchor="middle" className="sim-sub">schema · perms · audit</text>

              {/* Bottom-Left: MCP Tool Sandbox (Teal) */}
              <rect x="12" y="146" width="114" height="44" rx="6" className="sim-box" style={{ stroke: 'var(--teal)' }} />
              <text x="69" y="165" textAnchor="middle" className="sim-lbl" style={{ fill: 'var(--teal)' }}>MCP Sandbox</text>
              <text x="69" y="180" textAnchor="middle" className="sim-sub">shell · files · APIs</text>

              {/* Bottom-Right: RAG Memory + Critic Eval (Lime/Pass) */}
              <rect x="194" y="146" width="114" height="44" rx="6" className="sim-box" style={{ stroke: 'var(--lime)' }} />
              <text x="251" y="165" textAnchor="middle" className="sim-lbl" style={{ fill: 'var(--lime)' }}>RAG &amp; Critic</text>
              <text x="251" y="180" textAnchor="middle" className="sim-pass">score 0.96 ✓</text>
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ml') {
    const toks = ['img', 't₁', 't₂', 't₃'];
    const xs = [254, 298, 342, 386];
    return (
      <div className="flex h-full flex-col justify-between rounded-md border border-rule bg-paper/85 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-caption text-lead">
          <span>Transformers, Vision &amp; GPU Inference</span>
          <span className="text-accent">tokens → self-attention → output</span>
        </div>
        <svg viewBox="0 0 640 162" className="sim-canvas my-auto" aria-hidden="true">
          {/* 1. Tokenize (Vision + Text Tokens) */}
          <rect x="8" y="10" width="166" height="142" rx="7" className="sim-box" />
          <text x="91" y="32" textAnchor="middle" className="sim-lbl">1 · Tokenize</text>
          {toks.map((t, i) => (
            <g key={t} transform={`translate(${24 + (i % 2) * 70}, ${46 + Math.floor(i / 2) * 34})`}>
              <rect
                x="0"
                y="0"
                width="62"
                height="24"
                rx="4"
                className={i === 0 ? 'sim-box-hi cue-pulse' : 'sim-box cue-pulse'}
                style={{ animationDelay: `${-i * 0.45}s` }}
              />
              <text x="31" y="16" textAnchor="middle" className={i === 0 ? 'sim-lbl-hi' : 'sim-lbl'}>[{t}]</text>
            </g>
          ))}
          <text x="91" y="136" textAnchor="middle" className="sim-sub">patch &amp; text tokens</text>

          <path d="M174 81 H216" className="cue-dim" strokeWidth="1.5" />
          <path d="M174 81 H216" className="sim-pkt" style={{ '--s': 0 }} />

          {/* 2. Transformer Self-Attention Layer */}
          <rect x="216" y="10" width="208" height="142" rx="7" className="sim-box-hi" />
          <text x="320" y="32" textAnchor="middle" className="sim-lbl-hi">2 · Self-Attention</text>
          {/* Attention weights between token positions */}
          <g stroke="var(--accent)" strokeOpacity="0.24" strokeWidth="1">
            {xs.map((x1, i) =>
              xs.map((x2, j) => (
                <line key={`${i}-${j}`} x1={x1} y1="54" x2={x2} y2="96" />
              ))
            )}
          </g>
          {/* Strong attended pairs */}
          <path d="M254 54 L342 96 M298 54 L254 96 M342 54 L386 96 M386 54 L298 96" stroke="var(--accent)" strokeWidth="1.7" className="cue-dash" />
          {xs.map((x, i) => (
            <g key={x}>
              <circle cx={x} cy="54" r="5" className={i === 0 ? 'cue-solid cue-pulse' : 'cue-fill cue-pulse'} style={{ animationDelay: `${-i * 0.35}s` }} />
              <circle cx={x} cy="96" r="5" className={i === 2 ? 'cue-solid cue-pulse' : 'cue-fill cue-pulse'} style={{ animationDelay: `${-(i + 1) * 0.35}s` }} />
            </g>
          ))}
          <text x="320" y="120" textAnchor="middle" className="sim-sub">Q · Kᵀ / √d · PyTorch · CUDA</text>
          <text x="320" y="138" textAnchor="middle" className="sim-pass">train &amp; tune · loss ↓</text>

          <path d="M424 81 H466" className="cue-dim" strokeWidth="1.5" />
          <path d="M424 81 H466" className="sim-pkt" style={{ '--s': 1 }} />

          {/* 3. Linear Projection & Softmax Output Head */}
          <rect x="466" y="10" width="166" height="142" rx="7" className="sim-box" />
          <text x="549" y="32" textAnchor="middle" className="sim-lbl">3 · Output Head</text>
          <text x="484" y="54" className="sim-sub">logits → softmax</text>
          <rect x="484" y="62" width="130" height="8" rx="4" className="sim-box" />
          <rect x="484" y="62" width="114" height="8" rx="4" className="cue-solid cue-scan-bar" />
          <rect x="484" y="78" width="130" height="8" rx="4" className="sim-box" />
          <rect x="484" y="78" width="62" height="8" rx="4" className="cue-fill" />
          <rect x="484" y="94" width="130" height="8" rx="4" className="sim-box" />
          <rect x="484" y="94" width="32" height="8" rx="4" className="cue-fill" />
          <text x="549" y="122" textAnchor="middle" className="sim-sub">linear · argmax / sample</text>
          <text x="549" y="138" textAnchor="middle" className="sim-pass">next token · class ✓</text>
        </svg>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-md border border-rule bg-sheet/75 p-2.5 font-mono text-caption">
            <div className="mb-1.5 flex items-center justify-between text-lead">
              <span className="text-ink">training · PyTorch AMP fp16</span>
              <span className="text-pass">loss 0.84 → 0.12 ↓</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-lead">
              <span>epoch 12 / 20 · AdamW</span>
              <svg viewBox="0 0 120 6" className="block h-1.5 w-28 shrink-0" aria-hidden="true">
                <rect x="0" y="0" width="120" height="6" rx="3" className="sim-box" />
                <rect x="0" y="0" width="96" height="6" rx="3" className="cue-solid cue-scan-bar" />
              </svg>
            </div>
          </div>
          <div className="rounded-md border border-rule bg-sheet/75 p-2.5 font-mono text-caption">
            <div className="mb-1.5 flex items-center justify-between text-lead">
              <span className="text-ink">inference · ONNX Runtime CUDA</span>
              <span className="text-pass">12 ms p95 ✓</span>
            </div>
            <div className="flex items-center justify-between text-lead">
              <span>ViT / 3D mesh · batch=16</span>
              <span className="text-accent">fp16 fused graph</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'mlops') {
    return (
      <div className="flex h-full flex-col justify-between rounded-md border border-rule bg-paper/85 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-caption text-lead">
          <span>MLOps Lifecycle · DataOps → ExperimentOps → ModelOps</span>
          <span className="text-accent">versioned · tracked · promoted</span>
        </div>
        <svg viewBox="0 0 640 160" className="sim-canvas my-auto" aria-hidden="true">
          {/* 1. DataOps */}
          <rect x="8" y="12" width="180" height="136" rx="7" className="sim-box" />
          <text x="98" y="34" textAnchor="middle" className="sim-lbl">1 · DataOps</text>
          <rect x="24" y="48" width="148" height="26" rx="4" className="sim-box-hi" />
          <text x="98" y="65" textAnchor="middle" className="sim-lbl-hi">DVC · Pachyderm</text>
          <text x="98" y="96" textAnchor="middle" className="sim-sub">Airflow DAGs · lineage</text>
          <text x="98" y="114" textAnchor="middle" className="sim-sub">MinIO artifact store</text>
          <text x="98" y="134" textAnchor="middle" className="sim-pass">dataset v4.2 ✓</text>

          <path d="M188 80 H224" className="cue-dim" strokeWidth="1.5" />
          <path d="M188 80 H224" className="sim-pkt" style={{ '--s': 0 }} />

          {/* 2. ExperimentOps */}
          <rect x="224" y="12" width="192" height="136" rx="7" className="sim-box-hi" />
          <text x="320" y="34" textAnchor="middle" className="sim-lbl-hi">2 · ExperimentOps</text>
          <rect x="242" y="48" width="156" height="26" rx="4" className="sim-box" />
          <text x="320" y="65" textAnchor="middle" className="sim-lbl">MLflow · Databricks</text>
          <rect x="242" y="84" width="156" height="6" rx="3" className="sim-box" />
          <rect x="242" y="84" width="132" height="6" rx="3" className="cue-solid cue-scan-bar" />
          <text x="320" y="110" textAnchor="middle" className="sim-sub">params · metrics · seeds</text>
          <text x="320" y="134" textAnchor="middle" className="sim-pass">run #42 best acc ✓</text>

          <path d="M416 80 H452" className="cue-dim" strokeWidth="1.5" />
          <path d="M416 80 H452" className="sim-pkt" style={{ '--s': 1 }} />

          {/* 3. ModelOps */}
          <rect x="452" y="12" width="180" height="136" rx="7" className="sim-box" />
          <text x="542" y="34" textAnchor="middle" className="sim-lbl">3 · ModelOps</text>
          <rect x="468" y="48" width="148" height="26" rx="4" className="sim-box-hi" />
          <text x="542" y="65" textAnchor="middle" className="sim-lbl-hi">Model Registry</text>
          <text x="542" y="96" textAnchor="middle" className="sim-sub">staging → canary → prod</text>
          <text x="542" y="114" textAnchor="middle" className="sim-sub">drift checks · rollback</text>
          <text x="542" y="134" textAnchor="middle" className="sim-pass">model v2.1 live ✓</text>
        </svg>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-md border border-rule bg-sheet/75 p-2.5 font-mono text-caption">
            <div className="mb-1.5 flex items-center justify-between text-lead">
              <span className="text-ink">mlflow · experiment runs</span>
              <span className="text-accent">best promoted</span>
            </div>
            <div className="flex flex-col gap-1">
              <div style={{ '--s': 0 }} className="st-step-3 flex items-center justify-between rounded border border-rule bg-paper/80 px-2 py-1 text-lead">
                <span>run #40 · lr=1e-3</span><span>acc 0.89</span>
              </div>
              <div style={{ '--s': 1 }} className="st-step-3 flex items-center justify-between rounded border border-rule bg-paper/80 px-2 py-1 text-lead">
                <span>run #41 · lr=3e-4</span><span>acc 0.93</span>
              </div>
              <div style={{ '--s': 2 }} className="st-step-3 flex items-center justify-between rounded border border-rule bg-paper/80 px-2 py-1 text-ink">
                <span>run #42 · cosine</span><span className="text-pass">acc 0.96 ★</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-2 rounded-md border border-rule bg-sheet/75 p-2.5 font-mono text-caption">
            <div className="flex items-center justify-between text-lead">
              <span className="text-ink">dvc · pachyderm lineage</span>
              <span className="text-pass">PSI 0.03 ✓</span>
            </div>
            <div className="rounded border border-rule bg-paper/80 px-2.5 py-1.5 text-ink">
              raw-v4.2 → <span className="text-accent">feat:8b2e</span> → model-v2.1
            </div>
            <div className="flex items-center justify-between text-lead">
              <span>store: MinIO · drift monitor</span>
              <span className="text-pass">healthy ✓</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'sys') {
    return (
      <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: SystemVerilog RTL + Accurate FastAPI / C++ / WebSockets Flow */}
        <div className="flex flex-col justify-between gap-3 rounded-md border border-rule bg-paper/85 p-4">
          <div className="flex items-center justify-between font-mono text-caption text-lead">
            <span className="font-semibold text-accent">Systems, RTL &amp; APIs</span>
            <span>Python · C++ · SystemVerilog</span>
          </div>

          <div className="rounded-md border border-rule bg-sheet/80 p-3">
            <div className="flex items-center justify-between font-mono text-caption">
              <span className="font-semibold text-ink">SystemVerilog · RV64IMA</span>
              <span className="text-lead">posedge clk · 2-wide</span>
            </div>
            <svg viewBox="0 0 280 24" className="cue-svg mt-2 h-5" aria-hidden="true">
              <path d="M2 19 H18 V5 H44 V19 H70 V5 H96 V19 H122 V5 H148 V19 H174 V5 H200 V19 H226 V5 H252 V19 H278" strokeWidth="1.6" className="cue-wave" />
            </svg>
          </div>

          <div className="rounded-md border border-rule bg-sheet/80 p-3 font-mono text-caption">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">FastAPI (ASGI) · C++ · WebSockets</span>
              <span className="text-pass">200 OK · wss://</span>
            </div>
            <svg viewBox="0 0 320 82" className="sim-canvas mt-2.5" aria-hidden="true">
              {/* HTTP REST Request Lifecycle */}
              <rect x="2" y="4" width="62" height="30" rx="5" className="sim-box" />
              <text x="33" y="23" textAnchor="middle" className="sim-lbl">Client</text>

              <path d="M64 19 H112" className="cue-dim" strokeWidth="1.4" />
              <path d="M64 19 H112" className="sim-pkt" style={{ '--s': 0 }} />
              <text x="88" y="13" textAnchor="middle" className="sim-sub">POST</text>

              <rect x="112" y="4" width="96" height="30" rx="5" className="sim-box-hi" />
              <text x="160" y="17" textAnchor="middle" className="sim-lbl-hi">FastAPI</text>
              <text x="160" y="29" textAnchor="middle" className="sim-sub">Pydantic · async</text>

              <path d="M208 19 H248" className="cue-dim" strokeWidth="1.4" />
              <path d="M208 19 H248" className="sim-pkt" style={{ '--s': 1 }} />

              <rect x="248" y="4" width="70" height="30" rx="5" className="sim-box" />
              <text x="283" y="17" textAnchor="middle" className="sim-lbl">C++ Core</text>
              <text x="283" y="29" textAnchor="middle" className="sim-pass">JSON ✓</text>

              {/* Full-duplex WebSocket Stream */}
              <rect x="2" y="48" width="316" height="28" rx="5" className="sim-box" />
              <text x="14" y="66" className="sim-lbl-hi">WS /stream</text>
              <path d="M98 58 H222" stroke="var(--accent)" strokeWidth="1.4" className="cue-dash" />
              <path d="M222 66 H98" stroke="var(--pass)" strokeWidth="1.4" className="cue-dash-rev" />
              <text x="306" y="66" textAnchor="end" className="sim-pass">full-duplex</text>
            </svg>
          </div>
        </div>

        {/* Right: Database Query Terminal (PostgreSQL, MySQL, MongoDB, Redis) */}
        <div className="flex flex-col justify-between overflow-hidden rounded-md border border-rule bg-paper/85">
          <div className="flex items-center justify-between border-b border-rule/70 px-3.5 py-2 font-mono text-caption text-lead">
            <span>$ db-console --pool<span aria-hidden="true" className="st-blink" /></span>
            <span className="text-accent">SQL · NoSQL · Cache</span>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-2 p-3.5 font-mono text-caption">
            <div style={{ '--s': 0 }} className="st-step-3 rounded-md border border-rule bg-sheet/80 px-3 py-2">
              <div className="flex items-center justify-between text-lead">
                <span className="inline-flex items-center gap-1.5 font-semibold text-accent"><BrandIcon name="sql" className="size-3.5 shrink-0" />PostgreSQL / MySQL</span>
                <span className="text-pass">1.2 ms</span>
              </div>
              <p className="mt-0.5 truncate text-ink">SELECT job_id, status FROM runs ORDER BY ts DESC;</p>
            </div>
            <div style={{ '--s': 1 }} className="st-step-3 rounded-md border border-rule bg-sheet/80 px-3 py-2">
              <div className="flex items-center justify-between text-lead">
                <span className="inline-flex items-center gap-1.5 font-semibold text-accent"><BrandIcon name="mongodb" className="size-3.5 shrink-0" />MongoDB</span>
                <span className="text-pass">2.1 ms</span>
              </div>
              <p className="mt-0.5 truncate text-ink">db.artifacts.aggregate([&#123; $match: &#123; active: true &#125; &#125;])</p>
            </div>
            <div style={{ '--s': 2 }} className="st-step-3 rounded-md border border-rule bg-sheet/80 px-3 py-2">
              <div className="flex items-center justify-between text-lead">
                <span className="inline-flex items-center gap-1.5 font-semibold text-accent"><BrandIcon name="redis" className="size-3.5 shrink-0" />Redis</span>
                <span className="text-pass">HIT 0.3 ms</span>
              </div>
              <p className="mt-0.5 truncate text-ink">GET session:runner:42 → &quot;ready&quot;</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-rule bg-paper/85 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-caption text-lead">
        <span>CSE 509 Systems Security · Defense-in-Depth &amp; Cluster Ops</span>
        <div className="flex items-center gap-1">
          <span className="mr-1 text-lead">STRIDE:</span>
          {['S', 'T', 'R', 'I', 'D', 'E'].map((ch, idx) => (
            <span key={ch} style={{ '--s': idx }} className="st-stride rounded border px-1.5 py-0.5 leading-none">{ch}</span>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 640 184" className="sim-canvas" aria-hidden="true">
        {/* Left: Untrusted External Network */}
        <rect x="8" y="12" width="148" height="160" rx="7" className="sim-box" />
        <text x="82" y="34" textAnchor="middle" className="sim-lbl">Untrusted Net</text>
        <text x="82" y="50" textAnchor="middle" className="sim-sub">0.0.0.0/0</text>
        <rect x="20" y="64" width="124" height="36" rx="5" className="sim-box" />
        <text x="82" y="80" textAnchor="middle" className="sim-lbl-hi">Inbound Probe</text>
        <text x="82" y="93" textAnchor="middle" className="sim-sub">SYN / unauth</text>
        <rect x="20" y="114" width="124" height="44" rx="5" className="sim-box" />
        <text x="82" y="133" textAnchor="middle" className="sim-lbl">Git / Control API</text>
        <text x="82" y="148" textAnchor="middle" className="sim-sub">signed JWT · mTLS</text>

        {/* Inbound probe blocked at firewall */}
        <path d="M156 82 H232" className="cue-dim" strokeWidth="1.4" strokeDasharray="4 3" />
        <g className="sim-block">
          <circle cx="166" cy="82" r="4" fill="var(--coral)" />
        </g>
        <text x="196" y="72" textAnchor="middle" className="sim-lbl-hi">403 DROP ×</text>

        {/* Outbound-only pull path passing cleanly */}
        <path d="M388 136 H156" className="cue-dim" strokeWidth="1.5" />
        <path d="M388 136 H156" className="sim-pkt" style={{ '--s': 0 }} />
        <text x="196" y="152" textAnchor="middle" className="sim-pass">← pull only</text>

        {/* Center: 3-Layer Security Boundary */}
        <rect x="234" y="12" width="136" height="160" rx="7" className="sim-zone" />
        <text x="302" y="32" textAnchor="middle" className="sim-lbl-hi">Trust Boundary</text>
        <rect x="244" y="42" width="116" height="34" rx="5" className="sim-box-hi" />
        <text x="302" y="57" textAnchor="middle" className="sim-lbl">NetworkPolicy</text>
        <text x="302" y="70" textAnchor="middle" className="sim-sub">deny-all ingress</text>
        <rect x="244" y="84" width="116" height="34" rx="5" className="sim-box" />
        <text x="302" y="99" textAnchor="middle" className="sim-lbl">RBAC + JWT</text>
        <text x="302" y="112" textAnchor="middle" className="sim-sub">least privilege</text>
        <rect x="244" y="126" width="116" height="34" rx="5" className="sim-box" />
        <text x="302" y="141" textAnchor="middle" className="sim-lbl">Seccomp / Gate</text>
        <text x="302" y="154" textAnchor="middle" className="sim-sub">pre-run checks</text>

        {/* Right: Hardened Cluster & Live Observability */}
        <rect x="388" y="12" width="244" height="160" rx="7" className="sim-box-hi" />
        <text x="404" y="34" className="sim-lbl-hi">Hardened Cluster</text>
        <text x="618" y="34" textAnchor="end" className="sim-pass">0 inbound</text>

        <rect x="404" y="46" width="212" height="44" rx="5" className="sim-box" />
        <text x="416" y="65" className="sim-lbl">Isolated Runner Pods</text>
        <text x="416" y="80" className="sim-sub">non-root · read-only FS · signed</text>

        <rect x="404" y="100" width="212" height="60" rx="5" className="sim-box" />
        <text x="416" y="118" className="sim-lbl">Prometheus · Grafana · ELK</text>
        <polyline points="416,144 446,138 474,142 504,129 536,135 568,126 604,130" className="cue-svg cue-wave" strokeWidth="1.6" />
        <text x="416" y="154" className="sim-pass">p99 4ms · audit logs streaming ✓</text>
      </svg>
      <div className="mt-3 grid grid-cols-1 gap-2 border-t border-rule/70 pt-3 font-mono text-caption sm:grid-cols-3">
        <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
          <span className="text-accent">Threat Model:</span> <span className="text-lead">STRIDE · attack surface</span>
        </div>
        <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
          <span className="text-accent">Isolation:</span> <span className="text-lead">zero-inbound · RBAC</span>
        </div>
        <div className="rounded border border-rule bg-sheet/75 px-2.5 py-1.5">
          <span className="text-accent">Ops Telemetry:</span> <span className="text-lead">metrics · alerts · ELK</span>
        </div>
      </div>
    </div>
  );
}

const INSPIRATION = [
  {
    key: 'capeta',
    tone: 'coral',
    title: 'Capeta',
    meta: 'Masahito Soda · 2005 · Motorsport',
    href: 'https://www.animenewsnetwork.com/encyclopedia/anime.php?id=6138',
    site: 'Anime News Network',
    img: 'assets/img/capeta.webp',
    alt: 'Stylized screenprint poster of Capeta leaping mid-air above a Formula race car',
    takeaway: 'Starts with a bent scrap-metal kart and grinds all the way up the racing ladder. No shortcuts, just learning the machine inside out.',
  },
  {
    key: 'haikyu',
    tone: 'accent',
    title: 'Haikyu!!',
    meta: 'Haruichi Furudate · 2014 · Volleyball',
    href: 'https://en.wikipedia.org/wiki/Haikyu!!',
    site: 'Wikipedia',
    img: 'assets/img/haikyu.webp',
    alt: 'Stylized screenprint poster of a volleyball player leaping mid-spike over the net',
    takeaway: 'Watching Hinata turn raw curiosity and relentless practice into real craft, and seeing how every role on a team lifts the others.',
  },
];

export default function About() {
  const href = useHref();
  return (
    <Layout active="about">
      <Wrap>
        <header className="grid grid-cols-1 gap-7 pt-7 pb-6 md:pt-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,280px)] lg:items-center lg:gap-10">
          <div className="flex flex-col">
            <p className="inline-flex items-center gap-2 font-mono text-caption font-semibold text-accent">
              <PiMark className="size-4" />
              <span>pipowpi · Software &amp; Systems Engineer</span>
            </p>
            <h1 className="mt-2 font-display text-h2 font-semibold leading-[1.1] tracking-tight md:text-h1">
              Hi, I’m Gopi.
            </h1>
            <div className="mt-3 max-w-[60ch] text-body leading-relaxed text-lead">
              {BIO.map((para, i) => <p key={i} className={cn(i > 0 && 'mt-3')}>{para}</p>)}
            </div>

            <ul className="mt-5 flex flex-wrap gap-2 font-mono text-caption" aria-label="Core focus areas">
              {['GPU CI & Sandboxes', 'MLOps & DataOps', 'Computer Vision & Agents'].map((tag) => (
                <li key={tag} className="rounded-md border border-rule bg-sheet/80 px-2.5 py-1 text-ink">
                  {tag}
                </li>
              ))}
            </ul>

            <dl id="numbers" className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-rule py-5 sm:grid-cols-4">
              {FACTS.map((f) => <Stat key={f.label} value={f.n} label={f.label} tone={f.tone} size="metric" />)}
            </dl>
          </div>

          <figure className="well overflow-hidden p-3.5 lg:ml-auto lg:w-full">
            <div className="flex items-center justify-between border-b border-rule/70 pb-2 font-mono text-caption">
              <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
                <span aria-hidden="true" className="inline-block size-2 rounded-full bg-run" />
                MS CS · ’27
              </span>
              <span className="text-lead">Stony Brook</span>
            </div>
            <div className="mt-3 overflow-hidden rounded-md border border-rule/70">
              {['dark', 'light'].map((t) => (
                <img key={t} src={href(`assets/img/gopi-${t}-640.webp`)}
                  srcSet={`${href(`assets/img/gopi-${t}-320.webp`)} 320w, ${href(`assets/img/gopi-${t}-640.webp`)} 640w`}
                  sizes="(min-width: 1024px) 280px, 220px" width="640" height="800" loading="lazy" decoding="async"
                  alt="Illustration of Gopi in glasses and a black hoodie, in front of an amber circle"
                  className={cn('h-auto w-full object-cover', t === 'dark' ? 'hidden dark:block' : 'hidden light:block')} />
              ))}
            </div>
            <figcaption className="mt-2.5 font-mono text-caption text-lead">
              IIT KGP → Abzooba → Nvidia → SBU
            </figcaption>
          </figure>
        </header>

        <Section id="toolbox" wide label="Technical stack" note="Production infrastructure, ML workflows and systems tooling">
          <div
            className="stack-console glass-card flex flex-col gap-5 py-5 pr-2 sm:py-6 sm:pr-4"
            data-stack-console
            data-active-domain={TOOLBOX[0].id}
          >
            <div role="tablist" aria-label="Engineering stack domains" className="stack-dock">
              {TOOLBOX.map((g, idx) => (
                <button
                  key={g.id}
                  id={`stack-tab-${g.id}`}
                  type="button"
                  role="tab"
                  style={tone(g.tone)}
                  data-stack-tab={g.id}
                  aria-selected={idx === 0 ? 'true' : 'false'}
                  aria-controls={`stack-panel-${g.id}`}
                  tabIndex={idx === 0 ? 0 : -1}
                  className="stack-rail-tab inline-flex items-center justify-center gap-1.5 rounded-md border border-rule bg-paper/80 px-2.5 py-2 text-left text-lead"
                >
                  <span aria-hidden="true" className="stack-rail-dot inline-block size-2 shrink-0 rounded-full bg-rule-strong transition-[background-color,box-shadow] duration-(--duration-fast)" />
                  <span className="font-mono text-caption text-accent">{g.num}</span>
                  <span className="whitespace-nowrap text-caption font-medium">{g.short}</span>
                </button>
              ))}
            </div>

            <div className="stack-stage">
              {TOOLBOX.map((g) => (
                <div
                  key={g.id}
                  id={`stack-panel-${g.id}`}
                  role="tabpanel"
                  aria-labelledby={`stack-tab-${g.id}`}
                  data-domain={g.id}
                  style={tone(g.tone)}
                  className="stack-pane flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule/70 pb-3">
                    <h3 className="font-display text-h3 font-semibold leading-tight text-ink">{g.k}</h3>
                    <p className="max-w-[58ch] text-small text-lead">{g.summary}</p>
                  </div>

                  <div className="flex flex-1 flex-col">
                    <DomainSimulation kind={g.id} />
                  </div>

                  <ul className="mt-auto flex flex-wrap gap-2 border-t border-rule/70 pt-3" aria-label={`${g.k} toolset`}>
                    {g.tools.map((t) => (
                      <li key={t.name}>
                        <span
                          translate="no"
                          className="inline-flex items-center gap-2 rounded-md border border-rule bg-sheet px-3 py-1.5 font-mono text-caption text-ink transition-colors hover:border-accent"
                        >
                          <BrandIcon name={t.icon} className="size-3.5 shrink-0 text-accent" />
                          <span>{t.name}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Section>


        <Section
          id="inspiration"
          wide
          label="What inspires me"
          note="Stories I come back to"
          aside={(
            <span lang="ja" aria-hidden="true" className="inari-wm-aside hidden select-none font-display font-semibold sm:flex">
              {['思', 'い', '出', 'な', 'ん', 'か', 'い', 'ら', 'ん'].map((ch, idx) => (
                <span key={idx}>{ch}</span>
              ))}
            </span>
          )}
        >
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {INSPIRATION.map((m) => (
                <li key={m.key} style={tone(m.tone)}>
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card group grid h-full grid-cols-[120px_minmax(0,1fr)] gap-4 py-4 pr-3 transition-transform duration-(--duration-fast) hover:-translate-y-0.5 sm:grid-cols-[148px_minmax(0,1fr)]"
                  >
                    <div className="relative overflow-hidden border-r border-rule bg-paper">
                      <img
                        src={href(m.img)}
                        width="300"
                        height="400"
                        loading="lazy"
                        decoding="async"
                        alt={m.alt}
                        className="h-full w-full object-cover transition-transform duration-(--duration-base) ease-[var(--ease-out)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-col justify-between p-5">
                      <div>
                        <p className="font-mono text-caption text-accent">{m.meta}</p>
                        <h3 className="mt-1.5 font-display text-h3 font-semibold leading-tight text-ink group-hover:text-accent">
                          {m.title}
                        </h3>
                        <p className="mt-2.5 text-small leading-relaxed text-lead">{m.takeaway}</p>
                      </div>
                      <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-caption font-medium text-ink group-hover:text-accent">
                        <span>{m.site}</span>
                        <Icon name="external" className="size-3.5" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </p>
                    </div>
                  </a>
                </li>
              ))}
          </ul>
        </Section>
      </Wrap>
    </Layout>
  );
}
