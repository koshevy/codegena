import type { ReactElement } from 'react';

import { HighlightCodeEditor } from './highlight-code-editor';
import type { CodeEditorGlyph } from '../code-editor-glyph';

export interface HighlightGeneratedCodeEditorProps {
  ariaLabel: string;
  glyphs?: readonly CodeEditorGlyph[];
  height: number | string;
  highlightActiveLine?: boolean;
  selectedLine?: number;
  syntaxReady?: boolean;
  value: string;
}

export function HighlightGeneratedCodeEditor({
  ariaLabel,
  glyphs,
  height,
  highlightActiveLine = true,
  selectedLine,
  syntaxReady,
  value,
}: HighlightGeneratedCodeEditorProps): ReactElement {
  return (
    <HighlightCodeEditor
      ariaLabel={ariaLabel}
      compactLineNumbers
      glyphMargin
      glyphs={glyphs}
      height={height}
      highlightActiveLine={highlightActiveLine}
      language="typescript"
      readOnly
      selectedLine={selectedLine}
      syntaxReady={syntaxReady}
      value={value}
    />
  );
}
