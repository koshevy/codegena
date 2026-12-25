import type { ReactNode } from 'react';

import type { CodeEditorExternalReference } from './external-references';
import type { MonacoGeneratedCodeEditorProps } from './full';
import type { HighlightGeneratedCodeEditorProps } from './minimal';

interface FullGeneratedCodeEditorProps extends Omit<
  MonacoGeneratedCodeEditorProps, 'lineSelectionRevision'
> {
  mode?: 'full';
}

interface MinimalGeneratedCodeEditorProps extends HighlightGeneratedCodeEditorProps {
  mode: 'minimal';
}

/**
 * Configures the read-only view of a generated TypeScript file.
 */
export type GeneratedCodeEditorProps = (
  FullGeneratedCodeEditorProps | MinimalGeneratedCodeEditorProps
) & {
  getReferencePath?: (moduleSpecifier: string) => string | undefined;
  loadingContent?: ReactNode;
  onExternalReferenceClick?: (reference: CodeEditorExternalReference) => void;
};
