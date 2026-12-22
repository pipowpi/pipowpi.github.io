import { SITE } from './site.js';
import files from '../generated/files.json';

// Optional files, detected at build time (scripts/build.mjs). Links to a file that is not there
// are left out rather than broken.
export const RESUME = files.resume ? SITE.resume : null;
