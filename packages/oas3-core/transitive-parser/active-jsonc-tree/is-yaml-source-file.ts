/**
 * Identifies YAML schema files by their extension.
 */
export function isYamlSourceFile(sourceFileId: string): boolean {
  return /\.ya?ml$/i.test(sourceFileId);
}
