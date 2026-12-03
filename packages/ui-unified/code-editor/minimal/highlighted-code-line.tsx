import type { ReactElement, ReactNode } from 'react';

import type { HighlightedLine } from './highlight-code';
import { highlightCodeEditorClasses } from './highlight-code-editor.styles';

interface HighlightedCodeLineProps {
  glyph?: ReactNode;
  isActive: boolean;
  line: HighlightedLine;
}

export function HighlightedCodeLine({
  glyph,
  isActive,
  line: { indentColumns, number, tokens },
}: HighlightedCodeLineProps): ReactElement {
  const renderedIndentGuides = indentColumns > 0 && (
    <span
      aria-hidden
      className={highlightCodeEditorClasses.indentGuides}
      style={{ width: `${indentColumns}ch` }}
    />
  );

  const renderedGlyph = glyph && (
    <span className={highlightCodeEditorClasses.glyph}>{glyph}</span>
  );

  return (
    <span
      data-active={isActive}
      data-line={number}
    >
      {renderedGlyph}
      {renderedIndentGuides}
      <span className={highlightCodeEditorClasses.lineText}>
        {tokens.map(({ offset, style, value }) => (
          <span
            data-token={style}
            key={offset}
          >
            {value}
          </span>
        ))}
      </span>
    </span>
  );
}
