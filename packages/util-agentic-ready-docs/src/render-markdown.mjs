import { Readability } from '@mozilla/readability';
import { parseHTML } from 'linkedom';
import TurndownService from 'turndown';
import { tables } from 'turndown-plugin-gfm';

import { prepareStaticContent } from './prepare-static-content.mjs';

const converter = new TurndownService({
  codeBlockStyle: 'fenced',
  headingStyle: 'atx',
});

// A literal \| in a code span would become \\| and split the row. Inline HTML
// lets Markdown escape the backslash separately from the column delimiter.
const tableCode = {
  filter: (node) => node.nodeName === 'CODE'
    && node.textContent.includes(String.raw`\|`)
    && node.closest('th, td'),
  replacement: (_content, node) => `<code>${converter.escape(node.innerHTML)}</code>`,
};

// GFM treats pipes inside inline code as column breaks and newlines as row breaks.
const tableCell = {
  filter: ['th', 'td'],
  replacement(content, cell) {
    const prefix = cell.previousElementSibling ? ' ' : '| ';

    const value = content.trim()
      .replaceAll(/\s*\n\s*/g, ' ')
      .replaceAll('|', String.raw`\|`);

    return `${prefix}${value} |`;
  },
};

const turndown = converter.use(tables).keep('a')
  .addRule('tableCell', tableCell)
  .addRule('tableCode', tableCode);

/**
 * Highlighted listings store each line in a span without a newline.
 *
 * @param {Element} block Preformatted code or terminal output.
 * @returns {void}
 */
function prepareCode(block) {
  const lines = block.querySelectorAll('[data-line]');
  const code = block.querySelector('code') ?? block.ownerDocument.createElement('code');

  code.textContent = lines.length
    ? Array.from(lines, (line) => line.textContent).join('\n')
    : block.textContent;

  const label = block.getAttribute('aria-label');
  const language = label?.match(/^(\S+) code example$/)?.[1];

  if (language) {
    code.classList.add(`language-${language}`);
  }

  block.replaceChildren(code);
}

/**
 * Extract a static article without running the page's scripts.
 *
 * @param {string} source HTML document or fragment.
 * @param {(href: string) => string} [resolveLink] Map links to published articles.
 * @returns {string} Markdown with the original article title.
 */
export function renderMarkdown(source, resolveLink) {
  const page = /<html[\s>]/i.test(source)
    ? source
    : `<html><body>${source}</body></html>`;
  const { document } = parseHTML(page);

  document.querySelectorAll(
    'script, style, nav, aside, svg, '
    + '.hash-link, .table-of-contents, a[aria-label^="Permalink to "]',
  ).forEach((node) => node.remove());

  // Readability discards noscript, including static headings for inactive tabs.
  document.querySelectorAll('noscript').forEach((node) => {
    node.replaceWith(...node.childNodes);
  });

  const main = document.querySelector('main, article');

  if (main) {
    document.body.replaceChildren(main);
  }

  prepareStaticContent(document);
  document.querySelectorAll('pre').forEach((block) => prepareCode(block));

  if (resolveLink) {
    document.body.querySelectorAll('a[href]:not([download])').forEach((link) => {
      link.setAttribute('href', resolveLink(link.getAttribute('href')));
    });
  }

  const heading = document.body.querySelector('h1');
  const title = heading?.textContent.trim();

  heading?.remove();

  // Reader mode can omit short sections, lists and examples from a reference page.
  const reader = new Readability(document.cloneNode(true), { keepClasses: true });
  const article = reader.parse();
  const isComplete = article?.content
    && (!main || article.length >= main.textContent.length);
  const content = isComplete ? article.content : document.body.innerHTML;
  const markdown = turndown.turndown(content);
  const name = title || article?.title;

  return name ? `# ${name}\n\n${markdown}\n` : `${markdown}\n`;
}
