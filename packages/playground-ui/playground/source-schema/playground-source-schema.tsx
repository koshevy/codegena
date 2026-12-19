import type {
  GraphPayload,
  GraphPayloadLog,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';
import { useCopyTextWithNotification } from '@codegena/playground-ui/clipboard';
import { JsonEditor } from '@codegena/playground-ui/json-editor';
import { EditorSkeleton } from '@codegena/ui-unified/code-editor';
import {
  PanelBody,
  PanelHeader,
  PanelIconAction,
  PanelToggle,
} from '@codegena/ui-unified/panels';
import type { OnMount } from '@monaco-editor/react';
import Typography from '@mui/material/Typography';
import { Braces, Copy } from 'lucide-react';
import { type ReactElement, useCallback, useRef, useState } from 'react';

import {
  PlaygroundSourceSchemaBodyStyles,
  playgroundSourceSchemaClasses,
} from './playground-source-schema.styles';
import { useContextMenuItems } from './use-context-menu-items';
import { useSourceSchemaScrollInset } from './use-source-schema-scroll-inset';

export type SourceSchemaType = 'json' | 'yaml';

interface PlaygroundSourceSchemaProps {
  graph: GraphPayload;
  language: SourceSchemaType;
  navigationTarget?: GraphPayloadSourceLocation;
  onHide?: () => void;
  onRevealNode: (nodeId: string) => void;
  onRevealWarning: (log: GraphPayloadLog) => void;
  sourceSchemaText: string;
  visible: boolean;
}

export function PlaygroundSourceSchema({
  graph,
  language,
  navigationTarget,
  onHide,
  onRevealNode,
  onRevealWarning,
  sourceSchemaText,
  visible,
}: PlaygroundSourceSchemaProps): ReactElement {
  const languageLabel = language === 'yaml' ? 'YAML' : 'JSON';
  const contextMenuItems = useContextMenuItems(onHide);
  const copyText = useCopyTextWithNotification();
  const [editorMount, setEditorMount] = useState<Parameters<OnMount> | null>(null);
  const editor = editorMount?.[0];
  const insetRef = useRef<HTMLDivElement>(null);

  useSourceSchemaScrollInset(editorMount, insetRef);

  const handleEditorMount = useCallback<OnMount>((...mounted) => {
    setEditorMount(mounted);
  }, []);

  const handleCopySchema = useCallback((): void => {
    const text = editor?.getValue() ?? sourceSchemaText;

    void copyText({
      failureMessage: 'Could not copy source schema',
      successMessage: 'Source schema copied',
      text,
    });
  }, [
    copyText,
    editor,
    sourceSchemaText,
  ]);

  const hasToShowSkeleton = visible && !editor;
  const renderedSkeleton = hasToShowSkeleton && (
    <EditorSkeleton label="Source editor is loading" />
  );

  const renderedScrollInset = !onHide && (
    <div
      aria-hidden
      className={playgroundSourceSchemaClasses.scrollInset}
      ref={insetRef}
    />
  );

  const renderedPanelToggle = !!onHide && (
    <PanelToggle
      isOpen={visible}
      isVisible
      onToggle={onHide}
      position="left"
      title="source schema"
    />
  );

  return (
    <>
      <PanelHeader
        contextMenuItems={contextMenuItems}
        actions={(
          <>
            <Typography
              color="text.secondary"
              variant="caption"
            >
              {languageLabel}
            </Typography>
            <PanelIconAction
              icon={Copy}
              label="Copy whole schema"
              onClick={handleCopySchema}
            />
            {renderedPanelToggle}
          </>
        )}
        icon={(
          <Braces
            aria-hidden
            size={18}
          />
        )}
        title="Source schema"
      />
      <PanelBody>
        <PlaygroundSourceSchemaBodyStyles>
          <JsonEditor
            graph={graph}
            language={language}
            navigationTarget={navigationTarget}
            onMount={handleEditorMount}
            onRevealNode={onRevealNode}
            onRevealWarning={onRevealWarning}
            sourceSchemaText={sourceSchemaText}
            visible={visible}
          />
          {renderedSkeleton}
          {renderedScrollInset}
        </PlaygroundSourceSchemaBodyStyles>
      </PanelBody>
    </>
  );
}
