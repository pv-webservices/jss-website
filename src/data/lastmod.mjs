// Build-time lastmod dates for the sitemap, taken from the last Git commit that touched
// the files behind each page. If Git history is unavailable, lastmod is omitted rather than guessed.
import { execFileSync } from 'node:child_process';

const SHARED = ['src/layouts/Layout.astro', 'src/data/business.ts', 'src/data/contact.ts'];

/** @param {string[]} files @returns {string | undefined} */
export function lastModified(files) {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files, ...SHARED], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
  } catch {
    return undefined;
  }
}
