import { type ReactElement, useLayoutEffect, useMemo } from 'react';

import { highlightCode } from './highlight-code';
import type { HighlightCodeEditorProps } from './highlight-code-editor.props';
import {
  highlightCodeEditorClasses,
  HighlightCodeEditorStyles,
} from './highlight-code-editor.styles';
import { HighlightedCodeLine } from './highlighted-code-line';
import { useHighlightEditorInput } from './use-highlight-editor-input';
import { codeEditorMetrics } from '../appearance';

export function HighlightCodeEditor({
  ariaLabel,
  compactLineNumbers = false,
  defaultValue,
  glyphMargin = false,
  glyphs,
  height = '100%',
  highlightActiveLine = true,
  language,
  maxHeight,
  padding,
  readOnly = false,
  selectedLine,
  showLineNumbers = true,
  syntaxReady = true,
  value,
}: HighlightCodeEditorProps): ReactElement {
  const {
    activeLine,
    handleChange,
    handleScroll,
    handleSelect,
    source,
    viewportRef,
  } = useHighlightEditorInput(value, defaultValue);

  const syntaxLanguage = syntaxReady ? language : 'plaintext';
  const lines = useMemo(() => highlightCode(source, syntaxLanguage), [
    source,
    syntaxLanguage,
  ]);
  const glyphsByLine = useMemo(() => new Map(glyphs?.map(({ content, line }) => (
    [line, content]
  ))), [glyphs]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport || selectedLine === undefined) {
      return;
    }

    const lineTop = (selectedLine - 1) * codeEditorMetrics.lineHeight;

    viewport.scrollTop = Math.max(0, lineTop - viewport.clientHeight / 2);
  }, [selectedLine, viewportRef]);

  const renderedInput = !readOnly && (
    <textarea
      aria-label={ariaLabel}
      autoCapitalize="off"
      className={highlightCodeEditorClasses.input}
      onChange={handleChange}
      onScroll={handleScroll}
      onSelect={handleSelect}
      spellCheck={false}
      value={source}
      wrap="off"
    />
  );

  const highlightedLine = highlightActiveLine ? selectedLine ?? activeLine : null;
  const renderedLines = useMemo(() => lines.map((line) => (
    <HighlightedCodeLine
      glyph={glyphsByLine.get(line.number)}
      isActive={line.number === highlightedLine}
      key={line.number}
      line={line}
    />
  )), [glyphsByLine, highlightedLine, lines]);

  const minimumDigits = compactLineNumbers ? 2 : 5;
  const lineNumberDigits = Math.max(minimumDigits, String(lines.length).length);
  const indentWidth = source.match(/^ +(?=\S)/m)?.[0].length ?? 4;
  const indentSize = Math.min(indentWidth, 4);

  return (
    <HighlightCodeEditorStyles
      data-editable={!readOnly}
      data-glyph-margin={glyphMargin}
      data-line-numbers={showLineNumbers}
      sx={{
        height,
        maxHeight,
        '--editor-indent-size': indentSize,
        '--editor-line-number-digits': lineNumberDigits,
        '--editor-padding': padding === undefined ? undefined : `${padding}px`,
      }}
    >
      <pre
        aria-hidden={!readOnly}
        aria-label={readOnly ? ariaLabel : undefined}
        className={highlightCodeEditorClasses.viewport}
        ref={viewportRef}
        role={readOnly ? 'region' : undefined}
        tabIndex={readOnly ? 0 : undefined}
      >
        <code>{renderedLines}</code>
      </pre>
      {renderedInput}
    </HighlightCodeEditorStyles>
  );
}
