import { POSTS, UPCOMING } from './posts.js';

export const BIO = [
  'I’m a software and systems engineer pursuing an MS in Computer Science at Stony Brook University. Over eight years at Abzooba and Nvidia, I built applications, MLOps platforms and GPU CI infrastructure before returning to grad school to study computer vision and vision-language models directly.',
];

// A different angle from the Work page: how I approach the job rather than what I shipped.
export const PRINCIPLES = [
  {
    title: 'Design notes and posts as a thinking tool',
    text: 'If I can’t explain a system in plain words, I don’t understand it well enough yet. I write design notes as I work, and the posts on this site grew out of that habit.',
  },
  {
    title: 'Outbound-only access to the GPU cluster',
    text: 'On RTX CI, runners pulled their jobs over outbound connections, so nothing outside the cluster needed a way in. I approach security by following how requests and data move through a system, and I place the boundaries from there rather than from a checklist.',
  },
  {
    title: 'Find the cause before the fix',
    text: 'At Abzooba I led root-cause analysis on production Kubernetes clusters: memory leaks, socket timeouts and storage bottlenecks under concurrent load. Each one was traced to its cause before anything was changed.',
  },
  {
    title: 'Mentoring and team training',
    text: 'At Abzooba I ran regular DevOps and MLOps training sessions and mentored four engineers. Explaining a system to someone else is also how I find the gaps in my own understanding of it.',
  },
];

// How many posts are out and how many are in review, worked out from the build (drafts are left out
// of the live site), so this line never goes stale.
/** @param {number} k @param {string} what */
const posts = (k, what) => `${k} ${k === 1 ? 'post' : 'posts'} ${what}`;
const writingCount = () => [POSTS.length && posts(POSTS.length, 'published'), UPCOMING.length && posts(UPCOMING.length, 'in review')].filter(Boolean).join(' and ') || 'the first posts are being written';

export const NOW = [
  { k: 'Studying', tone: 'accent', icon: 'book', v: 'MS in Computer Science at Stony Brook University, expected May 2027.' },
  { k: 'Learning', tone: 'pink', icon: 'sparkle', v: 'How agents use tools, by building small local agents on open models with Ollama.' },
  { k: 'Writing', tone: 'teal', icon: 'pen', v: `Notes on CI/CD, GPU virtualization, security and vision-language models: ${writingCount()}.`, link: ['See the writing page', 'writing/'] },
];

export const TOOLBOX = [
  {
    id: 'cicd',
    num: '01',
    k: 'CI/CD Build & Deploy Pipelines',
    short: 'CI/CD',
    icon: 'branch',
    tone: 'coral',
    summary: 'Continuous integration, verification and release pipelines across cloud CI platforms and pull-based self-hosted runners.',
    tools: [
      { name: 'GitHub Actions', icon: 'githubactions' },
      { name: 'Jenkins', icon: 'jenkins' },
      { name: 'Bamboo', icon: 'bamboo' },
      { name: 'Azure DevOps', icon: 'azdevops' },
      { name: 'AWS CodeBuild', icon: 'codebuild' },
      { name: 'Pull-Based Runners', icon: 'runner' },
    ],
  },
  {
    id: 'sandbox',
    num: '02',
    k: 'Containers & Ephemeral Sandboxes',
    short: 'Sandboxes',
    icon: 'gpu',
    tone: 'teal',
    summary: 'Ephemeral per-job containers and GPU-passthrough virtual machines provisioned on demand and torn down with zero residual state.',
    tools: [
      { name: 'Kubernetes', icon: 'kubernetes' },
      { name: 'KubeVirt', icon: 'kubevirt' },
      { name: 'Docker', icon: 'docker' },
      { name: 'VFIO', icon: 'vfio' },
      { name: 'QEMU/KVM', icon: 'qemu' },
      { name: 'Windows VMs', icon: 'win' },
      { name: 'Linux', icon: 'linux' },
    ],
  },
  {
    id: 'iac',
    num: '03',
    k: 'IaC & Remote Cloud Provisioning',
    short: 'IaC & Cloud',
    icon: 'layers',
    tone: 'lime',
    summary: 'Declarative infrastructure provisioning and configuration management across multi-cloud environments and bare-metal clusters.',
    tools: [
      { name: 'Terraform', icon: 'terraform' },
      { name: 'Ansible', icon: 'ansible' },
      { name: 'AWS', icon: 'aws' },
      { name: 'Azure', icon: 'azure' },
      { name: 'GCP', icon: 'gcp' },
      { name: 'GitOps', icon: 'git' },
      { name: 'Kubernetes YAML', icon: 'kubernetes' },
    ],
  },
  {
    id: 'agents',
    num: '04',
    k: 'Multi-Agent & LLM Harness',
    short: 'Agents & LLMs',
    icon: 'sparkle',
    tone: 'pink',
    summary: 'Multi-model agent orchestration with schema policy gates, MCP tool execution, retrieval memory and automated evaluation.',
    tools: [
      { name: 'Ollama', icon: 'ollama' },
      { name: 'MCP', icon: 'mcp' },
      { name: 'Claude', icon: 'claude' },
      { name: 'Gemini', icon: 'gemini' },
      { name: 'Llama / Qwen', icon: 'meta' },
      { name: 'LangGraph', icon: 'langchain' },
      { name: 'vLLM', icon: 'vllm' },
      { name: 'Hugging Face', icon: 'huggingface' },
      { name: 'RAG', icon: 'rag' },
      { name: 'Eval Harnesses', icon: 'eval' },
    ],
  },
  {
    id: 'ml',
    num: '05',
    k: 'ML & Vision',
    short: 'ML & Vision',
    icon: 'eye',
    tone: 'accent',
    summary: 'Neural network training, transformer architectures, computer vision models and GPU-accelerated inference.',
    tools: [
      { name: 'PyTorch', icon: 'pytorch' },
      { name: 'ONNX Runtime', icon: 'onnx' },
      { name: 'CUDA', icon: 'nvidia' },
      { name: 'Transformers', icon: 'huggingface' },
      { name: 'Computer Vision', icon: 'mesh' },
    ],
  },
  {
    id: 'mlops',
    num: '06',
    k: 'MLOps, DataOps & ExperimentOps',
    short: 'MLOps',
    icon: 'layers',
    tone: 'teal',
    summary: 'Versioned data pipelines, reproducible experiment tracking, model registries and controlled production rollouts.',
    tools: [
      { name: 'Databricks', icon: 'databricks' },
      { name: 'MLflow', icon: 'mlflow' },
      { name: 'Airflow', icon: 'airflow' },
      { name: 'DVC', icon: 'dvc' },
      { name: 'Pachyderm', icon: 'pachyderm' },
      { name: 'MinIO', icon: 'minio' },
    ],
  },
  {
    id: 'sys',
    num: '07',
    k: 'Systems, APIs & Databases',
    short: 'Systems & DBs',
    icon: 'code',
    tone: 'pink',
    summary: 'Hardware RTL design, Python and C++ services, full-duplex WebSockets and relational, document and in-memory storage.',
    tools: [
      { name: 'Python', icon: 'python' },
      { name: 'C++', icon: 'cpp' },
      { name: 'SystemVerilog', icon: 'verilog' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'WebSockets', icon: 'ws' },
      { name: 'PostgreSQL', icon: 'sql' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'MongoDB', icon: 'mongodb' },
      { name: 'Redis', icon: 'redis' },
    ],
  },
  {
    id: 'sec',
    num: '08',
    k: 'Security & Ops',
    short: 'Security & Ops',
    icon: 'shield',
    tone: 'coral',
    summary: 'Zero-inbound network boundaries, STRIDE threat modeling, least-privilege access control and cluster observability.',
    tools: [
      { name: 'STRIDE', icon: 'stride' },
      { name: 'Network Policies', icon: 'netpol' },
      { name: 'RBAC & JWT', icon: 'jwt' },
      { name: 'Prometheus', icon: 'prometheus' },
      { name: 'Grafana', icon: 'grafana' },
      { name: 'ELK Stack', icon: 'elk' },
      { name: 'Bash', icon: 'bash' },
    ],
  },
];

export const EDUCATION = [
  { date: 'Expected May 2027', title: 'MS in Computer Science', place: 'Stony Brook University (SUNY)', note: 'Computer vision, vision-language models, algorithms, computer architecture, systems security' },
  { date: 'May 2018', title: 'BTech in Computer Science and Engineering', place: 'IIT Kharagpur' },
];

export const FACTS = [
  { n: '8+', label: 'years in industry', tone: 'pink' },
  { n: '2', label: 'companies', tone: 'teal' },
  { n: '5', label: 'engineers mentored', tone: 'coral' },
  { n: '\u201927', label: 'MS graduation', tone: 'lime' },
];
