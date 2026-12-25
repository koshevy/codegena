import { glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from 'node:path';

import { renderMarkdown } from './render-markdown.mjs';

/**
 * Index URLs first so links can point to pages converted later in the walk.
 *
 * @param {string} root Absolute source directory.
 * @param {string} pattern Glob relative to the source directory.
 * @param {string} sitePath Public mount of the HTML site.
 * @returns {Promise<Map<string, string>>} HTML URLs mapped to local file paths.
 */
async function findPages(root, pattern, sitePath) {
  const outsideSource = isAbsolute(pattern) || pattern.split(/[/\\]/).includes('..');

  if (outsideSource) {
    throw new RangeError('The glob must be relative to the source directory.');
  }

  const pages = new Map();
  const files = glob(pattern, { cwd: root, withFileTypes: true });

  for await (const file of files) {
    if (!file.isFile() || !file.name.endsWith('.html')) {
      continue;
    }

    const path = join(file.parentPath, file.name);
    const localPath = relative(root, path).split(sep).join('/');

    if (isAbsolute(localPath) || localPath.startsWith('../')) {
      throw new RangeError(`File outside the source directory: ${path}`);
    }

    pages.set(posix.join('/', sitePath, localPath), localPath);
  }

  return pages;
}

/**
 * @param {string} path Relative HTML file path.
 * @returns {string} Relative Markdown file path.
 */
function markdownPath(path) {
  return path.replace(/\.html$/, '.md');
}

/**
 * @param {string} href Original link from the article.
 * @param {string} page Public path of the current HTML file.
 * @param {Map<string, string>} pages Matched pages in this build.
 * @param {string} basePath Public directory containing the Markdown files.
 * @returns {string} Markdown URL, or the original link for other resources.
 */
function markdownLink(href, page, pages, basePath) {
  const [path] = href.split(/[?#]/, 1);

  if (!path || path.startsWith('//') || URL.canParse(path)) {
    return href;
  }

  const target = posix.resolve(posix.dirname(page), path);
  const file = pages.get(target) ?? pages.get(posix.join(target, 'index.html'));

  if (!file) {
    return href;
  }

  return posix.join('/', basePath, markdownPath(file)) + href.slice(path.length);
}

/**
 * Convert matching HTML files, preserving their paths relative to the source.
 *
 * @param {string} source Directory containing the static site.
 * @param {string} output Directory for Markdown, which can be the source itself.
 * @param {string} [pattern] Glob relative to the source directory.
 * @param {object} [options] Public paths for internal article links.
 * @param {string} [options.basePath] Markdown URL prefix. Omit to keep original links.
 * @param {string} [options.sitePath] HTML URL prefix, defaulting to the site root.
 * @returns {Promise<number>} Number of Markdown files written.
 */
export async function convertDocs(source, output, pattern = '**/*.html', options = {}) {
  const { basePath, sitePath = '/' } = options;
  const pages = await findPages(resolve(source), pattern, sitePath);

  // Keep only one document in memory, including large generated API references.
  for (const [page, path] of pages) {
    const html = await readFile(join(source, path), 'utf8');
    const destination = join(output, markdownPath(path));

    const markdown = renderMarkdown(html, (href) => (
      basePath ? markdownLink(href, page, pages, basePath) : href
    ));

    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, markdown);
  }

  return pages.size;
}
