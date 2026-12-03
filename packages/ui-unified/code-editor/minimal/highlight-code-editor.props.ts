import type { CodeEditorGlyph } from '../code-editor-glyph';

export interface HighlightCodeEditorProps {
  ariaLabel: string;
  compactLineNumbers?: boolean;
  defaultValue?: string;
  glyphMargin?: boolean;
  glyphs?: readonly CodeEditorGlyph[];
  height?: number | string;
  highlightActiveLine?: boolean;
  language: string;
  maxHeight?: number;
  padding?: number;
  readOnly?: boolean;
  selectedLine?: number;
  showLineNumbers?: boolean;
  syntaxReady?: boolean;
  value?: string;
}
