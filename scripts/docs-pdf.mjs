// @ts-check
// Builds the PDF named in OUTPUT from all Markdown docs plus, if present, the C4 model and the third-party notices.
// Usage: npm run docs:pdf; prints with the installed Edge, DOCS_PDF_BROWSER=chrome or =chromium (Playwright) instead.
// Links between the docs become jumps inside the PDF; a broken link or a Mermaid diagram that does not parse aborts.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { Marked } from 'marked';
import { chromium } from 'playwright-core';

const ROOT = join(import.meta.dirname, '..');
const APP_NAME = 'Lorebook';
const DOC_TITLE = `${APP_NAME} – Dokumentation`;
const CLASSIFICATION = 'Öffentlich';
const OUTPUT = join(ROOT, 'docs', 'lorebook-dokumentation.pdf');
const MODEL_FILE = 'docs/architecture/model.html';
const MODEL_SECTION_ID = 'c4-modell';
const HAS_MODEL = existsSync(join(ROOT, MODEL_FILE));
const NOTICES_FILE = 'THIRD-PARTY-NOTICES.md';
const NOTICES_SECTION_ID = 'third-party-notices';
const HAS_NOTICES = existsSync(join(ROOT, NOTICES_FILE));
const MERMAID_SCRIPT = join(ROOT, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js');
const BROWSER_CHANNEL = process.env.DOCS_PDF_BROWSER ?? 'msedge';
const BUSINESS_TIME_ZONE = 'Europe/Berlin';
// Every group is a numbered chapter; its README is the chapter's introduction.
const CHAPTERS = [
  { title: 'Einstieg', dir: 'docs' },
  { title: 'Bedienung', dir: 'docs/bedienung' },
  { title: 'Betrieb', dir: 'docs/betrieb' },
  { title: 'Architektur', dir: 'docs/architecture' },
  { title: 'Schnittstellen', dir: 'docs/architecture/schnittstellen' },
  // ADRs and specs are cited by their own number or date, a second number would only compete with it.
  { title: 'Architekturentscheidungen', dir: 'docs/adr', ownIds: true },
  { title: 'Specs', dir: 'docs/specs', ownIds: true },
];
const FONT = 'Helvetica, Arial, sans-serif';
const COLORS = { heading: '#1a1a1a', link: '#1a4fbf', box: '#eeeeee', boxBorder: '#a6a6a6', code: '#f4f4f4' };
const MERMAID_CONFIG = {
  startOnLoad: false,
  theme: 'neutral',
  themeVariables: { fontFamily: FONT },
  securityLevel: 'strict',
  flowchart: { htmlLabels: true, curve: 'basis', nodeSpacing: 40, rankSpacing: 70, padding: 16, useMaxWidth: true },
};

const markdown = new Marked({ gfm: true });
const analyzed = new Map();
const brokenLinks = [];
const tocEntries = [];

function listMarkdown(dir) {
  // Bedienung, Betrieb or Schnittstellen may not exist in every project.
  if (!existsSync(join(ROOT, dir))) return [];
  const names = readdirSync(join(ROOT, dir)).filter((name) => name.endsWith('.md'));
  // README introduces its folder, so it comes before the dated or numbered files.
  names.sort((a, b) => Number(b === 'README.md') - Number(a === 'README.md') || a.localeCompare(b));
  return names.map((name) => `${dir}/${name}`);
}

const GROUPS = CHAPTERS.map((chapter) => ({
  ...chapter,
  docs: chapter.dir === 'docs' ? ['docs/README.md'] : listMarkdown(chapter.dir),
})).filter((group) => group.docs.length > 0);
const DOCUMENTS = GROUPS.flatMap((group) => group.docs);

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function plainText(html) {
  const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
  return html.replace(/<[^>]+>/g, '').replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => entities[entity]);
}

function repoWebUrl() {
  const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: ROOT, encoding: 'utf8' }).trim();
  return remote
    .replace(/^git@([^:]+):/, 'https://$1/')
    .replace(/\/\/[^@/]+@/, '//')
    .replace(/\.git$/, '');
}

const REPO_URL = repoWebUrl();
const ON_GITHUB = /^https:\/\/github\.com\//.test(REPO_URL);

// Same algorithm as the hosting platform's heading anchors, so links written for it resolve here too.
// GitLab collapses repeated hyphens ("a – b" becomes "a-b"), GitHub keeps them ("a--b").
function headingSlug(text) {
  const slug = text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replaceAll(' ', '-');
  return ON_GITHUB ? slug : slug.replace(/-+/g, '-');
}

function docId(path) {
  return `doc-${path
    .replace(/^docs\//, '')
    .replace(/\.md$/, '')
    .replaceAll('/', '-')}`;
}

/** Lexes a Markdown file once; heading tokens get their platform slug, which the renderer turns into the id. */
function analyze(path) {
  if (analyzed.has(path)) return analyzed.get(path);
  const tokens = markdown.lexer(readFileSync(join(ROOT, path), 'utf8'));
  const slugs = new Set();
  let title = posix.basename(path, '.md');
  let hasTitle = false;
  markdown.walkTokens(tokens, (token) => {
    if (token.type !== 'heading') return;
    const text = plainText(markdown.parseInline(token.text));
    const base = headingSlug(text);
    let slug = base;
    for (let n = 1; slugs.has(slug); n++) slug = `${base}-${n}`;
    slugs.add(slug);
    /** @type {import('marked').Tokens.Heading & { slug?: string }} */ (token).slug = slug;
    if (token.depth === 1 && !hasTitle) {
      title = text;
      hasTitle = true;
    }
  });
  const result = { tokens, slugs, title };
  analyzed.set(path, result);
  return result;
}

// Links outside docs/ point to the printed commit, so they match the local files the link check saw.
const COMMIT = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();

function resolveHref(fromPath, href) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
  const hashIndex = href.indexOf('#');
  const pathPart = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const anchor = hashIndex === -1 ? '' : href.slice(hashIndex + 1);
  const target = pathPart
    ? posix.normalize(posix.join(posix.dirname(fromPath), decodeURIComponent(pathPart))).replace(/\/$/, '')
    : fromPath;

  if (target.startsWith('..') || !existsSync(join(ROOT, target))) {
    brokenLinks.push(`${fromPath}: ${href} (file not found)`);
    return href;
  }
  if (target.endsWith('.md') && anchor && !analyze(target).slugs.has(anchor)) {
    brokenLinks.push(`${fromPath}: ${href} (heading not found)`);
    return href;
  }
  if (DOCUMENTS.includes(target)) return `#${docId(target)}${anchor ? `--${anchor}` : ''}`;
  if (target === MODEL_FILE) return `#${MODEL_SECTION_ID}`;
  if (target === NOTICES_FILE) return `#${NOTICES_SECTION_ID}`;

  const isDir = statSync(join(ROOT, target)).isDirectory();
  const firstDocInDir = isDir ? DOCUMENTS.find((doc) => posix.dirname(doc) === target) : undefined;
  if (firstDocInDir) return `#${docId(firstDocInDir)}`;
  const view = `${ON_GITHUB ? '' : '-/'}${isDir ? 'tree' : 'blob'}`;
  return `${REPO_URL}/${view}/${COMMIT}/${target}${anchor ? `#${anchor}` : ''}`;
}

function renderHeading(level, id, number, html) {
  // The space keeps number and title apart in the PDF outline as well.
  const numberHtml = number ? `<span class="num">${number}</span> ` : '';
  return `<h${level} id="${id}">${numberHtml}${html}</h${level}>\n`;
}

// arc42 chapters keep their own number ("6 Laufzeitsicht" becomes 4.6); ADR titles like "0001 – …" are not matched.
const OWN_NUMBER = /^(\d+)\s+(?!–)/;

/**
 * A chapter's README is its introduction: its title gives way to the chapter title and its sections become n.k.
 * Every other document is section n.m, its own sections n.m.k; deeper headings stay unnumbered.
 */
function renderDocument(path, chapter) {
  const { tokens, title } = analyze(path);
  const id = docId(path);
  const isIntro = posix.basename(path) === 'README.md';
  const numbered = !chapter.ownIds;
  const ownNumber = OWN_NUMBER.exec(title)?.[1];
  let docNumber = '';
  if (!isIntro && numbered) {
    chapter.section = ownNumber ? Number(ownNumber) : chapter.section + 1;
    docNumber = `${chapter.number}.${chapter.section}`;
  }
  let hasTitle = false;
  let subsection = 0;

  const renderer = new Marked({ gfm: true }).use({
    renderer: {
      /** @param {import('marked').Tokens.Heading & { slug: string }} token */
      heading({ tokens: inline, depth, slug }) {
        const anchor = `${id}--${slug}`;
        const html = this.parser.parseInline(inline);
        if (isIntro) {
          if (depth === 1) return `<span id="${anchor}"></span>\n`;
          let number = '';
          if (numbered && depth === 2) {
            number = `${chapter.number}.${++chapter.section}`;
            subsection = 0;
            tocEntries.push({ level: 2, number, text: plainText(html), id: anchor });
          } else if (numbered && depth === 3 && chapter.section > 0) {
            number = `${chapter.number}.${chapter.section}.${++subsection}`;
          }
          return renderHeading(depth, anchor, number, html);
        }
        const level = Math.min(depth + 1, 6);
        if (depth === 1 && !hasTitle) {
          hasTitle = true;
          const text = numbered && ownNumber ? html.replace(OWN_NUMBER, '') : html;
          tocEntries.push({ level: 2, number: docNumber, text: plainText(text), id });
          return renderHeading(level, anchor, docNumber, text);
        }
        const number = depth === 2 && docNumber ? `${docNumber}.${++subsection}` : '';
        return renderHeading(level, anchor, number, html);
      },
      link({ href, title: linkTitle, tokens: inline }) {
        const titleAttr = linkTitle ? ` title="${escapeHtml(linkTitle)}"` : '';
        return `<a href="${escapeHtml(resolveHref(path, href))}"${titleAttr}>${this.parser.parseInline(inline)}</a>`;
      },
      code({ text, lang }) {
        return lang === 'mermaid' ? `<pre class="mermaid">${escapeHtml(text)}</pre>\n` : false;
      },
    },
  });
  const body = renderer.parser(tokens);
  return isIntro ? body : `<section class="doc" id="${id}">\n${body}</section>\n`;
}

function renderChapter(group, number) {
  const intro = group.docs.find((doc) => posix.basename(doc) === 'README.md');
  // Links to the README land on the chapter start.
  const id = intro ? docId(intro) : `kapitel-${number}`;
  tocEntries.push({ level: 1, number: String(number), text: group.title, id });
  const chapter = { number, section: 0, ownIds: group.ownIds };
  const docs = group.docs.map((doc) => renderDocument(doc, chapter));
  return `<section class="chapter" id="${id}">\n${renderHeading(1, `${id}-titel`, String(number), escapeHtml(group.title))}${docs.join('')}</section>\n`;
}

// model.html keeps its diagrams in a JS array; the PDF reuses their Mermaid source instead of a second copy.
function renderModelAppendix() {
  const html = readFileSync(join(ROOT, MODEL_FILE), 'utf8');
  const classes = /const C4_CLASSES = `([\s\S]*?)`;/.exec(html)?.[1];
  const diagrams = [
    ...html.matchAll(/title: "([^"]*)",\s*description:\s*"([^"]*)",[\s\S]*?mermaid: `([\s\S]*?)`,\s*\}/g),
  ];
  if (classes === undefined || diagrams.length === 0) {
    throw new Error(`${MODEL_FILE}: diagram definitions not found, adjust renderModelAppendix()`);
  }
  tocEntries.push({ level: 1, number: '', text: 'Anhang: C4-Modell', id: MODEL_SECTION_ID });
  const parts = diagrams.map(
    ([, title, description, source]) =>
      `<h2>${escapeHtml(title)}</h2>\n<p>${escapeHtml(description)}</p>\n` +
      `<pre class="mermaid">${escapeHtml(source.replace('${C4_CLASSES}', classes))}</pre>\n`,
  );
  return `<section class="chapter" id="${MODEL_SECTION_ID}">\n<h1>Anhang: C4-Modell</h1>\n${parts.join('')}</section>\n`;
}

// A Markdown file is rendered like the docs; a column-aligned plain-text file is printed verbatim, not reflowed.
function renderNoticesAppendix() {
  const text = readFileSync(join(ROOT, NOTICES_FILE), 'utf8');
  tocEntries.push({ level: 1, number: '', text: 'Anhang: Third-Party-Notices', id: NOTICES_SECTION_ID });
  const body = NOTICES_FILE.endsWith('.md')
    ? markdown.parse(text, { async: false })
    : `<pre class="notices">${escapeHtml(text)}</pre>\n`;
  return (
    `<section class="chapter" id="${NOTICES_SECTION_ID}">\n<h1>Anhang: Third-Party-Notices</h1>\n` +
    `${body}</section>\n`
  );
}

const STAND = new Intl.DateTimeFormat('de-DE', { timeZone: BUSINESS_TIME_ZONE, dateStyle: 'long' }).format(new Date());

function renderCover() {
  const docsChanged =
    execFileSync('git', ['status', '--porcelain', '--', 'docs'], { cwd: ROOT, encoding: 'utf8' }).trim() !== '';
  const meta = [
    ['Titel', DOC_TITLE],
    ['Stand', STAND],
    ['Commit', `${COMMIT.slice(0, 8)}${docsChanged ? ' mit lokalen Änderungen' : ''}`],
    ['Klassifizierung', CLASSIFICATION],
  ];
  const rows = meta.map(([key, value]) => `<tr><td>${key}:</td><td>${escapeHtml(value)}</td></tr>`).join('');
  return (
    `<section class="cover">\n<p class="cover-kind">Dokumentation</p>\n` +
    `<p class="cover-title">${escapeHtml(APP_NAME)}</p>\n<table class="cover-meta">${rows}</table>\n</section>\n`
  );
}

// Page numbers are filled in after a first print, see printWithPageNumbers().
function renderToc() {
  const rows = tocEntries.map(
    (entry) =>
      `<a class="toc-row toc-${entry.level}" href="#${entry.id}"><span class="toc-num">${entry.number}</span>` +
      `<span class="toc-text">${escapeHtml(entry.text)}</span><span class="toc-dots"></span>` +
      `<span class="toc-page" data-target="${entry.id}"></span></a>`,
  );
  return `<section class="toc">\n<h1>Inhaltsverzeichnis</h1>\n${rows.join('\n')}\n</section>\n`;
}

function cssString(text) {
  return `"${text.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}

const CSS = `
  @page {
    size: A4;
    margin: 27mm 20mm 22mm 20mm;
    @bottom-left {
      content: ${cssString(`${DOC_TITLE}  |  Stand ${STAND}  |  Klassifizierung: ${CLASSIFICATION}`)};
      font: 8pt ${FONT}; vertical-align: top; padding-top: 2mm; border-top: 0.4pt solid #000;
    }
    @bottom-right {
      content: counter(page) ' / ' counter(pages);
      font: 8pt ${FONT}; vertical-align: top; padding-top: 2mm; border-top: 0.4pt solid #000;
    }
  }
  @page :first {
    margin: 0;
    @bottom-left { content: none; }
    @bottom-right { content: none; }
  }
  body { font-family: ${FONT}; font-size: 11pt; line-height: 1.3; color: #000; margin: 0; }
  h1, h2, h3, h4, h5, h6 { color: ${COLORS.heading}; font-weight: bold; break-after: avoid; line-height: 1.2; }
  h1 { font-size: 18pt; margin: 0 0 0.7em; }
  h2 { font-size: 15pt; margin: 1.5em 0 0.5em; }
  h3 { font-size: 13pt; margin: 1.3em 0 0.4em; }
  h4, h5, h6 { font-size: 11pt; color: #000; margin: 1.1em 0 0.3em; }
  .num { margin-right: 0.35em; }
  section.chapter, section.toc { break-before: page; }
  p { margin: 0 0 0.6em; text-align: justify; hyphens: auto; }
  a { color: ${COLORS.link}; text-decoration: none; }
  ul, ol { padding-left: 1.4em; }
  li { margin: 0.15em 0; }
  table { border-collapse: collapse; width: 100%; font-size: 9.5pt; margin: 0.8em 0; }
  th, td { border: 0.6pt solid ${COLORS.boxBorder}; padding: 3px 6px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  th { background: ${COLORS.box}; }
  tr { break-inside: avoid; }
  code { font-family: Consolas, 'Courier New', monospace; font-size: 0.88em; background: ${COLORS.code}; padding: 0 2px; border-radius: 2px; }
  pre { background: ${COLORS.code}; border-left: 3px solid ${COLORS.boxBorder}; padding: 8px 10px; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 8.5pt; line-height: 1.35; }
  pre code { background: none; padding: 0; }
  pre.notices { white-space: pre; overflow-wrap: normal; font-size: 7.5pt; }
  pre.mermaid { background: none; border: none; text-align: center; break-inside: avoid; white-space: normal; overflow-wrap: normal; font-size: 11pt; }
  p:has(+ pre.mermaid) { break-after: avoid; }
  pre.mermaid svg { max-width: 100%; max-height: 225mm; height: auto; }
  pre.mermaid p { margin: 0; text-align: inherit; hyphens: manual; }
  blockquote { margin: 0.8em 0; padding: 6px 12px; background: ${COLORS.box}; border: 0.8pt solid ${COLORS.boxBorder}; border-radius: 4px; }
  blockquote p:last-child { margin-bottom: 0; }

  .cover { position: relative; height: 296mm; overflow: hidden; }
  .cover p { text-align: center; }
  .cover-kind { font-size: 13pt; color: #595959; margin: 100mm 0 2mm; }
  .cover-title { font-size: 32pt; color: ${COLORS.heading}; border-top: 1.2pt solid ${COLORS.heading}; margin: 0 20mm; padding-top: 3mm; }
  .cover-meta { position: absolute; left: 20mm; bottom: 40mm; width: auto; font-size: 9pt; border: none; }
  .cover-meta td { border: none; padding: 1px 16px 1px 0; }

  .toc-row { display: flex; align-items: baseline; color: #000; }
  .toc-1 { font-weight: bold; margin-top: 0.9em; }
  .toc-2 { margin-top: 0.2em; padding-left: 2.2em; }
  .toc-num { flex: none; width: 2.2em; }
  .toc-2 .toc-num { width: 2.8em; }
  .toc-text { flex: 0 1 auto; }
  .toc-dots { flex: 1 1 auto; margin: 0 4px; }
  .toc-2 .toc-dots { border-bottom: 1.2pt dotted #000; }
  .toc-page { flex: none; width: 9mm; text-align: right; }
`;

/** Maps every named destination of a PDF printed by Chromium to its 1-based page number. */
function destinationPages(pdf) {
  const text = pdf.toString('latin1');
  const objects = new Map();
  for (const [, ref, dict] of text.matchAll(/(\d+) 0 obj\s*<<([\s\S]*?)>>\s*(?:stream|endobj)/g))
    objects.set(ref, dict);
  const ref = (dict, key) => new RegExp(`/${key}\\s+(\\d+) 0 R`).exec(dict)?.[1];
  const catalog = [...objects.values()].find((dict) => /\/Type\s*\/Catalog/.test(dict));
  const pageOrder = new Map();
  const walk = (node) => {
    const dict = objects.get(node) ?? '';
    const kids = /\/Kids\s*\[([^\]]*)\]/.exec(dict)?.[1];
    if (!kids) return void pageOrder.set(node, pageOrder.size + 1);
    for (const [, kid] of kids.matchAll(/(\d+) 0 R/g)) walk(kid);
  };
  const root = catalog === undefined ? undefined : ref(catalog, 'Pages');
  if (root === undefined) throw new Error('docs:pdf: PDF page tree not found, adjust destinationPages()');
  walk(root);
  // Chromium percent-encodes the id, then escapes the "%" as a PDF name: "ö" becomes "#25C3#25B6".
  const decodeName = (name) =>
    decodeURIComponent(name.replace(/#([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))));
  const dests = objects.get(ref(catalog, 'Dests')) ?? '';
  const pages = new Map();
  for (const [, name, page] of dests.matchAll(/\/([^\s[/]+)\s*\[(\d+) 0 R/g)) {
    pages.set(decodeName(name), pageOrder.get(page));
  }
  return pages;
}

// Chromium cannot resolve page numbers at print time, so the first print supplies them for the table of contents.
async function printWithPageNumbers(tab) {
  const options = { preferCSSPageSize: true, printBackground: true, outline: true, tagged: true };
  const pages = destinationPages(await tab.pdf(options));
  const missing = tocEntries.filter((entry) => !pages.has(entry.id)).map((entry) => entry.id);
  if (missing.length > 0) throw new Error(`docs:pdf: no page found for ${missing.join(', ')}`);
  await tab.evaluate((pageOf) => {
    const cells = /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.toc-page'));
    for (const cell of cells) cell.textContent = String(pageOf[cell.dataset.target]);
  }, Object.fromEntries(pages));
  const pdf = await tab.pdf(options);
  const final = destinationPages(pdf);
  const moved = tocEntries.filter((entry) => final.get(entry.id) !== pages.get(entry.id));
  if (moved.length > 0) throw new Error(`docs:pdf: page numbers shifted in the second print (${moved[0].id})`);
  return pdf;
}

const chapters = GROUPS.map((group, index) => renderChapter(group, index + 1));
const appendices = [HAS_MODEL ? renderModelAppendix() : '', HAS_NOTICES ? renderNoticesAppendix() : ''];
const body = [renderCover(), renderToc(), ...chapters, ...appendices].join('');

if (brokenLinks.length > 0) {
  console.error(`docs:pdf: ${brokenLinks.length} broken link(s), no PDF written:`);
  for (const link of brokenLinks) console.error(`  ${link}`);
  process.exit(1);
}

const page = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${escapeHtml(DOC_TITLE)}</title>
<style>${CSS}</style></head><body>${body}</body></html>`;

const browser = await chromium.launch({ channel: BROWSER_CHANNEL });
try {
  const tab = await browser.newPage();
  await tab.setContent(page, { waitUntil: 'load' });
  await tab.addScriptTag({ path: MERMAID_SCRIPT });
  // run() resolves only after every diagram is rendered and rejects on a syntax error.
  await tab.evaluate(async (config) => {
    // the page's global from the script tag above, not a Node import
    globalThis.mermaid.initialize(config);
    await globalThis.mermaid.run({ querySelector: 'pre.mermaid' });
  }, MERMAID_CONFIG);
  writeFileSync(OUTPUT, await printWithPageNumbers(tab));
} finally {
  await browser.close();
}
console.log(`docs:pdf: written to ${OUTPUT}`);
