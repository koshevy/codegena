import Box from '@mui/material/Box';
import { lazy, type ReactElement, Suspense } from 'react';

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

export function GeneratedCodeEditor(props: GeneratedCodeEditorProps): ReactElement {
  const loadingContent = props.mode === 'minimal' ? props.loadingContent : undefined;

  const renderedPending = (
    <Box sx={{ height: props.height, position: loadingContent ? 'relative' : undefined }}>
      {loadingContent}
    </Box>
  );

  const renderedEditor = props.mode === 'minimal'
    ? <HighlightGeneratedCodeEditor {...props} />
    : <MonacoGeneratedCodeEditor {...props} />;

  return (
    <Suspense fallback={renderedPending}>
      {renderedEditor}
    </Suspense>
  );
}
