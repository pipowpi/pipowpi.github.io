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
    org: 'Nvidia',
    title: 'Bring RTX GPUs to CI',
    switch: 'New role and team',
    role: eraRole('era-4'),
    metric: { value: '0 → 1', label: 'RTX CI' },
    work: [
      'Designed and built RTX CI: on-demand Windows VMs with passthrough RTX GPUs, running in Kubernetes on bare metal.',
      'Built a pull-based job query service as an alternative to GitHub’s Actions Runner Controller.',
      'Set up CI on Nvidia’s unreleased Windows on ARM platform, and led a STRIDE threat analysis.',
    ],
    skills: ['KubeVirt', 'VFIO', 'QEMU/KVM', 'GitHub Actions', 'Prometheus', 'STRIDE'],
  },
  {
    id: 'era-5',
    years: eraYears('era-5'),
    org: 'Stony Brook',
    title: 'Go deeper into vision and VLMs',
    pivot: 'Pivot to an MS',
    role: `Graduating ${STUDY.when.split(' - ')[1]}`,
    metric: { value: '3', label: 'projects in progress' },
    work: [
      'Adapting the SMIRK 3D face reconstruction model to the GNM head model.',
      'Built an RV64IMA 2-wide superscalar RISC-V processor in SystemVerilog with Sv48 virtual memory and an AXI4 bridge.',
      'Building an applied project for the vision-language models course.',
    ],
    skills: ['PyTorch', 'Computer vision', 'VLMs', 'SystemVerilog', 'C++'],
    now: true,
  },
];

export const YEAR_TICKS = ['2017', '2019', '2021', '2023', '2025', '2027'];

export const PYTORCH_CI = {
  id: 'pytorch-ci',
  org: 'Nvidia',
  role: 'Senior System Software Engineer',
  dates: 'Jan 2025 - Jun 2026',
  title: 'RTX CI for PyTorch on Windows',
  glance: [
    ['Problem', 'No CI tested PyTorch’s Windows builds on RTX GPUs'],
    ['My role', 'Designed and built the system, from the Windows VM image to the job query service'],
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
    ['Prototype', 'Ran a Windows test workflow from a private fork of PyTorch on one internal machine.'],
    ['Sandboxed design', 'Moved jobs off the host machines and into Windows VMs running inside Kubernetes pods on Linux.'],
    ['GPU passthrough', 'Configured VFIO, KubeVirt and QEMU with a teammate, so that each VM gets a physical RTX GPU.'],
    ['On-demand VMs', 'Built a custom Windows image and a workflow that starts a fresh VM for each job.'],
    ['Job query service', 'Built an organization-local alternative to ARC, from which runners pull their jobs.'],
    ['Cluster operations', 'Added monitoring and logging, and restricted traffic with Kubernetes network policies.'],
    ['End to end', 'Connected the pieces so that a GitHub workflow starts a VM, runs the job and tests the PyTorch build.'],
    ['Out-of-tree CI', 'Redesigned the core service for PyTorch’s move to out-of-tree CI, without pipeline downtime.'],
    ['Windows on ARM', 'Brought the same CI to Nvidia’s unreleased Windows on ARM platform, working with PyTorch core developers on cross-compilation.'],
    ['Security review', 'Led a STRIDE threat analysis and applied its findings through network policies and a pre-execution gateway.'],
  ],
  keyPiece: {
    title: 'The job query service',
    text: 'The usual way to run self-hosted GitHub runners on Kubernetes is the Actions Runner Controller (ARC). Instead, I wrote an organization-local job query service. Runners ask it for work over outbound connections, so the RTX machines never accept inbound traffic, and a gateway checks each job before it runs.',
    points: [
      'Organization-local alternative to GitHub’s Actions Runner Controller (ARC).',
      'Runners pull work over outbound-only connections so bare-metal RTX hosts accept zero inbound traffic.',
      'A pre-execution gateway screens each job before it boots inside an isolated Windows VM.',
    ],
  },
  also: {
    title: 'Also: dashboard load time from over 10 minutes to under a second',
    text: 'Traced slow Grafana dashboards to a bottleneck in their Prometheus queries, and moved query execution to run asynchronously.',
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
    ['Platform', 'An end-to-end MLOps platform covering data, training, serving and deployment'],
    ['My role', 'Grew from software engineer to core architect and technical lead'],
    ['Team', 'Mentored four engineers and owned three of the platform’s core microservices'],
    ['Clients', 'Delivered for enterprise teams across several time zones'],
  ],
  flow: [
    { name: 'Data sources', sub: 'SQL, NoSQL and cloud storage connectors' },
    { name: 'DataOps', sub: 'Versioning on Pachyderm, MinIO storage, Airflow', highlight: true },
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
