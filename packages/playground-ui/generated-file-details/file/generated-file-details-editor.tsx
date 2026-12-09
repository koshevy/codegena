import type {
  GraphPayloadGroupNode,
  GraphPayloadItemNode,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';
import {
  type CodeEditorGlyph,
  GeneratedCodeEditor,
} from '@codegena/ui-unified/code-editor';
import { type ReactElement, useMemo, useRef } from 'react';

import { GeneratedFileDeclarationGlyph } from './generated-file-declaration-glyph';
import {
  GeneratedFileDetailsEditorStyles,
  GeneratedFileDetailsScrollInset,
} from './generated-file-details-editor.styles';
import { EditorSkeleton } from '../../editor-skeleton';
import { generatedFileEditorInsetRem } from '../generated-file-editor-inset-rem';

interface GeneratedFileDetailsEditorProps {
  declarations: GraphPayloadItemNode[];
  editorHeight: number;
  file: GraphPayloadGroupNode;
  fillsPanel: boolean;
  isScrolling: boolean;
  onNavigateToSource?: (
    location: GraphPayloadSourceLocation,
    generatedDeclarationId?: string,
  ) => void;
  selectedLine?: number;
  needsScrollInset: boolean;
  usesNativeEditor: boolean;
}

export function GeneratedFileDetailsEditor({
  declarations,
  editorHeight,
  file,
  fillsPanel,
  isScrolling,
  onNavigateToSource,
  selectedLine,
  needsScrollInset,
  usesNativeEditor,
}: GeneratedFileDetailsEditorProps): ReactElement {
  const scrollInsetRef = useRef<HTMLDivElement>(null);

  const glyphs = useMemo<CodeEditorGlyph[]>(() => (
    declarations.flatMap((item): CodeEditorGlyph[] => {
      const { line } = item.data;

      if (line === undefined) {
        return [];
      }

      return [{
        content: (
          <GeneratedFileDeclarationGlyph
            item={item}
            onNavigateToSource={onNavigateToSource}
          />
        ),
        line,
      }];
    })
  ), [
    declarations,
    onNavigateToSource,
  ]);

  const editorLabel = `Generated code editor for ${file.data.fileName}`;
  const loadingLabel = `Loading ${file.data.fileName}`;
  const height = fillsPanel
    ? '100%'
    : `calc(${editorHeight}px + ${generatedFileEditorInsetRem}rem)`;

  const editorMode = usesNativeEditor
    ? { mode: 'minimal' as const }
    : {
        mode: 'full' as const,
        scrollInsetRef: needsScrollInset ? scrollInsetRef : undefined,
      };

  const renderedEditor = (
    <GeneratedCodeEditor
      {...editorMode}
      ariaLabel={editorLabel}
      glyphs={glyphs}
      height={height}
      loadingContent={<EditorSkeleton label={loadingLabel} />}
      selectedLine={selectedLine}
      syntaxReady={usesNativeEditor || !isScrolling}
      value={file.data.text}
    />
  );

  const renderedScrollInset = needsScrollInset && (
    <GeneratedFileDetailsScrollInset
      aria-hidden
      ref={scrollInsetRef}
    />
  );

  const renderedFullHeightEditor = fillsPanel && (
    <GeneratedFileDetailsEditorStyles>
      {renderedEditor}
      {renderedScrollInset}
    </GeneratedFileDetailsEditorStyles>
  );

  return renderedFullHeightEditor || renderedEditor;
}
