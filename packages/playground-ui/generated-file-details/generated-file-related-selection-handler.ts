/**
 * Adds the current file and its connected files to the existing selection.
 */
export type GeneratedFileRelatedSelectionHandler = (
  fileId: string,
  relatedFileIds: readonly string[],
) => void;
