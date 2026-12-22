// @ts-check
// The one place for roles, titles, companies and dates. The Work page's career chart and stages, the
// Home career walk, and the resume drift check (scripts/check.mjs) all read from here, so a title or a
// date is changed once. Dates are 'YYYY-MM'.

/** @typedef {'era-1' | 'era-2' | 'era-3' | 'era-4' | 'era-5'} EraId */
/** @typedef {{ id: string, title: string, org: string, from: string, to: string, era: EraId }} Role */

/** Every job, oldest first. @type {Role[]} */
export const ROLES = [
  { id: 'associate', title: 'Associate Software Engineer', org: 'Abzooba', from: '2017-06', to: '2018-12', era: 'era-1' },
  { id: 'swe', title: 'Software Engineer', org: 'Abzooba', from: '2019-01', to: '2020-11', era: 'era-1' },
  { id: 'senior', title: 'Senior Software Engineer', org: 'Abzooba', from: '2020-12', to: '2022-07', era: 'era-2' },
  { id: 'lead', title: 'Lead Product Engineer', org: 'Abzooba (UST)', from: '2022-08', to: '2024-12', era: 'era-3' },
  { id: 'nvidia', title: 'Senior System Software Engineer', org: 'NVIDIA', from: '2025-01', to: '2026-06', era: 'era-4' },
];

/** The MS, the current phase. */
export const STUDY = { id: 'ms', title: 'MS in Computer Science', org: 'Stony Brook University', from: '2026-08', to: '2027-05', when: 'Fall 2026 - May 2027', era: /** @type {EraId} */ ('era-5') };

/** When the next role can start. */
export const NEXT = { from: '2027-06', when: 'from June 2027' };

/** Each career era's color, used everywhere the era appears. @type {Record<EraId, string>} */
export const ERA_TONE = { 'era-1': 'pink', 'era-2': 'teal', 'era-3': 'coral', 'era-4': 'lime', 'era-5': 'accent' };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 'YYYY-MM' to 'Jun 2017'. @param {string} ym */
export const monthLabel = (ym) => { const [y, m] = ym.split('-').map(Number); return `${MON[m - 1]} ${y}`; };
/** 'Jun 2017 - Dec 2018'. @param {{ from: string, to: string }} r */
export const rangeLabel = (r) => `${monthLabel(r.from)} - ${monthLabel(r.to)}`;

/** @param {EraId} era */
export const rolesIn = (era) => ROLES.filter((r) => r.era === era);
/** An era's years, such as '2017 - 2020'. @param {EraId} era */
export function eraYears(era) {
  const rs = era === STUDY.era ? [STUDY] : rolesIn(era);
  return `${rs[0].from.slice(0, 4)} - ${rs[rs.length - 1].to.slice(0, 4)}`;
}
/** An era's role line, such as 'Associate, then Software Engineer'. @param {EraId} era */
export function eraRole(era) {
  const ts = rolesIn(era).map((r) => r.title);
  return ts.length === 1 ? ts[0] : `${ts[0].replace(/ Software Engineer$/, '')}, then ${ts[ts.length - 1]}`;
}
/** @param {string} id */
export const role = (id) => /** @type {Role} */ (ROLES.find((r) => r.id === id));
