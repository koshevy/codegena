import { format } from 'jsonc-parser';

/**
 * The Playground prefers `jsonc-parser` over Prettier because whitespace-only
 * edits preserve the original tokens, including trailing commas. The CLI builds
 * the graph from the formatted text so source locations match the editor.
 */
export function formatPlaygroundSource(source: string): string {
  const edits = format(source, undefined, {
    insertFinalNewline: true,
    insertSpaces: true,
    tabSize: 2,
  });

  if (!edits.length) {
    return source;
  }

  // Applying each edit to the full string repeatedly copies large specifications.
  const parts: string[] = [];
  let start = 0;

  edits.forEach(({ offset, length, content }) => {
    parts.push(source.slice(start, offset), content);
    start = offset + length;
  });
  parts.push(source.slice(start));

  return parts.join('');
}
