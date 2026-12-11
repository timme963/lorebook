// @ts-check
// Checks the links of the documentation: every relative link in README.md, CONTRIBUTING.md and docs/ must point to an
// existing file and, with #anchor, to an existing heading. Pointers like docs/…md#anchor in code are checked too, so
// renaming a heading cannot silently break a reference from the code. Exits with 1 and lists every broken link.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DOC_PATHS = ['README.md', 'CONTRIBUTING.md', 'docs'];
const CODE_PATHS = ['src', 'scripts', 'supabase', '.github'];
const CODE_FILE = /\.(ts|tsx|mjs|sql|ya?ml)$/;
const MARKDOWN_LINK = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const CODE_REFERENCE = /docs\/[\w./-]+\.md(?:#[\p{L}\p{N}_-]+)?/gu;
const EXTERNAL = /^[a-z][a-z\d+.-]*:/i;

/** @typedef {{ file: string; line: number; target: string }} Link */

/** @param {string} path @param {RegExp} pattern @returns {string[]} */
function filesUnder(path, pattern) {
  const full = join(ROOT, path);
  if (!existsSync(full)) return [];
  if (!statSync(full).isDirectory()) return pattern.test(full) ? [full] : [];
  return readdirSync(full).flatMap((name) => filesUnder(join(path, name), pattern));
}

/** Markdown lines outside fenced code blocks, with their line numbers. @param {string} file */
function proseLines(file) {
  let fenced = false;
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((text, i) => ({ text, line: i + 1 }))
    .filter(({ text }) => {
      if (text.trimStart().startsWith('```')) {
        fenced = !fenced;
        return false;
      }
      return !fenced;
    });
}

/** Anchor GitHub generates for a heading. @param {string} heading */
function slug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}

/** @type {Map<string, Set<string>>} */
const anchorCache = new Map();

/** @param {string} file */
function anchorsOf(file) {
  const cached = anchorCache.get(file);
  if (cached) return cached;
  const anchors = new Set();
  /** @type {Map<string, number>} */
  const seen = new Map();
  for (const { text } of proseLines(file)) {
    if (!/^#{1,6} /.test(text)) continue;
    const base = slug(text.replace(/^#+ /, ''));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    // GitHub numbers repeated headings: name, name-1, name-2, …
    anchors.add(count === 0 ? base : `${base}-${count}`);
  }
  anchorCache.set(file, anchors);
  return anchors;
}

/** @param {string} from file the link appears in @param {string} target @returns {string | undefined} error */
function checkTarget(from, target) {
  /** @type {string} */
  let decoded;
  try {
    decoded = decodeURIComponent(target);
  } catch {
    return 'malformed link';
  }
  const [path = '', anchor] = decoded.split('#');
  const file = path ? resolve(dirname(from), path) : from;
  if (!existsSync(file)) return `missing file ${path}`;
  if (anchor && file.endsWith('.md') && !anchorsOf(file).has(anchor)) return `missing heading #${anchor}`;
  return undefined;
}

// a missing document root would otherwise pass as "no broken links"
const missingRoots = DOC_PATHS.filter((p) => !existsSync(join(ROOT, p)));
if (missingRoots.length > 0) {
  console.error(`Documentation not found: ${missingRoots.join(', ')}`);
  process.exit(1);
}

/** @returns {Link[]} */
function documentLinks() {
  return DOC_PATHS.flatMap((p) => filesUnder(p, /\.md$/)).flatMap((file) =>
    proseLines(file).flatMap(({ text, line }) =>
      [...text.replace(/`[^`]*`/g, '').matchAll(MARKDOWN_LINK)]
        .map((m) => m[1] ?? '')
        .filter((target) => !EXTERNAL.test(target))
        .map((target) => ({ file, line, target })),
    ),
  );
}

/** @returns {Link[]} */
function codeReferences() {
  return CODE_PATHS.flatMap((p) => filesUnder(p, CODE_FILE)).flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((text, i) =>
        [...text.matchAll(CODE_REFERENCE)].map((m) => ({
          file,
          line: i + 1,
          target: relative(dirname(file), join(ROOT, m[0])).replaceAll('\\', '/'),
        })),
      ),
  );
}

const links = [...documentLinks(), ...codeReferences()];
const broken = links.flatMap(({ file, line, target }) => {
  const error = checkTarget(file, target);
  return error ? [`${relative(ROOT, file).replaceAll('\\', '/')}:${line}: ${target} (${error})`] : [];
});

if (broken.length > 0) {
  console.error(`Broken documentation links:\n${broken.join('\n')}`);
  process.exit(1);
}
console.log(`Documentation links OK (${links.length} checked).`);
