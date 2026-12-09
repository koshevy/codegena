import type { CodeEditorExternalReference } from '@codegena/ui-unified/code-editor';

/**
 * Identifies the generated file and line containing the clicked reference.
 */
export interface GeneratedFileReferenceSelection {
  fileId: string;
  line: number;
}

export type GeneratedFileExternalReferenceHandler = (
  fromFileId: string,
  reference: CodeEditorExternalReference,
) => void;
