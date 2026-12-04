import { POSTS, UPCOMING } from './posts.js';

export const BIO = [
  'I’m a software and systems engineer in Stony Brook, NY. I spent eight years in industry, at Abzooba and then NVIDIA, building applications and the platforms behind them; the Work page has the details. I came back to school because I didn’t want to keep treating models and LLMs as a black box. I want to understand them well enough to build better systems for them, which is why my MS focuses on computer vision and vision-language models.',
  'The problems I enjoy most are the ones where the requirement is clear but the architecture isn’t, such as running GPU tests for an open-source project on machines that must stay closed to the outside. I like to find the real cause of a failure before changing anything, and I write regularly, mostly to test whether I understand what I’m working on.',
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
  { k: 'Infrastructure', items: ['Kubernetes', 'KubeVirt', 'VFIO', 'QEMU/KVM', 'Docker', 'Terraform', 'Ansible', 'AWS', 'GCP', 'Azure'] },
  { k: 'CI/CD and observability', items: ['GitHub Actions', 'Jenkins', 'Bamboo', 'Azure DevOps', 'Prometheus', 'Grafana', 'ELK'] },
  { k: 'ML and vision', items: ['PyTorch', 'ONNX Runtime', 'Databricks', 'Airflow', 'MLflow', 'DVC'] },
  { k: 'Languages and frameworks', items: ['Python', 'C++', 'Bash', 'SQL', 'Node.js', 'FastAPI'] },
  { k: 'Security', items: ['STRIDE', 'Network policies', 'RBAC', 'JWT'] },
];

export const EDUCATION = [
  { date: 'Expected May 2027', title: 'MS in Computer Science', place: 'Stony Brook University (SUNY)', note: 'Computer vision, vision-language models, algorithms, computer architecture, systems security' },
  { date: 'May 2018', title: 'BTech in Computer Science and Engineering', place: 'IIT Kharagpur' },
];

export const FACTS = [
  { n: '8+', label: 'years in industry', tone: 'pink' },
  { n: '2', label: 'companies', tone: 'teal' },
  { n: '4', label: 'engineers mentored', tone: 'coral' },
  { n: '\u201927', label: 'MS graduation', tone: 'lime' },
];
