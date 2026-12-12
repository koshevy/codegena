import Box from '@mui/material/Box';
import { lazy, type ReactElement, Suspense, useCallback, useState } from 'react';

import {
  type CodeEditorExternalReference,
  useExternalReferenceGlyphs,
} from './external-references';
import type { GeneratedCodeEditorProps } from './generated-code-editor.props';
import { loadMonacoEditors } from './load-monaco-editors';

const MonacoGeneratedCodeEditor = lazy(async () => {
  const { MonacoGeneratedCodeEditor: Editor } = await loadMonacoEditors();

  return { default: Editor };
});

const HighlightGeneratedCodeEditor = lazy(async () => {
  const { HighlightGeneratedCodeEditor: Editor } = await import(
    /* webpackChunkName: "code-editor-minimal" */ './minimal'
  );

  return { default: Editor };
});

export function GeneratedCodeEditor({
  getReferencePath,
  glyphs,
  loadingContent,
  onExternalReferenceClick,
  ...props
}: GeneratedCodeEditorProps): ReactElement {
  // Monaco can move its cursor independently of the selected line prop.
  const [lineSelectionRevision, setLineSelectionRevision] = useState(0);

  const isMinimalEditor = props.mode === 'minimal';

  const handleExternalReferenceClick = useCallback((
    reference: CodeEditorExternalReference,
  ): void => {
    if (!isMinimalEditor) {
      setLineSelectionRevision((revision) => revision + 1);
    }

    onExternalReferenceClick?.(reference);
  }, [
    isMinimalEditor,
    onExternalReferenceClick,
  ]);

  const mergedGlyphs = useExternalReferenceGlyphs(
    props.value,
    glyphs,
    onExternalReferenceClick && handleExternalReferenceClick,
    getReferencePath,
  );

  const renderedPending = (
    <Box sx={{ height: props.height, position: loadingContent ? 'relative' : undefined }}>
      {loadingContent}
    </Box>
  );

  const renderedMonacoEditor = !isMinimalEditor && (
    <MonacoGeneratedCodeEditor
      {...props}
      glyphs={mergedGlyphs}
      lineSelectionRevision={lineSelectionRevision}
    />
  );

  const renderedEditor = renderedMonacoEditor || (
    <HighlightGeneratedCodeEditor
      {...props}
      glyphs={mergedGlyphs}
    />
  );

  return (
    <Suspense fallback={renderedPending}>
      {renderedEditor}
    </Suspense>
  );
}
