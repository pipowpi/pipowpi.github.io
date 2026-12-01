import { ROLES, STUDY, NEXT, ERA_TONE, eraYears, eraRole } from './career.js';

// The career chart on the Work page: every role as a bar on a time axis, newest on top, so the
// promotions read as a staircase. Titles, companies and dates come from career.js; this adds how each
// role is drawn. `step` is how a role followed the one below it: promoted, switch (new company, role
// and team) or pivot (to the MS). `cues` are the icons inside the bar, `tag` the short words beside
// them (shown when the bar has room), and `focus` the fuller version for screen readers and hover.
/** @type {Record<string, import('./types.js').ChartExtra>} */
const CHART = {
  nvidia: { href: '#nvidia', step: 'switch', cues: ['gpu', 'server', 'shield'], focus: 'RTX CI, KubeVirt, security review', tag: 'RTX CI' },
  lead: { href: '#abzooba', step: 'promoted', cues: ['layers', 'branch', 'sparkle'], focus: 'MLOps platform, CI/CD, pluggable LLMs', tag: 'MLOps, CI/CD, LLMs' },
  senior: { href: '#era-2', step: 'promoted', cues: ['database', 'server', 'gauge'], focus: 'DataOps, Kubernetes, performance', tag: 'DataOps, K8s' },
  swe: { href: '#era-1', step: 'promoted', cues: ['code', 'server'], focus: 'Backend services and APIs', tag: 'Backend, APIs' },
  associate: { href: '#era-1', cues: ['code', 'chat'], focus: 'Chatbots and API integrations', tag: 'Chatbots' },
};
export const CAREER = [
  { kind: 'next', title: 'Next: a full-time role', org: 'Open to roles', when: NEXT.when, from: NEXT.from, to: '2027-12', tone: 'accent' },
  { kind: 'study', ...STUDY, tone: ERA_TONE[STUDY.era], href: '#era-5', step: 'pivot', cues: ['eye', 'sparkle'], focus: 'Vision, VLMs' },
  ...[...ROLES].reverse().map((r) => ({ ...r, tone: ERA_TONE[r.era], ...CHART[r.id] })),
];

// Career eras, oldest first. Years and role lines come from career.js.
export const ERAS = [
  {
    id: 'era-1',
    years: eraYears('era-1'),
    org: 'Abzooba',
    title: 'Learn the craft',
    role: eraRole('era-1'),
    metric: null,
    work: [
      'Chatbot services on Node.js and Microsoft Bot Framework',
      'Integrations with Slack, Salesforce and Facebook',
      'REST APIs and webhooks behind them',
    ],
    skills: ['Node.js', 'Bot Framework', 'REST APIs', 'Webhooks', 'Python', 'SQL'],
  },
  {
    id: 'era-2',
    years: eraYears('era-2'),
    org: 'Abzooba',
    title: 'Make it scale',
    role: eraRole('era-2'),
    metric: { value: '2x', label: 'API throughput' },
    work: [
      'Data versioning service on Pachyderm and MinIO',
      'Production Kubernetes debugging',
      '75% less inference compute, 6x faster builds',
    ],
    skills: ['FastAPI', 'Kubernetes', 'Docker', 'Pachyderm', 'MinIO', 'ONNX Runtime'],
  },
  {
    id: 'era-3',
    years: eraYears('era-3'),
    org: 'Abzooba',
    title: 'Own the platform',
    role: eraRole('era-3'),
    metric: { value: '4', label: 'engineers mentored' },
    work: ['Core architect of Xpresso.ai', 'Pluggable LLMs, CI/CD on any cloud', 'Client delivery across time zones'],
    skills: ['Databricks', 'MLflow', 'DVC', 'WebSockets', 'Azure DevOps', 'AWS CodeBuild'],
  },
  {
    id: 'era-4',
    years: eraYears('era-4'),
    org: 'NVIDIA',
    title: 'Bring RTX GPUs to CI',
    switch: 'New role and team',
    role: eraRole('era-4'),
    metric: { value: '0 → 1', label: 'RTX CI' },
    work: ['Windows VMs with RTX GPUs on Kubernetes', 'Job query service, an alternative to ARC', 'Windows on ARM, STRIDE review'],
    skills: ['KubeVirt', 'VFIO', 'QEMU/KVM', 'GitHub Actions', 'Prometheus', 'STRIDE'],
  },
  {
    id: 'era-5',
    years: eraYears('era-5'),
    org: 'Stony Brook',
    title: 'Go deeper into vision and AI',
    pivot: 'Pivot to an MS',
    role: `Graduating ${STUDY.when.split(' - ')[1]}`,
    metric: { value: '3', label: 'projects in progress' },
    work: ['3D head reconstruction with GNM', 'RISC-V CPU', 'Vision-language model project'],
    skills: ['PyTorch', 'Computer vision', 'VLMs', 'SystemVerilog', 'C++'],
    now: true,
  },
];

export const YEAR_TICKS = ['2017', '2019', '2021', '2023', '2025', '2027'];

export const PYTORCH_CI = {
  id: 'pytorch-ci',
  org: 'NVIDIA',
  role: 'Senior System Software Engineer',
  dates: 'Jan 2025 - Jun 2026',
  title: 'RTX CI for PyTorch on Windows',
  glance: [
    ['Problem', 'PyTorch had no CI testing Windows on RTX GPUs'],
    ['My role', 'Designed and implemented it'],
    ['Approach', 'Windows VMs in Kubernetes on bare-metal RTX machines, with runners pulling jobs from my own job query service'],
    ['Stack', 'KubeVirt, VFIO, QEMU, GitHub Actions'],
  ],
  flow: [
    { name: 'GitHub Actions', sub: 'A workflow requests an RTX test run' },
    { name: 'Job query service', sub: 'My alternative to ARC. Queues the job, and a gateway screens it first' },
    { name: 'Runner pod', sub: 'Asks for work over an outbound connection', link: 'pull' },
    { name: 'Windows VM', sub: 'KubeVirt with a VFIO GPU runs the tests' },
  ],
  phases: [
    ['Prototype', 'A Windows workflow on a private fork, running on one internal machine'],
    ['Sandboxed design', 'Windows VMs inside Kubernetes pods, instead of jobs running directly on the host machines'],
    ['GPU passthrough', 'VFIO, KubeVirt and QEMU so each VM gets a real RTX GPU'],
    ['On-demand VMs', 'A custom Windows image and a fresh VM for each job'],
    ['Job query service', 'An organization-local alternative to ARC that runners pull jobs from'],
    ['Cluster operations', 'Monitoring, logging and Kubernetes network policies'],
    ['End to end', 'A GitHub workflow starts a VM and tests the PyTorch build on it'],
    ['Out-of-tree CI', "Redesigned the core service for PyTorch’s out-of-tree model"],
    ['Windows on ARM', "The same CI on NVIDIA’s unreleased WoA, with PyTorch core developers"],
    ['Security review', 'STRIDE threat model, network policies and a pre-execution gateway'],
  ],
  keyPiece: {
    title: 'The job query service',
    text: 'The usual way to run self-hosted GitHub runners on Kubernetes is the Actions Runner Controller (ARC). Instead, I designed and built an organization-local job query service. Runners ask it for work over outbound connections, so the RTX machines never accept inbound traffic, and a gateway checks each job before it runs.',
  },
  also: {
    title: 'Also: telemetry dashboards from 10 min to under 1 s',
    text: 'Found the bottleneck in a Grafana and Prometheus pipeline and moved query execution to run asynchronously.',
  },
  reading: [
    ['Push or pull', 'writing/push-or-pull/'],
    ['GPU passthrough', 'writing/gpu-passthrough/'],
    ['STRIDE threat model', 'writing/stride-threat-model/'],
  ],
};

export const XPRESSO = {
  id: 'xpresso',
  org: 'Abzooba (UST)',
  role: 'Software Engineer to Lead Product Engineer',
  dates: '2020 - 2024',
  title: 'Xpresso.ai: an end-to-end MLOps platform',
  glance: [
    ['Platform', 'Data, training, serving and deployment for ML teams'],
    ['My role', 'Grew from engineer to core architect and lead'],
    ['Team', 'Mentored 4 engineers, owned 3 core services'],
    ['Clients', 'Enterprise teams across several time zones'],
  ],
  flow: [
    { name: 'Data sources', sub: 'SQL, NoSQL and cloud storage connectors' },
    { name: 'DataOps', sub: 'Versioning on Pachyderm, MinIO storage, Airflow', highlight: true },
    { name: 'Experiments', sub: 'Tracking and governance with MLflow, DVC' },
    { name: 'Serving', sub: 'ONNX Runtime and FastAPI services' },
    { name: 'Deploy', sub: 'Kubernetes, multi-tool CI/CD' },
  ],
  flowNote: "The platform’s lifecycle. The highlighted stage is the DataOps layer I designed and built.",
  stats: [
    { value: 3, suffix: 'x', label: 'data sources supported', ctx: 'Connector framework for SQL, NoSQL and cloud storage' },
    { value: 2, suffix: 'x', label: 'API throughput', ctx: 'Backend moved from Flask to FastAPI' },
    { value: 75, suffix: '%', label: 'less inference compute', ctx: 'Serving optimized, responses 3x faster' },
    { value: 95, suffix: '%', label: 'of models on ONNX', ctx: 'Up to 50% lower inference latency' },
    { value: 6, suffix: 'x', label: 'faster container builds', ctx: 'Multi-stage Docker caching' },
    { value: 75, suffix: '%', label: 'lower load balancer cost', ctx: 'Dynamic ingress routing on Kubernetes' },
  ],
  highlights: [
    { icon: 'database', title: 'Data versioning service', text: 'Versions incoming data with Pachyderm, MinIO as object storage' },
    { icon: 'server', title: 'Production debugging', text: 'Memory leaks, socket timeouts and storage bottlenecks on Kubernetes' },
    { icon: 'sparkle', title: 'Pluggable LLMs', text: 'API wrappers and evaluation tooling to swap models freely' },
    { icon: 'convert', title: 'Large-file transfer', text: 'Async WebSocket services that ended upload timeouts' },
    { icon: 'branch', title: 'CI/CD anywhere', text: 'AWS CodeBuild and Bamboo alongside Azure DevOps' },
    { icon: 'shield', title: 'API security', text: 'RBAC, custom JWT auth and rate limiting in one layer' },
  ],
  also: ['Multi-tenant isolation', 'MLOps governance standards', 'DevOps and MLOps training sessions', 'Databricks deployment'],
};
