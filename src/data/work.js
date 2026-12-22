import { ROLES, STUDY, NEXT, ERA_TONE, eraYears, eraRole } from './career.js';

// The career chart on the Work page: every role as a bar on a time axis, newest on top, so the
// promotions read as a staircase. Titles, companies and dates come from career.js; this adds how each
// role is drawn. `step` is how a role followed the one below it: promoted, switch (new company, role
// and team) or pivot (to the MS). `cues` are the icons inside the bar, `tag` the short words beside
// them (shown when the bar has room), and `focus` the fuller version for screen readers and hover.
/** @type {Record<string, import('./types.js').ChartExtra>} */
const CHART = {
  nvidia: { href: '#nvidia', step: 'switch', cues: ['gpu', 'server', 'shield'], focus: 'GPU CI, KubeVirt, VFIO', tag: 'GPU CI' },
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
    title: 'Learn the craft on chatbots and APIs',
    role: eraRole('era-1'),
    metric: null,
    work: [
      'Built conversational chatbot services in Node.js on Microsoft Bot Framework.',
      'Integrated them with Slack, Salesforce and Facebook through REST APIs and webhooks.',
      'Designed the APIs and session state handling for many concurrent client conversations.',
    ],
    skills: ['Node.js', 'Bot Framework', 'REST APIs', 'Webhooks', 'Python', 'SQL'],
  },
  {
    id: 'era-2',
    years: eraYears('era-2'),
    org: 'Abzooba',
    title: 'Scale the data layer',
    role: eraRole('era-2'),
    metric: { value: '2x', label: 'API throughput' },
    work: [
      'Built a data versioning service on Pachyderm, with MinIO as object storage.',
      'Led root-cause analysis on production Kubernetes clusters: memory leaks, socket timeouts and storage bottlenecks.',
      'Optimized model serving to use 75% less compute, and made container builds 6x faster with multi-stage caching.',
    ],
    skills: ['FastAPI', 'Kubernetes', 'Docker', 'Pachyderm', 'MinIO', 'ONNX Runtime'],
  },
  {
    id: 'era-3',
    years: eraYears('era-3'),
    org: 'Abzooba',
    title: 'Own the Xpresso.ai platform',
    role: eraRole('era-3'),
    metric: { value: '4', label: 'engineers mentored' },
    work: [
      'Served as core architect and technical lead of Xpresso.ai, including a Databricks-based deployment.',
      'Added pluggable LLM support through API wrappers and evaluation tooling, and extended CI/CD to AWS CodeBuild and Bamboo.',
      'Led delivery for enterprise clients across time zones, and mentored four engineers.',
    ],
    skills: ['Databricks', 'MLflow', 'DVC', 'WebSockets', 'Azure DevOps', 'AWS CodeBuild'],
  },
  {
    id: 'era-4',
    years: eraYears('era-4'),
    org: 'NVIDIA',
    title: 'GPU CI infrastructure on Kubernetes',
    switch: 'New role and team',
    role: eraRole('era-4'),
    metric: { value: '0 → 1', label: 'GPU CI' },
    work: [
      'Built on-demand Windows VM runners with dedicated GPUs on Kubernetes for automated PyTorch testing.',
      'Chose a pull-based job service over GitHub’s Actions Runner Controller, so test machines never accepted inbound connections.',
      'Built PyTorch CI support for NVIDIA DGX Spark.',
      'Added Prometheus and Grafana observability and improved dashboard responsiveness under concurrent load.',
    ],
    skills: ['Kubernetes', 'KubeVirt', 'VFIO', 'QEMU/KVM', 'GitHub Actions', 'Prometheus'],
  },
  {
    id: 'era-5',
    years: eraYears('era-5'),
    org: 'Stony Brook',
    title: 'Go deeper into vision and VLMs',
    pivot: 'Pivot to an MS',
    role: `Graduating ${STUDY.when.split(' - ')[1]}`,
    metric: { value: '3', label: 'Fall 2026 builds' },
    work: [
      'Built a 3D face reconstruction pipeline from a single photo by replacing FLAME with Google’s open-source GNM head model inside SMIRK.',
      'Built an RV64IMA 2-wide superscalar RISC-V processor in SystemVerilog with Sv48 virtual memory and an AXI4 bridge.',
      'Co-built ShowMe-Bench to test multi-image VLM grounding and abstention across 253 garment detail requests.',
    ],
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
  title: 'GPU CI infrastructure for PyTorch on Windows',
  glance: [
    ['Focus', 'Automated Windows GPU testing for PyTorch on bare-metal hardware'],
    ['My role', 'Designed and built the VM runners and the pull-based job service'],
    ['Approach', 'On-demand Windows VMs with dedicated GPUs on Kubernetes'],
    ['Stack', 'Kubernetes, KubeVirt, VFIO, QEMU/KVM, GitHub Actions, Prometheus'],
  ],
  highlights: [
    { icon: 'gpu', title: 'On-demand test machines', text: 'Replaced shared, long-lived test hosts with Windows VMs created on demand, so every PyTorch test run started from a clean machine.' },
    { icon: 'server', title: 'A real GPU for every VM', text: 'Each VM gets a physical GPU of its own, so tests exercise real drivers and real hardware rather than emulation.' },
    { icon: 'branch', title: 'Pull-based job delivery', text: 'Chose a pull model over GitHub’s Actions Runner Controller: test machines ask for work, and never accept inbound connections.' },
    { icon: 'shield', title: 'DGX Spark and a security review', text: 'Built PyTorch CI support for NVIDIA DGX Spark, and led a STRIDE threat analysis of the CI system.' },
    { icon: 'gauge', title: 'Observability & query performance', text: 'Instrumented cluster health with Prometheus and Grafana and eliminated dashboard stalls by moving blocking metrics queries to asynchronous execution.' },
  ],
  also: ['Bare-metal Kubernetes', 'KubeVirt', 'VFIO', 'QEMU/KVM', 'GitHub Actions', 'Prometheus & Grafana'],
};

export const XPRESSO = {
  id: 'xpresso',
  org: 'Abzooba (UST)',
  role: 'Software Engineer to Lead Product Engineer',
  dates: '2020 - 2024',
  title: 'Xpresso.ai: an end-to-end MLOps platform',
  glance: [
    ['Platform', 'An end-to-end MLOps platform covering data, training, serving and deployment'],
    ['My role', 'Grew from software engineer to core architect and technical lead'],
    ['Team', 'Mentored four engineers and owned three of the platform’s core microservices'],
    ['Clients', 'Delivered for enterprise teams across several time zones'],
  ],
  flow: [
    { name: 'Data sources', sub: 'SQL, NoSQL and cloud storage connectors' },
    { name: 'DataOps', sub: 'Versioning on Pachyderm, MinIO & WS chunked transfer', highlight: true },
    { name: 'Experiments', sub: 'Tracking and governance with MLflow, DVC' },
    { name: 'Serving', sub: 'ONNX Runtime and FastAPI services' },
    { name: 'Deploy', sub: 'Kubernetes, multi-tool CI/CD' },
  ],
  flowNote: "The platform’s lifecycle. The highlighted stage is the DataOps layer I built.",
  stats: [
    { value: 3, suffix: 'x', label: 'more tool integrations', ctx: 'From an extensible connector framework for SQL, NoSQL and cloud storage' },
    { value: 2, suffix: 'x', label: 'API throughput', ctx: 'After migrating the backend services from Flask to FastAPI' },
    { value: 75, suffix: '%', label: 'less inference compute', ctx: 'From optimizing model inference and serving' },
    { value: 95, suffix: '%', label: 'of models on ONNX', ctx: 'Through an automated conversion framework, with up to 50% lower latency' },
    { value: 6, suffix: 'x', label: 'faster container builds', ctx: 'Using multi-stage Docker caching in the serving pipeline' },
    { value: 75, suffix: '%', label: 'lower load balancer overhead', ctx: 'Through dynamic ingress routing on Kubernetes' },
  ],
  highlights: [
    { icon: 'database', title: 'Data versioning service', text: 'Versions incoming datasets with Pachyderm and stores them in MinIO, so training and inference runs can track exactly which data and models they used.' },
    { icon: 'server', title: 'Production debugging', text: 'Traced memory leaks, socket timeouts and storage bottlenecks under concurrent load on production Kubernetes clusters.' },
    { icon: 'sparkle', title: 'Pluggable LLMs', text: 'API wrappers and evaluation tooling that let teams swap language models without changing the platform.' },
    { icon: 'convert', title: 'Large-file transfer', text: 'Asynchronous WebSocket services for large datasets and model artifacts, which resolved file-transfer timeouts.' },
    { icon: 'branch', title: 'CI/CD on more tools', text: 'Extended the platform’s CI/CD integrations to AWS CodeBuild and Bamboo, alongside Azure DevOps.' },
    { icon: 'shield', title: 'API security', text: 'Role-based access control, custom JWT token management and rate limiting for the platform’s APIs.' },
  ],
  also: ['Multi-tenant isolation', 'MLOps governance standards', 'DevOps and MLOps training sessions', 'Databricks deployment'],
};

export const WORK_SUMMARIES = [
  {
    id: 'nvidia',
    slug: 'rtx-ci',
    org: PYTORCH_CI.org,
    dates: PYTORCH_CI.dates,
    role: PYTORCH_CI.role,
    title: PYTORCH_CI.title,
    summary: 'GPU-backed CI for PyTorch on Windows: on-demand Windows VMs with dedicated GPUs, pull-based job delivery, and PyTorch CI support for NVIDIA DGX Spark.',
    metrics: [
      ['0 → 1', 'GPU CI for PyTorch'],
      ['Pull-based', 'Job delivery'],
      ['DGX Spark', 'PyTorch CI support'],
    ],
  },
  {
    id: 'abzooba',
    slug: 'xpresso',
    org: XPRESSO.org,
    dates: XPRESSO.dates,
    role: XPRESSO.role,
    title: XPRESSO.title,
    summary: 'End-to-end MLOps platform covering dataset versioning, experiment tracking, model serving and deployment, where I grew into core architect and built the DataOps layer.',
    metrics: [
      ['75%', 'Less inference compute'],
      ['6x', 'Faster builds'],
      ['3x', 'Tool integrations'],
    ],
  },
];
