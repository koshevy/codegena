import type { CodeEditorExternalReference } from '@codegena/ui-unified/code-editor';

/**
 * Identifies the clicked reference and its resolved local target, when available.
 */
export interface GeneratedFileReferenceSelection {
  fileId: string;
  line: number;
  targetFileId?: string;
}

export type GeneratedFileExternalReferenceHandler = (
  fromFileId: string,
  reference: CodeEditorExternalReference,
) => void;
