/**
 * Preserve the command, including heredocs, without the shell's prompt or cursor.
 *
 * @param {Element} prompt Terminal command line.
 * @returns {void}
 */
function prepareCommand(prompt) {
  prompt.querySelector('.DocsTerminal__promptName')?.remove();

  const command = prompt.textContent.trim();

  if (!command) {
    prompt.remove();

    return;
  }

  const pre = prompt.ownerDocument.createElement('pre');
  const code = prompt.ownerDocument.createElement('code');

  code.className = 'language-sh';
  code.textContent = command;
  pre.append(code);
  prompt.replaceWith(pre);
}

/**
 * Match by ID because tabs and panels can appear in different orders.
 * Comparisons already supply their own static headings through noscript.
 *
 * @param {Document} document Parsed static site.
 * @returns {void}
 */
function prepareTabPanels(document) {
  const labels = new Map();

  for (const tab of document.querySelectorAll('[role="tab"][aria-controls]')) {
    const label = tab.getAttribute('aria-label') || tab.textContent;

    labels.set(tab.getAttribute('aria-controls'), label.trim());
  }

  for (const panel of document.querySelectorAll('[role="tabpanel"]')) {
    panel.removeAttribute('hidden');

    const label = labels.get(panel.id);
    const first = panel.firstElementChild;
    const hasHeading = first?.matches('h1, h2, h3, h4, h5, h6')
      && first.textContent.trim() === label;

    if (!label || hasHeading) {
      continue;
    }

    const heading = document.createElement('h4');

    heading.textContent = label;
    panel.prepend(heading);
  }
}

/**
 * Preserve the reading order of content that relies on layout or client controls.
 *
 * @param {Document} document Parsed static site.
 * @returns {void}
 */
export function prepareStaticContent(document) {
  prepareTabPanels(document);
  document.querySelectorAll('button, [role="tablist"], [role="button"]')
    .forEach((node) => node.remove());

  document.querySelectorAll('.DocsTerminal__prompt').forEach((prompt) => {
    prepareCommand(prompt);
  });

  document.querySelectorAll('a .DocsHome__description').forEach((description) => {
    const link = description.closest('a');
    const status = link.querySelector('.MuiChip-root');
    const paragraph = document.createElement('p');

    link.replaceWith(paragraph);
    paragraph.append(link);

    if (status) {
      paragraph.append(' — ', status);
    }

    paragraph.append(' — ', description);
  });

  // Markdown renderers infer IDs for headings, but not for questions or list items.
  document.querySelectorAll('li[id], .MuiAccordion-root[id]').forEach((item) => {
    const anchor = document.createElement('a');

    anchor.id = item.id;
    item.prepend(anchor);
  });
}
