// Shared JSDoc types for the data files (checked by npm run typecheck; nothing here runs).

/** @typedef {'accent' | 'pink' | 'teal' | 'coral' | 'lime' | 'ink'} Tone */

/**
 * A post as the build writes it to src/generated/posts.json (front matter plus rendered HTML).
 * @typedef {{ slug: string, title: string, summary: string, date: string, read: string, words: number,
 *   tags: string[], draft: boolean, diagram?: string, caption?: string, html: string }} Post
 */

/** A draft left out of this build, listed as "in review". @typedef {{ slug: string, title: string, summary: string, tags: string[] }} Upcoming */

/**
 * How a role is drawn on the Work page's career chart (src/data/work.js).
 * @typedef {{ href: string, step?: 'promoted' | 'switch' | 'pivot', cues: string[], focus: string, tag: string }} ChartExtra
 */

/**
 * A project card (src/data/projects.js). The rest of a project's fields are optional extras for its page.
 * @typedef {{ id: string, icon: string, tone?: Tone, context: string, status: 'live' | 'planned' | 'done', title: string,
 *   short?: string, diagram?: string, [extra: string]: unknown }} Project
 */

export {};
