// Name, links and the short descriptions used in page titles and meta tags.
export const SITE = {
  name: 'Gopi Krishna Kanugula',
  short: 'Gopi',
  role: 'Software and systems engineer',
  description:
    'Software and systems engineer with eight years of building applications, ML platforms and CI/CD infrastructure at Abzooba and NVIDIA, now completing an MS in Computer Science at Stony Brook University with a focus on computer vision and vision-language models.',
  email: 'pi.kanugula@gmail.com',
  // Put the PDF at this path to turn on every resume link on the site (header, home, footer).
  resume: 'assets/files/Gopi-Krishna-Kanugula-Resume.pdf',
  linkedin: 'https://linkedin.com/in/gopi-krishna-kanugula/',
  github: 'https://github.com/pipowpi',
  location: 'Stony Brook, NY',
  // Where the site is served. Used for canonical links, the sitemap, the RSS feed and link previews.
  url: 'https://pipowpi.github.io/',
  availability: 'Open to roles from June 2027',
  seeking: 'Systems, infrastructure and applied AI roles',
  // Visit counts with GoatCounter (no cookies, no personal data). Off while empty. To turn it on, sign
  // up at goatcounter.com and put your site code here (the "pipowpi" in pipowpi.goatcounter.com).
  goatcounter: 'pipowpi',
};

// Each section has one color, used everywhere it appears: its home page tile, its nav underline,
// and links and cards on its own page. The resume is amber, the site's main accent.
/** @type {Record<string, import('./types.js').Tone>} */
export const SECTION_TONE = { work: 'lime', projects: 'pink', writing: 'teal', about: 'coral', resume: 'accent' };

export const NAV = [
  { key: 'work', label: 'Work', href: 'work/' },
  { key: 'projects', label: 'Projects', href: 'projects/' },
  { key: 'writing', label: 'Writing', href: 'writing/' },
  { key: 'about', label: 'About', href: 'about/' },
];

export const PAGE_META = {
  home: { title: SITE.name, description: SITE.description },
  work: { title: 'Work', description: 'Eight years of systems work at Abzooba and NVIDIA, from DataOps and an MLOps platform to RTX CI for PyTorch, with a career chart and two detailed case studies.' },
  projects: {
    title: 'Projects',
    description:
      'Graduate course projects at Stony Brook (3D head reconstruction with the GNM head model, a RISC-V CPU and a vision-language model project) and a planned open-source version of the RTX CI design.',
  },
  writing: {
    title: 'Writing',
    description: 'Technical notes on CI/CD, GPU virtualization, threat modeling and vision-language models, written from hands-on work and study.',
  },
  about: { title: 'About', description: 'Gopi Krishna Kanugula, software and systems engineer: background, working habits, toolbox and education.' },
  styleguide: { title: 'Style guide', description: 'Tokens and components used on this site.' },
  404: { title: 'Not found', description: 'Page not found.' },
};


// One color per topic, used the same way everywhere (writing tags, toolbox, focus areas):
// lime for infrastructure and GPUs, teal for CI/CD, coral for ML platforms, pink for security,
// amber for vision and AI. Career stages and projects have their own colors in their data files.
/** Each writing topic's color. @type {Record<string, import('./types.js').Tone>} */
export const TOPIC_TONE = {
  Infrastructure: 'lime', GPUs: 'lime', Virtualization: 'lime',
  'CI/CD': 'teal', 'CI/CD and observability': 'teal', DevOps: 'teal',
  MLOps: 'coral', 'ML and vision': 'coral', 'ML platforms': 'coral',
  Security: 'pink',
  VLMs: 'accent', 'Deep learning': 'accent', Vision: 'accent',
  Languages: 'ink', 'Languages and frameworks': 'ink', 'Backend and APIs': 'pink',
  'Infrastructure and DevOps': 'lime', 'CI/CD and monitoring': 'teal',
};
/** @param {string} t */
export const topicTone = (t) => TOPIC_TONE[t] || 'accent';
