import {
  siTerraform,
  siAnsible,
  siKubernetes,
  siDocker,
  siQemu,
  siLinux,
  siPrometheus,
  siGrafana,
  siElasticsearch,
  siGooglecloud,
  siDatabricks,
  siApacheairflow,
  siMlflow,
  siDvc,
  siMinio,
  siOllama,
  siHuggingface,
  siClaude,
  siGooglegemini,
  siMeta,
  siQwen,
  siLangchain,
  siModelcontextprotocol,
  siVllm,
  siGithubactions,
  siJenkins,
  siBamboo,
  siPytorch,
  siOnnx,
  siNvidia,
  siPython,
  siCplusplus,
  siFastapi,
  siNodedotjs,
  siGnubash,
  siPostgresql,
  siMysql,
  siMongodb,
  siRedis,
  siGit,
} from 'simple-icons';

// Official brand marks from simple-icons (tree-shaken into static HTML at build time, 0 KB client JS).
const SI_MAP = {
  terraform: siTerraform,
  ansible: siAnsible,
  kubernetes: siKubernetes,
  docker: siDocker,
  qemu: siQemu,
  linux: siLinux,
  prometheus: siPrometheus,
  grafana: siGrafana,
  elk: siElasticsearch,
  gcp: siGooglecloud,
  databricks: siDatabricks,
  airflow: siApacheairflow,
  mlflow: siMlflow,
  dvc: siDvc,
  minio: siMinio,
  ollama: siOllama,
  huggingface: siHuggingface,
  claude: siClaude,
  gemini: siGooglegemini,
  meta: siMeta,
  qwen: siQwen,
  langchain: siLangchain,
  mcp: siModelcontextprotocol,
  vllm: siVllm,
  githubactions: siGithubactions,
  jenkins: siJenkins,
  bamboo: siBamboo,
  pytorch: siPytorch,
  onnx: siOnnx,
  nvidia: siNvidia,
  python: siPython,
  cpp: siCplusplus,
  fastapi: siFastapi,
  nodejs: siNodedotjs,
  bash: siGnubash,
  sql: siPostgresql,
  mysql: siMysql,
  mongodb: siMongodb,
  redis: siRedis,
  git: siGit,
};

// Minimal crisp 24x24 marks for tools/protocols not in simple-icons.
const CUSTOM_MARKS = {
  aws: (
    <>
      <path d="M4 15.5c4.5 3.2 11.5 3.2 16 0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M17.5 14.5l3 .6-.8 2.9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 12.2l1.8-6 1.8 6M7.1 10.4h2.4M11.6 6.2l1.2 6 1.3-4.2 1.3 4.2 1.2-6" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  azure: (
    <path d="M13.2 4L5.5 18.5h4.7l2-3.8 5.2 3.8H20L13.2 4zm-1.1 7.4l2.4 4.4-4-.2 1.6-4.2z" fill="currentColor" />
  ),
  kubevirt: (
    <>
      <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 9.5L12 15.5l3.5-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  vfio: (
    <>
      <rect x="3.5" y="5" width="17" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M7.5 15v4M12 15v4M16.5 15v4M7.5 10h9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  win: (
    <>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1" fill="currentColor" />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="1" fill="currentColor" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="1" fill="currentColor" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="1" fill="currentColor" />
    </>
  ),
  netpol: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.5-3.2 7.8-7.5 9.2-4.3-1.4-7.5-4.7-7.5-9.2V6z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 12h6M12 9v6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  pachyderm: (
    <>
      <circle cx="7" cy="7" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17" cy="7" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="17" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9 8.5l2 6.2M15 8.5l-2 6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  mcp: (
    <>
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      <circle cx="5.5" cy="6.5" r="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18.5" cy="6.5" r="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="5.5" cy="17.5" r="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18.5" cy="17.5" r="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M7.2 7.8l3 2.6M16.8 7.8l-3 2.6M7.2 16.2l3-2.6M16.8 16.2l-3-2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  rag: (
    <>
      <rect x="4" y="4" width="10" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.5" cy="15.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M19.2 18.2L21 20M7 8.5h4M7 11.5h3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  agent: (
    <>
      <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2.5" />
      <circle cx="12" cy="12" r="2.8" fill="currentColor" />
      <circle cx="12" cy="4.5" r="1.6" fill="currentColor" />
      <circle cx="18.5" cy="15.5" r="1.6" fill="currentColor" />
    </>
  ),
  eval: (
    <>
      <path d="M4 18V6M4 18h16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M7.5 14l3-4 3 2.5 4.5-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  azdevops: (
    <path d="M19.5 6.5L11.5 3.5v3.2L6.2 9.2 4 11.8v4.5l3.2 1.2V12l8.5 6.5 3.8-1.5V6.5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  ),
  codebuild: (
    <>
      <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.5 10l-2 2 2 2M14.5 10l2 2-2 2M12.5 9.5l-1 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  runner: (
    <>
      <circle cx="6.5" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17.5" cy="12" r="2.5" fill="currentColor" />
      <path d="M9 12h6M12.5 9.5L15 12l-2.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  vlm: (
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.8" fill="currentColor" />
    </>
  ),
  mesh: (
    <>
      <polygon points="12,3 20,9.5 17,19.5 7,19.5 4,9.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 3v16.5M4 9.5h16M4 9.5l8 3.5 8-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </>
  ),
  verilog: (
    <path d="M3 16h3.5V8H11v8h3.5V8H19v8h2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  ),
  ws: (
    <path d="M4 9h14M15 6l3 3-3 3M20 15H6M9 12l-3 3 3 3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  stride: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.5-3.2 7.8-7.5 9.2-4.3-1.4-7.5-4.7-7.5-9.2V6z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  jwt: (
    <>
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 3v4M12 17v4M4.2 7.5l3.5 2M16.3 14.5l3.5 2M19.8 7.5l-3.5 2M7.7 14.5l-3.5 2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
};

export function BrandIconSprite({ names = [] }) {
  const unique = [...new Set(names)].filter((n) => SI_MAP[n] || CUSTOM_MARKS[n]);
  if (!unique.length) return null;
  return (
    <svg className="pointer-events-none absolute size-0 overflow-hidden" aria-hidden="true">
      <defs>
        {unique.map((name) => {
          const si = SI_MAP[name];
          return (
            <g key={name} id={`bi-${name}`}>
              {si ? <path d={si.path} fill="currentColor" /> : CUSTOM_MARKS[name]}
            </g>
          );
        })}
      </defs>
    </svg>
  );
}

export function BrandIcon({ name, className = 'size-4', sprite = false }) {
  const si = SI_MAP[name];
  const custom = CUSTOM_MARKS[name];
  if (!si && !custom) return null;
  if (sprite) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <use href={`#bi-${name}`} />
      </svg>
    );
  }
  if (si) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d={si.path} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {custom}
    </svg>
  );
}
