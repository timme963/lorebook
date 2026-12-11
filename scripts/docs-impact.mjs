// @ts-check
// Lists the documents a change may affect: every rule in docs/impact-map.json whose source pattern matches a changed
// file names documents to assess. Advisory only, because only a person can tell whether a change needs a document
// update; in GitHub Actions the hints appear as notices on the pull request. A mapped document that does not exist
// fails the run, so the map cannot silently fall behind a renamed file.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const MAP_FILE = 'docs/impact-map.json';
const BASE_BRANCH = process.env.TARGET_BRANCH || 'main';
const IN_GITHUB_ACTIONS = process.env.GITHUB_ACTIONS === 'true';

/** @typedef {{ source: string; docs: string[] }} ImpactRule */

/** @param {unknown} value @returns {value is ImpactRule} */
function isRule(value) {
  if (typeof value !== 'object' || value === null) return false;
  const { source, docs } = /** @type {Record<string, unknown>} */ (value);
  return typeof source === 'string' && Array.isArray(docs) && docs.every((doc) => typeof doc === 'string');
}

/** @returns {ImpactRule[]} */
function readMap() {
  /** @type {unknown} */
  const rules = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));
  if (!Array.isArray(rules) || !rules.every(isRule)) {
    throw new Error(`${MAP_FILE}: expected [{ "source": "<glob>", "docs": ["<path>"] }]`);
  }
  return rules;
}

/** `**` matches across folders, `*` within one folder. @param {string} glob */
function toRegExp(glob) {
  /** @param {string} text */
  const escape = (text) => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const pattern = glob
    .split('**')
    .map((part) => part.split('*').map(escape).join('[^/]*'))
    .join('.*');
  return new RegExp(`^${pattern}$`);
}

/** @param {string[]} args */
function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

const rules = readMap();
const missingDocs = [...new Set(rules.flatMap((rule) => rule.docs))].filter((doc) => !existsSync(join(ROOT, doc)));
if (missingDocs.length > 0) {
  console.error(`${MAP_FILE} names documents that do not exist:\n${missingDocs.join('\n')}`);
  process.exit(1);
}

// against the working tree, so uncommitted changes count locally; in CI this equals the pull request's diff
const mergeBase = git(['merge-base', `origin/${BASE_BRANCH}`, 'HEAD']);
const changed = new Set(git(['diff', '--name-only', mergeBase]).split('\n').filter(Boolean));

/** @type {Map<string, Set<string>>} document → source patterns that point to it */
const toAssess = new Map();
for (const rule of rules) {
  const pattern = toRegExp(rule.source);
  if (![...changed].some((file) => pattern.test(file))) continue;
  for (const doc of rule.docs.filter((d) => !changed.has(d))) {
    toAssess.set(doc, (toAssess.get(doc) ?? new Set()).add(rule.source));
  }
}

if (toAssess.size === 0) {
  console.log('docs-impact: no mapped document left to assess.');
} else {
  console.log('docs-impact: check whether these documents need an update, or say why not in the pull request:');
  for (const [doc, sources] of toAssess) {
    const because = [...sources].join(', ');
    console.log(
      IN_GITHUB_ACTIONS ? `::notice title=Doku prüfen::${doc} (geändert: ${because})` : `  ${doc}  (${because})`,
    );
  }
}
