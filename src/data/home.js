import { STUDY, role, eraYears, eraRole, monthLabel } from './career.js';

// Home page content. The home page is about who Gopi is and the phase he is in now;
// diagrams of the work itself live on the Work and Projects pages.

export const HERO = {
  hello: 'Hi, I’m Gopi.',
  titleLead: 'I’ve built software and ML systems for eight years. Now I’m',
  titleAccent: 'studying the models.',
};

// The Home "Selected projects" scenes: one full-width band per project, tinted from its hue
// (teal, coral, lime).
export const NOW_PROJECTS = [
  {
    id: 'head-reconstruction', hue: 'teal', kicker: 'CSE 527 · Computer Vision',
    title: '3D Face Reconstruction',
    text: 'Turns a single face photo into an expressive 3D head mesh by replacing the restricted FLAME model inside SMIRK with Google’s open-source GNM.',
    stats: [],
  },
  {
    id: 'vlm', hue: 'coral', kicker: 'CSE 590 · Vision-Language Models',
    title: 'ShowMe-Bench',
    text: 'A benchmark for multi-image grounding and abstention in vision-language models, built with two teammates. I built the dataset.',
    stats: [['400', 'requests annotated'], ['100', 'product families']],
  },
  {
    id: 'riscv', hue: 'lime', diagram: 'riscv', aspect: 'aspect-[440/200]', kicker: 'CSE 502 · Computer Architecture',
    title: 'A RISC-V CPU, from scratch',
    text: 'A 64-bit, 2-wide superscalar RV64IMA processor in SystemVerilog, with virtual memory and caches, running compiled C programs in simulation.',
    stats: [['2-wide', 'in-order issue'], ['Sv48', 'virtual memory']],
  },
];

// Eight years as a CI run. Stages pass one by one; the switch marks the move to NVIDIA
// (new company, role and team); the pivot marks the move from industry to the MS; the MS is the
// running stage; the full-time role is the deploy job, waiting for review.
export const CAREER_STEPS = [
  { kind: 'stage', time: eraYears('era-1'), name: 'Learn the craft on chatbots and APIs', tone: 'pink', org: 'Abzooba', role: eraRole('era-1'), sub: 'Chatbot services in Node.js, integrated with Slack, Salesforce and Facebook' },
  { kind: 'stage', time: eraYears('era-2'), name: 'Scale the data layer', tone: 'teal', org: 'Abzooba', role: eraRole('era-2'), sub: 'A data versioning service on Pachyderm and MinIO, and production Kubernetes debugging' },
  { kind: 'stage', time: eraYears('era-3'), name: 'Own the Xpresso.ai platform', tone: 'coral', org: 'Abzooba', role: eraRole('era-3'), sub: 'Core architect and technical lead of the Xpresso.ai MLOps platform, mentoring four engineers' },
  { kind: 'switch', time: monthLabel(role('nvidia').from), name: 'Switch', tone: 'ink', org: 'New role, new team', sub: 'From leading MLOps product engineering to system software at NVIDIA, in a new role and team' },
  { kind: 'stage', time: eraYears('era-4'), name: 'Bring RTX GPUs to CI', tone: 'lime', org: 'NVIDIA', role: eraRole('era-4'), sub: 'Designed and built RTX CI for PyTorch on Windows' },
  { kind: 'pivot', time: '2026', name: 'Pivot', tone: 'accent', org: 'Industry to an MS', sub: 'From building platforms in industry to studying the models those platforms serve' },
  { kind: 'stage', time: eraYears('era-5'), name: 'Go deeper into vision and VLMs', tone: 'accent', org: 'Stony Brook', role: STUDY.title, why: 'Why: to understand the models I build infrastructure for', sub: 'Computer vision, vision-language models and computer architecture' },
  { kind: 'deploy', time: 'June 2027', name: 'Deploy: full-time role', tone: 'accent', org: 'Open to Systems, Infra & Applied AI roles', sub: 'Targeting systems, GPU infrastructure or applied AI engineering' },
];
