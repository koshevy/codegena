import { dirname, join } from 'pathe';

/**
 * Normalizes a local module specifier against the generated output root.
 */
export function getRootRelativeFileReference(
  fileName: string,
  moduleSpecifier: string,
): string | undefined {
  const path = join(dirname(fileName), moduleSpecifier);

  if (path === '..' || path.startsWith('../')) {
    return;
  }

  return path;
}
